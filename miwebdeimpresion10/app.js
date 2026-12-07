/* ============ Estudio Terra · app.js (vanilla) ============ */
// AUTO-HOME-START
const SITE = { name: 'Estudio Terra', email: 'hola@estudioterra.com',
  announce: [['Envío gratis siempre', 'Recogida en tu punto de entrega'], ['Encarga antes del 15/12', 'Y llega a tiempo a Navidad'], ['Reserva sin pagar ahora', 'Te enviamos el enlace de pago al revisar tu pedido']] };
const HERO = ['Cuenco-de-Papa-Noel', 'Bola-de-Stich', 'Casa-Navideña-Kit'];
const XMAS_IDS = [];
const HOME_CATS = ['miniaturas', 'llaveros', 'decoracion', 'personalizable'];
const HOME_TEXTS = {
  heroTitle: 'Impresión 3D\nhecha para ti',
  heroLead: 'Regalos y piezas únicas bajo demanda. Personaliza y reserva sin pagar ahora.',
  xmasEyebrow: '🎄 Colección Navidad',
  xmasTitle: 'Regalos para esta Navidad',
  xmasLead: 'Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.'
};
// AUTO-HOME-END
const FREE_SHIP = 0; // con recogida en punto de entrega el envío es siempre gratis
const CAT_EMOJI = { packs: '🎁', navidad: '🎄', decoracion: '🏺', organizacion: '📎', llaveros: '🔑', litofanias: '🖼️', iluminacion: '💡', estatuas: '🗿', cofrade: '✝️', tecnologia: '🎧' };
const CAT_TINT = { packs: '#FFF1D6', navidad: '#E3F1EA', decoracion: '#EEF0FF', organizacion: '#E6F2FB', llaveros: '#FFEFE5', litofanias: '#FFF6D6', iluminacion: '#FFF6D6', estatuas: '#ECEBFA', cofrade: '#F3E8F4', tecnologia: '#E6F2FB' };
const PROMOS = {
  estatua: { emoji: '🗿', tone: 'lav', title: 'Tu foto, convertida en estatua', text: 'Un regalo único: envíanos una imagen y la transformamos en una figura 3D.' },
  nombre: { emoji: '🔑', tone: 'mint', title: 'Hazlo con tu nombre', text: 'Llaveros y detalles personalizados con tu nombre o frase. El regalo perfecto.' },
  cartel: { emoji: '💡', tone: 'lemon', title: 'Cartelería luminosa', text: 'Tu nombre, logo o frase con luz propia. Para tu casa o tu negocio.' },
  clicker: { emoji: '👆', tone: 'peach', title: 'Clicker personalizado', text: 'Tu clicker a tu gusto: cuéntanos cómo lo imaginas y lo fabricamos.' }
};
const COLORS = ['Hueso', 'Terracota', 'Verde pino', 'Negro mate'];
const S3 = [{ label: 'S', delta: 0 }, { label: 'M', delta: 4 }, { label: 'L', delta: 8 }], S1 = [{ label: 'Único', delta: 0 }];

const GENERADORES = {
  estatua: {
    emoji: '🗿', nombre: 'Estatua a partir de tu foto', sub: 'Envíanos una imagen y la transformamos en una figura 3D.',
    precioBase: 29, sizes: S3,
    desc: 'Un generador que convierte cualquier foto en una escultura de sobremesa. No necesitas saber modelar: nosotros nos encargamos de todo. Tú eliges la imagen y el tamaño, y te enviamos un boceto antes de imprimir.',
    necesitas: ['Una foto nítida y bien iluminada', 'Tamaño que quieres (S, M o L)', 'Si es para regalo o para ti', 'Notas: expresión, detalle, etc.'],
    pasos: ['Configura el tamaño y añade tus fotos de referencia', 'Añade la pieza al carrito y reserva sin pagar', 'Te enviamos una propuesta con precio final y plazo', 'Modelamos, imprimimos y te la enviamos'],
    consejos: ['Usa una foto bien iluminada, con fondo simple y sin sombras duras.', 'Retratos de frente o tres cuartos funcionan mejor que perfiles extremos.', 'Cuanta más resolución tenga la foto, mejor será el resultado final.', 'Si dudas, envíanos varias fotos: elegimos la que mejor se adapte.', 'Para figuras de cuerpo entero, avísanos en las notas y lo valoramos.'],
    guias: [{ t: 'Cómo elegir la foto', p: 'Contraste, foco y fondo limpio son lo más importante. Evita fotos borrosas o con mucho ruido.' }, { t: 'Qué tamaño elegir', p: 'S es ideal para escritorio; M para estantería; L para un regalo grande o escaparate.' }, { t: 'Plazos', p: 'Al ser un trabajo a medida, suele tardar entre 7 y 14 días desde la aprobación del boceto.' }]
  },
  nombre: {
    emoji: '🔑', nombre: 'Producto con tu nombre', sub: 'Llaveros y más productos personalizados con tu nombre o frase.',
    precioBase: 7.5, sizes: S1,
    desc: 'Un generador para poner tu nombre, el de alguien especial o una frase corta en piezas pequeñas: llaveros, colgantes, marcapáginas y más. Ideal para regalos únicos y detalles.',
    necesitas: ['El nombre o la frase exacta', 'El tipo de pieza (llavero, colgante…)', 'Un color de los disponibles', 'Notas con cualquier detalle extra'],
    pasos: ['Configura color y añade la frase en las notas', 'Añade la pieza al carrito y reserva', 'Te confirmamos la propuesta con precio final', 'Lo fabricamos y lo enviamos'],
    consejos: ['Escribe el texto exactamente como lo quieres, con mayúsculas y tildes.', 'Para nombres largos, elige tamaños más grandes o divide en dos líneas.', 'Los colores oscuros con letras claras contrastan mejor en piezas pequeñas.', 'Si es un regalo, avísanos: preparamos un packaging especial.'],
    guias: [{ t: 'Cómo escribir el texto', p: 'Cuida tildes y mayúsculas. Si quieres una tipografía concreta, indícalo en las notas.' }, { t: 'Materiales', p: 'PLA+ para uso decorativo. Si va a recibir tirones, avísanos y usamos PETG.' }, { t: 'Plazos', p: 'Piezas pequeñas suelen estar listas en 3-5 días laborables.' }]
  },
  cartel: {
    emoji: '💡', nombre: 'Cartelería luminosa', sub: 'Tu nombre, logo o frase con luz propia.',
    precioBase: 39, sizes: S3,
    desc: 'Un generador de carteles y letreros luminosos con LED. Perfecto para habitaciones, negocios o como regalo llamativo. La luz se puede cambiar de color en muchos modelos.',
    necesitas: ['El texto o el logo exacto', 'Medidas orientativas o el uso', 'Si lo quieres con enchufe o USB', 'Notas con colores o estilo'],
    pasos: ['Elige el tamaño y añade referencias en las notas', 'Añade la pieza al carrito y reserva', 'Te enviamos una propuesta con medidas y precio', 'Lo fabricamos y lo enviamos listo para enchufar'],
    consejos: ['Mándanos el logo en vector (SVG, PDF o AI) si lo tienes; si no, una foto nítida.', 'Para textos largos, elige tamaños M o L: se lee mejor y la luz se distribuye mejor.', 'Indica si lo quieres con enchufe, USB o batería.', 'Dinos si va a ir en interior o exterior para usar el material adecuado.'],
    guias: [{ t: 'Cómo preparar el logo', p: 'Lo ideal es un vector. Si no lo tienes, una imagen limpia y con buen contraste sirve.' }, { t: 'Tamaños recomendados', p: 'S para escritorio, M para pared pequeña, L para pared grande o negocio.' }, { t: 'Plazos', p: 'Al llevar LED y montaje, suele tardar entre 5 y 10 días laborables.' }]
  },
  clicker: {
    emoji: '👆', nombre: 'Clicker personalizado', sub: 'Cuéntanos cómo lo quieres y lo fabricamos.',
    precioBase: 15, sizes: S1,
    desc: 'Un generador para crear un clicker a medida. Nos cuentas forma, tamaño, si es para uso propio o para un evento, y lo diseñamos contigo. Es una pieza única, no un producto de catálogo.',
    necesitas: ['Para qué lo vas a usar', 'Cómo lo imaginas (forma, color, texto)', 'Si es una unidad o varias', 'Notas con cualquier detalle'],
    pasos: ['Configura color y añade ideas en las notas', 'Añade la pieza al carrito y reserva', 'Te enviamos una propuesta con boceto', 'Lo fabricamos y lo enviamos'],
    consejos: ['Cuéntanos si es para uso propio, para un evento o para un regalo.', 'Si es para varias personas, dinos cuántas y lo valoramos en conjunto.', 'Adjunta fotos de referencia si tienes algo parecido en mente.', 'Los clickers personalizados no admiten devolución salvo defecto.'],
    guias: [{ t: 'Cómo describirlo', p: 'Forma, tamaño, si lleva texto, si es para uso diario o para un evento puntual.' }, { t: 'Materiales', p: 'PLA+ por defecto. Si va a recibir mucho uso, indícalo y usamos PETG.' }, { t: 'Plazos', p: 'Piezas a medida: 5-7 días laborables desde la aprobación del boceto.' }]
  }
};

const TIPOS = { general: 'Diseño a medida', estatua: 'Mi foto convertida en estatua', clicker: 'Clicker personalizado', nombre: 'Producto con mi nombre (llaveros y más)', cartel: 'Cartelería luminosa', otro: 'Otra idea' };

// AUTO-CATS-START
const CATS = [
  { id: 'navidad', name: 'Navidad', blurb: '' },
  { id: 'decoracion', name: 'Decoración', blurb: '' },
  { id: 'llaveros', name: 'Llaveros', blurb: '' },
  { id: 'personalizable', name: 'Personalizable', blurb: '' },
  { id: 'miniaturas', name: 'Miniaturas', blurb: '' }
];
// AUTO-CATS-END

const P = (id, name, price, emoji, cat, o = {}) => ({ id, name, price, emoji, cat, colors: COLORS, sizes: S1, ...o });

