/**
 * Reads the subject alternative names out of a certificate, in the browser.
 *
 * The API does not return them: CertInfo carries name, wildcard, serial,
 * issuer and the dates, but not the list of names the certificate was issued
 * for. The certificate itself does, and the PEM endpoint hands it out - so
 * the only place left to read them is here.
 *
 * This is deliberately not a general X.509 library. It walks the DER far
 * enough to find one extension (OID 2.5.29.17) and reads the two name types
 * that DNS3L can ever put there: DNS names and IPv4/IPv6 addresses. Everything
 * else in the certificate is already in the list response.
 */

/** OID 2.5.29.17 (subjectAltName), without the leading 06 03. */
const OID_SAN = [0x55, 0x1d, 0x11]

interface Tlv {
  tag: number
  /** First byte of the content. */
  from: number
  /** One past the last byte of the content. */
  to: number
  /** One past the last byte of the whole element. */
  next: number
}

/**
 * Read one tag-length-value element.
 *
 * Only definite-length form is handled, which is all DER allows.
 */
function readTlv(b: Uint8Array, p: number): Tlv | null {
  if (p + 2 > b.length) return null
  const tag = b[p]!
  let len = b[p + 1]!
  let from = p + 2

  if (len & 0x80) {
    const n = len & 0x7f
    // A length of more than four bytes would mean a certificate larger than
    // 4 GB - not something to carry code for.
    if (n === 0 || n > 4 || from + n > b.length) return null
    len = 0
    for (let i = 0; i < n; i++) len = (len << 8) | b[from + i]!
    from += n
  }

  const to = from + len
  return to > b.length ? null : { tag, from, to, next: to }
}

/** Walk the direct children of a constructed element. */
function* children(b: Uint8Array, from: number, to: number): Generator<Tlv> {
  let p = from
  while (p < to) {
    const t = readTlv(b, p)
    if (!t) return
    yield t
    p = t.next
  }
}

const dnsName = (b: Uint8Array, t: Tlv) => new TextDecoder().decode(b.subarray(t.from, t.to))

/** 4 bytes are IPv4, 16 are IPv6; anything else is not an address we can show. */
function ipAddress(b: Uint8Array, t: Tlv): string | null {
  const v = b.subarray(t.from, t.to)
  if (v.length === 4) return v.join('.')
  if (v.length === 16) {
    const parts: string[] = []
    for (let i = 0; i < 16; i += 2) parts.push(((v[i]! << 8) | v[i + 1]!).toString(16))
    return parts.join(':')
  }
  return null
}

/** The names inside one subjectAltName extension value. */
function readGeneralNames(b: Uint8Array, value: Tlv): string[] {
  const seq = readTlv(b, value.from)
  if (!seq || seq.tag !== 0x30) return []

  const names: string[] = []
  for (const name of children(b, seq.from, seq.to)) {
    // Context-specific primitive tags: [2] dNSName, [7] iPAddress.
    if (name.tag === 0x82) names.push(dnsName(b, name))
    else if (name.tag === 0x87) {
      const ip = ipAddress(b, name)
      if (ip) names.push(ip)
    }
  }
  return names
}

/** Does this element hold the subjectAltName OID? */
function isSanOid(b: Uint8Array, t: Tlv): boolean {
  if (t.tag !== 0x06 || t.to - t.from !== OID_SAN.length) return false
  return OID_SAN.every((byte, i) => b[t.from + i] === byte)
}

/**
 * Subject alternative names of a DER-encoded certificate.
 *
 * Returns an empty list when the certificate has no such extension, which is
 * a normal certificate, not an error. Returns null when the bytes could not
 * be read at all - a placeholder PEM, a truncated download - so the caller
 * can tell "none" from "could not read".
 */
export function sansFromDer(der: Uint8Array): string[] | null {
  const cert = readTlv(der, 0)
  if (!cert || cert.tag !== 0x30) return null

  const tbs = readTlv(der, cert.from)
  if (!tbs || tbs.tag !== 0x30) return null

  // Extensions sit in the optional [3] member at the end of the TBS part.
  for (const field of children(der, tbs.from, tbs.to)) {
    if (field.tag !== 0xa3) continue

    const list = readTlv(der, field.from)
    if (!list || list.tag !== 0x30) return []

    for (const ext of children(der, list.from, list.to)) {
      if (ext.tag !== 0x30) continue

      const parts = [...children(der, ext.from, ext.to)]
      if (!parts.length || !isSanOid(der, parts[0]!)) continue

      // Second member is the optional critical flag, so the value is the last.
      const value = parts.at(-1)!
      if (value.tag !== 0x04) continue

      return readGeneralNames(der, value)
    }
    return []
  }
  return []
}

/**
 * First certificate of a PEM bundle, as bytes.
 *
 * A fullchain starts with the leaf, which is the one that carries the names.
 */
export function derFromPem(pem: string): Uint8Array | null {
  const block = /-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/.exec(pem)
  if (!block) return null

  try {
    const bin = atob(block[1]!.replace(/\s+/g, ''))
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out.length ? out : null
  } catch {
    return null
  }
}

/** Convenience: names straight out of a PEM bundle. */
export function sansFromPem(pem: string): string[] | null {
  const der = derFromPem(pem)
  return der ? sansFromDer(der) : null
}

/**
 * SHA-256 fingerprint, grouped in pairs like every other tool shows it.
 *
 * Needs a secure context, which an app behind TLS always is.
 */
export async function fingerprint(der: Uint8Array): Promise<string | null> {
  if (!globalThis.crypto?.subtle) return null
  const hash = await crypto.subtle.digest('SHA-256', der as unknown as ArrayBuffer)
  return [...new Uint8Array(hash)]
    .map(b => b.toString(16).padStart(2, '0').toUpperCase())
    .join(':')
}