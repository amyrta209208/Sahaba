// Keeps the sidebar in the language the apps use, and the address in step with the app's own #link.
const frame = document.querySelector('iframe')
const language = () => {
  let lang = 'ar'
  try { if (localStorage.getItem('quraysh-lang') === 'en') lang = 'en' } catch {}
  document.documentElement.lang = lang
}
language()
addEventListener('storage', language)

frame.addEventListener('load', () => {
  frame.contentWindow.addEventListener('hashchange', () =>
    history.replaceState(null, '', frame.contentWindow.location.hash || location.pathname))
  frame.focus()
})
addEventListener('hashchange', () => frame.contentWindow.location.replace(frame.dataset.src + location.hash))
frame.src = frame.dataset.src + location.hash
