/* Coméntalo · avisa a comentalo.app que la extensión ya está instalada, para no mostrarle "Instalá la extensión" */
(() => {
  const v = chrome.runtime.getManifest().version_name || '1';
  const mark = () => document.documentElement && document.documentElement.setAttribute('data-comentalo-installed', v);
  if (document.documentElement) mark();
  else new MutationObserver((_, o) => { if (document.documentElement) { mark(); o.disconnect(); } }).observe(document, { childList: true });
  document.addEventListener('DOMContentLoaded', mark, { once: true });
})();