// AUTO-PRODUCTS-START
const PRODUCTS = [
  P('Jersey-Personalizable', 'Jersey Personalizable', 1.22, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"100x80x4"}] }),
  P('Miniatura-Grinch', 'Miniatura del Grinch', 2.42, '📦', 'navidad', { colors: ["único"], sizes: [{label:"S",delta:0,dims:"65X60X130"}] }),
  P('Llavero-Navideño-Personalizado', 'Llavero Navideño', 0.59, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"30x60x35"}] }),
  P('Arbol-de-Navidad', 'Arbol de Navidad', 2.35, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"70x70x120"}] }),
  P('Reno-Minimalista', 'Reno minimalista', 0.73, '📦', 'navidad', { colors: ["rojo", "verde", "azul"], sizes: [{label:"S",delta:0,dims:"180X100X60"}] }),
  P('Bola-de-Snoopy', 'Bola de Snoopy', 0.73, '📦', 'navidad', { colors: ["rojo", "azul", "verde", "negro", "amarillo"], sizes: [{label:"S",delta:0,dims:"80X80X5"}, {label:"M",delta:0.77,dims:"120X120X5"}] }),
  P('Casa-Navideña-Kit', 'Casa Navideña Kit', 1.71, '📦', 'navidad', { colors: ["rojo", "verde", "azul"], sizes: [{label:"S",delta:0,dims:"175X175X25"}] }),
  P('Bola-de-Stich', 'Bola de Stich', 0.73, '📦', 'navidad', { colors: ["azul", "rojo", "verde", "negro", "amarillo"], sizes: [{label:"S",delta:0,dims:"80X80X5"}, {label:"M",delta:0.77,dims:"120X120X5"}] }),
  P('cuenco-de-arbol', 'Cuenco de Arbol', 3.92, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"100x100x180"}] }),
  P('Bandejas-de-Arbol-Apilables', 'Bandejas de Arbol Apilables', 0.73, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"140X105X21"}] }),
  P('Cuenco-de-Papa-Noel', 'Cuenco de Papa Noel', 3.45, '📦', 'navidad', { colors: ["único"], sizes: [{label:"S",delta:0,dims:"65X65X100"}] }),
  P('Lazo-Navideño', 'Lazo Navideño', 1.59, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"75X63X27"}] }),
  P('Silueta-de-Reno', 'Silueta de Reno', 0.54, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"130x65x35"}] }),
  P('Gorro-Personalizado', 'Gorro Personalizado', 1.04, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"70x60x6"}] }),
  P('Aro-para-Servilleta', 'Aro para Servilleta', 0.68, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"60X55X50"}] }),
  P('cuenco-de-caramelo', 'Cuenco de Caramelo', 2.75, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"180X80X70"}] }),
  P('grinch-noel', 'Grinch Noel', 5.03, '📦', 'navidad', { colors: ["único"], sizes: [{label:"S",delta:0,dims:"73X65X250"}] }),
  P('cuenco-de-gorro', 'Cuenco de Gorro', 0.16, '📦', 'navidad', { colors: ["unico"], sizes: [{label:"Único",delta:0,dims:""}] }),
  P('bola-de-minie-mouse', 'Bola de Minie Mouse', 0.86, '📦', 'navidad', { colors: ["verde", "rojo", "azul", "negro", "blanco", "amarillo"], sizes: [{label:"S",delta:0,dims:"12X14X1,5"}] }),
  P('bola-de-jengibre-personalizable', 'Bola de jengibre personalizable', 1.2, '📦', 'navidad', { colors: ["unico"], sizes: [{label:"S",delta:0,dims:"125X98X6"}] }),
  P('oso-de-peluche-de-navidad', 'Oso de Peluche de Navidad', 5.34, '📦', 'navidad', { colors: ["unico"], sizes: [{label:"S",delta:0,dims:"75X63X100"}] })
];
// AUTO-PRODUCTS-END

// Normaliza las tallas que vienen de la hoja: "S:20x20x20" -> label "S" + medidas "20x20x20"
// y quita datos internos de producción (gramos, minutos) por si quedaran de una sincronización antigua.
PRODUCTS.forEach(p => (p.sizes || []).forEach(s => {
  if (!s.dims && typeof s.label === 'string' && s.label.includes(':')) {
    const i = s.label.indexOf(':');
    s.dims = s.label.slice(i + 1).trim();
    s.label = s.label.slice(0, i).trim();
  }
  delete s.filaments; delete s.minutes; delete s.duration;
}));


/* ============ PACKS autogestionables · se editan en packs.js ============ */
// Crea la categoría "Packs" y un producto por cada pack definido en PACKS_CONFIG.
// El precio = suma de los productos incluidos (× cantidad) con el descuento aplicado.
(() => {
  const cfg = (typeof PACKS_CONFIG !== 'undefined' && Array.isArray(PACKS_CONFIG)) ? PACKS_CONFIG : [];
  const hechos = [];
  cfg.forEach(c => {
    if (!c || !c.id || !c.nombre) return;
    const items = (c.productos || []).map(x => typeof x === 'string'
      ? { id: x, cantidad: 1, talla: '' }
      : { id: x.id, cantidad: Math.max(1, +x.cantidad || 1), talla: x.talla ? String(x.talla).trim() : '' })
      .map(x => {
        const prod = PRODUCTS.find(p => p.id === x.id && !p.pack);
        if (!prod) { console.warn('[packs.js] El pack "' + c.nombre + '" incluye un producto que no existe:', x.id); return null; }
        const sizes = (prod.sizes && prod.sizes.length) ? prod.sizes : [{ label: 'Único', delta: 0, dims: '' }];
        const sizeObj = (x.talla && sizes.find(s => String(s.label).toLowerCase() === x.talla.toLowerCase())) || sizes[0];
        const unitPrice = Math.round((prod.price + (+sizeObj.delta || 0)) * 100) / 100;
        const colors = (prod.colors && prod.colors.length) ? prod.colors : ['Único'];
        return { prod, cantidad: x.cantidad, id: x.id, sizeLabel: sizeObj.label, dims: sizeObj.dims || '', unitPrice, colors };
      })
      .filter(Boolean);
    if (!items.length) return;
    const descuento = Math.min(90, Math.max(0, +c.descuento || 0));
    const base = Math.round(items.reduce((t, x) => t + x.unitPrice * x.cantidad, 0) * 100) / 100;
    const price = Math.round(base * (1 - descuento / 100) * 100) / 100;
    hechos.push({ id: c.id, name: c.nombre, price, emoji: '🎁', cat: 'packs', colors: ['Según piezas'],
      sizes: [{ label: 'Pack', delta: 0, dims: '' }], desc: c.descripcion || '',
      pack: { descuento, base, ahorro: Math.round((base - price) * 100) / 100, items } });
  });
  if (hechos.length) {
    if (!CATS.some(c => c.id === 'packs')) CATS.push({ id: 'packs', name: 'Packs', blurb: 'Varios productos juntos con descuento.' });
    hechos.forEach(h => PRODUCTS.push(h));
  }
})();

// AUTO-GUIDES-START
const GUIDES = [
  { id: 'litofania', tag: 'Litofanías', title: 'Cómo elegir la foto perfecta para tu litofanía', intro: 'Una litofanía convierte una foto en relieve que se ve al trasluz. El resultado depende mucho de la imagen de partida.',
    points: ['Elige fotos con buen contraste entre luces y sombras.', 'Los retratos de cerca y con fondo sencillo funcionan mejor que las escenas llenas de detalle.', 'Evita fotos borrosas, muy oscuras o con mucho grano: en relieve se notan más.', 'Envíanos el archivo original, el de mayor tamaño que tengas, no una captura de WhatsApp.', 'Necesitará una luz detrás: una lámpara o una base iluminada cambian mucho el resultado.'] },
  { id: 'materiales', tag: 'Materiales', title: 'Material y acabado: cómo elegir', intro: 'Cada material se comporta distinto. Esta es una orientación general; si dudas, escríbelo en las notas y te recomendamos.',
    points: ['PLA: el más habitual en decoración. Rígido y con buen acabado, pero se deforma con calor (no lo dejes en un coche al sol).', 'PETG: más resistente a golpes y humedad, buena opción para piezas de uso diario.', 'Resina: permite más detalle en miniaturas y figuras pequeñas, pero es más frágil.', 'Los acabados mates disimulan mejor las líneas de capa que los brillantes.'] },
  { id: 'cuidado', tag: 'Cuidado', title: 'Cómo cuidar tus piezas impresas en 3D', intro: 'Con unos mínimos cuidados una pieza impresa dura años.',
    points: ['Límpiala con un paño suave, seco o ligeramente húmedo; para el polvo del relieve, una brocha suave.', 'No uses lavavajillas ni agua caliente.', 'Mantenla lejos de radiadores y del sol directo prolongado.', 'Las partes finas (antenas, alas, detalles) no están pensadas para soportar peso ni tirones.'] },
  { id: 'a-medida', tag: 'A medida', title: 'Cómo preparar tu pedido a medida', intro: 'Cuanta más información nos des, más rápido y mejor te podemos proponer una pieza.',
    points: ['Cuéntanos para qué la quieres y dónde va a estar (interior, exterior, si soportará peso).', 'Indica las medidas reales que necesitas, aunque sean aproximadas.', 'Adjunta fotos, bocetos o referencias, aunque estén dibujadas a mano.', 'Si lleva texto, escríbelo exactamente como lo quieres.', 'Dinos colores y tu presupuesto orientativo: te responderemos con una propuesta.'] }
];
// AUTO-GUIDES-END

const pg = document.body.dataset.page;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = n => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const genCode = p => p + '-' + Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 34)]).join('');
const byId = id => PRODUCTS.find(p => p.id === id), catOf = id => CATS.find(c => c.id === id);
const isGen = id => !!GENERADORES[id];
const genAsProduct = id => {
  const g = GENERADORES[id];
  if (!g) return null;
  return { id, name: g.nombre, price: g.precioBase, emoji: g.emoji, colors: COLORS, sizes: g.sizes || S1, desc: g.desc, esGenerador: true };
};
const pic = p => `<img src="img/${p.id}.jpg" alt="${esc(p.name)}" data-e="${p.emoji}" loading="lazy" onerror="phFix(this)">`;
function phFix(i) { const d = document.createElement('div'); d.className = 'ph'; d.textContent = i.dataset.e; i.replaceWith(d); }
const COLOR_HEX = {
  verde: '#2E7D4F', 'verde pino': '#1F5543', rojo: '#C9342B', azul: '#2563EB',
  negro: '#1C1E22', 'negro mate': '#23262B', blanco: '#F8F9FA', amarillo: '#EAB308',
  hueso: '#EDE6D6', terracota: '#C46A47', rosa: '#EC4899', morado: '#7C3AED',
  naranja: '#EA580C', gris: '#6B7280', dorado: '#C89B3C', plateado: '#9CA3AF', marron: '#7C4A2D'
};
const swDot = c => {
  const k = String(c || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const hex = COLOR_HEX[k];
  return hex ? `<i class="sw-dot${k === 'blanco' || k === 'hueso' ? ' light' : ''}" style="background:${hex}" aria-hidden="true"></i>` : '';
};
const cardSwatches = p => {
  if (p.pack || !p.colors || p.colors.length < 2) return '';
  const dots = p.colors.slice(0, 6).map(swDot).filter(Boolean);
  if (!dots.length) return '';
  const extra = p.colors.length > 6 ? `<small>+${p.colors.length - 6}</small>` : '';
  return `<div class="card-sw" aria-label="${p.colors.length} colores disponibles">${dots.join('')}${extra}</div>`;
};
const card = p => `<a class="card" style="--tint:${CAT_TINT[p.cat]}" href="producto.html?id=${p.id}"><div class="img">${pic(p)}${p.pack && p.pack.descuento > 0 ? `<span class="tag">-${p.pack.descuento}%</span>` : ''}</div>
  <div class="body"><span class="catname">${catOf(p.cat).name}</span><h3>${esc(p.name)}</h3><div class="price">${p.pack ? `${eur(p.price)}${p.pack.descuento > 0 ? ` <s class="was">${eur(p.pack.base)}</s>` : ''}` : `Desde ${eur(p.price)}`}</div>${cardSwatches(p)}<span class="add">${p.pack ? 'Ver pack' : 'Añadir'}</span></div></a>`;
function toast(msg, link) {
  const t = $('#toast'); if(!t) return; t.innerHTML = esc(msg) + (link ? ` <a href="${link[0]}">${link[1]}</a>` : ''); t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3500);
}

