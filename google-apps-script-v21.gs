/* ============================================================================
   GESTOR DE TIENDA 3D · Google Apps Script v21 (visual y 100 % autogestionable)
   ----------------------------------------------------------------------------
   NOVEDADES SOBRE TU v20 (mantiene TODAS tus funciones anteriores):
   1) Panel lateral visual con botones grandes (menú > "🎛️ Abrir panel visual")
   2) Hojas nuevas SIN borrar tus datos actuales ("✨ Crear hojas que falten"):
      - Dashboard  : KPIs en vivo (pedidos, pendientes, facturación, stock bajo)
      - InicioWeb  : nombre de marca, correo, anuncios, títulos de portada y
                     desplegables para elegir los 3 "Más pedidos" y los 3 de Navidad
      - Packs      : crea y edita packs con desplegables de producto/talla y % dto
      - Guias      : blog/guías autogestionables desde la hoja
   3) Redondeo psicológico opcional en Config ("Exacto", ".50 / .90", ".90", "Entero")
   4) Descuento opcional de stock de filamento al marcar un pedido "En fabricación"
   5) Correos HTML renovados (paleta esmeralda/grafito a juego con tu web):
      - Sin el aviso contradictorio de gastos de envío (muestra Recogida GRATIS)
      - Muestra notas por producto y resalta 🎁 PARA REGALO
      - Enlace directo a seguimiento.html con código y correo pre-rellenados
      - Barra visual de progreso paso a paso en los correos de cambio de estado
      - Bloque PRODUCCIÓN en el correo del admin con soporte para packs
      - Factura PDF con la misma estética y datos dinámicos desde InicioWeb/Config
   6) lookupStatus devuelve también entrega y punto_recogida para seguimiento.html
   ============================================================================ */

const ADMIN_EMAIL = 'sesionesocus@gmail.com';
const SHEET_NAME = 'Pedidos';
const NOTIF_SHEET = 'Notificaciones';
const CLIENTES_SHEET = 'Clientes';
const FINANZAS_SHEET = 'Finanzas';
const PRODUCTOS_SHEET = 'Productos';
const CATEGORIAS_SHEET = 'Categorias';
const CONFIG_SHEET = 'Config';
const STOCK_SHEET = 'StockFilamento';
const PACKS_SHEET = 'Packs';
const INICIO_SHEET = 'InicioWeb';
const GUIAS_SHEET = 'Guias';
const DASH_SHEET = 'Dashboard';
const MAX = 5000;

const GITHUB_APPJS_PATH = 'miwebdeimpresion10/app.js';
const GITHUB_PACKSJS_PATH = 'miwebdeimpresion10/packs.js';

// Paleta de la tienda (Esmeralda + Lima + Grafito)
const THEME = {
  dark: '#0C1F19',
  dark2: '#14382C',
  primary: '#059669',
  primaryHi: '#047857',
  soft: '#E6F7F0',
  border: '#A7F3D0',
  lime: '#BEF264',
  bg: '#F4F7F5',
  ink: '#101916',
  muted: '#4E5E57'
};

const COL_PEDIDO = {
  FECHA: 1, CODIGO: 2, TIPO: 3, NOMBRE: 4, EMAIL: 5, TELEFONO: 6,
  DIRECCION: 7, ARTICULOS: 8, TOTAL: 9, NOTAS: 10, ESTADO: 11,
  METODO_PAGO: 12, ENTREGA: 13, PUNTO_RECOGIDA: 14
};
const HEADERS_PEDIDO = [
  'Fecha', 'Código', 'Tipo', 'Nombre', 'Email', 'Teléfono',
  'Dirección/Recogida', 'Artículos', 'Total', 'Notas', 'Estado',
  'Método pago', 'Entrega', 'Punto recogida'
];

// Valores por defecto (si existe la hoja InicioWeb, se leen de ahí automáticamente)
const EMPRESA_DEFAULT = {
  nombre: 'Estudio Terra',
  nif: 'TU_NIF_AQUI',
  direccion: 'TU_DIRECCION_AQUI',
  email: 'hola@estudioterra.com',
  web: 'lafabricadeangel.sesionesocus.workers.dev'
};

const ESTADOS = [
  'Reserva recibida',
  'Enlace de pago enviado',
  'Pago recibido',
  'En fabricación',
  'Enviado',
  'Entregado',
  'Cancelado'
];

const MENSAJES_ESTADO = {
  'Reserva recibida': 'Hemos recibido tu reserva. En 24-48 h revisaremos los detalles y te enviaremos los siguientes pasos.',
  'Enlace de pago enviado': 'Te hemos enviado el enlace de pago seguro. En cuanto lo completes, pondremos tu pieza en marcha.',
  'Pago recibido': '¡Pago confirmado! Gracias por confiar en nosotros. Tu pedido ya está en cola de fabricación.',
  'En fabricación': '¡Buenas noticias! Estamos imprimiendo tu pieza ahora mismo con mucho cuidado.',
  'Enviado': '¡Tu pedido está listo y en camino! Te avisaremos en cuanto puedas recogerlo.',
  'Entregado': '¡Tu pedido ha sido entregado! Esperamos que te encante. Si tienes cualquier duda, responde a este correo.',
  'Cancelado': 'Tu pedido ha sido cancelado. Si crees que es un error o quieres retomarlo, responde a este correo.'
};

const COLORES_ESTADO = {
  'Reserva recibida': { bg: '#FEF3C7', fg: '#92400E' },
  'Enlace de pago enviado': { bg: '#DBEAFE', fg: '#1E40AF' },
  'Pago recibido': { bg: '#D1FAE5', fg: '#065F46' },
  'En fabricación': { bg: '#FED7AA', fg: '#9A3412' },
  'Enviado': { bg: '#E0F2FE', fg: '#075985' },
  'Entregado': { bg: '#BBF7D0', fg: '#065F46' },
  'Cancelado': { bg: '#FEE2E2', fg: '#991B1B' }
};

const PROD_COL = {
  ID: 1, NOMBRE: 2, DESC: 3, CAT: 4, CAT2: 5, COLORES: 6, TALLAS: 7,
  FIL1: 8, GRAMOS1: 9, FIL2: 10, GRAMOS2: 11, FIL3: 12, GRAMOS3: 13, FIL4: 14, GRAMOS4: 15,
  MINUTOS: 16, DURACION: 17, MULT: 18,
  S_COSTE: 19, S_BASE: 20, S_IVA: 21, S_TOTAL: 22,
  M_COSTE: 23, M_BASE: 24, M_IVA: 25, M_TOTAL: 26,
  L_COSTE: 27, L_BASE: 28, L_IVA: 29, L_TOTAL: 30,
  BADGE: 31, DESTACADO: 32, PERSONALIZABLE: 33, ACTIVO: 34
};
const NUM_PROD_COLS = 34;

const PRODUCTOS_HEADERS = [
  'ID (auto)', 'Nombre', 'Descripción', 'Categoría', 'Categoría 2', 'Colores (coma)', 'Tallas (; con dims)',
  'Fil 1', 'g (;)', 'Fil 2', 'g (;)', 'Fil 3', 'g (;)', 'Fil 4', 'g (;)',
  'Minutos (;)', 'Duración (;)', 'Multiplicador (;)',
  '[S] Coste', '[S] Base', '[S] IVA', '[S] Total',
  '[M] Coste', '[M] Base', '[M] IVA', '[M] Total',
  '[L] Coste', '[L] Base', '[L] IVA', '[L] Total',
  'Badge', 'Destacado', 'Personalizable', 'Activo'
];

// --- UTILIDADES ---
function str(v) { return (v == null ? '' : String(v)).trim(); }
function num(x) { return parseFloat(String(x == null ? '' : x).replace(',', '.')) || 0; }
function r2(x) { return Math.round(x * 100) / 100; }
function splitSemis(raw) { const s = str(raw); return s ? s.split(';').map(x => x.trim()).filter(Boolean) : []; }
function splitCommas(raw) { const s = str(raw); return s ? s.split(',').map(x => x.trim()).filter(Boolean) : []; }
function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function escJs(s) {
  return String(s == null ? '' : s)
    .replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n');
}
function escJsDq(s) {
  return String(s == null ? '' : s)
    .replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}
function formatEur(n) {
  const val = (typeof n === 'number' && isFinite(n))
    ? n
    : (parseFloat(String(n || 0).replace(',', '.').replace(/[^\d.\-]/g, '')) || 0);
  return val.toFixed(2).replace('.', ',') + ' €';
}
function parseTotal(t) {
  if (typeof t === 'number' && isFinite(t)) return t;
  const n = parseFloat(String(t || 0).replace(',', '.').replace(/[^\d.\-]/g, ''));
  return isFinite(n) ? n : 0;
}
function parseDur(x) {
  if (x === '' || x == null) return 0;
  if (typeof x === 'number') return x;
  const s = String(x).trim().toLowerCase();
  const m = s.match(/^(\d+)\s*(?:h|:)\s*(\d+)?/);
  if (m) return parseInt(m[1], 10) * 60 + (parseInt(m[2], 10) || 0);
  return num(s);
}
function fmtDur(min) {
  if (!min) return '—';
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min';
}
function slugify(text) {
  const from = 'áàäâãéèëêíìïîóòöôõúùüûñç', to = 'aaaaaeeeeiiiiooooouuuunc';
  let s = '';
  const lower = String(text || '').toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    const c = lower[i], idx = from.indexOf(c);
    s += idx >= 0 ? to[idx] : c;
  }
  return s.replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
}
function splitTalla(t) {
  const s = str(t), i = s.indexOf(':');
  return i >= 0 ? { label: s.slice(0, i).trim(), dims: s.slice(i + 1).trim() } : { label: s, dims: '' };
}
function applyRounding(val, mode) {
  if (!val || val <= 0) return 0;
  const m = str(mode).toLowerCase();
  if (m === '.50 / .90' || m === 'psicologico') {
    const entero = Math.floor(val), dec = val - entero;
    if (dec <= 0.10 && entero >= 1) return r2(entero - 0.10);
    if (dec <= 0.50) return r2(entero + 0.50);
    return r2(entero + 0.90);
  }
  if (m === '.90') return r2(Math.floor(val) + 0.90);
  if (m === '.50') return r2(Math.ceil(val * 2) / 2);
  if (m === 'entero') return Math.max(1, Math.ceil(val));
  return r2(val);
}

function hasUI() { try { SpreadsheetApp.getUi(); return true; } catch (e) { return false; } }
function showAlert(title, msg) {
  if (hasUI()) { try { SpreadsheetApp.getUi().alert(title, msg, SpreadsheetApp.getUi().ButtonSet.OK); } catch (e) {} }
  Logger.log(title + ' :: ' + msg);
}
function askConfirm(title, msg) {
  if (!hasUI()) return false;
  try { return SpreadsheetApp.getUi().alert(title, msg, SpreadsheetApp.getUi().ButtonSet.YES_NO) === SpreadsheetApp.getUi().Button.YES; } catch (e) { return false; }
}

// Lee datos de empresa y textos desde la hoja InicioWeb (si existe)
function getInicioMap() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(INICIO_SHEET);
  const map = {};
  if (!sh) return map;
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const k = str(rows[i][0]);
    if (k) map[k] = str(rows[i][1]);
  }
  return map;
}
function getEmpresa() {
  const m = getInicioMap();
  return {
    nombre: m['marca_nombre'] || EMPRESA_DEFAULT.nombre,
    nif: m['marca_nif'] || EMPRESA_DEFAULT.nif,
    direccion: m['marca_direccion'] || EMPRESA_DEFAULT.direccion,
    email: m['marca_email'] || EMPRESA_DEFAULT.email,
    web: (m['marca_web'] || EMPRESA_DEFAULT.web).replace(/^https?:\/\//, '').replace(/\/$/, '')
  };
}
function getConfigParams() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = ss.getSheetByName(CONFIG_SHEET);
  const out = { costoHora: 5, embalaje: 0.30, bufferIRPF: 0.20, ivaRate: 0.21, redondeo: 'Exacto', stockAlerta: 250 };
  if (!cfg) return out;
  const rows = cfg.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const k = str(rows[i][0]).toLowerCase(), v = rows[i][1];
    if (k.includes('hora')) out.costoHora = num(v) || 5;
    else if (k.includes('embalaje')) out.embalaje = num(v);
    else if (k.includes('irpf')) out.bufferIRPF = num(v);
    else if (k.includes('iva')) out.ivaRate = num(v);
    else if (k.includes('redondeo')) out.redondeo = str(v) || 'Exacto';
    else if (k.includes('alerta') || k.includes('stock')) out.stockAlerta = num(v) || 250;
  }
  return out;
}

