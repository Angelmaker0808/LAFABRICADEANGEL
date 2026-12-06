/* =====================================================================
   PACKS · aquí defines tus packs. NO hace falta tocar nada más.
   ---------------------------------------------------------------------
   Cada pack necesita:
     id          → identificador único, sin espacios ni tildes (ej. 'pack-mesa-navidad').
                   Si subes una foto, guárdala como img/<id>.jpg (y img/<id>-2.jpg, -3.jpg…)
     nombre      → el título que verá el cliente.
     descuento   → porcentaje de descuento (10 = 10 %). Pon 0 si no quieres descuento.
     productos   → lista de productos YA EXISTENTES en tu catálogo. Usa su "id"
                   (es el nombre de la foto sin .jpg, y lo ves en la URL: producto.html?id=ESTE).
                   · Para 1 unidad:   'Arbol-de-Navidad'
                   · Para varias:     { id: 'Aro-para-Servilleta', cantidad: 4 }
     descripcion → (opcional) texto de presentación. El listado de productos del pack,
                   con enlace a cada uno, se añade solo debajo.

   PRECIO: se calcula solo = suma de (precio de cada producto × cantidad) − descuento.
   Para editar un precio, cámbialo en el producto individual: el pack se actualiza solo.

   Para añadir otro pack, copia un bloque { ... }, pégalo debajo (con su coma) y cambia los datos.
   Los dos packs de abajo son EJEMPLOS: edítalos o bórralos.
   ===================================================================== */
const PACKS_CONFIG = [
  {
    id: 'pack-mesa-navidena',
    nombre: 'Pack Mesa Navideña',
    descuento: 10,
    productos: [
      { id: 'Aro-para-Servilleta', cantidad: 4 },
      'cuenco-de-caramelo',
      'Arbol-de-Navidad'
    ],
    descripcion: 'Todo lo que necesitas para una mesa de Navidad con carácter, en un solo pedido y con descuento.'
  },
  {
    id: 'pack-bolas-navidad',
    nombre: 'Pack Bolas y Lazo',
    descuento: 15,
    productos: ['Bola-de-Stich', 'Bola-de-Snoopy', 'Lazo-Navideño'],
    descripcion: 'Decora tu árbol con tres piezas divertidas y ahorra comprándolas juntas.'
  }
];
