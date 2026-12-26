import { siteURL, exampleCode, makeForm, theme, codeService } from './finder.js?v=2'

const byId = id => document.getElementById(id)
const endpoint = new URL('./open.html', location.href)
const get = id => byId(id).value.trim()

function refresh(submit = false) {
  byId('output').hidden = true
  byId('status').textContent = ''
  byId('error').textContent = ''
  const style = theme(new URLSearchParams({
    title: get('title'), button: get('button'), color: get('color')
  }))
  const custom = get('mode') === 'codes'
  byId('publicLinks').hidden = custom
  byId('service').hidden = !custom
  byId('preview').innerHTML = makeForm('', custom ? null : '', style)
  byId('sample').textContent = custom
    ? 'Test a code on the installed form. The preview keeps your code on this page.'
    : 'Enter a folder and example to see the destination.'
  try {
    if (!submit && (custom ? !get('server') : !get('folder') || !get('example'))) return
    const folder = custom ? null : siteURL(get('folder'))
    const server = custom ? codeService(get('server')) : ''
    const code = custom ? '' : exampleCode(folder, get('example'))
    if (!custom) byId('sample').textContent = 'Code “' + code + '” opens ' + folder + code
    if (get('help')) style.help = siteURL(get('help')).slice(0, -1)
    const retry = get('retry') && siteURL(get('retry')).slice(0, -1)
    const site = folder || style.help || retry
    for (const link of [style.help, retry]) {
      if (link && new URL(link).origin !== new URL(site).origin) {
        throw Error('Keep help and retry links on the same site as the folder.')
      }
    }
    const html = makeForm(custom ? server + '/api/open' : endpoint.href, folder, style)
    byId('preview').innerHTML = html
    byId('preview').querySelector('input[name="code"]').value = code
    if (!submit) return
    byId('code').value = html
    byId('fallback').hidden = !retry
    byId('back').value = retry ? `<a href="${retry}">Try again</a>` : ''
    const link = new URL(server || endpoint)
    if (!custom) link.search = new URLSearchParams({folder, ...style})
    byId('standalone').href = link.href
    byId('output').hidden = false
    byId('output').scrollIntoView({block:'nearest'})
  } catch (error) {
    byId('error').textContent = error.message
  }
}

byId('settings').oninput = () => refresh()
byId('mode').onchange = () => refresh()
window.addEventListener('pageshow', () => refresh())
byId('settings').onsubmit = event => {
  event.preventDefault()
  refresh(true)
}
byId('preview').onsubmit = event => {
  event.preventDefault()
  if (get('mode') === 'codes') {
    byId('sample').textContent = 'Use the standalone finder or the published form to test your code.'
    return
  }
  const data = new FormData(event.target)
  try {
    if (!data.get('folder')) throw Error('Complete your gallery links first.')
    const code = data.get('code').trim()
    const expected = exampleCode(data.get('folder'), get('example'))
    if (code !== expected) throw Error('Use the example code to test this preview.')
    const target = new URL(endpoint)
    target.search = new URLSearchParams(data)
    window.open(target.href, '_blank', 'noopener,noreferrer')
  } catch (error) {
    byId('sample').textContent = error.message
  }
}
byId('size').onclick = () => {
  const phone = byId('preview').classList.toggle('phone')
  byId('size').setAttribute('aria-pressed', String(phone))
  byId('size').textContent = phone ? 'Full width' : 'Phone view'
}
function copy(button, field) {
  byId(button).onclick = async () => {
    const area = byId(field)
    area.select()
    try {
      await navigator.clipboard.writeText(area.value)
      byId('status').textContent = 'Copied to clipboard.'
    } catch {
      byId('status').textContent = 'Select and copy the highlighted HTML manually.'
    }
  }
}
copy('copy', 'code')
copy('copyBack', 'back')
refresh()