// --- MENÚ Y PANEL LATERAL VISUAL ---
function onOpen() {
  const emp = getEmpresa();
  SpreadsheetApp.getUi()
    .createMenu('⚡ ' + emp.nombre)
    .addItem('🎛️ Abrir panel visual', 'abrirPanel')
    .addSeparator()
    .addItem('🚀 Publicar TODO a la web', 'sincronizarTodo')
    .addItem('📦 Publicar productos y categorías', 'sincronizarProductos')
    .addItem('🎁 Publicar packs', 'sincronizarPacks')
    .addItem('🏠 Publicar inicio, textos y guías', 'sincronizarInicioYGuias')
    .addSeparator()
    .addItem('🔄 Recalcular precios', 'recalcAllProducts')
    .addItem('🆔 Generar IDs faltantes', 'generarIds')
    .addItem('📊 Actualizar Dashboard', 'actualizarDashboard')
    .addItem('👥 Actualizar clientes', 'crearClientes')
    .addItem('💰 Actualizar finanzas', 'crearFinanzas')
    .addSeparator()
    .addItem('✨ Crear hojas nuevas (sin borrar datos)', 'actualizarHojasSinBorrar')
    .addItem('⚙️ Configurar hoja Pedidos', 'configurarHoja')
    .addItem('🧪 Test conexión GitHub', 'testGitHub')
    .addToUi();
}

function abrirPanel() {
  const emp = getEmpresa();
  const stats = getQuickStats();
  const html = HtmlService.createHtmlOutput(`
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font:13px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:${THEME.bg};color:${THEME.ink};padding:12px}
  .hd{background:linear-gradient(135deg,${THEME.dark},${THEME.dark2});color:#fff;padding:16px 14px;border-radius:10px;margin-bottom:12px}
  .hd small{color:${THEME.lime};font-size:10px;letter-spacing:1.4px;text-transform:uppercase;font-weight:700}
  .hd h1{font:600 18px Georgia,serif;margin-top:2px}
  .kpis{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
  .kpi{background:#fff;border:1px solid #DAE3DE;border-radius:8px;padding:10px}
  .kpi b{display:block;font-size:18px;color:${THEME.primaryHi}}
  .kpi.warn b{color:#B45309}
  .kpi span{font-size:11px;color:${THEME.muted}}
  .sec{font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${THEME.muted};margin:12px 0 6px 2px}
  button{width:100%;display:flex;align-items:center;gap:8px;padding:10px 12px;margin-bottom:6px;border-radius:8px;border:1px solid #DAE3DE;background:#fff;color:${THEME.ink};font:600 12.5px inherit;cursor:pointer;text-align:left;transition:.15s}
  button:hover{border-color:${THEME.primary};background:${THEME.soft}}
  button.pri{background:${THEME.primary};color:#fff;border-color:${THEME.primary};justify-content:center;padding:12px;font-size:13px}
  button.pri:hover{background:${THEME.primaryHi}}
  button:disabled{opacity:.55;cursor:wait}
  .row2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  .row2 button{justify-content:center;font-size:11.5px;padding:8px 6px}
  #st{margin-top:8px;padding:9px 10px;border-radius:8px;font-size:12px;display:none}
  #st.ok{display:block;background:#D1FAE5;color:#065F46;border:1px solid #6EE7B7}
  #st.err{display:block;background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5}
  #st.wait{display:block;background:#E0F2FE;color:#075985;border:1px solid #7DD3FC}
</style></head><body>
  <div class="hd"><small>Panel v21 · Autogestión</small><h1>${escHtml(emp.nombre)}</h1></div>
  <div class="kpis">
    <div class="kpi"><b>${stats.pendientes}</b><span>Pedidos activos</span></div>
    <div class="kpi"><b>${escHtml(formatEur(stats.totalMes))}</b><span>Este mes</span></div>
    <div class="kpi"><b>${stats.prodsActivos}</b><span>Productos activos</span></div>
    <div class="kpi${stats.stockBajo > 0 ? ' warn' : ''}"><b>${stats.stockBajo}</b><span>Filamentos bajos</span></div>
  </div>
  <div id="st"></div>

  <div class="sec">Publicar en la web</div>
  <button class="pri" onclick="run('panelSyncTodo',this)">🚀 Publicar TODO a la web</button>
  <button onclick="run('panelSyncProds',this)">📦 Solo productos y categorías</button>
  <button onclick="run('panelSyncPacks',this)">🎁 Solo packs</button>
  <button onclick="run('panelSyncInicio',this)">🏠 Solo inicio, textos y guías</button>

  <div class="sec">Catálogo y precios</div>
  <div class="row2">
    <button onclick="run('panelRecalc',this)">🔄 Recalcular</button>
    <button onclick="run('panelIds',this)">🆔 Generar IDs</button>
  </div>

  <div class="sec">Gestión e informes</div>
  <button onclick="run('panelDash',this)">📊 Actualizar Dashboard</button>
  <div class="row2">
    <button onclick="run('panelClientes',this)">👥 Clientes</button>
    <button onclick="run('panelFinanzas',this)">💰 Finanzas</button>
  </div>

  <div class="sec">Sistema (seguro, no borra datos)</div>
  <button onclick="run('panelUpgrade',this)">✨ Crear hojas que falten</button>
  <div class="row2">
    <button onclick="run('panelConfigPedidos',this)">⚙️ Pedidos</button>
    <button onclick="run('panelTestGH',this)">🧪 Test GitHub</button>
  </div>

  <script>
    function setSt(cls, msg){ const el=document.getElementById('st'); el.className=cls; el.textContent=msg; }
    function run(fn, btn){
      document.querySelectorAll('button').forEach(b=>b.disabled=true);
      setSt('wait','⏳ Ejecutando… espera unos segundos.');
      google.script.run
        .withSuccessHandler(res=>{
          document.querySelectorAll('button').forEach(b=>b.disabled=false);
          setSt('ok','✅ ' + (res || 'Hecho correctamente.'));
        })
        .withFailureHandler(err=>{
          document.querySelectorAll('button').forEach(b=>b.disabled=false);
          setSt('err','❌ ' + (err && err.message ? err.message : err));
        })[fn]();
    }
  </script>
</body></html>`).setTitle('Panel · ' + emp.nombre);
  SpreadsheetApp.getUi().showSidebar(html);
}

// Wrappers silenciosos para el panel lateral (sin popups bloqueantes)
function panelSyncTodo() { return sincronizarTodo_(true); }
function panelSyncProds() { return sincronizarProductos_(true); }
function panelSyncPacks() { return sincronizarPacks_(true); }
function panelSyncInicio() { return sincronizarInicioYGuias_(true); }
function panelRecalc() { return recalcAllProducts_(true); }
function panelIds() { return generarIds_(true); }
function panelDash() { actualizarDashboard(); return 'Dashboard actualizado.'; }
function panelClientes() { return crearClientes_(true); }
function panelFinanzas() { return crearFinanzas_(true); }
function panelUpgrade() { return actualizarHojasSinBorrar_(true); }
function panelConfigPedidos() { configurarHoja_(true); return 'Hoja Pedidos configurada (trigger único).'; }
function panelTestGH() { return testGitHub_(true); }

function getQuickStats() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = getConfigParams();
  let pendientes = 0, totalMes = 0, prodsActivos = 0, stockBajo = 0;
  const now = new Date();
  const ped = ss.getSheetByName(SHEET_NAME);
  if (ped && ped.getLastRow() > 1) {
    ped.getDataRange().getValues().slice(1).forEach(r => {
      const est = str(r[COL_PEDIDO.ESTADO - 1]);
      if (est && est !== 'Entregado' && est !== 'Cancelado') pendientes++;
      const f = r[COL_PEDIDO.FECHA - 1];
      if (f && est !== 'Cancelado') {
        const d = new Date(f);
        if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
          totalMes += parseTotal(r[COL_PEDIDO.TOTAL - 1]);
        }
      }
    });
  }
  const prod = ss.getSheetByName(PRODUCTOS_SHEET);
  if (prod && prod.getLastRow() > 1) {
    prod.getDataRange().getValues().slice(1).forEach(r => { if (r[PROD_COL.ACTIVO - 1] === true) prodsActivos++; });
  }
  const st = ss.getSheetByName(STOCK_SHEET);
  if (st && st.getLastRow() > 1) {
    st.getDataRange().getValues().slice(1).forEach(r => {
      if (str(r[0]) && num(r[3]) <= cfg.stockAlerta) stockBajo++;
    });
  }
  return { pendientes, totalMes, prodsActivos, stockBajo };
}

// --- WEB & SEGUIMIENTO ---
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    appendToSheet(data);
    notifyAdmin(data);
    notifyClient(data);
    return jsonResponse({ ok: true, codigo: data.codigo });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const cb = p.callback;
  if (p.action === 'status') {
    const res = lookupStatus(p.codigo || '', p.email || '');
    return cb ? jsonp(cb, res) : jsonResponse(res);
  }
  return cb ? jsonp(cb, { ok: true }) : jsonResponse({ ok: true });
}

function lookupStatus(codigo, email) {
  if (!codigo || !email) return { ok: false, error: 'Faltan datos' };
  const sh = getSheet();
  const rows = sh.getDataRange().getValues();
  const cUp = codigo.trim().toUpperCase(), eLow = email.trim().toLowerCase();
  for (let i = rows.length - 1; i >= 1; i--) {
    const r = rows[i];
    if (str(r[COL_PEDIDO.CODIGO - 1]).toUpperCase() === cUp &&
        str(r[COL_PEDIDO.EMAIL - 1]).toLowerCase() === eLow) {
      return {
        ok: true,
        codigo: r[COL_PEDIDO.CODIGO - 1],
        nombre: str(r[COL_PEDIDO.NOMBRE - 1]).split(' ')[0],
        estado: r[COL_PEDIDO.ESTADO - 1] || 'Reserva recibida',
        fecha: r[0] ? Utilities.formatDate(new Date(r[0]), Session.getScriptTimeZone(), 'dd/MM/yyyy') : '',
        total: r[COL_PEDIDO.TOTAL - 1] || '',
        direccion: str(r[COL_PEDIDO.DIRECCION - 1]),
        entrega: str(r[COL_PEDIDO.ENTREGA - 1]),
        punto_recogida: str(r[COL_PEDIDO.PUNTO_RECOGIDA - 1]),
        items: str(r[COL_PEDIDO.ARTICULOS - 1]).split('\n').filter(Boolean)
      };
    }
  }
  return { ok: false, error: 'No encontrado. Revisa el código y el email.' };
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); setupHeaders(sh); }
  return sh;
}

function setupHeaders(sh) {
  sh.getRange(1, 1, 1, HEADERS_PEDIDO.length).setValues([HEADERS_PEDIDO])
    .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF')
    .setFontSize(10).setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  [140,110,85,150,200,115,240,330,90,220,165,120,110,165].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.setRowHeight(1, 34);
}

function appendToSheet(d) {
  const sh = getSheet();
  const items = (d.items || []).map(i => {
    const parts = [`${i.qty || 1}× ${i.name}`];
    if (i.color) parts.push(`Color: ${i.color}`);
    if (i.size) parts.push(`Talla: ${i.size}`);
    if (i.notes) parts.push(`Notas: ${i.notes}`);
    return parts.join(' · ');
  }).join('\n');

  let tipo = 'Reserva';
  if (d.type === 'request') tipo = 'A medida';
  else if (d.type === 'contact') tipo = 'Contacto';
  else if ((d.items || []).some(i => i.files && i.files.length)) tipo = 'Generador';

  let dirText = '';
  if (d.entrega === 'recogida') {
    dirText = 'Recogida en: ' + (d.punto_recogida || 'Punto acordado');
  } else if (d.direccion && typeof d.direccion === 'object') {
    dirText = `${d.direccion.calle || ''}, ${d.direccion.cp || ''} ${d.direccion.ciudad || ''}`;
  } else {
    dirText = str(d.direccion);
  }

  sh.appendRow([
    new Date(), d.codigo || '—', tipo, d.nombre || '', d.email || '', d.telefono || '',
    dirText, items, parseTotal(d.total), d.notas || '', 'Reserva recibida',
    d.metodo_pago || '—', d.entrega || '—', d.punto_recogida || '—'
  ]);
  const lr = sh.getLastRow();
  sh.getRange(lr, COL_PEDIDO.TOTAL).setNumberFormat('#,##0.00" €"');
  sh.getRange(lr, COL_PEDIDO.NOTAS).setNumberFormat('@').setHorizontalAlignment('left');
}

