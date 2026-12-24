/* Coméntalo · si llegaste por una invitación (?de=Nombre), saluda con el nombre de quien invita */
(() => {
  let name = '';
  try { name = new URLSearchParams(location.search).get('de') || ''; } catch (_) {}
  name = name.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!name) return;
  const paint = () => {
    const box = document.querySelector('.invited');
    if (!box) return;
    const es = (document.documentElement.lang || '').startsWith('es');
    box.querySelector('.inv-txt').textContent = es ? `${name} te invita a usar Coméntalo` : `${name} invites you to use Coméntalo`;
    box.hidden = false;
  };
  const init = () => {
    paint();
    document.addEventListener('click', (e) => { if (e.target.closest('.lang [data-lang]')) setTimeout(paint, 0); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