const loadCart = () => { try { return JSON.parse(localStorage.getItem('cart3d')) || []; } catch { return []; } };
let cart = loadCart();
const count = () => cart.reduce((s, i) => s + i.qty, 0), total = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
const badge = () => {
  const n = count(); $$('.badge').forEach(x => { x.textContent = n; x.hidden = !n; });
  const show = n > 0 && !['carrito', 'finalizar', 'producto', 'seguimiento'].includes(pg); let bar = $('#cartbar');
  if (show && !bar) { bar = document.createElement('a'); bar.id = 'cartbar'; bar.className = 'cartbar'; bar.href = 'carrito.html'; document.body.append(bar); }
  if (bar) { bar.hidden = !show; bar.innerHTML = `<span>Ver cesta · ${n} ${n === 1 ? 'artículo' : 'artículos'}</span><b>${eur(total())}</b>`; }
  document.body.classList.toggle('has-bar', show || pg === 'producto');
};
const saveCart = () => { localStorage.setItem('cart3d', JSON.stringify(cart)); badge(); };
function addItem(it) {
  const same = cart.find(i => ['id', 'color', 'size', 'notes'].every(k => i[k] === it[k]) && (i.files || []).join() === (it.files || []).join());
  same ? same.qty += it.qty : cart.push(it); saveCart();
}

const NAV = [['catalogo.html', 'Catálogo'], ['generadores.html', 'Generadores'], ['personalizado.html', 'A medida'], ['guias.html', 'Guías'], ['seguimiento.html', 'Sigue tu pedido']];
const links = NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('');

const brandParts = SITE.name.trim().split(/\s+/);
const logoHTML = brandParts.length > 1
  ? `${esc(brandParts.slice(0, -1).join(' '))} <span>${esc(brandParts[brandParts.length - 1])}</span>`
  : esc(SITE.name);
const topEl = $('#top');
if (topEl) topEl.innerHTML = `<div class="announce"><div class="track" id="ann">${SITE.announce.map(([b, t]) => `<div class="slide"><b>${b}</b><span class="dot"></span><span>${t}</span></div>`).join('')}</div></div>
<div class="hbar"><header class="hdr container"><button class="burger" id="burger" aria-label="Menú" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button><a class="logo" href="index.html">${logoHTML}</a>
<nav class="links" aria-label="Principal">${links}</nav><a class="cart-btn" href="carrito.html" aria-label="Cesta"><svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0"/></svg><span class="tx">Cesta</span><span class="badge" hidden>0</span></a></header>
<nav class="mmenu container" id="mmenu" hidden>${links}</nav></div>`;

const burger = $('#burger');
if (burger) burger.onclick = e => { const m = $('#mmenu'); if(m) { m.hidden = !m.hidden; e.currentTarget.setAttribute('aria-expanded', !m.hidden); } };

(() => { let i = 0; const n = SITE.announce.length; if (n > 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { const ann = $('#ann'); if(ann) ann.style.transform = `translateX(-${(i = (i + 1) % n) * 100}%)`; }, 4200); })();

const bottomEl = $('#bottom');
if (bottomEl) bottomEl.innerHTML = `<footer class="ftr"><div class="container fgrid"><div><div class="flogo">${SITE.name}</div><p>Impresiones 3D en pequeñas series · Hecho con calma</p></div>
<div><h4>Tienda</h4><ul><li><a href="catalogo.html">Catálogo</a></li><li><a href="generadores.html">Generadores</a></li><li><a href="personalizado.html">Diseño a medida</a></li><li><a href="guias.html">Guías</a></li></ul></div>
<div><h4>Ayuda</h4><ul><li><a href="index.html#como">Cómo funciona</a></li><li><a href="faq.html">Preguntas frecuentes</a></li><li><a href="seguimiento.html">Sigue tu pedido</a></li><li><a href="contacto.html">Contacto</a></li><li><a href="nosotros.html">Sobre nosotros</a></li></ul></div>
<div><h4>Legal</h4><ul><li><a href="legal.html#privacidad">Privacidad</a></li><li><a href="legal.html#condiciones">Condiciones de reserva</a></li><li><a href="legal.html#envios">Envíos y devoluciones</a></li></ul></div></div>
<div class="container copy">© ${new Date().getFullYear()} ${SITE.name}. Todos los derechos reservados.</div></footer><div class="toast" id="toast" role="status"></div>`;
badge();

const chipsHTML = (cat) => ['todo', ...CATS.map(c => c.id).filter(id => id === cat || PRODUCTS.some(p => p.cat === id))]
  .map(id => `<button class="chip" data-cat="${id}" aria-pressed="${id === cat}">${id === 'todo' ? 'Todo' : catOf(id).name}<small>${id === 'todo' ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === id).length}</small></button>`).join('');

function customForm() {
  return `<form class="cform" id="custom-form"><div class="field"><label for="cf-tipo">¿Qué quieres pedir?</label><select id="cf-tipo" name="tipo">${Object.entries(TIPOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div><div class="two"><div class="field"><label for="cf-n">Nombre *</label><input id="cf-n" name="nombre" required autocomplete="name"></div><div class="field"><label for="cf-e">Correo electrónico *</label><input id="cf-e" type="email" name="email" required autocomplete="email"></div></div>
  <div class="field"><label for="cf-t">Teléfono / WhatsApp <span class="opt-t">(opcional)</span></label><input id="cf-t" type="tel" name="telefono" autocomplete="tel"></div><input name="bot-field" tabindex="-1" autocomplete="off" hidden>
  <div class="field"><label for="cf-i">Describe tu idea *</label><textarea id="cf-i" name="idea" rows="5" required placeholder="Qué pieza tienes en mente, medidas, uso, colores…"></textarea></div>
  <div class="field"><label>Imágenes de referencia <span class="opt-t">(opcional · hasta 3 · 5 MB cada una)</span></label><div class="upl"><label class="drop" for="cf-files">＋ Añadir imágenes</label><input type="file" id="cf-files" accept="image/*" multiple hidden><div class="thumbs" id="cf-thumbs"></div></div></div>
  <label class="chk"><input type="checkbox" name="privacidad" required> Acepto que usen mis datos para gestionar esta solicitud (<a href="legal.html#privacidad" style="text-decoration:underline">privacidad</a>).</label>
  <p class="error" id="cf-err" role="alert" hidden></p><button class="btn big" id="cf-send">Enviar solicitud</button></form>`;
}
function initCustom(slot) {
  if (!slot) return;
  slot.innerHTML = customForm();
  const f = $('#custom-form'), err = $('#cf-err'); let files = []; const t0 = new URLSearchParams(location.search).get('tipo'); if (t0 && TIPOS[t0]) f.tipo.value = t0;
  const draw = () => { const th = $('#cf-thumbs'); if(th) th.innerHTML = files.map((x, i) => `<div class="thumb"><img src="${URL.createObjectURL(x)}" alt=""><button type="button" data-i="${i}" aria-label="Quitar">✕</button></div>`).join(''); };
  const cfFiles = $('#cf-files');
  if (cfFiles) cfFiles.onchange = e => {
    if (err) err.hidden = true;
    for (const x of e.target.files) { if (files.length >= 3) break; if (!x.type.startsWith('image/') || x.size > 5e6) { if(err) { err.textContent = 'Solo imágenes de hasta 5 MB (máximo 3).'; err.hidden = false; } continue; } files.push(x); }
    e.target.value = ''; draw();
  };
  const cfThumbs = $('#cf-thumbs');
  if (cfThumbs) cfThumbs.onclick = e => { const b = e.target.closest('button'); if (b) { files.splice(+b.dataset.i, 1); draw(); } };
  if (f) f.addEventListener('submit', async e => {
    e.preventDefault(); if (err) err.hidden = true;
    if (files.reduce((t, x) => t + x.size, 0) > 7.5e6) { if(err) { err.textContent = 'Las imágenes superan 7 MB en total.'; err.hidden = false; } return; }
    const code = genCode('DIS'), btn = $('#cf-send'), fd = new FormData();
    fd.append('form-name', 'diseno-medida'); fd.append('codigo', code); fd.append('privacidad', 'on');
    ['tipo', 'nombre', 'email', 'telefono', 'idea', 'bot-field'].forEach(k => fd.append(k, f[k].value));
    files.forEach((x, i) => fd.append('imagen' + (i + 1), x));
    if (btn) { btn.disabled = true; btn.textContent = 'Enviando…'; }
    try {
      await BACKEND.saveRequest(fd, { codigo: code, tipo: TIPOS[f.tipo.value], nombre: f.nombre.value, email: f.email.value, telefono: f.telefono.value, descripcion: f.idea.value }, files);
      slot.innerHTML = `<div class="okbox"><h2 style="font-size:1.8rem">¡Solicitud recibida!</h2><p>Tu referencia:</p><div class="codebox" style="font-size:2rem">${code}</div><p>Te responderemos por correo con una propuesta.</p></div>`;
    } catch (x) { if(err) { err.textContent = `No se pudo enviar (${x.message || 'sin conexión'}). Inténtalo de nuevo.`; err.hidden = false; } if(btn) { btn.disabled = false; btn.textContent = 'Enviar solicitud'; } }
  });
}