// --- TRIGGERS Y EDICIÓN (sin doble popup) ---
function borrarTriggersDuplicados() {
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === 'onEdit') ScriptApp.deleteTrigger(t);
  });
}

function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const sh = e.range.getSheet();
    const row = e.range.getRow(), col = e.range.getColumn();
    if (row < 2) return;

    if (sh.getName() === SHEET_NAME && col === COL_PEDIDO.ESTADO) {
      const nuevo = str(e.value), anterior = str(e.oldValue);
      if (!nuevo || nuevo === anterior) return;
      if (ESTADOS.indexOf(nuevo) === -1) { e.range.setNote('⚠️ Estado no válido.'); return; }

      const r = sh.getRange(row, 1, 1, HEADERS_PEDIDO.length).getValues()[0];
      const email = str(r[COL_PEDIDO.EMAIL - 1]);
      const nombre = str(r[COL_PEDIDO.NOMBRE - 1]);
      const codigo = str(r[COL_PEDIDO.CODIGO - 1]);
      const entrega = str(r[COL_PEDIDO.ENTREGA - 1]);
      const punto = str(r[COL_PEDIDO.PUNTO_RECOGIDA - 1]);
      if (!email || !hasUI()) return;

      const emp = getEmpresa();
      const ui = SpreadsheetApp.getUi();
      const resp = ui.alert(
        '📧 Avisar al cliente',
        `Pedido: ${codigo}\nNuevo estado: ${nuevo}\nCliente: ${nombre} (${email})\n\n¿Enviar correo de actualización ahora?`,
        ui.ButtonSet.YES_NO
      );

      if (resp === ui.Button.YES) {
        MailApp.sendEmail({
          to: email,
          subject: `${codigo} · ${nuevo} — ${emp.nombre}`,
          htmlBody: emailEstado({ codigo, nombre, email, estado: nuevo, entrega, punto_recogida: punto }),
          name: emp.nombre
        });
        registrarNotificacion(codigo, email, nuevo, 'estado', 'OK', 'Envío confirmado');
        e.range.setNote('📧 Correo enviado · ' + new Date().toLocaleString('es-ES'));
      } else {
        registrarNotificacion(codigo, email, nuevo, 'estado', 'NO', 'Usuario decidió no enviar');
      }
      return;
    }

    if (sh.getName() === PRODUCTOS_SHEET) {
      recalcProductRow(sh, row);
    }
  } catch (err) {
    Logger.log('onEdit: ' + err);
  }
}

function registrarNotificacion(codigo, email, estado, tipo, resultado, detalle) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NOTIF_SHEET);
  if (!sh) {
    sh = ss.insertSheet(NOTIF_SHEET);
    sh.appendRow(['Fecha', 'Código', 'Email', 'Estado', 'Tipo', 'Resultado', 'Detalle']);
    sh.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  sh.appendRow([new Date(), codigo, email, estado, tipo, resultado, detalle || '']);
}

