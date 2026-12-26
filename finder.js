// Add only domains you control and have connected to SmugMug on your own copy.
const customHosts = []
const segment = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/
const shareKey = /^(?:.*-)?[ni]-[a-z0-9]+$/i

export function siteURL(value) {
  const raw = value.trim()
  if (!/^https:\/\/[a-z0-9.-]+(?:\/[^?#\\]*)?$/i.test(raw)) {
    throw Error('Use a full HTTPS link without query parameters or fragments.')
  }
  const url = new URL(raw)
  if (!/^[a-z0-9][a-z0-9-]*\.smugmug\.com$/.test(url.hostname) &&
      !customHosts.includes(url.hostname)) {
    throw Error('Use your nickname.smugmug.com address. Custom domains need a self-hosted copy.')
  }
  const path = url.pathname.slice(1).replace(/\/$/, '')
  if (path && path.split('/').some(part => !segment.test(part) || shareKey.test(part))) {
    throw Error('Use a simple folder or page address without a share key.')
  }
  return url.origin + '/' + (path ? path + '/' : '')
}

export function destination(folder, code) {
  const name = code.trim()
  if (!segment.test(name) || shareKey.test(name)) {
    throw Error('Check your gallery code. Use letters, numbers, hyphens or underscores. For an invitation, open the original link.')
  }
  return siteURL(folder) + name
}

export function exampleCode(folder, example) {
  const base = siteURL(folder)
  const full = siteURL(example).slice(0, -1)
  const code = full.split('/').pop()
  if (destination(base, code) !== full) {
    throw Error('The example must be directly inside the folder. Check both links.')
  }
  return code
}

function escapeHTML(text) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export function theme(fields) {
  const title = fields.get('title')?.trim().slice(0, 65) || 'Find your gallery'
  const button = fields.get('button')?.trim().slice(0, 40) || 'Open my gallery'
  const color = /^#[0-9a-f]{6}$/i.test(fields.get('color')) ? fields.get('color') : '#185747'
  const help = fields.get('help') ? siteURL(fields.get('help')).slice(0, -1) : ''
  return {title, button, color, help}
}

export function codeService(value) {
  const raw = value.trim()
  if (!/^https:\/\/[a-z0-9][a-z0-9-]*\.vercel\.app\/?$/i.test(raw)) {
    throw Error('Paste the HTTPS home address of your own Vercel project, without a path or code.')
  }
  return new URL(raw).origin
}

export function makeForm(action, folder, style, hosted = false) {
  const {title, button, color, help} = style
  const channels = color.slice(1).match(/../g).map(hex => parseInt(hex, 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const [r, g, b] = channels
  const ink = r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.179 ? '#000' : '#fff'
  const lookup = folder === null
  const settings = lookup ? {} : hosted ? {folder,...style} : {folder}
  const hidden = Object.entries(settings).map(([name, value]) =>
    `  <input type="hidden" name="${name}" value="${escapeHTML(value)}">`).join('\n')
  return `<form method="${lookup ? 'post' : 'get'}" action="${escapeHTML(action)}" style="max-width:24rem;margin:1.5rem auto;text-align:left;font-family:inherit">
${hidden}
  <h2 style="text-align:center;font-size:1.7em;line-height:1.2;margin:0 0 1em;overflow-wrap:anywhere">${escapeHTML(title)}</h2>
  <label style="display:block;font-size:16px;font-weight:600">Gallery code
    <input type="text" name="code" required maxlength="${lookup ? 64 : 100}" autocomplete="off" autocapitalize="none" spellcheck="false" style="display:block;box-sizing:border-box;width:100%;margin:8px 0 12px;padding:13px;border:1px solid #999;border-radius:6px;color:#182521;background:white;font:inherit;font-size:16px">
  </label>
  <button type="submit" style="display:block;width:100%;border:0;border-radius:6px;background:${color};color:${ink};font:inherit;font-weight:600;padding:14px;cursor:pointer;overflow-wrap:anywhere">${escapeHTML(button)}</button>
  ${help ? `<a href="${escapeHTML(help)}" style="display:inline-block;margin-top:16px;text-decoration:underline">Need help?</a>` : ''}
</form>`
}