if (pg === 'home') {
  if (typeof HOME_TEXTS !== 'undefined') {
    const h1 = $('.hero h1'), hl = $('.hero .lead');
    if (h1 && HOME_TEXTS.heroTitle) h1.innerHTML = esc(HOME_TEXTS.heroTitle).replace(/\n/g, '<br>');
    if (hl && HOME_TEXTS.heroLead) hl.textContent = HOME_TEXTS.heroLead;
    const xe = $('#navidad .eyebrow'), xh = $('#navidad h2'), xp = $('#navidad .xmas > p');
    if (xe && HOME_TEXTS.xmasEyebrow) xe.textContent = HOME_TEXTS.xmasEyebrow;
    if (xh && HOME_TEXTS.xmasTitle) xh.innerHTML = esc(HOME_TEXTS.xmasTitle).replace(/\n/g, '<br>');
    if (xp && HOME_TEXTS.xmasLead) xp.textContent = HOME_TEXTS.xmasLead;
  }
  const heroArt = $('#hero-art');
  if (heroArt) heroArt.innerHTML = '<svg viewBox="0 0 300 360" preserveAspectRatio="xMaxYMid meet">' + Array.from({ length: 36 }, (_, i) => { const w = 60 + 70 * Math.abs(Math.sin(i / 5.2)) + (i > 28 ? (i - 28) * 8 : 0); return `<rect x="${150 - w}" y="${330 - i * 9}" width="${w * 2}" height="8" rx="3" fill="hsl(${152 - i * 1.55} 78% ${46 + i * .65}%)"/>`; }).join('') + '</svg>';
  
  const feat = $('#feat');
  if (feat) feat.innerHTML = HERO.map(byId).filter(Boolean).map(card).join('');
  
  const yaMostrados = new Set([...HERO]);
  const colSec = $('#navidad');
  if (typeof COLLECTIONS !== 'undefined' && Array.isArray(COLLECTIONS)) {
    if (!COLLECTIONS.length) {
      if (colSec) colSec.style.display = 'none';
    } else if (colSec) {
      colSec.style.display = '';
      colSec.innerHTML = COLLECTIONS.map((col, ci) => {
        const picked = Array.isArray(col.ids) && col.ids.length
          ? col.ids.map(byId).filter(Boolean).slice(0, 3) : [];
        const list = picked.length
          ? picked
          : (col.cat ? PRODUCTS.filter(p => p.cat === col.cat || p.cat2 === col.cat).slice(0, 3) : []);
        list.forEach(p => yaMostrados.add(p.id));
        const href = col.cat ? `catalogo.html?cat=${encodeURIComponent(col.cat)}` : 'catalogo.html';
        const bg = /^#[0-9a-fA-F]{6}$/.test(col.color || '')
          ? ` style="background:linear-gradient(145deg,${col.color} 0%,${col.color}dd 100%)${ci > 0 ? ';margin-top:20px' : ''}"`
          : (ci > 0 ? ' style="margin-top:20px"' : '');
        const cardsHtml = list.length
          ? `<div class="xmas-cards">${list.map(p => `<a class="mini" href="producto.html?id=${p.id}"><div class="mc-img">${pic(p)}</div><div class="mc-name">${esc(p.name)}</div><div class="mc-price">Desde ${eur(p.price)}</div></a>`).join('')}</div>`
          : '';
        return `<div class="xmas"${bg}>${col.eyebrow ? `<span class="eyebrow">${esc(col.eyebrow)}</span>` : ''}<h2>${esc(col.title || '').replace(/\n/g, '<br>')}</h2>${col.lead ? `<p>${esc(col.lead)}</p>` : ''}${cardsHtml}<a class="btn white block" href="${href}">${esc(col.btnText || 'Ver la colección →')}</a></div>`;
      }).join('');
    }
  } else {
    const customXmas = (typeof XMAS_IDS !== 'undefined' && Array.isArray(XMAS_IDS) && XMAS_IDS.length)
      ? XMAS_IDS.map(byId).filter(Boolean).slice(0, 3) : [];
    const xmasList = customXmas.length ? customXmas : PRODUCTS.filter(p => p.cat === 'navidad').slice(0, 3);
    // "Últimos trabajos" ignora lo que ya se ve arriba (Destacados y Colección) para que no se repitan las fotos
    xmasList.forEach(p => yaMostrados.add(p.id));
    const xmas = $('#xmas-cards');
    if (xmas) xmas.innerHTML = xmasList.map(p => `<a class="mini" href="producto.html?id=${p.id}"><div class="mc-img">${pic(p)}</div><div class="mc-name">${esc(p.name)}</div><div class="mc-price">Desde ${eur(p.price)}</div></a>`).join('');
  }
  
  $$('[data-promo]').forEach(el => { const id = el.dataset.promo, m = PROMOS[id]; if(m) el.innerHTML = `<a class="promo" data-tone="${m.tone}" href="generadores.html?id=${id}"><div class="pm-img"><img src="img/promo-${id}.jpg" alt="" data-e="${m.emoji}" loading="lazy" onerror="phFix(this)"></div><div class="pm-txt"><em class="pm-kicker">Generador 3D</em><b>${m.title}</b><span>${m.text}</span></div><span class="pm-go" aria-hidden="true">→</span></a>`; });
  
  const cats = $('#cats'), catsSec = $('#cats-sec');
  const activeCats = [...new Set([...HOME_CATS, ...CATS.map(c => c.id)])]
    .map(catOf)
    .filter(c => c && PRODUCTS.some(p => p.cat === c.id))
    .slice(0, 4);
  if (cats && activeCats.length >= 2) {
    cats.innerHTML = activeCats.map(c => `<a class="ctile" href="catalogo.html?cat=${c.id}"><div class="cimg" style="background:${CAT_TINT[c.id] || '#E9EFEC'}"><img src="img/cat-${c.id}.jpg" alt="" data-e="${CAT_EMOJI[c.id] || '📦'}" loading="lazy" onerror="phFix(this)"></div><div class="cname"><b>${c.name}</b><span>${PRODUCTS.filter(p => p.cat === c.id).length}</span></div></a>`).join('');
  } else if (catsSec) {
    catsSec.hidden = true;
  }

  const packList = PRODUCTS.filter(p => p.pack).slice(0, 3);
  const packsSec = $('#packs-sec'), homePacks = $('#home-packs');
  if (packsSec && homePacks && packList.length) {
    homePacks.innerHTML = packList.map(card).join('');
    packsSec.hidden = false;
  }
  
  const guides = $('#home-guides');
  if (guides) guides.innerHTML = GUIDES.slice(0, 3).map(g => `<article class="gcard"><small>${g.tag}</small><h3>${g.title}</h3><p>${g.intro}</p><a href="guias.html#${g.id}">Leer guía</a></article>`).join('');
  
  let cat = 'todo';
  const draw = () => { 
    const l = (cat === 'todo' ? PRODUCTS : PRODUCTS.filter(p => p.cat === cat)).filter(p => !yaMostrados.has(p.id)).slice(0, 8); 
    const grid = $('#home-grid');
    if (grid) grid.innerHTML = l.length ? l.map(card).join('') : '<div class="empty">Aún no hay modelos en esta categoría.</div>'; 
    const all = $('#home-all');
    if (all) all.href = 'catalogo.html' + (cat === 'todo' ? '' : '?cat=' + cat); 
  };
  
  const chips = $('#home-chips');
  if (chips) {
    chips.innerHTML = chipsHTML(cat);
    chips.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.cat; $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
  }
  draw();
}

