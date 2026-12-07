const $ = (id) => document.getElementById(id);

let currentData = null;

function setStatus(type, msg) {
  const el = $('status');
  el.className = 'status ' + type;
  el.textContent = msg;
  el.hidden = false;
}

function clearStatus() {
  $('status').hidden = true;
}

function getSelectedPlatforms() {
  return Array.from(document.querySelectorAll('.plat input[type=checkbox]:checked'))
    .map((el) => el.value);
}

function readFormPayload() {
  return {
    id: (currentData && currentData.id) || '',
    nombre: (currentData && currentData.nombre) || $('fTitle').value.trim(),
    foto: (currentData && currentData.foto) || '',
    categoria: $('fCat').value.trim(),
    titulo: $('fTitle').value.trim(),
    precio: parseFloat(String($('fPrice').value || '0').replace(',', '.')) || 0,
    descripcion: $('fDesc').value.trim(),
    etiquetas: $('fTags').value.trim(),
    appendTags: $('fAppendTags').checked
  };
}

function persistDraft() {
  if (!currentData) return;
  const payload = readFormPayload();
  const platforms = getSelectedPlatforms();
  chrome.storage.local.set({ lastProduct: payload, lastPlatforms: platforms });
}

function populateForm(data, filename) {
  currentData = {
    id: String(data.id || ''),
    nombre: String(data.nombre || data.titulo || 'Producto'),
    foto: String(data.foto || ''),
    categoria: String(data.categoria || ''),
    titulo: String(data.titulo || data.nombre || ''),
    precio: Number(data.precio) || 0,
    descripcion: String(data.descripcion || ''),
    etiquetas: String(data.etiquetas || ''),
    appendTags: data.appendTags !== false
  };

  $('metaName').textContent = currentData.nombre;
  $('metaFoto').textContent = currentData.foto ? '📷 ' + currentData.foto : '';
  $('fTitle').value = currentData.titulo;
  $('fPrice').value = currentData.precio ? currentData.precio.toFixed(2) : '';
  $('fCat').value = currentData.categoria;
  $('fDesc').value = currentData.descripcion;
  $('fTags').value = currentData.etiquetas;
  $('fAppendTags').checked = currentData.appendTags;

  $('dropTitle').textContent = filename ? '✅ ' + filename : '✅ Producto cargado';
  $('dropSub').textContent = 'Haz clic o arrastra otro JSON para cambiar de producto';
  $('prodForm').hidden = false;
  $('clearBtn').hidden = false;
  $('pasteBox').hidden = true;
  persistDraft();
}

function parseJsonText(raw, sourceLabel) {
  try {
    const obj = JSON.parse(String(raw || '').trim());
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      throw new Error('El archivo debe contener un objeto JSON de un producto.');
    }
    if (!obj.titulo && !obj.nombre && !obj.descripcion) {
      throw new Error('No parece un JSON de Kit Marketplace (falta título o descripción).');
    }
    populateForm(obj, sourceLabel);
    setStatus('ok', '✅ Producto listo. Elige plataformas y pulsa «Abrir y autorrellenar».');
  } catch (err) {
    setStatus('err', '❌ JSON no válido: ' + (err.message || err));
  }
}

function handleFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => parseJsonText(reader.result, file.name);
  reader.onerror = () => setStatus('err', '❌ No se pudo leer el archivo.');
  reader.readAsText(file, 'utf-8');
}

// Eventos de carga
$('fileInput').addEventListener('change', (e) => {
  handleFile(e.target.files && e.target.files[0]);
  e.target.value = '';
});

const dz = $('dropZone');
dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('over'); });
dz.addEventListener('dragleave', () => dz.classList.remove('over'));
dz.addEventListener('drop', (e) => {
  e.preventDefault();
  dz.classList.remove('over');
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  handleFile(f);
});

$('togglePaste').addEventListener('click', () => {
  $('pasteBox').hidden = !$('pasteBox').hidden;
  if (!$('pasteBox').hidden) $('pasteInput').focus();
});

$('applyPaste').addEventListener('click', () => {
  parseJsonText($('pasteInput').value, 'JSON pegado');
});

$('clearBtn').addEventListener('click', () => {
  currentData = null;
  chrome.storage.local.remove(['lastProduct']);
  $('prodForm').hidden = true;
  $('clearBtn').hidden = true;
  $('dropTitle').textContent = '📂 Cargar JSON del producto';
  $('dropSub').textContent = 'El archivo que descargas con «⬇️ JSON autorrelleno» en tu mini-app (o arrástralo aquí)';
  clearStatus();
});

// Guardar cambios en vivo
['fTitle', 'fPrice', 'fDesc', 'fTags', 'fAppendTags'].forEach((id) => {
  $(id).addEventListener('input', persistDraft);
  $(id).addEventListener('change', persistDraft);
});
document.querySelectorAll('.plat input[type=checkbox]').forEach((cb) => {
  cb.addEventListener('change', persistDraft);
});

// Botón principal: abrir pestañas y autorrellenar
$('openAllBtn').addEventListener('click', () => {
  const payload = readFormPayload();
  const platforms = getSelectedPlatforms();
  if (!payload.titulo) {
    setStatus('err', '❌ Escribe al menos un título antes de abrir.');
    return;
  }
  if (!platforms.length) {
    setStatus('err', '❌ Marca al menos una plataforma.');
    return;
  }
  persistDraft();
  setStatus('info', `⏳ Abriendo ${platforms.length} pestaña${platforms.length > 1 ? 's' : ''} y autorrellenando…`);
  chrome.runtime.sendMessage({ type: 'OPEN_AND_FILL', platforms, payload }, (res) => {
    if (chrome.runtime.lastError) {
      setStatus('err', '❌ ' + chrome.runtime.lastError.message);
      return;
    }
    if (res && res.ok) {
      setStatus('ok', `✅ ${res.opened} pestaña${res.opened > 1 ? 's' : ''} abierta${res.opened > 1 ? 's' : ''}. Sube tu foto, revisa y pulsa Publicar.`);
    } else {
      setStatus('err', '❌ ' + ((res && res.error) || 'No se pudieron abrir las pestañas.'));
    }
  });
});

// Rellenar solo pestaña actual
$('fillCurrentBtn').addEventListener('click', () => {
  const payload = readFormPayload();
  if (!payload.titulo) {
    setStatus('err', '❌ Carga primero un producto.');
    return;
  }
  persistDraft();
  setStatus('info', '⏳ Rellenando pestaña actual…');
  chrome.runtime.sendMessage({ type: 'FILL_CURRENT_TAB', payload }, (res) => {
    if (chrome.runtime.lastError) {
      setStatus('err', '❌ ' + chrome.runtime.lastError.message);
      return;
    }
    if (res && res.ok) {
      setStatus('ok', '✅ Autorrelleno lanzado en esta pestaña.');
    } else {
      setStatus('err', '❌ ' + ((res && res.error) || 'Abre una página de subida de Wallapop, Vinted, Milanuncios, Etsy o eBay.'));
    }
  });
});

// Restaurar último producto y plataformas guardadas
chrome.storage.local.get(['lastProduct', 'lastPlatforms'], (st) => {
  if (Array.isArray(st.lastPlatforms) && st.lastPlatforms.length) {
    document.querySelectorAll('.plat input[type=checkbox]').forEach((cb) => {
      cb.checked = st.lastPlatforms.includes(cb.value);
    });
  }
  if (st.lastProduct && typeof st.lastProduct === 'object') {
    populateForm(st.lastProduct, 'Último producto cargado');
  }
});
