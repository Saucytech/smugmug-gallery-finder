import { siteURL, destination, makeForm, theme } from './finder.js'

const fields = new URLSearchParams(location.search)
const message = document.getElementById('message')
try {
  const folder = siteURL(fields.get('folder') || '')
  const style = theme(fields)
  if (style.help && new URL(style.help).origin !== new URL(folder).origin) style.help = ''
  const finder = document.getElementById('finder')
  finder.innerHTML = makeForm('./open.html', folder, style, true)
  const host = document.createElement('p')
  host.textContent = new URL(folder).hostname
  finder.prepend(host)
  const input = finder.querySelector('input[name="code"]')
  function openGallery(code) {
    try {
      location.replace(destination(folder, code))
    } catch (error) {
      message.textContent = error.message
      input.focus()
    }
  }
  finder.querySelector('form').onsubmit = event => {
    event.preventDefault()
    openGallery(input.value)
  }
  if (fields.has('code')) {
    const code = fields.get('code')
    fields.delete('code')
    history.replaceState(null, '', '?' + fields)
    openGallery(code)
  }
} catch {
  message.textContent = 'This finder needs a valid SmugMug folder. Ask your photographer for a direct link.'
}