if (pg === 'catalogo') {
  const u = new URLSearchParams(location.search); let cat = CATS.some(c => c.id === u.get('cat')) ? u.get('cat') : 'todo', q = u.get('q') || '', sort = 'rel';
  let cols = +localStorage.getItem('cols3d') || (innerWidth < 700 ? 2 : 3);
  const setCols = n => { cols = n; localStorage.setItem('cols3d', n); const grid = $('#grid'); if(grid) { grid.dataset.cols = n; grid.style.setProperty('--cols', n); } $$('#vt button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); };
  const vt = $('#vt');
  if (vt) vt.onclick = e => { const b = e.target.closest('button'); if (b) setCols(+b.dataset.n); }; setCols(cols);
  
  const qEl = $('#q'); if (qEl) qEl.value = q;
  const chipsEl = $('#chips'); if (chipsEl) chipsEl.innerHTML = chipsHTML(cat);
  
  const draw = () => {
    let l = PRODUCTS.filter(p => (cat === 'todo' || p.cat === cat) && (p.name + ' ' + (catOf(p.cat)?.name || '')).toLowerCase().includes(q.toLowerCase()));
    if (sort === 'asc') l.sort((a, b) => a.price - b.price); if (sort === 'desc') l.sort((a, b) => b.price - a.price); if (sort === 'name') l.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    
    const title = $('#cat-title'); if (title) title.textContent = cat === 'todo' ? 'Catálogo' : catOf(cat).name;
    const desc = $('#cat-desc'); if (desc) desc.textContent = cat === 'todo' ? 'Piezas impresas en 3D en series cortas, con acabados cuidados y los colores que tú elijas. Cuando se agota un color, no vuelve.' : (catOf(cat)?.blurb || '');
    const count = $('#count'); if (count) count.textContent = `${l.length} ${l.length === 1 ? 'modelo' : 'modelos'}`;
    
    const grid = $('#grid');
    if (grid) grid.innerHTML = l.length ? l.map(card).join('') : '<div class="empty">No hay modelos que coincidan. <a href="personalizado.html" style="text-decoration:underline">¿Quieres pedirlo a medida?</a></div>';
    
    const p = new URLSearchParams(); if (cat !== 'todo') p.set('cat', cat); if (q) p.set('q', q); history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  };
  
  if (chipsEl) chipsEl.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.cat; $$('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
  if (qEl) qEl.oninput = e => { q = e.target.value.trim(); draw(); };
  const sortEl = $('#sort'); if (sortEl) sortEl.onchange = e => { sort = e.target.value; draw(); };
  draw();
}


// Descripciones comerciales por producto (independientes del bloque AUTO-PRODUCTS para que no se borren al sincronizar)
const PROD_DESC = {
  'Jersey-Personalizable': { d: 'Adorno navideño con forma de jersey listo para personalizar con un nombre o fecha. Queda genial colgado en el árbol, atado a un regalo o como detalle para cada invitado.', ideal: 'Árbol, regalos y cenas' },
  'Miniatura-Grinch': { d: 'Figura decorativa del Grinch con gran nivel de detalle, perfecta para dar un toque divertido y diferente a tu estantería, escritorio o mesa navideña.', ideal: 'Regalo original y estantería' },
  'Llavero-Navideño-Personalizado': { d: 'Un detalle ligero, resistente y personalizable para llevar siempre encima o repartir en amigo invisible, colegio o empresa.', ideal: 'Amigo invisible y detalles' },
  'Arbol-de-Navidad': { d: 'Árbol decorativo de sobremesa con líneas limpias que viste cualquier rincón sin ocupar espacio. Combina varios colores para crear un pequeño conjunto.', ideal: 'Centro de mesa y escritorio' },
  'Reno-Minimalista': { d: 'Silueta de reno de estilo nórdico y moderno. Aporta ambiente navideño elegante en salones, recibidores o muebles bajos.', ideal: 'Decoración minimalista' },
  'Bola-de-Snoopy': { d: 'Adorno colgante de Snoopy ligero y duradero, pensado para aguantar muchas Navidades sin romperse como el cristal. Disponible en dos tamaños.', ideal: 'Árbol y fans de Snoopy' },
  'Casa-Navideña-Kit': { d: 'Kit decorativo de casita navideña ideal para montar y colocar como protagonista en tu estantería o mesa. Un plan creativo estupendo para regalar.', ideal: 'Regalo creativo y decoración' },
  'Bola-de-Stich': { d: 'Bola plana de Stitch ligera, irrompible y súper resultona en el árbol. Disponible en tamaño estándar y grande, en el color que prefieras.', ideal: 'Árbol, peques y fans de Stitch' },
  'cuenco-de-arbol': { d: 'Cuenco decorativo con forma de árbol, ideal para bombones, caramelos, frutos secos o como vaciabolsillos con espíritu navideño.', ideal: 'Mesa dulce y recibidor' },
  'Bandejas-de-Arbol-Apilables': { d: 'Bandeja con forma de árbol pensada para apilar varias y servir aperitivos o dulces en la mesa con un toque original y ordenado.', ideal: 'Mesas navideñas y dulces' },
  'Cuenco-de-Papa-Noel': { d: 'Uno de los favoritos del taller: simpático cuenco de Papá Noel perfecto para caramelos, llaves o pequeños detalles en el salón o la entrada.', ideal: 'Regalo estrella y dulces' },
  'Lazo-Navideño': { d: 'Lazo con volumen para el árbol, coronas de puerta o para dar un acabado reutilizable y especial a tus paquetes de regalo.', ideal: 'Árbol, puertas y envoltorios' },
  'Silueta-de-Reno': { d: 'Figura estilizada de reno pensada para decorar baldas, chimeneas o mesas. Ligera, estable y fácil de combinar en cualquier color.', ideal: 'Salón, baldas y recibidor' },
  'Gorro-Personalizado': { d: 'Adorno de gorro navideño personalizable con el nombre que elijas. Muy popular para marcar el sitio de cada persona en la cena de Navidad.', ideal: 'Árbol y marcasitios' },
  'Aro-para-Servilleta': { d: 'Servilletero temático que transforma la presentación de la mesa en segundos. Elige un solo color elegante o combina varios para cada comensal.', ideal: 'Cenas y comidas en familia' },
  'cuenco-de-caramelo': { d: 'Cuenco alargado con diseño festivo para presentar turrones, polvorones, bombones o pequeños adornos en el centro de la mesa.', ideal: 'Centro de mesa y sobremesa' },
  'grinch-noel': { d: 'Figura de gran altura (25 cm) del Grinch vestido de Papá Noel. Una pieza protagonista con presencia real que roba todas las miradas.', ideal: 'Pieza protagonista y regalo' },
  'cuenco-de-gorro': { d: 'Mini cuenco con forma de gorro navideño, perfecto para pequeños detalles, anillos o acompañar una caja de regalo.', ideal: 'Pequeños detalles y anillos' },
  'bola-de-minie-mouse': { d: 'Adorno de Minnie Mouse ligero e irrompible, ideal para darle un toque Disney al árbol en tu color favorito.', ideal: 'Árbol y regalo infantil' },
  'bola-de-jengibre-personalizable': { d: 'Adorno de galleta de jengibre listo para llevar tu nombre. Un clásico entrañable que se convierte en recuerdo de cada Navidad.', ideal: 'Árbol y regalo familiar' },
  'oso-de-peluche-de-navidad': { d: 'Figura decorativa de osito navideño con acabado cuidado y tacto agradable. Un regalo tierno y duradero para cualquier edad.', ideal: 'Regalo especial y dormitorio' }
};

// Configurador unificado de pack: muestra cada pieza, talla fija, enlace y selector de color inline (sin duplicar listas)
const packConfig = (p, packColors) => {
  const k = p.pack;
  const filas = k.items.map((x, idx) => {
    const t = x.prod;
    const tallaTxt = x.sizeLabel && x.sizeLabel.toLowerCase() !== 'único' ? `Talla ${x.sizeLabel}` : '';
    const dm = x.dims ? x.dims.replace(/x/gi, ' × ') + ' mm' : '';
    const multi = x.colors.length > 1;
    const sel = packColors[idx] || x.colors[0] || 'Único';
    return `<li class="pk-cfg-row">
      <a class="pk-img" href="producto.html?id=${t.id}" style="--tint:${CAT_TINT[t.cat] || '#eee'}">${pic(t)}</a>
      <div class="pk-cfg-main">
        <div class="pk-cfg-top">
          <a class="pk-name" href="producto.html?id=${t.id}">${x.cantidad > 1 ? `<span>${x.cantidad} ×</span> ` : ''}${esc(t.name)}</a>
          <a class="pk-mini-link" href="producto.html?id=${t.id}">Ver ficha ↗</a>
        </div>
        <small class="pk-meta">${[tallaTxt, dm, `${eur(x.unitPrice)}${x.cantidad > 1 ? ' c/u' : ''}`].filter(Boolean).join(' · ')}</small>
        ${multi
          ? `<div class="pk-sw-wrap">
              <span class="pk-chosen">Color: <b id="pk-lbl-${idx}">${esc(sel)}</b></span>
              <div class="pk-sw-row" data-k="pcolor" data-pi="${idx}" role="group" aria-label="Color para ${esc(t.name)}">
                ${x.colors.map((c, i) => {
                  const dot = swDot(c);
                  return `<button type="button" class="pill pk-sw-btn${dot ? ' has-dot' : ''}${i ? '' : ' on'}" data-v="${esc(c)}" title="${esc(c)}" aria-label="${esc(c)}">${dot || esc(c)}</button>`;
                }).join('')}
              </div>
            </div>`
          : `<span class="pk-chosen fixed">Color único (${esc(sel)})</span>`
        }
      </div>
    </li>`;
  }).join('');
  return `<div class="pack-box pack-cfg">
    <div class="pk-cfg-head"><h2>Qué incluye · elige tus colores</h2><span class="pk-talla-chip">Tallas fijas</span></div>
    <ul class="pk-list">${filas}</ul>
    <p class="pk-save">${k.descuento > 0 ? `Por separado: <s>${eur(k.base)}</s> · <b>Ahorras ${eur(k.ahorro)} (-${k.descuento}%)</b>` : `Total por separado: ${eur(k.base)}`}</p>
  </div>`;
};

// Bloque descriptivo y de valor añadido bajo la foto en todas las fichas
const prodExtra = (p, esGen) => {
  const meta = PROD_DESC[p.id];
  const copy = p.pack
    ? (p.desc || `Pack de ${p.pack.items.reduce((s, x) => s + x.cantidad, 0)} piezas coordinadas con tallas ya ajustadas para ofrecerte un precio cerrado${p.pack.descuento > 0 ? ` y un ${p.pack.descuento} % de ahorro directo` : ''}.`)
    : esGen
      ? p.desc
      : (p.desc || (meta && meta.d) || `Pieza decorativa ${p.name} impresa en 3D bajo demanda con acabado cuidado y pensada para durar. Personalízala con el color y las notas que quieras.`);
  const ideal = p.pack
    ? 'Regalo completo y ahorro'
    : esGen
      ? 'Regalo 100 % único'
      : ((meta && meta.ideal) || 'Decoración y regalo');
  return `<section class="prod-extra" aria-label="Descripción y detalles">
    <span class="px-kicker">Descripción</span>
    <p class="px-lead">${p.pack || esGen || !meta ? esc(copy) : copy}</p>
    <dl class="px-specs">
      <div><dt>Ideal para</dt><dd>${esc(ideal)}</dd></div>
      <div><dt>Material</dt><dd>PLA+ ecológico de alta calidad</dd></div>
      <div><dt>Fabricación</dt><dd>Impreso 1 a 1 bajo demanda</dd></div>
      <div><dt>Cuidados</dt><dd>Paño suave · sin agua caliente ni sol directo</dd></div>
    </dl>
    <div class="px-trust">
      <span>✓ Revisión manual</span>
      <span>✓ Reserva sin pagar</span>
      <span>✓ Recogida gratis</span>
    </div>
  </section>`;
};

if (pg === 'producto') {
  const id = new URLSearchParams(location.search).get('id');
  const root = $('#prod') || document.createElement('div');
  const esGen = isGen(id);
  const p = esGen ? genAsProduct(id) : byId(id);
  if (!p) {
    root.innerHTML = '<div class="empty" style="margin:40px 0">No encontramos este producto. <a href="catalogo.html" style="text-decoration:underline">Volver al catálogo</a></div>';
  } else {
    document.title = `${p.name} · ${SITE.name}`;
    let color = p.colors[0], size = p.sizes[0], qty = 1;
    const packColors = p.pack ? p.pack.items.map(x => x.colors[0] || 'Único') : [];
    let genFiles = [];
    const crumb = esGen
      ? `<nav class="crumb"><a href="generadores.html">Generadores</a> / <span>${esc(p.name)}</span></nav>`
      : `<nav class="crumb"><a href="catalogo.html">Catálogo</a> / <a href="catalogo.html?cat=${p.cat}">${catOf(p.cat).name}</a></nav>`;
    const tagGen = esGen ? `<p class="gen-tag">Generador personalizado</p>` : (p.pack && p.pack.descuento > 0 ? `<p class="gen-tag">Pack ahorro · -${p.pack.descuento}%</p>` : '');
    const gallery = esGen
      ? `<div class="gen-ficha-gal">
           <div class="gen-ficha-img"><img src="img/gen-${id}-1.jpg" alt="" data-e="${p.emoji}" loading="lazy" onerror="phFix(this)"></div>
           <div class="gen-ficha-img"><img src="img/gen-${id}-2.jpg" alt="" data-e="${p.emoji}" loading="lazy" onerror="phFix(this)"></div>
           <div class="gen-ficha-img"><img src="img/gen-${id}-3.jpg" alt="" data-e="${p.emoji}" loading="lazy" onerror="phFix(this)"></div>
         </div>`
      : `<div class="pimg gal" style="--tint:${CAT_TINT[p.cat]}"><div class="gal-track" id="gal-track"><div class="gal-s">${pic(p)}</div></div><button type="button" class="gal-nav gal-prev" id="gal-prev" aria-label="Foto anterior" hidden>‹</button><button type="button" class="gal-nav gal-next" id="gal-next" aria-label="Foto siguiente" hidden>›</button><span class="gal-count" id="gal-count" hidden></span><div class="gal-dots" id="gal-dots" hidden></div></div>`;
    const zonaImgs = esGen
      ? `<div class="opt"><label>Imágenes de referencia <span class="opt-t">(hasta 3 · 5 MB c/u)</span></label>
           <div class="upl"><label class="drop" for="gen-files">＋ Añadir imágenes</label><input type="file" id="gen-files" accept="image/*" multiple hidden><div class="thumbs" id="gen-thumbs"></div></div>
         </div>`
      : '';
    const notesLabel = esGen ? 'Notas para el diseño' : 'Notas de personalización';
    const shortLead = p.pack
      ? (p.desc || '')
      : esGen
        ? (p.desc || '')
        : (p.desc || (PROD_DESC[p.id] ? PROD_DESC[p.id].d.split('. ')[0] + '.' : (p.cat ? catOf(p.cat).blurb : '')));

    const regularSelectors = !p.pack
      ? `${p.colors && p.colors.length > 1
          ? `<div class="opt"><label>Color: <strong id="color-lbl" style="color:var(--ink);text-transform:capitalize">${esc(color)}</strong></label><div class="pills" data-k="color">${p.colors.map((x, i) => `<button type="button" class="pill pill-sw ${i ? '' : 'on'}" data-v="${esc(x)}">${swDot(x)}<span>${esc(x)}</span></button>`).join('')}</div></div>`
          : `<div class="opt"><label>Color</label><p style="padding:4px 0;font-weight:600;text-transform:capitalize">${esc(p.colors && p.colors[0] || 'Único')}</p></div>`
        }
        <div class="opt" id="size-selector-container">
          <label>Tamaño y medidas</label>
          <div class="pills" data-k="size">
            ${p.sizes.map((s, i) => `<button type="button" class="pill ${i ? '' : 'on'}" data-v="${i}">${esc(s.label)}</button>`).join('')}
          </div>
          <div class="size-box" id="size-details-box">
            <strong>📐 Medidas y detalles</strong>
            <span id="dims-v"></span>
            <div id="size-extras"></div>
          </div>
        </div>`
      : '';

    root.innerHTML = `<div class="pgrid"><div class="pmedia">${gallery}${prodExtra(p, esGen)}</div><div class="pinfo">
      <div class="crumb-row">${crumb}<button type="button" class="share-btn" id="share-btn" aria-label="Compartir enlace"><svg viewBox="0 0 24 24"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7M16 6l-4-4-4 4M12 2v13"/></svg><span>Compartir</span></button></div>
      <h1>${esc(p.name)}</h1>
      ${tagGen}
      <div class="pprice" id="pp"></div>
      ${shortLead ? `<p class="lead">${esc(shortLead)}</p>` : ''}
      ${p.pack ? packConfig(p, packColors) : regularSelectors}
      <div class="opt"><label>Cantidad</label><div class="qty"><button type="button" id="qm" aria-label="Menos">−</button><span id="qv">1</span><button type="button" id="qp" aria-label="Más">+</button></div></div>
      ${zonaImgs}
      <div class="opt"><label for="notes">${notesLabel}</label><textarea id="notes" rows="3" placeholder="${p.pack ? 'Ej.: si quieres combinar colores en piezas repetidas o añadir algún nombre' : 'Ej.: con mi nombre o cualquier detalle'}"></textarea></div>
      <label class="gift-chk"><input type="checkbox" id="gift-opt"><span><b>🎁 Es para regalo</b><small>Te lo preparamos con cuidado extra (sin coste).</small></span></label>
      <button class="btn big accent" id="add"></button>
      <ul class="assure"><li>No se cobra nada ahora: te enviamos el enlace de pago tras revisar tu reserva</li><li>📍 Recogida en punto de entrega · <b>envío gratis</b></li>${esGen ? '<li>Te enviamos un boceto antes de fabricar</li>' : '<li>Puedes personalizarlo con tus notas</li>'}</ul>
      <div style="margin-top:22px"><details><summary>Material y acabado</summary><p>Impreso en 3D bajo demanda en PLA+. Si necesitas un material más resistente (PETG) o un color especial, indícalo en las notas.</p></details>
      <details><summary>Fabricación y plazos</summary><p>Se fabrica después de tu reserva. Te indicamos el plazo estimado en el correo con el enlace de pago.</p></details>
      <details><summary>Envío</summary><p>La entrega se hace en punto de recogida y el <b>envío es gratis</b> en todos los pedidos. <a href="legal.html#envios" style="text-decoration:underline">Más información</a>.</p></details></div>
    </div></div>
    <div class="buybar"><div><small>Total</small><b id="bp"></b></div><button class="btn" id="add2">Añadir a la cesta</button></div>`;
    
    const upd = () => { 
      const dm = size.dims || p.dims || '';
      const dimsV = $('#dims-v');
      const extrasV = $('#size-extras');
      if (dimsV) dimsV.textContent = dm ? dm.replace(/x/gi, ' × ') + ' mm' : 'Medidas no indicadas: pregúntanos si las necesitas.';
      if (extrasV) { extrasV.textContent = p.sizes.length > 1 ? `Precio para este tamaño: ${eur(p.price + size.delta)}` : ''; extrasV.hidden = p.sizes.length < 2; }

      const pr = p.price + size.delta; 
      const pp = $('#pp');
      if (pp) {
        pp.innerHTML = p.pack && p.pack.descuento > 0
          ? `${eur(pr)} <s class="was">${eur(p.pack.base)}</s> <span class="pp-save">Ahorras ${eur(p.pack.ahorro)}</span>`
          : eur(pr);
      }
      const qv = $('#qv'); if (qv) qv.textContent = qty; 
      const add = $('#add'); if (add) add.textContent = `Añadir a la cesta · ${eur(pr * qty)}`; 
      const bp = $('#bp'); if (bp) bp.textContent = eur(pr * qty); 
    }; 
    upd();
    
    if (!esGen) {
      const tr = $('#gal-track'), dots = $('#gal-dots'), prev = $('#gal-prev'), nextB = $('#gal-next'), cnt = $('#gal-count'), srcs = [`img/${p.id}.jpg`];
      const cur = () => Math.max(0, Math.min(srcs.length - 1, Math.round(tr.scrollLeft / (tr.clientWidth || 1))));
      const goTo = i => { if (tr) tr.scrollTo({ left: Math.max(0, Math.min(srcs.length - 1, i)) * tr.clientWidth, behavior: 'smooth' }); };
      const mark = () => {
        if (!tr) return; const i = cur();
        if (dots) [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
        if (cnt) cnt.textContent = `${i + 1} / ${srcs.length}`;
        if (prev) prev.disabled = i === 0; if (nextB) nextB.disabled = i === srcs.length - 1;
      };
      const drawDots = () => {
        const multi = srcs.length > 1;
        if (dots) { dots.hidden = !multi; dots.innerHTML = srcs.map((_, i) => `<button type="button" data-d="${i}" aria-label="Foto ${i + 1}"></button>`).join(''); }
        [prev, nextB, cnt].forEach(x => { if (x) x.hidden = !multi; });
        mark();
      };
      const next = n => { if (n > 10) return; const src = `img/${p.id}-${n}.jpg`, im = new Image(); im.onload = () => { srcs.push(src); const d = document.createElement('div'); d.className = 'gal-s'; d.innerHTML = `<img src="${src}" alt="${esc(p.name)} ${n}" loading="lazy" draggable="false">`; if (tr) tr.appendChild(d); drawDots(); next(n + 1); }; im.src = src; };
      next(2); drawDots();
      if (tr) {
        tr.setAttribute('tabindex', '0');
        tr.addEventListener('scroll', mark, { passive: true });
        tr.addEventListener('keydown', k => { if (k.key === 'ArrowLeft') { goTo(cur() - 1); k.preventDefault(); } if (k.key === 'ArrowRight') { goTo(cur() + 1); k.preventDefault(); } });
        // arrastrar con el ratón (en táctil el deslizamiento ya es nativo)
        let down = false, sx = 0, sl = 0, moved = false;
        tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = tr.scrollLeft; tr.classList.add('drag'); });
        window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; tr.scrollLeft = sl - dx; });
        window.addEventListener('pointerup', () => { if (!down) return; down = false; tr.classList.remove('drag'); goTo(cur()); });
        tr.addEventListener('click', e => { if (moved) { e.stopImmediatePropagation(); e.preventDefault(); moved = false; } }, true);
      }
      if (prev) prev.onclick = () => goTo(cur() - 1);
      if (nextB) nextB.onclick = () => goTo(cur() + 1);
      if (dots) dots.onclick = e => { const b = e.target.closest('button'); if (b) goTo(+b.dataset.d); };
      if (tr) tr.onclick = e => {
        if (!e.target.closest('.gal-s img')) return;
        let i = cur();
        const lb = document.createElement('div'); lb.className = 'lb';
        const show = () => lb.innerHTML = `<button class="lb-x" aria-label="Cerrar">✕</button>${srcs.length > 1 ? '<button class="lb-p" aria-label="Anterior">‹</button><button class="lb-n" aria-label="Siguiente">›</button><span class="lb-c">' + (i + 1) + ' / ' + srcs.length + '</span>' : ''}<img src="${srcs[i]}" alt="">`;
        const close = () => { lb.remove(); document.removeEventListener('keydown', key); document.body.style.overflow = ''; goTo(i); };
        const go = d => { i = (i + d + srcs.length) % srcs.length; show(); };
        const key = k => { if (k.key === 'Escape') close(); if (k.key === 'ArrowLeft') go(-1); if (k.key === 'ArrowRight') go(1); };
        lb.onclick = ev => { if (ev.target.classList.contains('lb-p')) go(-1); else if (ev.target.classList.contains('lb-n')) go(1); else if (ev.target.tagName !== 'IMG') close(); };
        let tx = null; lb.addEventListener('touchstart', ev => { tx = ev.touches[0].clientX; }, { passive: true });
        lb.addEventListener('touchend', ev => { if (tx === null || srcs.length < 2) return; const dx = ev.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); });
        show(); document.body.appendChild(lb); document.body.style.overflow = 'hidden'; document.addEventListener('keydown', key);
      };
    }
    if (esGen) {
      const drawThumbs = () => { const th = $('#gen-thumbs'); if(th) th.innerHTML = genFiles.map((x, i) => `<div class="thumb"><img src="${URL.createObjectURL(x)}" alt=""><button type="button" data-gi="${i}" aria-label="Quitar">✕</button></div>`).join(''); };
      const genFilesEl = $('#gen-files');
      if (genFilesEl) genFilesEl.onchange = e => {
        for (const x of e.target.files) { if (genFiles.length >= 3) break; if (!x.type.startsWith('image/') || x.size > 5e6) continue; genFiles.push(x); }
        e.target.value = ''; drawThumbs();
      };
      const genThumbs = $('#gen-thumbs');
      if (genThumbs) genThumbs.onclick = e => { const b = e.target.closest('button'); if (b) { genFiles.splice(+b.dataset.gi, 1); drawThumbs(); } };
    }
    root.onclick = e => {
      const b = e.target.closest('.pill');
      if (b) {
        const g = b.parentElement;
        $$('.pill', g).forEach(x => x.classList.toggle('on', x === b));
        if (g.dataset.k === 'pcolor') {
          const pi = +g.dataset.pi;
          packColors[pi] = b.dataset.v;
          const lbl = $(`#pk-lbl-${pi}`); if (lbl) lbl.textContent = b.dataset.v;
        } else if (g.dataset.k === 'color') {
          color = b.dataset.v;
          const lbl = $('#color-lbl'); if (lbl) lbl.textContent = color;
        } else {
          size = p.sizes[+b.dataset.v];
        }
        upd();
      }
      if (e.target.closest('#share-btn')) {
        const shareData = { title: `${p.name} · ${SITE.name}`, text: shortLead || p.name, url: location.href };
        if (navigator.share) {
          navigator.share(shareData).catch(() => {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(location.href).then(() => toast('Enlace copiado')).catch(() => toast('Copia el enlace desde la barra'));
        }
        return;
      }
      if (e.target.id === 'qm' && qty > 1) { qty--; upd(); } if (e.target.id === 'qp') { qty++; upd(); }
      if (e.target.id === 'add' || e.target.id === 'add2') {
        const chosenColor = p.pack
          ? p.pack.items.map((x, i) => `${x.cantidad > 1 ? x.cantidad + '× ' : ''}${x.prod.name}: ${packColors[i]}`).join(' · ')
          : color;
        const rawNotes = $('#notes')?.value.trim() || '';
        const isGift = $('#gift-opt')?.checked;
        const finalNotes = isGift ? (rawNotes ? `[Para regalo] ${rawNotes}` : '[Para regalo]') : rawNotes;
        addItem({ id: p.id, name: p.name, color: chosenColor, size: size.label, notes: finalNotes, qty, price: Math.round((p.price + size.delta) * 100) / 100, files: esGen ? genFiles.map(f => f.name) : [] });
        toast(`${p.name} añadido`, ['carrito.html', 'Ver cesta']);
      }
    };
    if (!esGen) {
      const rel = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 3);
      if (rel.length) { const relSec = $('#related'); if(relSec) relSec.innerHTML = rel.map(card).join(''); const sec = $('#rel-sec'); if(sec) sec.hidden = false; }
    }
  }
}

