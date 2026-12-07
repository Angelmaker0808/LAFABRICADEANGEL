(() => {
  if (window.__ESTUDIO_TERRA_AUTOFILL__) return;

  const MAX_TITLE = {
    wallapop: 50,
    vinted: 100,
    milanuncios: 80,
    etsy: 140,
    ebay: 80
  };

  function detectPlatform() {
    const h = location.hostname.toLowerCase();
    if (h.includes('wallapop')) return 'wallapop';
    if (h.includes('vinted')) return 'vinted';
    if (h.includes('milanuncios')) return 'milanuncios';
    if (h.includes('etsy')) return 'etsy';
    if (h.includes('ebay')) return 'ebay';
    return 'other';
  }

  // Recorre DOM normal + Shadow DOM (imprescindible para Wallapop web components)
  function queryAllDeep(selector, root = document) {
    const out = [];
    const visit = (node) => {
      if (!node || !node.querySelectorAll) return;
      try {
        node.querySelectorAll(selector).forEach((el) => out.push(el));
      } catch (_) {}
      const all = node.querySelectorAll('*');
      for (let i = 0; i < all.length; i++) {
        if (all[i].shadowRoot) visit(all[i].shadowRoot);
      }
    };
    visit(root);
    return out;
  }

  function isVisible(el) {
    if (!el || el.disabled || el.readOnly) return false;
    const type = (el.getAttribute('type') || '').toLowerCase();
    if (['hidden', 'checkbox', 'radio', 'file', 'submit', 'button'].includes(type)) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function getHintText(el) {
    const parts = [
      el.getAttribute('name'),
      el.getAttribute('id'),
      el.getAttribute('placeholder'),
      el.getAttribute('aria-label'),
      el.getAttribute('data-testid'),
      el.getAttribute('formcontrolname'),
      el.getAttribute('autocomplete')
    ];
    if (el.id) {
      try {
        const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        if (lbl) parts.push(lbl.textContent);
      } catch (_) {}
    }
    const parentLabel = el.closest && el.closest('label');
    if (parentLabel) parts.push(parentLabel.textContent);
    const parentField = el.closest && el.closest('[class*="field"],[class*="input"],[class*="Form"],[class*="group"]');
    if (parentField) {
      const l = parentField.querySelector('label,legend');
      if (l) parts.push(l.textContent);
    }
    return parts.filter(Boolean).join(' ').toLowerCase();
  }

  function findFirst(selectors, fallbackFn) {
    for (const sel of selectors) {
      const matches = queryAllDeep(sel).filter(isVisible);
      if (matches.length) return matches[0];
    }
    if (typeof fallbackFn === 'function') {
      return fallbackFn();
    }
    return null;
  }

  // Escribe el valor de forma compatible con React, Angular, Vue y Web Components
  function setNativeValue(el, value) {
    if (!el) return false;
    const strVal = String(value == null ? '' : value);
    try {
      el.focus();
    } catch (_) {}

    if (el.isContentEditable) {
      el.textContent = strVal;
      el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, data: strVal }));
      el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      return true;
    }

    const proto = el.tagName === 'TEXTAREA'
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && typeof desc.set === 'function') {
      desc.set.call(el, strVal);
    } else {
      el.value = strVal;
    }

    el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: strVal }));
    el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true, composed: true }));
    return true;
  }

  function formatPrice(n, plat) {
    const num = Number(n);
    if (!num || !isFinite(num) || num <= 0) return '';
    const rounded = Math.round(num * 100) / 100;
    const isInt = Math.abs(rounded - Math.round(rounded)) < 0.001;
    const base = isInt ? String(Math.round(rounded)) : rounded.toFixed(2);
    // Wallapop / Vinted / Milanuncios suelen aceptar punto o coma según input[type=number]
    return plat === 'vinted' ? base.replace('.', ',') : base;
  }

  const SITE_SELECTORS = {
    wallapop: {
      title: [
        'input[formcontrolname="title"]',
        'input[name="title"]',
        'input[id*="title" i]',
        'input[placeholder*="qué vendes" i]',
        'input[placeholder*="resumen" i]'
      ],
      desc: [
        'textarea[formcontrolname="description"]',
        'textarea[name="description"]',
        'textarea[id*="description" i]',
        'textarea[placeholder*="información" i]',
        'textarea'
      ],
      price: [
        'input[formcontrolname="sale_price"]',
        'input[formcontrolname="price"]',
        'input[name="sale_price"]',
        'input[name="price"]',
        'input[id*="price" i]',
        'input[placeholder*="precio" i]'
      ]
    },
    vinted: {
      title: [
        'input#title',
        'input[name="title"]',
        'input[data-testid*="title" i]'
      ],
      desc: [
        'textarea#description',
        'textarea[name="description"]',
        'textarea[data-testid*="description" i]'
      ],
      price: [
        'input#price',
        'input[name="price"]',
        'input[data-testid*="price" i]'
      ]
    },
    milanuncios: {
      title: [
        'input[name="title"]',
        'input[id*="title" i]',
        'input[placeholder*="título" i]',
        'input[aria-label*="título" i]'
      ],
      desc: [
        'textarea[name="description"]',
        'textarea[id*="description" i]',
        'textarea[placeholder*="descripción" i]',
        'textarea[aria-label*="descripción" i]',
        'textarea'
      ],
      price: [
        'input[name="price"]',
        'input[id*="price" i]',
        'input[placeholder*="precio" i]',
        'input[aria-label*="precio" i]'
      ]
    },
    etsy: {
      title: [
        'input[name="title"]',
        'textarea[name="title"]',
        'input#listing-title-input',
        'textarea#listing-title-input'
      ],
      desc: [
        'textarea[name="description"]',
        'textarea#listing-description-textarea'
      ],
      price: [
        'input[name="price"]',
        'input#listing-price-input',
        'input[data-testid*="price" i]'
      ]
    },
    ebay: {
      title: [
        'input[name="title"]',
        'input[id*="title" i]',
        'input[aria-label*="título" i]'
      ],
      desc: [
        'textarea[name="description"]',
        '[contenteditable="true"][aria-label*="descripción" i]',
        'textarea'
      ],
      price: [
        'input[name="price"]',
        'input[id*="price" i]',
        'input[aria-label*="precio" i]'
      ]
    }
  };

  function runFillOnce(payload) {
    const plat = detectPlatform();
    const cfg = SITE_SELECTORS[plat] || { title: [], desc: [], price: [] };
    const allInputs = queryAllDeep('input').filter(isVisible);
    const allTextareas = queryAllDeep('textarea,[contenteditable="true"]').filter(isVisible);

    const maxLen = MAX_TITLE[plat] || 80;
    const titleVal = String(payload.titulo || '').trim().slice(0, maxLen);
    let descVal = String(payload.descripcion || '').trim();
    if (payload.appendTags && payload.etiquetas) {
      const tags = String(payload.etiquetas).trim();
      if (tags && !descVal.includes(tags)) {
        descVal = descVal ? `${descVal}\n\n${tags}` : tags;
      }
    }
    const priceVal = formatPrice(payload.precio, plat);

    const titleEl = findFirst(cfg.title, () =>
      allInputs.find((el) => /t[ií]tulo|title|qu[eé] vendes|headline/.test(getHintText(el)))
    );
    const descEl = findFirst(cfg.desc, () =>
      allTextareas.find((el) => /descrip|cu[eé]ntanos|detalle|about/.test(getHintText(el))) || allTextareas[0] || null
    );
    const priceEl = findFirst(cfg.price, () =>
      allInputs.find((el) => el !== titleEl && /precio|price|importe|€|eur/.test(getHintText(el)))
    );

    const filled = { title: false, desc: false, price: false };
    if (titleEl && titleVal) filled.title = setNativeValue(titleEl, titleVal);
    if (descEl && descVal) filled.desc = setNativeValue(descEl, descVal);
    if (priceEl && priceVal) {
      // Si el input es type=number, usa siempre punto decimal
      const safePrice = (priceEl.getAttribute('type') || '').toLowerCase() === 'number'
        ? priceVal.replace(',', '.')
        : priceVal;
      filled.price = setNativeValue(priceEl, safePrice);
    }

    const count = (filled.title ? 1 : 0) + (filled.desc ? 1 : 0) + (filled.price ? 1 : 0);
    return { plat, filled, count, titleVal, descVal, priceVal };
  }

  function copyQuick(txt, btn, origLabel) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    navigator.clipboard.writeText(txt).then(() => {
      btn.textContent = '✓ Copiado';
      setTimeout(() => { btn.textContent = origLabel; }, 1400);
    }).catch(() => {});
  }

  function ensureHelperBar(payload, res) {
    const ID = 'et-mk-helper-bar';
    let bar = document.getElementById(ID);
    if (bar) bar.remove();

    bar = document.createElement('div');
    bar.id = ID;
    Object.assign(bar.style, {
      position: 'fixed',
      right: '16px',
      bottom: '16px',
      zIndex: '2147483647',
      background: '#0C1F19',
      color: '#FFFFFF',
      border: '1px solid #059669',
      borderRadius: '12px',
      padding: '10px 12px',
      boxShadow: '0 12px 32px rgba(0,0,0,.35)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: '12px',
      maxWidth: '330px',
      lineHeight: '1.35'
    });

    const top = document.createElement('div');
    Object.assign(top.style, { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' });

    const titleSpan = document.createElement('strong');
    titleSpan.style.color = '#BEF264';
    titleSpan.textContent = res.count === 3
      ? '✅ Estudio Terra · 3/3 rellenado'
      : `✨ Estudio Terra · ${res.count}/3 campos`;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'rgba(255,255,255,.12)', color: '#fff', border: 'none',
      borderRadius: '6px', padding: '2px 7px', cursor: 'pointer', fontWeight: '700'
    });
    closeBtn.addEventListener('click', () => bar.remove());

    top.appendChild(titleSpan);
    top.appendChild(closeBtn);
    bar.appendChild(top);

    const sub = document.createElement('div');
    sub.style.fontSize = '11px';
    sub.style.color = '#CFE2D9';
    sub.style.marginBottom = '8px';
    const missing = [];
    if (!res.filled.title) missing.push('título');
    if (!res.filled.desc) missing.push('descripción');
    if (!res.filled.price) missing.push('precio');
    const fotoInfo = payload.foto ? ` · Foto: ${payload.foto}` : '';
    sub.textContent = missing.length
      ? `Falta: ${missing.join(', ')} (si aún eliges categoría, pulsa Re-rellenar después)${fotoInfo}`
      : `Revisa, sube tu foto y pulsa Publicar a mano${fotoInfo}`;
    bar.appendChild(sub);

    const row = document.createElement('div');
    Object.assign(row.style, { display: 'flex', flexWrap: 'wrap', gap: '5px' });

    const mkBtn = (label, primary, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      Object.assign(b.style, {
        background: primary ? '#059669' : 'rgba(255,255,255,.12)',
        color: '#fff',
        border: 'none',
        borderRadius: '7px',
        padding: '5px 8px',
        fontSize: '11px',
        fontWeight: '700',
        cursor: 'pointer'
      });
      b.addEventListener('click', () => onClick(b));
      return b;
    };

    row.appendChild(mkBtn('🔄 Re-rellenar', true, () => {
      const r2 = runFillOnce(payload);
      ensureHelperBar(payload, r2);
    }));
    row.appendChild(mkBtn('📋 Título', false, (b) => copyQuick(res.titleVal, b, '📋 Título')));
    row.appendChild(mkBtn('📋 Desc', false, (b) => copyQuick(res.descVal, b, '📋 Desc')));
    if (res.priceVal) {
      row.appendChild(mkBtn('📋 Precio', false, (b) => copyQuick(res.priceVal, b, '📋 Precio')));
    }
    bar.appendChild(row);
    document.body.appendChild(bar);
  }

  let retryTimer = null;
  function startAutofill(payload) {
    if (retryTimer) clearInterval(retryTimer);
    let attempts = 0;
    const maxAttempts = 8;

    const tick = () => {
      attempts++;
      const res = runFillOnce(payload);
      ensureHelperBar(payload, res);
      if (res.count === 3 || attempts >= maxAttempts) {
        clearInterval(retryTimer);
        retryTimer = null;
      }
    };

    tick();
    retryTimer = setInterval(tick, 1200);
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === 'RUN_AUTOFILL' && msg.payload) {
      startAutofill(msg.payload);
      sendResponse({ ok: true });
    }
    return false;
  });

  window.__ESTUDIO_TERRA_AUTOFILL__ = true;
})();
