/**
 * Mock implementation of the DNS3L `POST /ca/:ca/crt` endpoint.
 *
 * Simulates claiming a new certificate from the selected certificate authority.
 * The request requires authentication and must contain a certificate name.
 * The certificate is written to the caller's own sandbox, selected by the
 * X-Demo-Session header.
 *
 * Existing certificate names are rejected with HTTP 409, and a visitor who
 * has filled their sandbox with HTTP 429 - the mock holds its data in memory,
 * so an unbounded number of claims would be a way to exhaust the server.
 * A short delay simulates the processing time of a real certificate authority
 * before the generated mock certificate is stored and returned with HTTP 201.
 *
 * MOCK_CLAIM produces the failures that cannot be reached from the form; see
 * the switch below. Unset, nothing about this handler changes.
 */
export default defineEventHandler(async (event) => {
  /*
   * Rainy-day switch for development:
   * MOCK_CLAIM=slow|504|500|400|403|404|401|dead|warning
   *
   * The unhappy paths of a claim cannot be reached from the form, and a
   * gateway timeout cannot occur locally at all - nothing sits between the
   * browser and the server here, so that case would only ever be met in the
   * lab.
   *
   * Status codes and wording follow the daemon: errors carry {code, message}
   * (api/v1/types.go, ErrorMsg) and the codes come from httpErrorFromErr in
   * service/apiv1/rest.go. The texts are err.Error() from Go - technical and
   * untranslated. Friendlier wording here would hide what the dialog really
   * has to display.
   */
  const mode = process.env.MOCK_CLAIM

  // Before requireToken, so this can be produced without logging out first.
  if (mode === '401') {
    setResponseStatus(event, 401)
    return { code: 401, message: 'no bearer token provided' }
  }

  requireToken(event)
  const crts = crtsFor(event)
  const ca = getRouterParam(event, 'ca')!
   const body = await readBody<{ name?: string, wildcard?: boolean, san?: string[] }>(event)
  if (!body?.name) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request', data: { message: 'name missing' } })
  }

  switch (mode) {
    case 'slow':
      // Nothing fails - the request simply takes as long as a real one can.
      await new Promise(r => setTimeout(r, 200_000))
      break

    case 'dead':
      // The connection dies without a response, as when a pod restarts.
      return event.node.res.destroy()

    case '400':
      setResponseStatus(event, 400)
      return { code: 400, message: 'Net address for AutoDNS not parseable' }

    case '403':
      setResponseStatus(event, 403)
      return {
        code: 403,
        message: "the user's email address has not been provided by the auth provider, required for claiming certificate"
      }

    case '404':
      setResponseStatus(event, 404)
      return { code: 404, message: `no CA configured with id '${ca}'` }

    case '500':
      // The common one in production: every failed ACME exchange falls into
      // the default branch of httpErrorFromErr and comes out as a 500
      // carrying lego's raw message.
      setResponseStatus(event, 500)
      return {
        code: 500,
        message: `acme: error: 403 :: urn:ietf:params:acme:error:unauthorized :: Incorrect TXT record found at _acme-challenge.${trimDot(body.name)}`
      }

    case 'warning':
      // common.Warning is answered with HTTP 200 (rest.go:507), so an error
      // arrives looking like success. Worth being able to see once.
      setResponseStatus(event, 200)
      return { code: 200, message: 'certificate issued, but the AutoDNS entry could not be set' }
  }

  if (atClaimLimit(crts)) {
    setResponseStatus(event, 429)
    return { code: 429, message: 'Demo limit reached' }
  }
  const list = (crts[ca] ??= [])
  if (list.some(c => trimDot(c.name) === trimDot(body.name!))) {
    setResponseStatus(event, 409)
    return { code: 409, message: 'Certificate already exists' }
  }
  await new Promise(r => setTimeout(r, 1500)) // Wartezeit wie bei echter CA
  // The alternative names are kept, so the details dialog can show what was
  // actually claimed - the real API drops them at its boundary today.
  const crt = mockCrt(body.name, !!body.wildcard, 0, 90, body.san ?? [])
  list.push(crt)

  /*
   * The daemon sets no HTTP timeouts (service/service.go) and finishes its
   * work even when a proxy in front of it has already answered 504 - so the
   * certificate is stored before the error here too. That is the whole point
   * of this case: the error is not a failure, and the certificate is in the
   * list afterwards.
   */
  if (mode === '504') {
    setResponseStatus(event, 504)
    return { code: 504, message: 'Gateway Timeout' }
  }

  setResponseStatus(event, 201)
  return crt
}) 