if (pg === 'generadores') {
  const u = new URLSearchParams(location.search);
  const id = GENERADORES[u.get('id')] ? u.get('id') : 'estatua';
  const g = GENERADORES[id];
  const todos = Object.entries(GENERADORES);
  const otros = todos.filter(([k]) => k !== id);
  document.title = `${g.nombre} · Generadores · Estudio Terra`;
  const genEl = $('#gen');
  if (genEl) {
    genEl.innerHTML = `
      <section class="gen-hero">
        <div class="container">
          <span class="eyebrow">Generador 3D personalizado</span>
          <h1>${esc(g.nombre)}</h1>
          <p class="gen-sub">${esc(g.sub)}</p>
          <div class="gen-hero-mark" aria-hidden="true">${g.emoji}</div>
        </div>
      </section>
      <nav class="gen-tabs-wrap" aria-label="Elegir generador"><div class="container gen-tabs">
        ${todos.map(([k, v]) => `<a class="gen-tab${k === id ? ' on' : ''}" href="generadores.html?id=${k}"><span>${v.emoji}</span>${esc(v.nombre)}</a>`).join('')}
      </div></nav>
      <section class="container gen-body">
        <div class="gen-gallery">
          <div class="gen-img"><img src="img/gen-${id}-1.jpg" alt="${esc(g.nombre)} ejemplo 1" data-e="${g.emoji}" loading="lazy" onerror="phFix(this)"></div>
          <div class="gen-img"><img src="img/gen-${id}-2.jpg" alt="${esc(g.nombre)} ejemplo 2" data-e="${g.emoji}" loading="lazy" onerror="phFix(this)"></div>
          <div class="gen-img"><img src="img/gen-${id}-3.jpg" alt="${esc(g.nombre)} ejemplo 3" data-e="${g.emoji}" loading="lazy" onerror="phFix(this)"></div>
        </div>
        <div class="gen-col">
          <h2>Qué es</h2>
          <p>${esc(g.desc)}</p>
          <a class="btn big accent" href="producto.html?id=${id}">Usar este generador · desde ${eur(g.precioBase)}</a>
          <h2>Cómo funciona</h2>
          <ol class="gen-pasos">${g.pasos.map((p, i) => `<li><b>${i + 1}</b><span>${esc(p)}</span></li>`).join('')}</ol>
          <h2>Lo que necesitamos de ti</h2>
          <ul class="gen-necesitas">${g.necesitas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </section>
      <section class="container gen-extra">
        <div><h2>Consejos y buenas prácticas</h2><ul class="gen-necesitas">${g.consejos.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div><h2>Guía rápida</h2><div class="gen-guias">${g.guias.map(x => `<div class="gen-guia"><b>${esc(x.t)}</b><p>${esc(x.p)}</p></div>`).join('')}</div></div>
      </section>
      <section class="container gen-otros">
        <div class="sh"><h2>Otros generadores</h2><a class="link" href="catalogo.html">Ver catálogo</a></div>
        <div class="gen-grid">
          ${otros.map(([k, v]) => `<a class="gen-card" href="generadores.html?id=${k}"><div class="gen-card-img"><img src="img/promo-${k}.jpg" alt="${esc(v.nombre)}" data-e="${v.emoji}" loading="lazy" onerror="phFix(this)"></div><div class="gen-card-body"><b>${esc(v.nombre)}</b><span>${esc(v.sub)}</span></div></a>`).join('')}
        </div>
      </section>`;
    $$('.gen-img img', genEl).forEach(im => {
      im.onclick = () => {
        const lb = document.createElement('div');
        lb.className = 'lb';
        lb.innerHTML = `<button class="lb-x" aria-label="Cerrar">✕</button><img src="${im.src}" alt="">`;
        lb.onclick = e => { if (e.target.tagName !== 'IMG') { lb.remove(); document.body.style.overflow = ''; } };
        document.body.appendChild(lb);
        document.body.style.overflow = 'hidden';
      };
    });
  }
}