// --- GITHUB ---
function getGitHubConfig() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('GITHUB_TOKEN');
  const owner = props.getProperty('GITHUB_OWNER');
  const repo = props.getProperty('GITHUB_REPO');
  const branch = props.getProperty('GITHUB_BRANCH') || 'main';
  if (!token || !owner || !repo) throw new Error('Falta configurar GITHUB_TOKEN, GITHUB_OWNER o GITHUB_REPO en Propiedades del script.');
  return { token, owner, repo, branch };
}
function getGitHubFile(path) {
  const cfg = getGitHubConfig();
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}?ref=${cfg.branch}`;
  const resp = UrlFetchApp.fetch(url, {
    headers: { 'Authorization': 'token ' + cfg.token, 'Accept': 'application/vnd.github.v3+json' },
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) throw new Error('GitHub GET ' + path + ' → ' + resp.getResponseCode());
  const data = JSON.parse(resp.getContentText());
  const content = Utilities.newBlob(Utilities.base64Decode(data.content.replace(/\s/g, ''))).getDataAsString();
  return { content, sha: data.sha };
}
function pushToGitHub(path, content, message) {
  const cfg = getGitHubConfig();
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`;
  const existing = getGitHubFile(path);
  const payload = {
    message,
    content: Utilities.base64Encode(content, Utilities.Charset.UTF_8),
    sha: existing.sha,
    branch: cfg.branch
  };
  const resp = UrlFetchApp.fetch(url, {
    method: 'PUT',
    headers: { 'Authorization': 'token ' + cfg.token, 'Accept': 'application/vnd.github.v3+json' },
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  const code = resp.getResponseCode();
  if (code !== 200 && code !== 201) throw new Error('GitHub PUT ' + path + ' → ' + code);
}

// --- CREAR / ACTUALIZAR HOJAS SIN BORRAR DATOS ---
function actualizarHojasSinBorrar() {
  const msg = actualizarHojasSinBorrar_(false);
  showAlert('✅ Hojas actualizadas', msg);
}
function actualizarHojasSinBorrar_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const creadas = [];

  // 1. Config: añade filas de Redondeo y Alerta Stock si no existen
  let cfg = ss.getSheetByName(CONFIG_SHEET);
  if (!cfg) {
    cfg = ss.insertSheet(CONFIG_SHEET);
    cfg.getRange('A1:C1').setValues([['Parámetro', 'Valor', 'Ayuda']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    cfg.getRange('A2:C7').setValues([
      ['Coste por hora de trabajo (€)', 5, 'Mano de obra/impresora por hora'],
      ['Embalaje por pieza (€)', 0.30, 'Bolsa, caja o etiqueta por unidad'],
      ['Buffer para IRPF (0.20 = 20%)', 0.20, 'Colchón fiscal'],
      ['IVA (0.21 = 21%)', 0.21, 'IVA aplicable'],
      ['Modo de redondeo de precios', '.50 / .90', 'Exacto · .50 / .90 · .90 · .50 · Entero'],
      ['Alerta stock bajo filamento (g)', 250, 'Avisa en el Dashboard si baja de esto']
    ]);
    cfg.setFrozenRows(1);
    cfg.setColumnWidth(1, 290).setColumnWidth(2, 130).setColumnWidth(3, 280);
    creadas.push(CONFIG_SHEET);
  } else {
    const keys = cfg.getRange(1, 1, Math.max(2, cfg.getLastRow()), 1).getValues().flat().map(x => str(x).toLowerCase());
    if (!keys.some(k => k.includes('redondeo'))) cfg.appendRow(['Modo de redondeo de precios', '.50 / .90', 'Exacto · .50 / .90 · .90 · .50 · Entero']);
    if (!keys.some(k => k.includes('alerta'))) cfg.appendRow(['Alerta stock bajo filamento (g)', 250, 'Avisa en el Dashboard si baja de esto']);
    cfg.getRange(1, 1, 1, Math.max(2, cfg.getLastColumn())).setBackground(THEME.dark).setFontColor('#FFFFFF').setFontWeight('bold');
  }
  // Desplegable de redondeo
  const cfgRows = cfg.getDataRange().getValues();
  for (let i = 1; i < cfgRows.length; i++) {
    if (str(cfgRows[i][0]).toLowerCase().includes('redondeo')) {
      const rRule = SpreadsheetApp.newDataValidation()
        .requireValueInList(['Exacto', '.50 / .90', '.90', '.50', 'Entero'], true).build();
      cfg.getRange(i + 1, 2).setDataValidation(rRule);
    }
  }

  // 2. Categorias y Stock (solo si faltan)
  let cat = ss.getSheetByName(CATEGORIAS_SHEET);
  if (!cat) {
    cat = ss.insertSheet(CATEGORIAS_SHEET);
    cat.getRange('A1:C1').setValues([['ID', 'Nombre', 'Activo']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    cat.getRange(2, 1, 5, 3).setValues([
      ['navidad', 'Navidad', true], ['decoracion', 'Decoración', true],
      ['llaveros', 'Llaveros', true], ['personalizable', 'Personalizable', true],
      ['miniaturas', 'Miniaturas', true]
    ]);
    cat.getRange(2, 3, 20, 1).insertCheckboxes();
    cat.setFrozenRows(1);
    creadas.push(CATEGORIAS_SHEET);
  } else {
    cat.getRange(1, 1, 1, 3).setBackground(THEME.dark).setFontColor('#FFFFFF').setFontWeight('bold');
  }

  let stock = ss.getSheetByName(STOCK_SHEET);
  if (!stock) {
    stock = ss.insertSheet(STOCK_SHEET);
    stock.getRange('A1:E1').setValues([['ID', 'Material', 'Color', 'Gramos disponibles', 'Precio por kg (€)']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    stock.setFrozenRows(1);
    stock.getRange('D2:D200').setNumberFormat('#,##0" g"');
    creadas.push(STOCK_SHEET);
  } else {
    stock.getRange(1, 1, 1, 5).setBackground(THEME.dark).setFontColor('#FFFFFF').setFontWeight('bold');
  }

  let prod = ss.getSheetByName(PRODUCTOS_SHEET);
  if (prod) {
    prod.getRange(1, 1, 1, NUM_PROD_COLS).setBackground(THEME.dark).setFontColor('#FFFFFF');
    // Checkboxes en Destacado, Personalizable y Activo sin borrar valores existentes
    const catRule = SpreadsheetApp.newDataValidation().requireValueInRange(cat.getRange('A2:A30'), true).setAllowInvalid(true).build();
    prod.getRange(2, PROD_COL.CAT, 500, 1).setDataValidation(catRule);
    prod.getRange(2, PROD_COL.CAT2, 500, 1).setDataValidation(catRule);
    const filRule = SpreadsheetApp.newDataValidation().requireValueInRange(stock.getRange('A2:A200'), true).setAllowInvalid(true).build();
    [PROD_COL.FIL1, PROD_COL.FIL2, PROD_COL.FIL3, PROD_COL.FIL4].forEach(c => prod.getRange(2, c, 500, 1).setDataValidation(filRule));
  }

  // 3. InicioWeb (textos, marca y desplegables de productos destacados)
  let ini = ss.getSheetByName(INICIO_SHEET);
  if (!ini) {
    ini = ss.insertSheet(INICIO_SHEET);
    ini.getRange('A1:C1').setValues([['Clave (no tocar)', 'Valor (edita aquí)', 'Dónde aparece']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    const filasIni = [
      ['marca_nombre', 'Estudio Terra', 'Logo, pie, correos y factura PDF'],
      ['marca_email', 'hola@estudioterra.com', 'Correo público de contacto y pie'],
      ['marca_nif', 'TU_NIF_AQUI', 'Factura simplificada PDF'],
      ['marca_direccion', 'TU_DIRECCION_AQUI', 'Factura PDF y pie de correos'],
      ['marca_web', 'lafabricadeangel.sesionesocus.workers.dev', 'Enlaces en correos'],
      ['anuncio_1_titulo', 'Envío gratis siempre', 'Barra superior · slide 1 (negrita)'],
      ['anuncio_1_texto', 'Recogida en tu punto de entrega', 'Barra superior · slide 1'],
      ['anuncio_2_titulo', 'Encarga antes del 15/12', 'Barra superior · slide 2 (negrita)'],
      ['anuncio_2_texto', 'Y llega a tiempo a Navidad', 'Barra superior · slide 2'],
      ['anuncio_3_titulo', 'Reserva sin pagar ahora', 'Barra superior · slide 3 (negrita)'],
      ['anuncio_3_texto', 'Te enviamos el enlace de pago al revisar tu pedido', 'Barra superior · slide 3'],
      ['hero_titulo', 'Impresión 3D | hecha para ti', 'Título portada (usa | para salto de línea)'],
      ['hero_subtitulo', 'Regalos y piezas únicas bajo demanda. Personaliza y reserva sin pagar ahora.', 'Subtítulo portada'],
      ['mas_pedidos_1', 'Cuenco-de-Papa-Noel', 'Desplegable · 1º en "Los más pedidos"'],
      ['mas_pedidos_2', 'Bola-de-Stich', 'Desplegable · 2º en "Los más pedidos"'],
      ['mas_pedidos_3', 'Casa-Navideña-Kit', 'Desplegable · 3º en "Los más pedidos"'],
      ['navidad_etiqueta', '🎄 Colección Navidad', 'Etiqueta bloque Navidad'],
      ['navidad_titulo', 'Regalos para esta Navidad', 'Título bloque Navidad'],
      ['navidad_subtitulo', 'Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.', 'Subtítulo bloque Navidad'],
      ['navidad_prod_1', '', 'Opcional · 1º en bloque Navidad (vacío = automático)'],
      ['navidad_prod_2', '', 'Opcional · 2º en bloque Navidad'],
      ['navidad_prod_3', '', 'Opcional · 3º en bloque Navidad'],
      ['inicio_cats', 'navidad, packs, decoracion, llaveros', 'Hasta 4 IDs de categoría en inicio']
    ];
    ini.getRange(2, 1, filasIni.length, 3).setValues(filasIni);
    ini.getRange(2, 1, filasIni.length, 1).setBackground('#F1F5F3').setFontColor('#4E5E57').setFontSize(9);
    ini.setFrozenRows(1);
    ini.setColumnWidth(1, 185).setColumnWidth(2, 340).setColumnWidth(3, 300);
    creadas.push(INICIO_SHEET);
  }
  if (prod) {
    const prodRule = SpreadsheetApp.newDataValidation().requireValueInRange(prod.getRange('A2:A500'), true).setAllowInvalid(true).build();
    const iniRows = ini.getDataRange().getValues();
    for (let i = 1; i < iniRows.length; i++) {
      const k = str(iniRows[i][0]);
      if (k.startsWith('mas_pedidos_') || k.startsWith('navidad_prod_')) {
        ini.getRange(i + 1, 2).setDataValidation(prodRule);
      }
    }
  }

  // 4. Packs (1 fila por pack con hasta 4 productos, desplegable + cantidad + talla fija)
  let pk = ss.getSheetByName(PACKS_SHEET);
  if (!pk) {
    pk = ss.insertSheet(PACKS_SHEET);
    const pkHeaders = [
      'ID pack', 'Nombre', 'Dto (%)', 'Descripción',
      'Prod 1', 'Cant 1', 'Talla 1',
      'Prod 2', 'Cant 2', 'Talla 2',
      'Prod 3', 'Cant 3', 'Talla 3',
      'Prod 4', 'Cant 4', 'Talla 4',
      'Activo'
    ];
    pk.getRange(1, 1, 1, pkHeaders.length).setValues([pkHeaders])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setHorizontalAlignment('center');
    pk.getRange(2, 1, 2, pkHeaders.length).setValues([
      ['pack-mesa-navidena', 'Pack Mesa Navideña', 10, 'Todo lo que necesitas para una mesa de Navidad con carácter, en un solo pedido y con descuento.',
        'Aro-para-Servilleta', 4, 'S', 'cuenco-de-caramelo', 1, 'S', 'Arbol-de-Navidad', 1, 'S', '', '', '', true],
      ['pack-bolas-navidad', 'Pack Bolas y Lazo', 15, 'Decora tu árbol con tres piezas divertidas y ahorra comprándolas juntas.',
        'Bola-de-Stich', 1, 'S', 'Bola-de-Snoopy', 1, 'S', 'Lazo-Navideño', 1, 'S', '', '', '', true]
    ]);
    pk.getRange(2, 17, 100, 1).insertCheckboxes();
    const tRule = SpreadsheetApp.newDataValidation().requireValueInList(['S', 'M', 'L', 'Único'], true).setAllowInvalid(true).build();
    [7, 10, 13, 16].forEach(c => pk.getRange(2, c, 100, 1).setDataValidation(tRule));
    pk.setFrozenRows(1);
    pk.setColumnWidth(1, 160).setColumnWidth(2, 180).setColumnWidth(3, 70).setColumnWidth(4, 250);
    [5, 8, 11, 14].forEach(c => pk.setColumnWidth(c, 165));
    [6, 7, 9, 10, 12, 13, 15, 16].forEach(c => pk.setColumnWidth(c, 58));
    creadas.push(PACKS_SHEET);
  }
  if (prod) {
    const prodRule = SpreadsheetApp.newDataValidation().requireValueInRange(prod.getRange('A2:A500'), true).setAllowInvalid(true).build();
    [5, 8, 11, 14].forEach(c => pk.getRange(2, c, 100, 1).setDataValidation(prodRule));
  }

  // 5. Guias (blog / guías autogestionables)
  let gui = ss.getSheetByName(GUIAS_SHEET);
  if (!gui) {
    gui = ss.insertSheet(GUIAS_SHEET);
    gui.getRange('A1:F1').setValues([['ID', 'Etiqueta', 'Título', 'Introducción', 'Puntos (separados por ;)', 'Activo']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    gui.getRange(2, 1, 4, 6).setValues([
      ['litofania', 'Litofanías', 'Cómo elegir la foto perfecta para tu litofanía',
        'Una litofanía convierte una foto en relieve que se ve al trasluz. El resultado depende mucho de la imagen de partida.',
        'Elige fotos con buen contraste entre luces y sombras.; Los retratos de cerca y con fondo sencillo funcionan mejor.; Evita fotos borrosas o muy oscuras.; Envíanos el archivo original, no una captura de WhatsApp.; Necesitará una luz detrás para lucir al máximo.', true],
      ['materiales', 'Materiales', 'Material y acabado: cómo elegir',
        'Cada material se comporta distinto. Si dudas, escríbelo en las notas y te recomendamos.',
        'PLA: el más habitual en decoración, rígido y con buen acabado.; PETG: más resistente a golpes y humedad para uso diario.; Resina: más detalle en miniaturas pequeñas, pero más frágil.; Los acabados mates disimulan mejor las líneas de capa.', true],
      ['cuidado', 'Cuidado', 'Cómo cuidar tus piezas impresas en 3D',
        'Con unos mínimos cuidados una pieza impresa dura años.',
        'Límpiala con un paño suave seco o ligeramente húmedo.; No uses lavavajillas ni agua caliente.; Mantenla lejos de radiadores y del sol directo prolongado.; Evita golpes o tirones en partes finas.', true],
      ['a-medida', 'A medida', 'Cómo preparar tu pedido a medida',
        'Cuanta más información nos des, más rápido y mejor te podemos proponer una pieza.',
        'Cuéntanos para qué la quieres y dónde va a estar.; Indica medidas aproximadas.; Adjunta fotos, bocetos o referencias.; Si lleva texto, escríbelo exactamente como lo quieres.; Dinos colores y presupuesto orientativo.', true]
    ]);
    gui.getRange(2, 6, 50, 1).insertCheckboxes();
    gui.setFrozenRows(1);
    gui.setColumnWidth(1, 110).setColumnWidth(2, 110).setColumnWidth(3, 240).setColumnWidth(4, 260).setColumnWidth(5, 360).setColumnWidth(6, 65);
    creadas.push(GUIAS_SHEET);
  }

  // 6. Dashboard visual
  actualizarDashboard();

  return creadas.length
    ? 'Creadas: ' + creadas.join(', ') + '. Tus datos anteriores siguen intactos.'
    : 'Todas las hojas ya existían. Desplegables, estilos y Dashboard actualizados.';
}

function actualizarDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(DASH_SHEET);
  if (!sh) sh = ss.insertSheet(DASH_SHEET, 0);
  sh.clear();
  sh.setHiddenGridlines(true);

  const emp = getEmpresa();
  const cfg = getConfigParams();
  const stats = getQuickStats();

  sh.setColumnWidth(1, 24);
  [180, 180, 180, 180].forEach((w, i) => sh.setColumnWidth(i + 2, w));

  // Banner superior
  sh.getRange('B2:E3').merge()
    .setValue(`⚡ ${emp.nombre}  ·  Panel de control`)
    .setBackground(THEME.dark).setFontColor('#FFFFFF').setFontFamily('Georgia')
    .setFontSize(18).setFontWeight('bold').setVerticalAlignment('middle').setHorizontalAlignment('left');
  sh.getRange('B4:E4').merge()
    .setValue('Actualizado: ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm') + '   ·   Abre el menú superior > "🎛️ Abrir panel visual" para publicar con 1 clic.')
    .setBackground(THEME.soft).setFontColor(THEME.primaryHi).setFontSize(9).setVerticalAlignment('middle');
  sh.setRowHeight(2, 26); sh.setRowHeight(3, 24); sh.setRowHeight(4, 24);

  // Tarjetas KPI
  const kpis = [
    ['PEDIDOS ACTIVOS', stats.pendientes, '#059669'],
    ['FACTURACIÓN MES', formatEur(stats.totalMes), '#047857'],
    ['PRODUCTOS ACTIVOS', stats.prodsActivos, '#0F172A'],
    ['FILAMENTOS BAJOS', stats.stockBajo, stats.stockBajo > 0 ? '#B45309' : '#059669']
  ];
  kpis.forEach(([lbl, val, color], i) => {
    const col = i + 2;
    sh.getRange(6, col).setValue(lbl).setFontSize(8).setFontWeight('bold').setFontColor(THEME.muted).setBackground('#FFFFFF').setHorizontalAlignment('center');
    sh.getRange(7, col).setValue(val).setFontSize(20).setFontWeight('bold').setFontColor(color).setBackground('#FFFFFF').setHorizontalAlignment('center');
    sh.getRange(6, col, 2, 1).setBorder(true, true, true, true, false, false, '#DAE3DE', SpreadsheetApp.BorderStyle.SOLID);
  });
  sh.setRowHeight(6, 22); sh.setRowHeight(7, 38);

  // Últimos pedidos pendientes
  sh.getRange('B9:E9').merge().setValue('📦 Pedidos pendientes de gestionar')
    .setFontWeight('bold').setFontSize(11).setBackground(THEME.dark2).setFontColor('#FFFFFF').setVerticalAlignment('middle');
  sh.getRange('B10:E10').setValues([['Código', 'Cliente', 'Estado', 'Total']])
    .setFontWeight('bold').setBackground(THEME.soft).setFontColor(THEME.ink).setFontSize(9);

  const ped = ss.getSheetByName(SHEET_NAME);
  let row = 11;
  if (ped && ped.getLastRow() > 1) {
    const pendientes = ped.getDataRange().getValues().slice(1)
      .filter(r => { const e = str(r[COL_PEDIDO.ESTADO - 1]); return e && e !== 'Entregado' && e !== 'Cancelado'; })
      .reverse().slice(0, 10);
    if (pendientes.length) {
      pendientes.forEach(r => {
        const est = str(r[COL_PEDIDO.ESTADO - 1]);
        const c = COLORES_ESTADO[est] || { bg: '#F3F4F6', fg: '#111' };
        sh.getRange(row, 2, 1, 4).setValues([[r[COL_PEDIDO.CODIGO - 1], r[COL_PEDIDO.NOMBRE - 1], est, parseTotal(r[COL_PEDIDO.TOTAL - 1])]]).setFontSize(9.5);
        sh.getRange(row, 4).setBackground(c.bg).setFontColor(c.fg).setFontWeight('bold').setHorizontalAlignment('center');
        sh.getRange(row, 5).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right');
        row++;
      });
    } else {
      sh.getRange(row, 2, 1, 4).merge().setValue('🎉 ¡Todo al día! No hay pedidos pendientes.').setFontColor(THEME.muted).setFontStyle('italic');
      row++;
    }
  }

  // Alertas de stock bajo
  row += 1;
  sh.getRange(row, 2, 1, 4).merge().setValue(`🧵 Filamentos con menos de ${cfg.stockAlerta} g`)
    .setFontWeight('bold').setFontSize(11).setBackground(THEME.dark2).setFontColor('#FFFFFF');
  row++;
  const st = ss.getSheetByName(STOCK_SHEET);
  let bajos = 0;
  if (st && st.getLastRow() > 1) {
    st.getDataRange().getValues().slice(1).forEach(r => {
      if (str(r[0]) && num(r[3]) <= cfg.stockAlerta) {
        sh.getRange(row, 2, 1, 4).setValues([[r[0], r[1], r[2], num(r[3]) + ' g']])
          .setBackground('#FEF3C7').setFontColor('#92400E').setFontSize(9.5);
        row++; bajos++;
      }
    });
  }
  if (!bajos) {
    sh.getRange(row, 2, 1, 4).merge().setValue('✅ Stock correcto en todos los filamentos.').setFontColor(THEME.primaryHi);
  }
}

// --- CÁLCULO DE PRODUCTOS (con redondeo psicológico opcional) ---
function recalcProductRow(sh, row) {
  const rowData = sh.getRange(row, 1, 1, NUM_PROD_COLS).getValues()[0];
  const id = str(rowData[PROD_COL.ID - 1]);
  if (!id) {
    [PROD_COL.S_COSTE, PROD_COL.S_BASE, PROD_COL.S_IVA, PROD_COL.S_TOTAL,
     PROD_COL.M_COSTE, PROD_COL.M_BASE, PROD_COL.M_IVA, PROD_COL.M_TOTAL,
     PROD_COL.L_COSTE, PROD_COL.L_BASE, PROD_COL.L_IVA, PROD_COL.L_TOTAL].forEach(c => sh.getRange(row, c).clearContent());
    return;
  }

  const cfg = getConfigParams();
  const stock = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STOCK_SHEET);
  const priceMap = {};
  if (stock) stock.getRange('A2:E200').getValues().forEach(r => { if (r[0]) priceMap[str(r[0])] = num(r[4]); });

  const tallasRaw = str(rowData[PROD_COL.TALLAS - 1]);
  const sizesLabels = tallasRaw ? splitSemis(tallasRaw) : ['Único'];
  const nSizes = Math.min(sizesLabels.length, 3);

  const fil1 = str(rowData[PROD_COL.FIL1 - 1]), fil2 = str(rowData[PROD_COL.FIL2 - 1]);
  const fil3 = str(rowData[PROD_COL.FIL3 - 1]), fil4 = str(rowData[PROD_COL.FIL4 - 1]);
  const grams1 = splitSemis(rowData[PROD_COL.GRAMOS1 - 1]), grams2 = splitSemis(rowData[PROD_COL.GRAMOS2 - 1]);
  const grams3 = splitSemis(rowData[PROD_COL.GRAMOS3 - 1]), grams4 = splitSemis(rowData[PROD_COL.GRAMOS4 - 1]);
  const mins = splitSemis(rowData[PROD_COL.MINUTOS - 1]);

  const mults = splitSemis(rowData[PROD_COL.MULT - 1]);
  const multS = num(mults[0]) || 2;
  const multM = num(mults[1]) || multS;
  const multL = num(mults[2]) || multS;
  const multsArr = [multS, multM, multL];

  const res = { S: {}, M: {}, L: {} };
  const keys = ['S', 'M', 'L'];

  for (let k = 0; k < nSizes; k++) {
    let matCost = 0;
    const g1 = k < grams1.length ? num(grams1[k]) : 0;
    const g2 = k < grams2.length ? num(grams2[k]) : 0;
    const g3 = k < grams3.length ? num(grams3[k]) : 0;
    const g4 = k < grams4.length ? num(grams4[k]) : 0;
    if (fil1 && g1 > 0 && priceMap[fil1]) matCost += g1 * priceMap[fil1] / 1000;
    if (fil2 && g2 > 0 && priceMap[fil2]) matCost += g2 * priceMap[fil2] / 1000;
    if (fil3 && g3 > 0 && priceMap[fil3]) matCost += g3 * priceMap[fil3] / 1000;
    if (fil4 && g4 > 0 && priceMap[fil4]) matCost += g4 * priceMap[fil4] / 1000;

    const min = k < mins.length ? num(mins[k]) : 0;
    const labourCost = (min / 60) * cfg.costoHora;
    const costeTotal = r2(matCost + labourCost + cfg.embalaje);

    const objetivoNeto = costeTotal * multsArr[k];
    const baseBruta = objetivoNeto / (1 - cfg.bufferIRPF);
    const totalBruto = baseBruta * (1 + cfg.ivaRate);
    const precioFinal = applyRounding(totalBruto, cfg.redondeo);
    const precioBase = r2(precioFinal / (1 + cfg.ivaRate));
    const ivaVal = r2(precioFinal - precioBase);

    res[keys[k]] = { coste: costeTotal, base: precioBase, iva: ivaVal, total: precioFinal };
  }

  sh.getRange(row, PROD_COL.S_COSTE, 1, 12).setValues([[
    res.S.coste || '', res.S.base || '', res.S.iva || '', res.S.total || '',
    res.M.coste || '', res.M.base || '', res.M.iva || '', res.M.total || '',
    res.L.coste || '', res.L.base || '', res.L.iva || '', res.L.total || ''
  ]]);
}

function recalcAllProducts() { showAlert('✅ Recalculados', recalcAllProducts_(false)); }
function recalcAllProducts_(silent) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PRODUCTOS_SHEET);
  if (!sh) throw new Error('No existe la hoja Productos.');
  const data = sh.getDataRange().getValues();
  let count = 0;
  for (let r = 1; r < data.length; r++) {
    const id = str(data[r][PROD_COL.ID - 1]);
    const nombre = str(data[r][PROD_COL.NOMBRE - 1]);
    if (!id && nombre) sh.getRange(r + 1, PROD_COL.ID).setValue(slugify(nombre));
    recalcProductRow(sh, r + 1);
    if (id || nombre) count++;
  }
  const cfg = getConfigParams();
  return `${count} productos recalculados (redondeo: ${cfg.redondeo}).`;
}

function generarIds() { showAlert('✅ IDs', generarIds_(false)); }
function generarIds_(silent) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PRODUCTOS_SHEET);
  if (!sh) throw new Error('No existe la hoja Productos.');
  const data = sh.getDataRange().getValues();
  let count = 0;
  for (let r = 1; r < data.length; r++) {
    if (!str(data[r][PROD_COL.ID - 1]) && str(data[r][PROD_COL.NOMBRE - 1])) {
      sh.getRange(r + 1, PROD_COL.ID).setValue(slugify(str(data[r][PROD_COL.NOMBRE - 1])));
      count++;
    }
  }
  return count + ' IDs generados.';
}

// --- SINCRONIZACIÓN A GITHUB (Productos, Packs, Inicio y Guías) ---
function sincronizarTodo() {
  if (!askConfirm('🚀 Publicar TODO', 'Se actualizarán productos, categorías, inicio, guías y packs en GitHub.\n\n¿Continuar?')) return;
  try { showAlert('✅ Publicado', sincronizarTodo_(true)); } catch (e) { showAlert('❌ Error', e.message); }
}
function sincronizarTodo_(silent) {
  const parts = [];
  const file = getGitHubFile(GITHUB_APPJS_PATH);
  let appJs = file.content;

  const prodRes = buildProductsAndCats_();
  appJs = replaceBlock(appJs, 'PRODUCTS', prodRes.jsProducts);
  appJs = replaceBlock(appJs, 'CATS', prodRes.jsCats);
  parts.push(`${prodRes.count} productos`);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName(INICIO_SHEET)) {
    appJs = replaceBlock(appJs, 'HOME', generateHomeJS_());
    parts.push('inicio/marca');
  }
  if (ss.getSheetByName(GUIAS_SHEET)) {
    const g = generateGuidesJS_();
    if (g.count > 0) {
      appJs = replaceBlock(appJs, 'GUIDES', g.js);
      parts.push(`${g.count} guías`);
    }
  }
  pushToGitHub(GITHUB_APPJS_PATH, appJs, 'Sync v21 · ' + parts.join(', ') + ' · ' + new Date().toLocaleString('es-ES'));

  if (ss.getSheetByName(PACKS_SHEET)) {
    const pkMsg = sincronizarPacks_(true);
    parts.push(pkMsg);
  }
  return 'Publicado: ' + parts.join(' · ');
}

function sincronizarProductos() {
  try {
    const r = buildProductsAndCats_();
    if (!askConfirm('📤 Publicar productos', `Productos activos a publicar: ${r.count}\n\n¿Continuar?`)) return;
    showAlert('✅ Sincronizado', sincronizarProductos_(true));
  } catch (e) { showAlert('❌ Error', e.message); }
}
function sincronizarProductos_(silent) {
  const r = buildProductsAndCats_();
  const file = getGitHubFile(GITHUB_APPJS_PATH);
  let appJs = replaceBlock(file.content, 'PRODUCTS', r.jsProducts);
  appJs = replaceBlock(appJs, 'CATS', r.jsCats);
  pushToGitHub(GITHUB_APPJS_PATH, appJs, `Sync productos (${r.count}) · ` + new Date().toLocaleString('es-ES'));
  return `${r.count} productos publicados (IDs nuevos: ${r.idsAuto}).`;
}

function sincronizarPacks() {
  try { showAlert('✅ Packs publicados', sincronizarPacks_(true)); } catch (e) { showAlert('❌ Error', e.message); }
}
function sincronizarPacks_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pk = ss.getSheetByName(PACKS_SHEET);
  if (!pk) throw new Error('No existe la hoja Packs. Pulsa "Crear hojas que falten" primero.');
  const rows = pk.getDataRange().getValues().slice(1);
  const packs = [];
  rows.forEach(r => {
    if (r[16] !== true) return;
    const nombre = str(r[1]);
    const id = str(r[0]) || slugify(nombre);
    if (!id || !nombre) return;
    const dto = Math.min(90, Math.max(0, num(r[2])));
    const desc = str(r[3]);
    const items = [];
    [[4, 5, 6], [7, 8, 9], [10, 11, 12], [13, 14, 15]].forEach(([ci, cc, ct]) => {
      const pid = str(r[ci]);
      if (!pid) return;
      const cant = Math.max(1, parseInt(r[cc], 10) || 1);
      const talla = str(r[ct]) || 'S';
      items.push(`      { id: '${escJs(pid)}', cantidad: ${cant}, talla: '${escJs(talla)}' }`);
    });
    if (!items.length) return;
    packs.push(
      `  {\n    id: '${escJs(id)}',\n    nombre: '${escJs(nombre)}',\n    descuento: ${dto},\n    productos: [\n${items.join(',\n')}\n    ],\n    descripcion: '${escJs(desc)}'\n  }`
    );
  });
  const js = `const PACKS_CONFIG = [\n${packs.join(',\n')}\n];`;
  const file = getGitHubFile(GITHUB_PACKSJS_PATH);
  const next = replaceBlock(file.content, 'PACKS', js);
  pushToGitHub(GITHUB_PACKSJS_PATH, next, `Sync packs (${packs.length}) · ` + new Date().toLocaleString('es-ES'));
  return `${packs.length} packs`;
}

function sincronizarInicioYGuias() {
  try { showAlert('✅ Inicio y guías publicados', sincronizarInicioYGuias_(true)); } catch (e) { showAlert('❌ Error', e.message); }
}
function sincronizarInicioYGuias_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const file = getGitHubFile(GITHUB_APPJS_PATH);
  let appJs = file.content;
  const done = [];
  if (ss.getSheetByName(INICIO_SHEET)) {
    appJs = replaceBlock(appJs, 'HOME', generateHomeJS_());
    done.push('inicio/marca');
  }
  if (ss.getSheetByName(GUIAS_SHEET)) {
    const g = generateGuidesJS_();
    if (g.count > 0) {
      appJs = replaceBlock(appJs, 'GUIDES', g.js);
      done.push(`${g.count} guías`);
    }
  }
  if (!done.length) throw new Error('Crea primero las hojas InicioWeb y Guias.');
  pushToGitHub(GITHUB_APPJS_PATH, appJs, 'Sync ' + done.join(' + ') + ' · ' + new Date().toLocaleString('es-ES'));
  return 'Actualizado: ' + done.join(' y ') + '.';
}

