// Only the server reads the photographer's map. No form value becomes a URL.
function normalize(value) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9 -]{1,64}$/.test(value)) return ''
  return value.replace(/[ -]/g, '').toUpperCase()
}

function findGallery(input) {
  const code = normalize(input)
  if (!code) return null
  const site = process.env.GALLERY_HOST
  const entries = Object.entries(JSON.parse(process.env.GALLERY_LINKS || '{}'))
  const matches = entries.filter(([key]) => normalize(key) === code)
  if (matches.length !== 1) return null
  const link = matches[0][1]
  if (typeof link !== 'string' || !/^https:\/\/[a-z0-9-]+\.smugmug\.com\//i.test(link)) return null
  const url = new URL(link)
  if (url.hostname !== site || url.pathname === '/' || url.username || url.password) return null
  return url.href
}

export default function open(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  let location = '/?retry=1'
  try {
    if (req.headers['content-type']?.split(';')[0] === 'application/x-www-form-urlencoded') {
      const code = typeof req.body === 'string'
        ? new URLSearchParams(req.body).get('code') : req.body?.code
      location = findGallery(code) || location
    }
  } catch {
    // Keep the secret configuration and submitted codes out of error logs.
    location = '/?unavailable=1'
  }
  res.setHeader('Location', location)
  res.status(303).end()
}
