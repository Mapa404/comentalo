/* Coméntalo · demo en la landing
   Corre la extensión real dentro de esta página, con un "chrome" simulado:
   los comentarios se guardan en el navegador (localStorage) y compartir usa el servidor real. */
(() => {
  const KEY = 'comentalo-demo-store';
  const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());

  ready(() => {
    // Si la extensión ya está instalada, ella misma se encarga: no cargamos la demo
    setTimeout(() => {
      if (document.querySelector('comentalo-root')) {
        document.documentElement.classList.add('has-extension');
        return;
      }
      start();
    }, 600);
  });

  function start() {
    let store = {};
    try {
      store = JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch (_) {}
    const persist = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify(store));
      } catch (_) {}
    };
    const clone = (v) => JSON.parse(JSON.stringify(v));
    const changeListeners = [];
    const messageListeners = [];

    const pick = (keys) => {
      if (keys == null) return clone(store);
      const list = typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
      const out = {};
      list.forEach((k) => {
        if (k in store) out[k] = clone(store[k]);
      });
      return out;
    };

    async function api(m) {
      if (typeof m.path !== 'string' || !m.path.startsWith('/api/')) return { error: 'Invalid route' };
      try {
        const r = await fetch(m.path, {
          method: ['GET', 'POST', 'DELETE'].includes(m.method) ? m.method : 'GET',
          headers: { ...(m.body ? { 'content-type': 'application/json' } : {}), ...(m.headers || {}) },
          body: m.body ? JSON.stringify(m.body) : undefined,
        });
        return { status: r.status, data: await r.json().catch(() => null) };
      } catch (_) {
        return { error: "Couldn't connect to Coméntalo. Check your internet connection." };
      }
    }
    async function upload(m) {
      try {
        const blob = await (await fetch(m.dataUrl)).blob();
        if (blob.size > 4.4 * 1024 * 1024) return { status: 413, data: { error: 'The sharing limit is 4 MB. Try a shorter video.' } };
        const r = await fetch('/api/media', { method: 'POST', headers: { 'content-type': blob.type }, body: blob });
        return { status: r.status, data: await r.json().catch(() => null) };
      } catch (_) {
        return { error: "Couldn't upload the attachment. Check your internet connection." };
      }
    }

    window.__comentaloDemo = true;
    window.chrome = window.chrome || {};
    Object.assign(window.chrome, {
      storage: {
        local: {
          get: async (k) => pick(k),
          set: async (o) => {
            const changes = {};
            for (const [k, v] of Object.entries(o)) {
              changes[k] = { oldValue: store[k], newValue: clone(v) };
              store[k] = clone(v);
            }
            persist();
            changeListeners.forEach((fn) => fn(changes, 'local'));
          },
          remove: async (k) => {
            [].concat(k).forEach((x) => delete store[x]);
            persist();
          },
        },
        onChanged: { addListener: (fn) => changeListeners.push(fn) },
      },
      runtime: {
        onMessage: { addListener: (fn) => messageListeners.push(fn) },
        sendMessage: async (m) => {
          if (!m) return {};
          if (m.type === 'api') return api(m);
          if (m.type === 'upload') return upload(m);
          if (m.type === 'capture') return { error: 'Screenshots work once you add Coméntalo to Chrome' };
          return {};
        },
      },
      i18n: { getUILanguage: () => 'en' },
    });

    // Botones de la página que prenden el modo comentario
    window.comentaloDemo = {
      toggle: () => messageListeners.forEach((fn) => fn({ type: 'toggleMode' }, {}, () => {})),
    };
    document.querySelectorAll('[data-demo-toggle]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.preventDefault();
        window.comentaloDemo.toggle();
      })
    );

    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'c' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.composedPath()[0];
      if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
      if (document.querySelector('comentalo-root') && document.documentElement.classList.contains('comentalo-comment')) return;
      e.preventDefault();
      window.comentaloDemo.toggle();
    });

    const s = document.createElement('script');
    s.src = '/demo/content.js';
    s.onload = () => document.documentElement.classList.add('demo-ready');
    document.body.appendChild(s);
  }
})();
