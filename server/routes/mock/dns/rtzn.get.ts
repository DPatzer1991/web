export default defineEventHandler(() => [
  {
    root: 'example.com.',
    autodns: 'mock',
    acmedns: 'mock',
    ca: ['letsencrypt', 'letsencrypt-staging']
  },
  {
    root: 'telekom.example.',
    autodns: null,
    acmedns: 'mock',
    ca: ['telesec']
  },
  {
    root: 'internal.example.',
    autodns: 'mock',
    acmedns: 'mock',
    ca: ['internal']
  },
    {
    // "*" means every configured CA. The daemon writes most zones this way,
    // so the mock needs one too.
    root: 'shared.example.',
    autodns: 'mock',
    acmedns: 'mock',
    ca: ['*']
  }
])