/* Coméntalo for Teams · lista de espera */
(() => {
  const form = document.getElementById('waitlist');
  if (!form) return;
  const input = form.querySelector('#wl-email');
  const msg = form.querySelector('#wl-msg');
  const btn = form.querySelector('button[type="submit"]');
  const T = {
    en: { invalid: 'Enter a valid email, like you@studio.com.', ok: 'You’re on the list. We’ll email you when it launches.', fail: 'We couldn’t save your email. Please try again in a moment.', sending: 'Joining…' },
    es: { invalid: 'Escribí un mail válido, por ejemplo vos@estudio.com.', ok: 'Ya estás en la lista. Te escribimos cuando salga.', fail: 'No pudimos guardar tu mail. Probá de nuevo en un rato.', sending: 'Sumándote…' },
  };
  const lang = () => (typeof window.comentaloLang === 'function' && window.comentaloLang() === 'es' ? 'es' : 'en');
  const say = (key, cls) => { msg.textContent = T[lang()][key]; msg.className = 'wl-msg ' + (cls || ''); };
  const medir = (...a) => window.comentaloMedir && window.comentaloMedir(...a);
  input.addEventListener('input', () => input.removeAttribute('aria-invalid'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    medir('teams_clic_lista');
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { input.setAttribute('aria-invalid', 'true'); say('invalid', 'err'); medir('teams_error', { motivo: 'mail_invalido' }); input.focus(); return; }
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = T[lang()].sending;
    try {
      form.elements.lang.value = lang();
      const body = new URLSearchParams(new FormData(form)).toString();
      const r = await fetch('/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
      if (!r.ok) { say('fail', 'err'); medir('teams_error', { motivo: 'no_se_guardo' }); return; }
      say('ok', 'ok');
      medir('generate_lead', { lista: 'teams' });
      input.value = '';
    } catch (_) { say('fail', 'err'); medir('teams_error', { motivo: 'no_se_guardo' }); }
    finally { btn.disabled = false; btn.textContent = label; }
  });
})();
