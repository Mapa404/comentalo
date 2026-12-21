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
    const medir = (...a) => window.comentaloMedir && window.comentaloMedir(...a);
    const cuantos = (p) => ((p && p.threads) || []).reduce((n, t) => n + ((t.comments && t.comments.length) || 0), 0);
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
              if (k.startsWith('page:') && cuantos(v) > cuantos(store[k])) medir('demo_comentario');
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
    // La extensión se carga recién la primera vez que alguien la prueba, en el idioma elegido
    let loading = null;
    const load = () => {
      if (loading) return loading;
      const lang = typeof window.comentaloLang === 'function' ? window.comentaloLang() : 'en';
      store.settings = { ...(store.settings || {}), lang };
      persist();
      loading = new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = '/demo/content.js';
        s.onload = () => {
          document.documentElement.classList.add('demo-ready');
          setTimeout(resolve, 250);
        };
        document.body.appendChild(s);
      });
      return loading;
    };
    // Captura del elemento en la demo (la web no puede usar la captura de Chrome)
    let shotLib = null;
    const loadShotLib = () => shotLib || (shotLib = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = '/demo-vendor-modern-screenshot.js';
      s.onload = () => (window.modernScreenshot ? resolve(window.modernScreenshot) : reject(new Error('lib')));
      s.onerror = reject;
      document.head.appendChild(s);
    }));
    window.__comentaloDemoCapture = async (el) => {
      const lib = await loadShotLib();
      const r = el.getBoundingClientRect();
      const scale = Math.min(2, 1600 / Math.max(r.width, r.height, 1));
      return lib.domToJpeg(el, { scale, quality: 0.9, backgroundColor: '#F7F6F3', style: { margin: '0' }, filter: (n) => !(n.tagName && n.tagName.toLowerCase() === 'comentalo-root') });
    };
    const send = () => messageListeners.forEach((fn) => fn({ type: 'toggleMode' }, {}, () => {}));
    window.comentaloDemo = {
      toggle: (ubicacion) => {
        if (!loading) medir('probar_demo', { ubicacion: ubicacion || 'teclado' });
        return load().then(send);
      },
      loaded: () => !!loading,
    };
    document.querySelectorAll('[data-demo-toggle]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.preventDefault();
        window.comentaloDemo.toggle(b.dataset.demoToggle);
      })
    );

    window.addEventListener('keydown', (e) => {
      // ⌥C antes de cargar la extensión: la cargamos y prendemos el modo comentario
      if (!loading && e.code === 'KeyC' && e.altKey && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.repeat) {
        e.preventDefault();
        window.comentaloDemo.toggle();
        return;
      }
      if (e.key.toLowerCase() !== 'c' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.composedPath()[0];
      if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
      if (document.querySelector('comentalo-root') && document.documentElement.classList.contains('comentalo-comment')) return;
      e.preventDefault();
      window.comentaloDemo.toggle();
    });

  }
})();
