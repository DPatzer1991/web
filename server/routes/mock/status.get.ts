/**
 * Local mock of the DNS3L `/status` endpoint (dns3l-core#111).
 *
 * Mirrors the real response field by field so the frontend takes the same
 * code path in development as in production. Component ids match the mock CA
 * list, otherwise two views of the same system would disagree.
 *
 * Everything is healthy by default. Start the dev server with
 * MOCK_UNHEALTHY=1 to make one resolver and one CA fail - the only way to see
 * the degraded state without breaking something for real.
 */
export default defineEventHandler(() => {
  const degraded = process.env.MOCK_UNHEALTHY === '1'

  return {
    dns: [
      { id: 'infoblox', healthy: true, endpoint: 'https://ipam.example.com/wapi/v2.12', message: '' }
    ],
    ca: [
      { id: 'letsencrypt', healthy: true, endpoint: 'https://acme-v02.api.letsencrypt.org/directory', message: '' },
      { id: 'letsencrypt-staging', healthy: true, endpoint: 'https://acme-staging-v02.api.letsencrypt.org/directory', message: '' },
      {
        id: 'telesec',
        healthy: !degraded,
        endpoint: 'https://acme.telesec.example/directory',
        message: degraded ? 'connection refused' : ''
      },
      { id: 'internal', healthy: true, endpoint: 'https://ca.internal.example/acme/directory', message: '' }
    ],
    db: [
      { id: 'db', healthy: true, endpoint: 'mysql://dns3l@db:3306/dns3l', message: '' }
    ],
    auth: [
      { id: 'dex', healthy: true, endpoint: 'https://auth.example.com/auth', message: '' }
    ],
    resolver: [
      {
        id: 'infoblox',
        healthy: !degraded,
        endpoint: '10.0.0.53',
        message: degraded ? 'no answer within 2s' : ''
      }
    ],
    // The real daemon caches for 30 s and reports the age of what it serves.
    cached: false,
    age: 0
  }
})