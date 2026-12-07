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
  { img: 'img/a-medida-3.jpg', titulo: 'Título del trabajo 3', texto: '' }
];
// AUTO-TRABAJOS-END

// 2) BLOG / CASOS DE ÉXITO. Cada caso es un bloque { ... }. Los campos vacíos ('')
//    se muestran como "Pendiente de completar" hasta que los rellenes.
// AUTO-CASOS-START
const CASOS_EXITO = [
  {
    id: 'virgen-medalla',
    titulo: 'Diseño de una Virgen para una medalla grande',
    fecha: '',
    portada: 'img/caso-virgen-medalla.jpg',
    resumen: '',
    material: '',
    medidas: '',
    plazo: '',
    encargo: '',
    proceso: '',
    resultado: '',
    fotos: ['img/caso-virgen-medalla-1.jpg', 'img/caso-virgen-medalla-2.jpg', 'img/caso-virgen-medalla-3.jpg']
  }
];
// AUTO-CASOS-END