if (pg === 'guias') {
  const guidesEl = $('#guides');
  if (guidesEl) guidesEl.innerHTML = GUIDES.map(g => {
    const coverHtml = g.cover ? `<img src="${esc(g.cover)}" alt="${esc(g.title)}" loading="lazy" onerror="this.remove()" style="width:100%;max-height:280px;object-fit:cover;border-radius:10px;margin:0 0 14px">` : '';
    const meta = g.date ? `${esc(g.tag)} · ${esc(g.date)}` : esc(g.tag);
    const bodyHtml = Array.isArray(g.sections) && g.sections.length
      ? g.sections.map(s => `${s.sub ? `<h3 style="margin:14px 0 6px;font-size:1.05rem">${esc(s.sub)}</h3>` : ''}<p>${esc(s.body || '')}</p>`).join('')
      : `<ul>${(g.points || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `<article class="art" id="${esc(g.id)}">${coverHtml}<small>${meta}</small><h2>${esc(g.title)}</h2><p class="muted">${esc(g.intro)}</p>${bodyHtml}</article>`;
  }).join('');
}

if (pg === 'personalizado') {
  initCustom($('#custom-slot'));
  const PEND = '<em class="pend">✏️ Pendiente de completar</em>';
  const visor = src => { const lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = `<button class="lb-x" aria-label="Cerrar">✕</button><img src="${src}" alt="">`; lb.onclick = e => { if (e.target.tagName !== 'IMG') { lb.remove(); document.body.style.overflow = ''; } }; document.body.appendChild(lb); document.body.style.overflow = 'hidden'; };
  // Galería de trabajos reales: las fotos que no existan en /img se ocultan solas
  const gal = $('#medida-gal');
  if (gal) {
    const trabajos = typeof TRABAJOS_A_MEDIDA !== 'undefined' ? TRABAJOS_A_MEDIDA : [];
    gal.innerHTML = trabajos.map(t => `<figure class="wk"><img src="${esc(t.img)}" alt="${esc(t.titulo || 'Trabajo a medida')}" loading="lazy"><figcaption><b>${esc(t.titulo || '')}</b>${t.texto ? `<span>${esc(t.texto)}</span>` : ''}</figcaption></figure>`).join('');
    const check = () => { if (!$('.wk', gal)) { gal.innerHTML = '<p class="wk-empty">Muy pronto verás aquí fotos reales de nuestros trabajos a medida.</p>'; } };
    $$('.wk img', gal).forEach(im => { im.onerror = () => { im.closest('.wk').remove(); check(); }; im.onclick = () => visor(im.src); });
    if (!trabajos.length) check();
  }
  // Blog / casos de éxito
  const blog = $('#casos');
  if (blog) {
    const casos = typeof CASOS_EXITO !== 'undefined' ? CASOS_EXITO : [];
    const f = (v, vacio = PEND) => v ? esc(v) : vacio;
    blog.innerHTML = casos.map(c => `<article class="case" id="${esc(c.id)}">
      <div class="case-cover"><img src="${esc(c.portada || '')}" alt="" loading="lazy" onerror="this.parentNode.classList.add('nocover');this.remove()"><span class="case-ph">📷 Foto de portada</span></div>
      <div class="case-body"><small class="case-tag">Caso de éxito${c.fecha ? ' · ' + esc(c.fecha) : ''}</small><h3>${esc(c.titulo)}</h3>
      <p class="case-sum">${f(c.resumen)}</p>
      <dl class="case-data"><div><dt>Material</dt><dd>${f(c.material, '—')}</dd></div><div><dt>Medidas</dt><dd>${f(c.medidas, '—')}</dd></div><div><dt>Plazo</dt><dd>${f(c.plazo, '—')}</dd></div></dl>
      <h4>El encargo</h4><p>${f(c.encargo)}</p><h4>Cómo lo hicimos</h4><p>${f(c.proceso)}</p><h4>El resultado</h4><p>${f(c.resultado)}</p>
      ${(c.fotos || []).length ? `<div class="case-fotos">${c.fotos.map(x => `<img src="${esc(x)}" alt="" loading="lazy" onerror="this.remove()">`).join('')}</div>` : ''}
      <a class="btn accent" href="#custom-slot">Quiero algo así</a></div></article>`).join('') || '<p class="wk-empty">Pronto publicaremos aquí nuestros casos de éxito.</p>';
    $$('.case-fotos img', blog).forEach(im => im.onclick = () => visor(im.src));
  }
}

if (pg === 'carrito') {
  const draw = () => {
    const lines = $('#lines');
    if (lines) lines.innerHTML = cart.length ? `
      <div class="cart-steps" aria-label="Pasos del pedido">
        <span class="on"><b>1</b> Tu cesta</span>
        <i></i>
        <span><b>2</b> Datos y recogida</span>
        <i></i>
        <span><b>3</b> Confirmación</span>
      </div>
      <div class="cart-list">` + cart.map((i, n) => {
      const p = byId(i.id) || genAsProduct(i.id) || { id: i.id, name: i.name, emoji: '◌' };
      const href = p && p.esGenerador ? `generadores.html?id=${encodeURIComponent(i.id)}` : `producto.html?id=${encodeURIComponent(i.id)}`;
      return `<div class="line">
        <a class="img" href="${href}" aria-label="${esc(i.name)}">${pic(p)}</a>
        <div class="line-info">
          <div class="line-top">
            <a class="line-name" href="${href}">${esc(i.name)}</a>
            <div class="sub">${eur(i.price * i.qty)}</div>
          </div>
          <div class="line-tags">
            ${i.color ? `<span>Color: <b>${esc(i.color)}</b></span>` : ''}
            ${i.size ? `<span>Talla: <b>${esc(i.size)}</b></span>` : ''}
            <span>${eur(i.price)} / ud.</span>
          </div>
          ${i.notes ? `<small class="line-note">📝 ${esc(i.notes)}</small>` : ''}
          ${i.files && i.files.length ? `<small class="line-note">🖼️ Adjuntos: ${esc(i.files.join(', '))}</small>` : ''}
          <div class="line-acts">
            <span class="qty"><button data-a="-" data-n="${n}" aria-label="Menos">−</button><span>${i.qty}</span><button data-a="+" data-n="${n}" aria-label="Más">+</button></span>
            <button class="rm" data-a="x" data-n="${n}">Eliminar</button>
          </div>
        </div>
      </div>`;
    }).join('') + '</div>' : '<div class="empty">Tu cesta está vacía. <a href="catalogo.html" style="text-decoration:underline">Ver el catálogo</a></div>';

    const t = total();
    const base = t / 1.21;
    const iva = t - base;
    const sum = $('#sum');
    if (sum) sum.innerHTML = cart.length ? `
      <h2>Resumen del pedido</h2>
      <p><span>Artículos (${count()})</span><span>${eur(t)}</span></p>
      <p><span>Envío (recogida en punto)</span><span style="color:#065F46;font-weight:600">Gratis</span></p>
      <div class="sum-iva">
        <p><span>Base imponible</span><span>${eur(base)}</span></p>
        <p><span>IVA incluido (21 %)</span><span>${eur(iva)}</span></p>
      </div>
      <p class="tot"><span>Total estimado</span><span>${eur(t)}</span></p>
      <div class="notice notice-ok">
        📍 <b>Envío gratis:</b> recogida en el punto que elijas en el siguiente paso.
      </div>
      <div class="notice">No se realiza ningún cobro ahora. Revisaremos tu reserva y te confirmaremos todo por correo.</div>
      <a class="btn big block accent" href="finalizar.html">Procesar reserva →</a>
      <p class="sum-back"><a href="catalogo.html">← Seguir comprando</a></p>
      <div class="sum-help">
        <div><b>¿Tienes alguna duda o problema?</b><span>Te ayudamos con colores, tamaños o pedidos especiales.</span></div>
        <a class="btn ghost sm-btn" href="contacto.html">Contactar</a>
      </div>` : '';
  };
  const linesEl = $('#lines');
  if (linesEl) linesEl.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = cart[b.dataset.n]; if (b.dataset.a === '+') i.qty++; if (b.dataset.a === '-') i.qty--; if (b.dataset.a === 'x' || i.qty < 1) cart.splice(b.dataset.n, 1); saveCart(); draw(); };
  draw();
}

if (pg === 'finalizar') {
  const checkout = $('#checkout');
  if (!cart.length && checkout) checkout.innerHTML = '<div class="empty">Tu cesta está vacía. <a href="catalogo.html" style="text-decoration:underline">Ir al catálogo</a></div>';
  else if (checkout) {
    const t = total();
    const base = t / 1.21;
    const iva = t - base;
    const sum = $('#sum');
    if (sum) sum.innerHTML = `
      <div class="sum-items">
        ${cart.map(i => {
          const p = byId(i.id) || genAsProduct(i.id) || { id: i.id, name: i.name, emoji: '◌' };
          return `<div class="sum-item">
            <div class="sum-thumb">${pic(p)}<em class="sum-qty">${i.qty}</em></div>
            <div class="sum-meta">
              <b>${esc(i.name)}</b>
              <small>${[i.color, i.size].filter(Boolean).map(esc).join(' · ')} · ${eur(i.price)}/ud.</small>
              ${i.notes ? `<small class="sum-note">📝 ${esc(i.notes)}</small>` : ''}
              ${i.files && i.files.length ? `<small class="sum-note">🖼️ ${esc(i.files.join(', '))}</small>` : ''}
            </div>
            <div class="sum-price">${eur(i.price * i.qty)}</div>
          </div>`;
        }).join('')}
      </div>
      <div class="sum-edit-row">
        <span class="muted">${count()} ${count() === 1 ? 'artículo' : 'artículos'}</span>
        <a href="carrito.html">✎ Editar cesta</a>
      </div>
      <p><span>Envío (recogida en punto)</span><span style="color:#065F46;font-weight:600">Gratis</span></p>
      <div class="sum-iva">
        <p><span>Base imponible</span><span>${eur(base)}</span></p>
        <p><span>IVA incluido (21 %)</span><span>${eur(iva)}</span></p>
      </div>
      <p class="tot"><span>Total estimado</span><span>${eur(t)}</span></p>
      <div class="notice notice-ok" style="margin:.7rem 0 0">📍 <b>Sin cobro ahora:</b> recibirás confirmación y seguimiento por correo.</div>
      <div class="sum-help">
        <div><b>¿Algún problema con tu reserva?</b><span>Escríbenos y lo revisamos contigo.</span></div>
        <a class="btn ghost sm-btn" href="contacto.html">Contactar</a>
      </div>`;
    sum && (sum.dataset.ivaDone = '1');
    
    const form = $('#form');
    if (form) form.addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.target, code = genCode('RES'), btn = $('#send'), err = $('#err'); if (err) err.hidden = true;

      const metodo = f.metodo_pago.value;
      const entrega = f.entrega.value;
      const punto = entrega === 'recogida'
        ? (f.punto_recogida.value === 'otro' ? f.punto_recogida_otro.value : f.punto_recogida.value)
        : '';

      f.codigo.value = code;
      f.total.value = eur(total());
      f.pedido.value = cart.map((i, n) => `${n + 1}. ${i.name} | Cantidad: ${i.qty} | Color: ${i.color} | Tamaño: ${i.size} | Notas: ${i.notes || '-'} | ${eur(i.price)} x ${i.qty} = ${eur(i.price * i.qty)}`).join('\n') + `\nTOTAL ESTIMADO: ${eur(total())}`;

      const order = {
        codigo: code,
        nombre: f.nombre.value,
        email: f.email.value,
        telefono: f.telefono.value,
        notas: f.notas.value,
        direccion: entrega === 'envio' 
          ? `${f.calle.value}, ${f.cp.value} ${f.ciudad.value} (${f.provincia.value})` 
          : `Recogida en: ${punto}`,
        metodo_pago: metodo,
        entrega: entrega,
        punto_recogida: punto,
        items: cart,
        total: total()
      };
      if (btn) { btn.disabled = true; btn.textContent = 'Enviando…'; }
      try {
        await BACKEND.saveOrder(f, order);
        const track = $('#track'); if(track) track.href = `seguimiento.html?codigo=${code}&email=${encodeURIComponent(f.email.value)}`;
        cart = []; saveCart(); const codeEl = $('#code'); if(codeEl) codeEl.textContent = code;
        if (metodo === 'tarjeta') {
          const doneMsg = $('#done-msg'); if(doneMsg) doneMsg.textContent = 'En 24-48 h recibirás en tu correo el enlace de pago seguro con tarjeta.';
        } else {
          const doneMsg = $('#done-msg'); 
          if(doneMsg) doneMsg.textContent = (entrega === 'recogida'
            ? 'Te avisaremos cuando esté listo para recoger en ' + punto + '. Pagarás en efectivo al recoger.'
            : 'Te avisaremos cuando esté listo para enviar. Pagarás en efectivo al recibir.');
        }
        checkout.hidden = true; const done = $('#done'); if(done) done.hidden = false; scrollTo(0, 0);
      } catch (x) {
        if (err) { err.textContent = `No se pudo enviar: ${x.message || 'sin conexión'}`; err.hidden = false; }
        if (btn) { btn.disabled = false; btn.textContent = 'Confirmar reserva'; }
      }
    });
    const copy = $('#copy');
    if (copy) copy.onclick = () => { const codeEl = $('#code'); if(codeEl) navigator.clipboard.writeText(codeEl.textContent).then(() => toast('Código copiado')); };
  }
}

if (pg === 'seguimiento') {
  const f = $('#track-form'), out = $('#out');
  if (f && out) {
    const q = new URLSearchParams(location.search);
    f.codigo.value = (q.get('codigo') || '').toUpperCase();
    f.email.value = q.get('email') || '';
    const btn = f.querySelector('button[type=submit]');
    const ORDEN = typeof ESTADOS !== 'undefined' ? ESTADOS.filter(x => x !== 'Cancelado') : ['Reserva recibida', 'Enlace de pago enviado', 'Pago recibido', 'En fabricación', 'Enviado', 'Entregado'];
    const pintaError = msg => { out.innerHTML = `<div class="trk-err"><b>⚠️ ${esc(msg)}</b><p>Comprueba que el código (por ejemplo RES-A1B2) y el correo son <u>exactamente</u> los de tu mensaje de confirmación. Si sigue sin aparecer, escríbenos desde <a href="contacto.html">Contacto</a> con tu código.</p></div>`; };
    const consulta = async (codigo, email) => {
      const limpio = [codigo.trim().toUpperCase().replace(/\s+/g, ''), email.trim().toLowerCase()];
      try { return await BACKEND.getStatus(limpio[0], limpio[1]); }
      catch (e) {
        // por si el correo se guardó con mayúsculas: se reintenta tal cual lo escribió la persona
        if (/no encontrado|no se encontr/i.test(e.message) && (email.trim() !== limpio[1] || codigo.trim() !== limpio[0])) return await BACKEND.getStatus(codigo.trim(), email.trim());
        throw e;
      }
    };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (btn) { btn.disabled = true; btn.textContent = 'Buscando…'; }
      out.innerHTML = '<p class="trk-wait">⏳ Buscando tu pedido…</p>';
      try {
        const d = await consulta(f.codigo.value, f.email.value);
        if (!d || !d.ok) throw new Error((d && d.error) || 'No se encontró el pedido.');
        const est = d.estado || 'Reserva recibida', cancelado = /cancel/i.test(est);
        const idx = ORDEN.findIndex(x => x.toLowerCase() === est.toLowerCase());
        const esRecogida = d.entrega === 'recogida' || (typeof d.direccion === 'string' && /recogida/i.test(d.direccion));
        out.innerHTML = `
          <div class="trk-head"><span>Pedido ${esc(d.codigo || f.codigo.value)}</span><h2>Hola, ${esc(d.nombre || '')}</h2>
            <p>Estado actual: <b class="${cancelado ? 'is-cancel' : ''}">${esc(est)}</b></p>${d.fecha ? `<small>📅 Reserva del ${esc(d.fecha)}</small>` : ''}</div>
          ${esRecogida ? `<div class="trk-pick">📍 Entrega en punto de recogida · ENVÍO GRATIS${d.punto_recogida ? `<small>Punto: ${esc(d.punto_recogida)}</small>` : ''}</div>` : ''}
          ${cancelado ? '<div class="trk-err"><b>Este pedido está cancelado.</b><p>Si crees que es un error, escríbenos desde Contacto.</p></div>' : `<ol class="trk-steps">${ORDEN.map((x, i) => `<li class="${i < idx ? 'done' : i === idx ? 'now' : ''}"><i>${i < idx ? '✓' : i === idx ? '●' : i + 1}</i><b>${esc(x)}</b></li>`).join('')}</ol>`}
          ${d.items && d.items.length ? `<div class="trk-items"><h3>📦 Resumen del pedido</h3><ul>${d.items.map(it => `<li>${esc(it)}</li>`).join('')}</ul></div>` : ''}`;
      } catch (x) { pintaError(x.message || 'No se pudo consultar el estado.'); }
      finally { if (btn) { btn.disabled = false; btn.textContent = 'Consultar estado'; } }
    });
    if (f.codigo.value && f.email.value) f.requestSubmit();
  }
}

if (pg === 'contacto') {
  const contactForm = $('#contact-form');
  if (contactForm) contactForm.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, err = $('#c-err'), btn = $('#c-send'); if (err) err.hidden = true; if (btn) btn.disabled = true;
    try { 
      if (typeof viaNetlify === 'function') {
        await viaNetlify(f); 
        f.outerHTML = '<div class="notice">¡Mensaje enviado! Te responderemos lo antes posible.</div>'; 
      } else {
        throw new Error('Función viaNetlify no disponible');
      }
    } catch (x) { 
      if (err) { err.textContent = `No se pudo enviar (${x.message || 'sin conexión'}). Escríbenos a ${SITE.email}.`; err.hidden = false; } 
      if (btn) btn.disabled = false; 
    }
  });
}
