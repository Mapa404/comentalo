/* Coméntalo for Teams · lista de espera */
(() => {
  const form = document.getElementById('waitlist');
  if (!form) return;
  const input = form.querySelector('#wl-email');
  const msg = form.querySelector('#wl-msg');
  const btn = form.querySelector('button[type="submit"]');
  const T = {
    en: { invalid: 'Enter a valid email, like you@studio.com.', ok: 'You’re on the list. We’ll email you when it launches.', already: 'You’re already on the list. We’ll be in touch.', fail: 'We couldn’t save your email. Please try again in a moment.', sending: 'Joining…' },
    es: { invalid: 'Escribí un mail válido, por ejemplo vos@estudio.com.', ok: 'Ya estás en la lista. Te escribimos cuando salga.', already: 'Ya estabas en la lista. Te vamos a escribir.', fail: 'No pudimos guardar tu mail. Probá de nuevo en un rato.', sending: 'Sumándote…' },
  };
  const lang = () => (typeof window.comentaloLang === 'function' && window.comentaloLang() === 'es' ? 'es' : 'en');
  const say = (key, cls) => { msg.textContent = T[lang()][key]; msg.className = 'wl-msg ' + (cls || ''); };
  input.addEventListener('input', () => input.removeAttribute('aria-invalid'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { input.setAttribute('aria-invalid', 'true'); say('invalid', 'err'); input.focus(); return; }
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = T[lang()].sending;
    try {
      const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, lang: lang(), website: form.website.value }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { if (d.error === 'email') { input.setAttribute('aria-invalid', 'true'); say('invalid', 'err'); } else say('fail', 'err'); return; }
      say(d.already ? 'already' : 'ok', 'ok');
      input.value = '';
    } catch (_) { say('fail', 'err'); }
    finally { btn.disabled = false; btn.textContent = label; }
  });
})();
