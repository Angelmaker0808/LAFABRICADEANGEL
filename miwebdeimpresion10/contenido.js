/* =====================================================================
   CONTENIDO de la página "A medida" · edita aquí, sin tocar el diseño.
   ===================================================================== */

// 1) GALERÍA de trabajos reales. Sube las fotos a la carpeta img/ con estos nombres
//    (o cambia las rutas). Las fotos que no existan no se muestran.
//    Para añadir más, copia una línea y cambia img / titulo / texto.
// AUTO-TRABAJOS-START
const TRABAJOS_A_MEDIDA = [
  { img: 'img/a-medida-1.jpg', titulo: 'Título del trabajo 1', texto: 'Una frase sobre este encargo.' },
  { img: 'img/a-medida-2.jpg', titulo: 'Título del trabajo 2', texto: '' },
  { img: 'img/a-medida-3.jpg', titulo: 'Título del trabajo 3', texto: '' },
  { img: 'img/a-medida-4.jpg', titulo: 'Título del trabajo 4', texto: '' },
  { img: 'img/a-medida-5.jpg', titulo: 'Título del trabajo 5', texto: '' },
  { img: 'img/a-medida-6.jpg', titulo: 'Título del trabajo 6', texto: '' }
];
// AUTO-TRABAJOS-END

// 2) BLOG / CASOS DE ÉXITO. Cada caso es un bloque { ... }. Los campos vacíos ('')
//    se muestran como "Pendiente de completar" hasta que los rellenes.
// AUTO-CASOS-START
const CASOS_EXITO = [
  {
    id: 'virgen-medalla',
    titulo: 'Diseño de una Virgen para una medalla grande',
    fecha: '',                              // ej. 'Diciembre 2026'
    portada: 'img/caso-virgen-medalla.jpg', // foto principal
    resumen: '',                            // 1-2 frases que resuman el caso
    material: '',                           // ej. 'PLA+ blanco'
    medidas: '',                            // ej. '12 cm de alto'
    plazo: '',                              // ej. '5 días'
    encargo: '',                            // qué te pidió el cliente
    proceso: '',                            // cómo la diseñaste y fabricaste
    resultado: '',                          // cómo quedó y qué dijo el cliente
    fotos: [                                // fotos extra del proceso/resultado
      'img/caso-virgen-medalla-1.jpg',
      'img/caso-virgen-medalla-2.jpg',
      'img/caso-virgen-medalla-3.jpg'
    ]
  }
];
// AUTO-CASOS-END