function generateHomeJS_() {
  const m = getInicioMap();
  const nombre = m['marca_nombre'] || EMPRESA_DEFAULT.nombre;
  const email = m['marca_email'] || EMPRESA_DEFAULT.email;
  const ann = [];
  for (let i = 1; i <= 3; i++) {
    const t = m[`anuncio_${i}_titulo`], x = m[`anuncio_${i}_texto`];
    if (t || x) ann.push(`['${escJs(t || '')}', '${escJs(x || '')}']`);
  }
  if (!ann.length) ann.push(`['Envío gratis siempre', 'Recogida en tu punto de entrega']`);
  const hero = [m['mas_pedidos_1'], m['mas_pedidos_2'], m['mas_pedidos_3']].filter(Boolean);
  const xmas = [m['navidad_prod_1'], m['navidad_prod_2'], m['navidad_prod_3']].filter(Boolean);
  const cats = splitCommas(m['inicio_cats'] || 'navidad, packs, decoracion, llaveros');
  const hTitle = (m['hero_titulo'] || 'Impresión 3D | hecha para ti').replace(/\s*\|\s*/g, '\n');
  const hLead = m['hero_subtitulo'] || 'Regalos y piezas únicas bajo demanda. Personaliza y reserva sin pagar ahora.';
  const xEye = m['navidad_etiqueta'] || '🎄 Colección Navidad';
  const xTitle = (m['navidad_titulo'] || 'Regalos para esta Navidad').replace(/\s*\|\s*/g, '\n');
  const xLead = m['navidad_subtitulo'] || 'Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.';

  return [
    `const SITE = { name: '${escJs(nombre)}', email: '${escJs(email)}',`,
    `  announce: [${ann.join(', ')}] };`,
    `const HERO = [${hero.map(x => `'${escJs(x)}'`).join(', ')}];`,
    `const XMAS_IDS = [${xmas.map(x => `'${escJs(x)}'`).join(', ')}];`,
    `const HOME_CATS = [${cats.map(x => `'${escJs(x)}'`).join(', ')}];`,
    `const HOME_TEXTS = {`,
    `  heroTitle: '${escJs(hTitle)}',`,
    `  heroLead: '${escJs(hLead)}',`,
    `  xmasEyebrow: '${escJs(xEye)}',`,
    `  xmasTitle: '${escJs(xTitle)}',`,
    `  xmasLead: '${escJs(xLead)}'`,
    `};`
  ].join('\n');
}

