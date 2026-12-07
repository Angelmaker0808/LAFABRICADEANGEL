const PLATFORM_URLS = {
  wallapop: 'https://es.wallapop.com/app/catalog/upload',
  vinted: 'https://www.vinted.es/items/new',
  milanuncios: 'https://www.milanuncios.com/publicar-anuncios-gratis/',
  etsy: 'https://www.etsy.com/your/shops/me/tools/listings/create',
  ebay: 'https://www.ebay.es/sl/sell'
};

const ALLOWED_HOSTS = [
  'es.wallapop.com',
  'www.vinted.es',
  'www.milanuncios.com',
  'www.etsy.com',
  'www.ebay.es'
];

// Mapa tabId -> payload pendiente de inyectar cuando la pestaña termine de cargar
const pendingFills = new Map();

function isAllowedUrl(urlStr) {
  try {
    const u = new URL(urlStr || '');
    return u.protocol === 'https:' && ALLOWED_HOSTS.includes(u.hostname);
  } catch (_) {
    return false;
  }
}

async function injectFill(tabId, payload) {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content.js']
  });
  await chrome.tabs.sendMessage(tabId, { type: 'RUN_AUTOFILL', payload });
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete') return;
  const pending = pendingFills.get(tabId);
  if (!pending) return;
  if (!isAllowedUrl(tab && tab.url)) return;

  pendingFills.delete(tabId);
  // Pequeña espera para hidratación inicial de SPA (React/Angular/Stencil)
  setTimeout(() => {
    injectFill(tabId, pending).catch(() => {});
  }, 900);
});

chrome.tabs.onRemoved.addListener((tabId) => {
  pendingFills.delete(tabId);
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || !msg.type) return false;

  if (msg.type === 'OPEN_AND_FILL') {
    const list = (Array.isArray(msg.platforms) ? msg.platforms : [])
      .filter((k) => Boolean(PLATFORM_URLS[k]));
    if (!list.length) {
      sendResponse({ ok: false, error: 'No hay plataformas válidas seleccionadas.' });
      return false;
    }

    (async () => {
      let opened = 0;
      for (let i = 0; i < list.length; i++) {
        const key = list[i];
        const tab = await chrome.tabs.create({
          url: PLATFORM_URLS[key],
          active: i === 0
        });
        if (tab && tab.id) {
          pendingFills.set(tab.id, msg.payload);
          opened++;
        }
        // Pausa breve entre pestañas para no saturar PCs con poca RAM
        if (i < list.length - 1) {
          await new Promise((r) => setTimeout(r, 600));
        }
      }
      sendResponse({ ok: true, opened });
    })().catch((err) => {
      sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
    });
    return true;
  }

  if (msg.type === 'FILL_CURRENT_TAB') {
    (async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) {
        sendResponse({ ok: false, error: 'No se encontró ninguna pestaña activa.' });
        return;
      }
      if (!isAllowedUrl(tab.url)) {
        sendResponse({
          ok: false,
          error: 'Esta pestaña no es Wallapop, Vinted, Milanuncios, Etsy ni eBay.'
        });
        return;
      }
      await injectFill(tab.id, msg.payload);
      sendResponse({ ok: true });
    })().catch((err) => {
      sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
    });
    return true;
  }

  return false;
});
