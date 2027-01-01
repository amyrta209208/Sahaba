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

// The "Report a mistake" form. This key is meant to be public: it can add a report, not read any.
const REPORTS = 'https://llthlmxgrtwyeljxenui.supabase.co/rest/v1/mistake_reports'
const KEY = 'sb_publishable_ERbX7UFg4_tMqZYPvUugSw_oQx1UQjQ'
const SAY = {
  ar: { sending: 'جارٍ الإرسال…', good: 'وصلنا بلاغك، جزاك الله خيرًا.', bad: 'لم يُحفظ البلاغ. نصّك ما زال هنا، فحاول مرة أخرى بعد قليل.' },
  en: { sending: 'Sending…', good: 'Your report is saved. Thank you.', bad: 'The report was not saved. Your text is still here, so please try again in a little while.' },
}
const dialog = document.querySelector('dialog')
const text = document.getElementById('mistake')
const status = dialog.querySelector('[role=status]')
const send = dialog.querySelector('.send')
const say = kind => {
  status.textContent = kind ? SAY[document.documentElement.lang][kind] : ''
  status.className = kind
}
// Where the visitor was: the address, and the heading they had in front of them.
const place = () => {
  const inside = frame.contentDocument
  return [location.pathname + (inside?.location.hash || ''), inside?.querySelector('h1')?.textContent.trim()]
    .filter(Boolean).join(' · ').slice(0, 300)
}

document.getElementById('report').addEventListener('click', () => { say(''); dialog.showModal(); text.focus() })
dialog.querySelector('.close').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', e => { if (e.target === dialog && !text.value.trim()) dialog.close() })
dialog.querySelector('form').addEventListener('submit', async e => {
  e.preventDefault()
  const message = text.value.trim()
  if (message.length < 3 || send.disabled) return
  send.disabled = true
  say('sending')
  try {
    const answer = await fetch(REPORTS, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ message, page: place(), lang: document.documentElement.lang }),
      signal: AbortSignal.timeout(15000),
    })
    if (!answer.ok) throw new Error(answer.status)
    text.value = ''
    say('good')
  } catch { say('bad') }
  send.disabled = false
})