function generateGuidesJS_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GUIAS_SHEET);
  if (!sh) return { count: 0, js: '' };
  const rows = sh.getDataRange().getValues().slice(1);
  const lines = [];
  rows.forEach(r => {
    if (r[5] !== true) return;
    const title = str(r[2]);
    if (!title) return;
    const id = str(r[0]) || slugify(title);
    const tag = str(r[1]) || 'Guía';
    const intro = str(r[3]);
    const pts = splitSemis(r[4]).map(x => `'${escJs(x)}'`).join(', ');
    lines.push(`  { id: '${escJs(id)}', tag: '${escJs(tag)}', title: '${escJs(title)}', intro: '${escJs(intro)}',\n    points: [${pts}] }`);
  });
  return { count: lines.length, js: `const GUIDES = [\n${lines.join(',\n')}\n];` };
}

function buildProductsAndCats_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const prod = ss.getSheetByName(PRODUCTOS_SHEET);
  const cats = ss.getSheetByName(CATEGORIAS_SHEET);
  if (!prod || !cats) throw new Error('Faltan las hojas Productos o Categorias.');

  const data = prod.getDataRange().getValues();
  const catData = cats.getDataRange().getValues();
  const activeCats = [];
  for (let r = 1; r < catData.length; r++) {
    if (catData[r][2] === true && str(catData[r][0])) {
      activeCats.push({ id: str(catData[r][0]), name: str(catData[r][1]) || str(catData[r][0]) });
    }
  }

  let idsAuto = 0, count = 0;
  for (let r = 1; r < data.length; r++) {
    if (!str(data[r][PROD_COL.ID - 1]) && str(data[r][PROD_COL.NOMBRE - 1])) {
      const newId = slugify(str(data[r][PROD_COL.NOMBRE - 1]));
      prod.getRange(r + 1, PROD_COL.ID).setValue(newId);
      data[r][PROD_COL.ID - 1] = newId;
      idsAuto++;
    }
    if (data[r][PROD_COL.ACTIVO - 1] === true && str(data[r][PROD_COL.NOMBRE - 1])) count++;
  }
  if (count === 0) throw new Error('No hay productos marcados como Activo.');

  return { count, idsAuto, jsProducts: generateProductsJS(data), jsCats: generateCatsJS(activeCats) };
}

function replaceBlock(source, constName, newContent) {
  const startMarker = `// AUTO-${constName}-START`;
  const endMarker = `// AUTO-${constName}-END`;
  if (source.includes(startMarker) && source.includes(endMarker)) {
    const s = source.indexOf(startMarker);
    const e = source.indexOf(endMarker) + endMarker.length;
    return source.slice(0, s) + `${startMarker}\n${newContent}\n${endMarker}` + source.slice(e);
  }
  const startPattern = `const ${constName === 'PACKS' ? 'PACKS_CONFIG' : constName} = [`;
  const s = source.indexOf(startPattern);
  if (s === -1) return source;
  let depth = 0, i = s + startPattern.length - 1;
  for (; i < source.length; i++) {
    if (source[i] === '[') depth++;
    if (source[i] === ']') { depth--; if (depth === 0) break; }
  }
  return source.slice(0, s) + `${startMarker}\n${newContent}\n${endMarker}` + source.slice(i + 2);
}

function generateProductsJS(data) {
  const lines = [];
  for (let r = 1; r < data.length; r++) {
    const row = data[r];
    if (row[PROD_COL.ACTIVO - 1] !== true) continue;
    const id = str(row[PROD_COL.ID - 1]);
    const nombre = str(row[PROD_COL.NOMBRE - 1]);
    if (!id || !nombre) continue;

    const desc = str(row[PROD_COL.DESC - 1]);
    const cat = str(row[PROD_COL.CAT - 1]) || 'decoracion';
    const cat2 = str(row[PROD_COL.CAT2 - 1]);
    const coloresRaw = str(row[PROD_COL.COLORES - 1]);
    const tallasRaw = str(row[PROD_COL.TALLAS - 1]);
    const badge = str(row[PROD_COL.BADGE - 1]);
    const destacado = row[PROD_COL.DESTACADO - 1] === true || str(row[PROD_COL.DESTACADO - 1]).toUpperCase() === 'TRUE';
    const personalizable = row[PROD_COL.PERSONALIZABLE - 1] === true || str(row[PROD_COL.PERSONALIZABLE - 1]).toUpperCase() === 'TRUE';

    const preciosK = [
      parseFloat(row[PROD_COL.S_TOTAL - 1]) || 0,
      parseFloat(row[PROD_COL.M_TOTAL - 1]) || 0,
      parseFloat(row[PROD_COL.L_TOTAL - 1]) || 0
    ];
    const precioBase = preciosK[0] || preciosK[1] || preciosK[2] || 0;
    const sizeRaw = tallasRaw ? splitSemis(tallasRaw) : ['Único'];

    const opts = [];
    if (destacado) opts.push('featured: 1');
    if (badge) opts.push(`badge: "${escJsDq(badge)}"`);
    if (desc) opts.push(`desc: "${escJsDq(desc)}"`);
    if (personalizable) opts.push('personalizable: true');

    const coloresArr = coloresRaw ? splitCommas(coloresRaw) : ['Único'];
    opts.push(`colors: [${coloresArr.map(c => `"${escJsDq(c)}"`).join(', ')}]`);

    const sizesObj = sizeRaw.map((raw, k) => {
      const t = splitTalla(raw);
      const pk = preciosK[k] || 0;
      const delta = pk > 0 ? r2(pk - precioBase) : 0;
      return `{label:"${escJsDq(t.label)}",delta:${delta},dims:"${escJsDq(t.dims)}"}`;
    });
    opts.push(`sizes: [${sizesObj.join(', ')}]`);

    const catsArr = [cat];
    if (cat2) catsArr.push(cat2);
    if (catsArr.length > 1) opts.push(`cats: [${catsArr.map(c => `"${escJsDq(c)}"`).join(', ')}]`);

    lines.push(`  P('${escJs(id)}', '${escJs(nombre)}', ${precioBase}, '📦', '${escJs(cat)}', { ${opts.join(', ')} })`);
  }
  return `const PRODUCTS = [\n${lines.join(',\n')}\n];`;
}

function generateCatsJS(activeCats) {
  const lines = activeCats.map(c => `  { id: '${escJs(c.id)}', name: '${escJs(c.name)}', blurb: '' }`);
  return `const CATS = [\n${lines.join(',\n')}\n];`;
}

// --- CONFIGURACIÓN PEDIDOS ---
function configurarHoja() { configurarHoja_(false); }
function configurarHoja_(silent) {
  borrarTriggersDuplicados();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  setupHeaders(sh);
  sh.getRange(2, 1, MAX, HEADERS_PEDIDO.length).setNumberFormat('@');
  sh.getRange(2, COL_PEDIDO.FECHA, MAX, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  sh.getRange(2, COL_PEDIDO.TOTAL, MAX, 1).setNumberFormat('#,##0.00" €"');
  sh.getRange(2, COL_PEDIDO.NOTAS, MAX, 1).setNumberFormat('@').setHorizontalAlignment('left');

  const rule = SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build();
  const range = sh.getRange(2, COL_PEDIDO.ESTADO, MAX, 1);
  range.setDataValidation(rule);

  const existing = sh.getConditionalFormatRules().filter(r => !r.getRanges().some(rg => rg.getColumn() === COL_PEDIDO.ESTADO));
  const newRules = Object.entries(COLORES_ESTADO).map(([est, c]) =>
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(est).setBackground(c.bg).setFontColor(c.fg).setBold(true).setRanges([range]).build()
  );
  sh.setConditionalFormatRules(existing.concat(newRules));

  ScriptApp.newTrigger('onEdit').forSpreadsheet(ss).onEdit().create();
  if (!silent) showAlert('✅ Pedidos', 'Desplegable, colores y trigger único configurados.');
}

// --- CLIENTES Y FINANZAS ---
function crearClientes() { showAlert('✅ Clientes', crearClientes_(false)); }
function crearClientes_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const src = ss.getSheetByName(SHEET_NAME);
  if (!src) throw new Error('No existe la hoja Pedidos.');
  const data = src.getDataRange().getValues().slice(1);
  const map = {};
  data.forEach(r => {
    const email = str(r[COL_PEDIDO.EMAIL - 1]).toLowerCase();
    if (!email) return;
    const est = str(r[COL_PEDIDO.ESTADO - 1]);
    if (!map[email]) map[email] = { email, nombre: r[COL_PEDIDO.NOMBRE - 1], telefono: r[COL_PEDIDO.TELEFONO - 1], direccion: r[COL_PEDIDO.DIRECCION - 1], pedidos: 0, total: 0, ultimo: null };
    if (est !== 'Cancelado') {
      map[email].pedidos++;
      map[email].total += parseTotal(r[COL_PEDIDO.TOTAL - 1]);
    }
    const f = r[COL_PEDIDO.FECHA - 1];
    if (f && (!map[email].ultimo || new Date(f) > new Date(map[email].ultimo))) map[email].ultimo = f;
  });
  let sh = ss.getSheetByName(CLIENTES_SHEET);
  if (!sh) sh = ss.insertSheet(CLIENTES_SHEET);
  sh.clear();
  const h = ['Email', 'Nombre', 'Teléfono', 'Dirección/Punto', 'Nº pedidos', 'Total gastado', 'Último pedido'];
  sh.appendRow(h);
  sh.getRange(1, 1, 1, h.length).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  const rows = Object.values(map).sort((a, b) => b.total - a.total);
  rows.forEach(c => sh.appendRow([c.email, c.nombre, c.telefono, c.direccion, c.pedidos, c.total, c.ultimo || '']));
  if (rows.length) {
    sh.getRange(2, 6, rows.length, 1).setNumberFormat('#,##0.00" €"');
    sh.getRange(2, 7, rows.length, 1).setNumberFormat('dd/MM/yyyy');
  }
  return rows.length + ' clientes actualizados.';
}

function crearFinanzas() { showAlert('✅ Finanzas', crearFinanzas_(false)); }
function crearFinanzas_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const src = ss.getSheetByName(SHEET_NAME);
  if (!src) throw new Error('No existe la hoja Pedidos.');
  const cfg = getConfigParams();
  const data = src.getDataRange().getValues().slice(1);
  const map = {};
  data.forEach(r => {
    const f = r[COL_PEDIDO.FECHA - 1];
    if (!f || str(r[COL_PEDIDO.ESTADO - 1]) === 'Cancelado') return;
    const d = new Date(f);
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    if (!map[key]) map[key] = { key, pedidos: 0, total: 0 };
    map[key].pedidos++;
    map[key].total += parseTotal(r[COL_PEDIDO.TOTAL - 1]);
  });
  let sh = ss.getSheetByName(FINANZAS_SHEET);
  if (!sh) sh = ss.insertSheet(FINANZAS_SHEET);
  sh.clear();
  const h = ['Mes', 'Nº pedidos', 'Facturación', 'Base imponible', `IVA ${Math.round(cfg.ivaRate * 100)}%`, 'Trimestre'];
  sh.appendRow(h);
  sh.getRange(1, 1, 1, h.length).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  const keys = Object.values(map).sort((a, b) => a.key.localeCompare(b.key));
  keys.forEach(m => {
    const base = m.total / (1 + cfg.ivaRate);
    const iva = m.total - base;
    const [y, mo] = m.key.split('-');
    sh.appendRow([m.key, m.pedidos, m.total, base, iva, y + ' T' + Math.ceil(parseInt(mo, 10) / 3)]);
  });
  if (keys.length) sh.getRange(2, 3, keys.length, 3).setNumberFormat('#,##0.00" €"');
  return 'Finanzas actualizadas (' + keys.length + ' meses).';
}

// --- PRODUCCIÓN (solo correo admin · soporta también packs desde hoja Packs) ---
function expandPackItems_(items) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pk = ss.getSheetByName(PACKS_SHEET);
  const packMap = {};
  if (pk && pk.getLastRow() > 1) {
    pk.getDataRange().getValues().slice(1).forEach(r => {
      const pid = str(r[0]);
      if (!pid) return;
      const list = [];
      [[4, 5, 6], [7, 8, 9], [10, 11, 12], [13, 14, 15]].forEach(([ci, cc, ct]) => {
        if (str(r[ci])) list.push({ id: str(r[ci]), qty: Math.max(1, parseInt(r[cc], 10) || 1), size: str(r[ct]) || 'S' });
      });
      packMap[pid] = list;
    });
  }
  const out = [];
  (items || []).forEach(it => {
    const qty = Number(it.qty) || 1;
    const sub = packMap[str(it.id)];
    if (sub && sub.length) {
      sub.forEach(s => out.push({ id: s.id, name: `${s.id} (en ${it.name})`, size: s.size, qty: s.qty * qty }));
    } else {
      out.push(it);
    }
  });
  return out;
}

function bloqueProduccion(items) {
  try {
    if (!items || !items.length) return '';
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(PRODUCTOS_SHEET);
    if (!sh) return '';
    const data = sh.getDataRange().getValues();
    const byId = {}, byName = {};
    for (let r = 1; r < data.length; r++) {
      const id = str(data[r][PROD_COL.ID - 1]);
      const nm = str(data[r][PROD_COL.NOMBRE - 1]).toLowerCase();
      if (id) byId[id] = data[r];
      if (nm) byName[nm] = data[r];
    }
    const filName = {};
    const st = ss.getSheetByName(STOCK_SHEET);
    if (st) st.getRange('A2:C200').getValues().forEach(r => { if (r[0]) filName[str(r[0])] = (str(r[1]) + ' ' + str(r[2])).trim(); });

    const FILS = [[PROD_COL.FIL1, PROD_COL.GRAMOS1], [PROD_COL.FIL2, PROD_COL.GRAMOS2], [PROD_COL.FIL3, PROD_COL.GRAMOS3], [PROD_COL.FIL4, PROD_COL.GRAMOS4]];
    let totalMin = 0;
    const totalFil = {};
    let html = '';

    expandPackItems_(items).forEach(it => {
      const row = byId[str(it.id)] || byName[str(it.name).toLowerCase()];
      const qty = Number(it.qty) || 1;
      if (!row) {
        html += `<p style="margin:6px 0;font-size:12px;color:#4E5E57">• ${escHtml(it.name)}: no encontrado en Productos</p>`;
        return;
      }
      const tallasRaw = str(row[PROD_COL.TALLAS - 1]);
      const labels = (tallasRaw ? splitSemis(tallasRaw) : ['Único']).map(t => splitTalla(t).label);
      let k = labels.indexOf(str(it.size)); if (k < 0) k = 0;

      const durs = splitSemis(row[PROD_COL.DURACION - 1]);
      const dur = k < durs.length ? parseDur(durs[k]) : 0;
      totalMin += dur * qty;

      const partes = [];
      FILS.forEach(([cf, cg]) => {
        const fid = str(row[cf - 1]);
        if (!fid) return;
        const gl = splitSemis(row[cg - 1]);
        const g = (k < gl.length ? num(gl[k]) : 0) * qty;
        if (g > 0) {
          totalFil[fid] = (totalFil[fid] || 0) + g;
          partes.push((filName[fid] || fid) + ' ' + Math.round(g) + ' g');
        }
      });

      html += `<p style="margin:8px 0;font-size:12px;color:${THEME.ink}"><b>${qty}× ${escHtml(row[PROD_COL.NOMBRE - 1] || it.name)} (${escHtml(it.size || labels[k])})</b><br>` +
        `⏱️ Impresión: ${fmtDur(dur)}${qty > 1 ? ' c/u · ' + fmtDur(dur * qty) + ' total' : ''}<br>` +
        `🧵 ${escHtml(partes.join(' · ') || 'Sin filamentos definidos')}</p>`;
    });

    const tot = Object.keys(totalFil).map(f => (filName[f] || f) + ' ' + Math.round(totalFil[f]) + ' g').join(' · ');
    return `<div style="background:${THEME.bg};border:1px solid #DAE3DE;border-radius:10px;padding:15px;margin-top:20px">
      <div style="font-size:10px;font-weight:700;color:${THEME.primaryHi};letter-spacing:1.4px;text-transform:uppercase;margin-bottom:6px">🏭 Ficha de producción (solo admin)</div>
      ${html}
      <p style="margin:10px 0 0;font-size:12px;border-top:1px solid #DAE3DE;padding-top:8px;color:${THEME.ink}">
        <b>Tiempo total estimado:</b> ${fmtDur(totalMin)}<br>
        <b>Filamento total:</b> ${escHtml(tot || '—')}
      </p>
    </div>`;
  } catch (e) {
    Logger.log('bloqueProduccion: ' + e);
    return '';
  }
}

// --- CORREOS HTML RENOVADOS (Esmeralda + Grafito + barra de progreso + tracking 1 clic) ---
function notifyAdmin(d) {
  const emp = getEmpresa();
  const subj = d.type === 'contact'
    ? `✉️ Contacto: ${d.nombre}`
    : (d.type === 'request' ? `✨ Diseño a medida ${d.codigo} — ${d.nombre}` : `🛒 Nuevo pedido ${d.codigo} — ${d.nombre}`);
  try {
    MailApp.sendEmail({ to: ADMIN_EMAIL, subject: subj, htmlBody: emailResumen(d, true), name: emp.nombre });
    if (d.codigo) registrarNotificacion(d.codigo, ADMIN_EMAIL, 'ADMIN', 'nuevo', 'OK', subj);
  } catch (e) { Logger.log('Error correo admin: ' + e); }
}

function notifyClient(d) {
  if (!d.email || d.type === 'contact') return;
  const emp = getEmpresa();
  let att = null;
  if (d.type !== 'request') {
    try { att = generarFacturaPDF(d); } catch (e) { Logger.log('Error PDF: ' + e); }
  }
  const subj = d.type === 'request'
    ? `Hemos recibido tu idea ${d.codigo} · ${emp.nombre}`
    : `Reserva recibida ${d.codigo} · ${emp.nombre}`;
  const opts = { to: d.email, subject: subj, htmlBody: emailResumen(d, false), name: emp.nombre };
  if (att) opts.attachments = [att];
  try {
    MailApp.sendEmail(opts);
    if (d.codigo) registrarNotificacion(d.codigo, d.email, 'Reserva recibida', 'inicial', 'OK', 'Enviado');
  } catch (e) {
    if (d.codigo) registrarNotificacion(d.codigo, d.email, '', 'inicial', 'ERROR', String(e));
  }
}

function trackingUrl_(emp, codigo, email) {
  const base = `https://${emp.web}/seguimiento.html`;
  if (!codigo || codigo === '—') return base;
  return `${base}?codigo=${encodeURIComponent(codigo)}&email=${encodeURIComponent(email || '')}`;
}

function emailResumen(d, esAdmin) {
  const emp = getEmpresa();
  const first = escHtml(str(d.nombre).split(' ')[0] || 'hola');
  const isContact = d.type === 'contact';
  const isRequest = d.type === 'request';
  const esRecogida = d.entrega === 'recogida' || /recogida/i.test(str(d.direccion));
  const trackUrl = trackingUrl_(emp, d.codigo, d.email);

  const itemsHtml = (d.items || []).map(i => {
    const rawNotes = str(i.notes);
    const esRegalo = /\[para regalo\]/i.test(rawNotes);
    const notaLimpia = rawNotes.replace(/\[para regalo\]\s*/i, '').trim();
    let chips = '';
    if (esRegalo) chips += `<span style="display:inline-block;background:#FEF3C7;color:#92400E;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:700;margin:0 4px 4px 0">🎁 PARA REGALO</span>`;
    if (i.color) chips += `<span style="display:inline-block;background:#E6F7F0;color:#065F46;padding:2px 8px;border-radius:4px;font-size:11px;margin:0 4px 4px 0">🎨 ${escHtml(i.color)}</span>`;
    if (i.size) chips += `<span style="display:inline-block;background:#F1F5F3;color:#101916;padding:2px 8px;border-radius:4px;font-size:11px;margin:0 0 4px 0">📐 ${escHtml(i.size)}</span>`;
    const notaLine = notaLimpia ? `<div style="margin-top:4px;font-size:12px;color:#4E5E57;font-style:italic">“${escHtml(notaLimpia)}”</div>` : '';
    return `<tr>
      <td style="padding:12px;border-bottom:1px solid #E7EFEA;font-size:14px;color:${THEME.ink}"><b>${escHtml(i.name)}</b>${chips ? '<div style="margin-top:6px">' + chips + '</div>' : ''}${notaLine}</td>
      <td style="padding:12px;border-bottom:1px solid #E7EFEA;text-align:center;font-size:14px;color:${THEME.muted}">×${i.qty || 1}</td>
      <td style="padding:12px;border-bottom:1px solid #E7EFEA;text-align:right;font-size:14px;font-weight:700;color:${THEME.ink}">${i.price ? formatEur(i.price * (i.qty || 1)) : '—'}</td>
    </tr>`;
  }).join('');

  const badgeTop = isContact ? 'MENSAJE DE CONTACTO' : (isRequest ? 'SOLICITUD A MEDIDA' : (esAdmin ? 'NUEVO PEDIDO RECIBIDO' : 'RESERVA RECIBIDA · SIN COBRO'));
  const intro = esAdmin
    ? `Ha entrado un nuevo registro de <b>${escHtml(d.nombre)}</b> (${escHtml(d.email)}${d.telefono ? ' · ' + escHtml(d.telefono) : ''}).`
    : (isRequest
      ? `¡Hola <b>${first}</b>!<br><br>Hemos recibido tu idea para una pieza a medida. La revisaremos con cariño y te responderemos en 24-48 h con una propuesta y precio cerrado.`
      : `¡Hola <b>${first}</b>!<br><br>Hemos recibido tu reserva correctamente. <b>No se te ha cobrado nada ahora.</b> Revisaremos tu pedido en 24-48 h y te enviaremos la confirmación${d.metodo_pago === 'efectivo' ? ' para pagar al recoger' : ' con tu enlace de pago seguro'}.`);

  const entregaBox = (!isContact && !isRequest)
    ? `<div style="background:${esRecogida ? '#ECFDF5' : '#F4F7F5'};border-left:4px solid ${THEME.primary};padding:13px 15px;border-radius:6px;margin:18px 0;font-size:13px;color:#065F46">
        <b>${esRecogida ? '📍 Recogida en punto · ENVÍO GRATIS' : '📦 Entrega'}</b><br>
        <span style="color:${THEME.ink}">${escHtml(d.punto_recogida || d.direccion || 'Punto de recogida acordado')}${d.metodo_pago ? ' · Pago: ' + escHtml(d.metodo_pago) : ''}</span>
      </div>`
    : '';

  const notasGenerales = str(d.notas)
    ? `<div style="background:#F8FAF9;border:1px solid #DAE3DE;border-radius:8px;padding:12px 14px;margin:14px 0;font-size:13px;color:${THEME.ink}"><b>Notas / mensaje:</b><br>${escHtml(d.notas).replace(/\n/g, '<br>')}</div>`
    : '';

  const tablaHtml = itemsHtml
    ? `<table style="width:100%;border-collapse:collapse;background:#FFFFFF;border:1px solid #DAE3DE;border-radius:8px;overflow:hidden;margin-top:14px">
        <thead><tr style="background:${THEME.soft}"><th style="padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.8px;color:${THEME.primaryHi}">Producto</th><th style="padding:10px 12px;text-align:center;font-size:11px;text-transform:uppercase;color:${THEME.primaryHi}">Cant.</th><th style="padding:10px 12px;text-align:right;font-size:11px;text-transform:uppercase;color:${THEME.primaryHi}">Total</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <table style="width:100%;margin-top:8px;font-size:14px">
        <tr><td style="padding:10px 4px;font-weight:700;color:${THEME.ink}">Total estimado</td><td style="padding:10px 4px;font-weight:800;color:${THEME.primaryHi};text-align:right;font-size:21px">${formatEur(d.total)}</td></tr>
      </table>`
    : '';

  const boton = (!esAdmin && !isContact && !isRequest)
    ? `<div style="text-align:center;margin:24px 0 6px"><a href="${trackUrl}" style="display:inline-block;background:${THEME.primary};color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:700">Seguir mi pedido →</a></div>
       <p style="text-align:center;font-size:11px;color:${THEME.muted};margin-top:8px">Adjuntamos tu resumen / factura simplificada en PDF.</p>`
    : '';

  const produccion = esAdmin ? bloqueProduccion(d.items) : '';

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;background:${THEME.bg};padding:20px">
    <div style="background:#fff;border-radius:14px;overflow:hidden;border:1px solid #DAE3DE">
      <div style="background:linear-gradient(135deg,${THEME.dark},${THEME.dark2});color:#fff;padding:26px 24px;text-align:center">
        <div style="font-size:11px;letter-spacing:2px;color:${THEME.lime};font-weight:700;text-transform:uppercase">${badgeTop}</div>
        <div style="font-family:Georgia,serif;font-size:26px;font-weight:700;margin-top:6px">${escHtml(emp.nombre)}</div>
      </div>
      <div style="padding:26px 24px">
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:${THEME.ink}">${intro}</p>
        ${d.codigo && d.codigo !== '—' ? `<div style="background:${THEME.soft};border:1px dashed ${THEME.primary};border-radius:10px;padding:14px;text-align:center;margin-bottom:18px"><div style="font-size:10px;color:${THEME.muted};letter-spacing:1.5px;text-transform:uppercase;font-weight:700">Código de referencia</div><div style="font-family:monospace;font-size:24px;font-weight:800;color:${THEME.primaryHi};margin-top:4px;letter-spacing:2px">${escHtml(d.codigo)}</div></div>` : ''}
        ${tablaHtml}${notasGenerales}${entregaBox}${boton}${produccion}
      </div>
      <div style="background:#F8FAF9;padding:18px 20px;text-align:center;font-size:12px;color:${THEME.muted};border-top:1px solid #E7EFEA">
        <b>${escHtml(emp.nombre)}</b> · Impresión 3D bajo demanda<br>
        ${escHtml(emp.email)} · <a href="https://${escHtml(emp.web)}" style="color:${THEME.primaryHi};text-decoration:none">${escHtml(emp.web)}</a>
      </div>
    </div>
  </div>`;
}

function emailEstado(d) {
  const emp = getEmpresa();
  const msg = MENSAJES_ESTADO[d.estado] || 'Hemos actualizado el estado de tu pedido.';
  const trackUrl = trackingUrl_(emp, d.codigo, d.email);
  const pasos = ESTADOS.filter(x => x !== 'Cancelado');
  const idx = pasos.indexOf(d.estado);
  const cancelado = d.estado === 'Cancelado';

  const barra = cancelado ? '' : `<table style="width:100%;margin:22px 0;border-collapse:collapse"><tr>${
    pasos.map((p, i) => {
      const done = i <= idx;
      const bg = done ? THEME.primary : '#E5EAE7';
      const fg = done ? '#fff' : '#8A9891';
      return `<td style="text-align:center;width:${Math.floor(100 / pasos.length)}%;vertical-align:top;padding:0 2px">
        <div style="width:24px;height:24px;line-height:24px;border-radius:50%;background:${bg};color:${fg};font-size:11px;font-weight:700;margin:0 auto 5px">${i < idx ? '✓' : i + 1}</div>
        <div style="font-size:9px;color:${i === idx ? THEME.primaryHi : THEME.muted};font-weight:${i === idx ? '700' : '400'};line-height:1.2">${escHtml(p.split(' ')[0])}</div>
      </td>`;
    }).join('')
  }</tr></table>`;

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;background:${THEME.bg};padding:20px">
    <div style="background:#fff;border-radius:14px;overflow:hidden;border:1px solid #DAE3DE">
      <div style="background:linear-gradient(135deg,${THEME.dark},${THEME.dark2});color:#fff;padding:24px;text-align:center">
        <div style="font-size:11px;letter-spacing:2px;color:${THEME.lime};font-weight:700;text-transform:uppercase">ACTUALIZACIÓN DE PEDIDO</div>
        <div style="font-family:Georgia,serif;font-size:25px;font-weight:700;margin-top:5px">${escHtml(emp.nombre)}</div>
      </div>
      <div style="padding:26px 24px;text-align:center">
        <p style="font-size:16px;color:${THEME.ink};margin:0 0 8px">¡Hola <b>${escHtml(str(d.nombre).split(' ')[0])}</b>!</p>
        <p style="font-size:14px;color:${THEME.muted};margin:0 0 18px">Tu pedido <b>${escHtml(d.codigo)}</b> ha cambiado a:</p>
        <div style="background:${cancelado ? '#FEE2E2' : THEME.soft};border:1px solid ${cancelado ? '#FCA5A5' : THEME.border};border-radius:10px;padding:18px;margin:0 0 16px">
          <div style="font-family:Georgia,serif;font-size:24px;font-weight:700;color:${cancelado ? '#991B1B' : THEME.primaryHi}">${escHtml(d.estado)}</div>
        </div>
        ${barra}
        <p style="color:${THEME.ink};font-size:14px;line-height:1.6;max-width:440px;margin:12px auto 0">${escHtml(msg)}</p>
        ${d.punto_recogida && d.punto_recogida !== '—' ? `<p style="font-size:12px;color:${THEME.muted};margin-top:10px">📍 Punto de recogida: <b>${escHtml(d.punto_recogida)}</b></p>` : ''}
        <div style="margin-top:26px">
          <a href="${trackUrl}" style="display:inline-block;background:${THEME.primary};color:#fff;padding:13px 26px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:700">Ver seguimiento completo →</a>
        </div>
      </div>
      <div style="background:#F8FAF9;padding:16px;text-align:center;font-size:12px;color:${THEME.muted};border-top:1px solid #E7EFEA">
        ${escHtml(emp.nombre)} · <a href="https://${escHtml(emp.web)}" style="color:${THEME.primaryHi};text-decoration:none">${escHtml(emp.web)}</a>
      </div>
    </div>
  </div>`;
}

// --- FACTURA SIMPLIFICADA PDF (con paleta esmeralda/grafito y marca dinámica) ---
function generarFacturaPDF(d) {
  const emp = getEmpresa();
  const cfg = getConfigParams();
  const ss = SpreadsheetApp.create('Factura_' + (d.codigo || 'temp'));
  const sh = ss.getActiveSheet();
  sh.setHiddenGridlines(true);
  sh.setColumnWidth(1, 30); sh.setColumnWidth(2, 260); sh.setColumnWidth(3, 65);
  sh.setColumnWidth(4, 100); sh.setColumnWidth(5, 100); sh.setColumnWidth(6, 30);

  sh.getRange('A1:F4').merge()
    .setValue(emp.nombre.toUpperCase()).setBackground(THEME.dark).setFontColor('#FFFFFF')
    .setFontSize(22).setFontWeight('bold').setFontFamily('Georgia')
    .setHorizontalAlignment('center').setVerticalAlignment('middle');

  sh.getRange('A5:F5').merge()
    .setValue('RESUMEN DE RESERVA / FACTURA SIMPLIFICADA · ' + (d.codigo || '—'))
    .setBackground(THEME.soft).setFontColor(THEME.primaryHi).setFontSize(10).setFontWeight('bold')
    .setHorizontalAlignment('center');

  let row = 7;
  sh.getRange(`B${row}:C${row}`).merge().setValue('EMISOR:').setFontWeight('bold').setFontSize(9).setFontColor(THEME.muted);
  sh.getRange(`D${row}:E${row}`).merge().setValue('CLIENTE:').setFontWeight('bold').setFontSize(9).setFontColor(THEME.muted);
  row++;
  sh.getRange(`B${row}:C${row + 2}`).merge()
    .setValue(`${emp.nombre}\nNIF: ${emp.nif}\n${emp.direccion}\n${emp.email}`).setFontSize(9.5).setWrap(true).setVerticalAlignment('top');
  sh.getRange(`D${row}:E${row + 2}`).merge()
    .setValue(`${d.nombre || '—'}\n${d.email || ''}\n${d.telefono || ''}\n${d.punto_recogida ? 'Recogida: ' + d.punto_recogida : ''}`).setFontSize(9.5).setWrap(true).setVerticalAlignment('top');
  row += 4;

  const hr = row;
  sh.getRange(row, 2, 1, 4).setValues([['Producto / Detalle', 'Cant.', 'Precio Unit.', 'Total']])
    .setBackground(THEME.primary).setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(10).setHorizontalAlignment('center');
  row++;

  let subtotal = 0;
  (d.items || []).forEach((i, idx) => {
    const qty = Number(i.qty) || 1, price = parseTotal(i.price), tot = qty * price;
    subtotal += tot;
    let label = i.name || '';
    if (i.size) label += ` [${i.size}]`;
    if (i.color) label += ` · ${i.color}`;
    if (i.notes) label += `\nNotas: ${i.notes}`;
    sh.getRange(row, 2).setValue(label).setFontSize(9.5).setWrap(true);
    sh.getRange(row, 3).setValue(qty).setFontSize(9.5).setHorizontalAlignment('center');
    sh.getRange(row, 4).setValue(price).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right');
    sh.getRange(row, 5).setValue(tot).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right');
    if (idx % 2 === 1) sh.getRange(row, 2, 1, 4).setBackground('#F8FAF9');
    row++;
  });

  sh.getRange(hr, 2, row - hr, 4).setBorder(true, true, true, true, true, true, '#DAE3DE', SpreadsheetApp.BorderStyle.SOLID);
  row++;

  const baseImp = subtotal / (1 + cfg.ivaRate);
  const iva = subtotal - baseImp;
  sh.getRange(row, 2, 1, 2).merge().setValue('Envío (punto de recogida):').setHorizontalAlignment('right').setFontSize(9.5);
  sh.getRange(row, 4, 1, 2).merge().setValue('GRATIS').setHorizontalAlignment('right').setFontSize(9.5).setFontColor(THEME.primaryHi).setFontWeight('bold'); row++;
  sh.getRange(row, 2, 1, 2).merge().setValue('Base Imponible:').setHorizontalAlignment('right').setFontSize(9.5);
  sh.getRange(row, 4, 1, 2).merge().setValue(baseImp).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right').setFontSize(9.5); row++;
  sh.getRange(row, 2, 1, 2).merge().setValue(`IVA (${Math.round(cfg.ivaRate * 100)}%):`).setHorizontalAlignment('right').setFontSize(9.5);
  sh.getRange(row, 4, 1, 2).merge().setValue(iva).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right').setFontSize(9.5); row++;
  sh.getRange(row, 2, 1, 2).merge().setValue('TOTAL ESTIMADO:').setBackground(THEME.soft).setFontWeight('bold').setHorizontalAlignment('right').setFontSize(11);
  sh.getRange(row, 4, 1, 2).merge().setValue(subtotal).setBackground(THEME.soft).setFontWeight('bold').setFontColor(THEME.primaryHi).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right').setFontSize(13);

  SpreadsheetApp.flush();
  const file = DriveApp.getFileById(ss.getId());
  const safeBrand = slugify(emp.nombre) || 'tienda3d';
  const pdf = file.getAs('application/pdf').setName(`Reserva_${d.codigo || 'pedido'}_${safeBrand}.pdf`);
  file.setTrashed(true);
  return pdf;
}

function testGitHub() { showAlert('Test GitHub', testGitHub_(false)); }
function testGitHub_(silent) {
  const cfg = getGitHubConfig();
  const r1 = UrlFetchApp.fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${GITHUB_APPJS_PATH}?ref=${cfg.branch}`, {
    headers: { 'Authorization': 'token ' + cfg.token }, muteHttpExceptions: true
  });
  const r2 = UrlFetchApp.fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${GITHUB_PACKSJS_PATH}?ref=${cfg.branch}`, {
    headers: { 'Authorization': 'token ' + cfg.token }, muteHttpExceptions: true
  });
  return `Repo: ${cfg.owner}/${cfg.repo} (${cfg.branch}) · app.js: ${r1.getResponseCode() === 200 ? 'OK' : r1.getResponseCode()} · packs.js: ${r2.getResponseCode() === 200 ? 'OK' : r2.getResponseCode()}`;
}

function jsonResponse(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function jsonp(cb, obj) { return ContentService.createTextOutput(cb + '(' + JSON.stringify(obj) + ');').setMimeType(ContentService.MimeType.JAVASCRIPT); }
