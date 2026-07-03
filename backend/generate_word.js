const {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  AlignmentType, PageOrientation, convertInchesToTwip,
  Table, TableRow, TableCell, WidthType, BorderStyle,
  Header, PageNumber, NumberFormat, TabStopPosition, TabStopType,
} = require('docx');
const fs = require('fs');

// APA 7 settings
const FONT = 'Times New Roman';
const FONT_SIZE = 24; // 12pt in half-points
const LINE_SPACING = { line: 480, lineRule: 'auto' }; // double spacing
const MARGINS = {
  top: convertInchesToTwip(1),
  bottom: convertInchesToTwip(1),
  left: convertInchesToTwip(1),
  right: convertInchesToTwip(1),
};

function p(text, options = {}) {
  return new Paragraph({
    spacing: { line: 480, lineRule: 'auto', before: 0, after: 0 },
    indent: options.hanging ? { hanging: convertInchesToTwip(0.5) } : (options.noIndent ? {} : { firstLine: convertInchesToTwip(0.5) }),
    alignment: options.center ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
    children: [
      new TextRun({
        text: text || '',
        font: FONT,
        size: FONT_SIZE,
        bold: options.bold || false,
        italics: options.italic || false,
      }),
    ],
  });
}

function heading(text, level = 1) {
  const isCentered = level === 1;
  return new Paragraph({
    spacing: { line: 480, lineRule: 'auto', before: 0, after: 0 },
    indent: level > 2 ? { firstLine: convertInchesToTwip(0.5) } : {},
    alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
    children: [
      new TextRun({
        text,
        font: FONT,
        size: FONT_SIZE,
        bold: true,
        italics: level === 3 || level === 4,
      }),
    ],
  });
}

function blank() {
  return new Paragraph({
    spacing: { line: 480, lineRule: 'auto', before: 0, after: 0 },
    children: [new TextRun({ text: '', font: FONT, size: FONT_SIZE })],
  });
}

function titleParagraph(text, size = 24) {
  return new Paragraph({
    spacing: { line: 480, lineRule: 'auto', before: 0, after: 0 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, font: FONT, size, bold: size > 24 })],
  });
}

const doc = new Document({
  sections: [
    {
      properties: {
        page: {
          margin: MARGINS,
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({ text: '', font: FONT, size: FONT_SIZE }),
                new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: FONT_SIZE }),
              ],
            }),
          ],
        }),
      },
      children: [
        // ── PORTADA ──────────────────────────────────────────────────────
        blank(), blank(), blank(), blank(),
        titleParagraph('PiendaEmpleo: Diseño e Implementación de un Sistema Web de', 24),
        titleParagraph('Intermediación Laboral para el Municipio de Piendamó, Cauca', 24),
        blank(), blank(),
        titleParagraph('Yenifer Alejandra Iles Hoyos', 24),
        blank(), blank(), blank(),
        titleParagraph('Corporación Unificada Nacional de Educación Superior', 24),
        titleParagraph('Trabajo de Grado 3 - Modelos de Innovación Ingeniería de Sistemas', 24),
        titleParagraph('Ficha: 52231', 24),
        titleParagraph('Hugo Herley Malaver', 24),
        blank(), blank(),
        titleParagraph('29 de junio del 2026', 24),

        // ── PAGE BREAK ───────────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),

        // ── 1. PLANTEAMIENTO DEL PROBLEMA ────────────────────────────────
        heading('1. Planteamiento del Problema'),
        blank(),
        p('En el municipio de Piendamó, el sector comercial y de servicios —incluyendo restaurantes ubicados sobre la Vía Panamericana, almacenes de insumos y tiendas locales— presenta demoras significativas en la cobertura de vacantes laborales. Actualmente, la difusión de ofertas de empleo se realiza principalmente mediante carteles físicos en las fachadas de los establecimientos, lo que limita su alcance geográfico y reduce la visibilidad de las oportunidades disponibles.'),
        blank(),
        p('Como consecuencia, los procesos de contratación pueden superar los 45 días, dificultando la vinculación oportuna de personal idóneo. Esta situación evidencia una asimetría de información entre empleadores y buscadores de empleo, quienes no cuentan con acceso inmediato ni centralizado a las vacantes disponibles en la región.'),
        blank(),
        p('Dicha problemática impacta negativamente tanto en la economía de las familias —al restringir el acceso a oportunidades laborales— como en la operatividad de los negocios, que requieren cubrir de manera ágil puestos relacionados con actividades operativas y técnicas, como labores agrícolas (floricultura, café) y atención al cliente.'),
        blank(),
        p('En este sentido, se propone el diseño e implementación de una plataforma web funcional que permita estructurar una solución digital orientada a mejorar la conexión entre empleadores y buscadores de empleo en el municipio de Piendamó, Cauca.'),

        // ── 2. POBLACIÓN OBJETIVO ─────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('2. Población Objetivo'),
        blank(),
        p('La población objetivo del proyecto se divide en dos grupos principales, tanto desde un enfoque cualitativo como cuantitativo.'),
        blank(),
        p('Desde el enfoque cualitativo, el proyecto está dirigido a dos actores clave:'),
        blank(),
        new Paragraph({
          spacing: { line: 480, lineRule: 'auto' },
          indent: { left: convertInchesToTwip(0.5), firstLine: convertInchesToTwip(0.5) },
          children: [
            new TextRun({ text: 'Empleadores: ', font: FONT, size: FONT_SIZE, bold: true }),
            new TextRun({ text: 'comerciantes formales e informales del municipio de Piendamó y la vereda Tunía, propietarios de fincas productoras y administradores de paradores turísticos ubicados sobre la Vía Panamericana.', font: FONT, size: FONT_SIZE }),
          ],
        }),
        blank(),
        new Paragraph({
          spacing: { line: 480, lineRule: 'auto' },
          indent: { left: convertInchesToTwip(0.5), firstLine: convertInchesToTwip(0.5) },
          children: [
            new TextRun({ text: 'Buscadores de empleo: ', font: FONT, size: FONT_SIZE, bold: true }),
            new TextRun({ text: 'habitantes de Piendamó, especialmente jóvenes que buscan su primer empleo y trabajadores del sector agropecuario y de servicios con habilidades prácticas, pero sin acceso a plataformas corporativas de empleo.', font: FONT, size: FONT_SIZE }),
          ],
        }),
        blank(),
        p('Desde el enfoque cuantitativo, la propuesta tiene un alcance potencial sobre más de 30.000 habitantes del municipio, con una fase inicial orientada a un segmento aproximado de 280 establecimientos comerciales ubicados en el casco urbano y en zonas rurales aledañas.'),

        // ── 3. PREGUNTA DE INVESTIGACIÓN ─────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('3. Pregunta de Investigación'),
        blank(),
        p('¿Cómo puede el diseño e implementación de una plataforma web de intermediación laboral facilitar la conexión entre buscadores de empleo y comerciantes en el municipio de Piendamó, Cauca, contribuyendo a la reducción de la informalidad y al fortalecimiento del mercado laboral local?'),

        // ── 4. HIPÓTESIS ──────────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('4. Hipótesis'),
        blank(),
        p('El diseño e implementación de un sistema web de información laboral, fundamentado en algoritmos de emparejamiento por competencias específicas del contexto regional y herramientas de geolocalización, optimizará significativamente el proceso de vinculación laboral en el municipio de Piendamó. Esta optimización se fundamenta en la capacidad del sistema para centralizar la información en tiempo real, permitiendo superar las limitaciones de alcance geográfico y las altas tasas de latencia inherentes a los métodos de difusión física tradicionales.'),
        blank(),
        p('Al reducir la asimetría informativa entre los empleadores locales y los buscadores de empleo, la herramienta no solo facilitará la inserción laboral de la población —particularmente de los jóvenes y trabajadores con habilidades prácticas—, sino que también fortalecerá la operatividad de los negocios locales y contribuirá a la dinamización de la economía familiar, al garantizar una conexión más ágil, precisa y eficiente entre la oferta y la demanda de capital humano en la región.'),

        // ── 5. OBJETIVOS ──────────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('5. Objetivo General'),
        blank(),
        p('Diseñar e implementar una plataforma web funcional de intermediación laboral para el municipio de Piendamó, mediante la integración de un sistema de gestión de vacantes, perfiles de usuario, algoritmos de emparejamiento por competencias y herramientas de geolocalización, con el fin de reducir la brecha informativa y los tiempos de vinculación laboral entre empleadores y buscadores de empleo.'),
        blank(),
        heading('5.1 Objetivos Específicos', 2),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { left: convertInchesToTwip(0.5), firstLine: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Analizar los requerimientos funcionales de los comerciantes y buscadores de empleo del municipio de Piendamó, con el fin de identificar las necesidades del contexto y las competencias clave que debe contemplar el sistema.', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { left: convertInchesToTwip(0.5), firstLine: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Definir la arquitectura lógica del sistema y el modelo de datos que soporten la gestión de vacantes, perfiles y procesos de emparejamiento laboral, utilizando una arquitectura cliente-servidor con API REST.', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { left: convertInchesToTwip(0.5), firstLine: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Implementar el sistema web funcional con roles diferenciados (Buscador, Comerciante y Administrador), módulos de mensajería interna, hoja de vida digital, gestión de vacantes, postulaciones y panel administrativo.', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { left: convertInchesToTwip(0.5), firstLine: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Evaluar la pertinencia del sistema implementado mediante criterios de usabilidad y adecuación funcional, verificando el cumplimiento de los requerimientos identificados.', font: FONT, size: FONT_SIZE })] }),

        // ── 6. DESCRIPCIÓN DEL CONTEXTO ───────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('6. Descripción Detallada del Contexto'),
        blank(),
        p('El problema de investigación se desarrolla en el municipio de Piendamó, Cauca, específicamente en el sector comercial, de servicios y agroproductivo, donde pequeños negocios, restaurantes, tiendas, fincas y paradores turísticos requieren personal con rapidez, pero aún dependen de métodos tradicionales para divulgar vacantes, como carteles físicos o recomendaciones informales. Este contexto genera una brecha de información entre empleadores y buscadores de empleo, lo que dificulta una vinculación oportuna y aumenta los tiempos de contratación, estimados en más de 45 días.'),
        blank(),
        p('El sistema en el que se inscribe el problema es un ecosistema local de oferta y demanda laboral compuesto por empleadores, aspirantes, medios de difusión y herramientas digitales de apoyo. Las entradas del sistema son las vacantes publicadas por los comerciantes, los perfiles de los candidatos, sus competencias, ubicación geográfica, disponibilidad y datos de contacto. Las salidas esperadas son emparejamientos adecuados entre vacantes y perfiles, notificaciones de oportunidades cercanas, postulaciones rápidas y reducción del tiempo para cubrir cargos.'),
        blank(),
        p('Los componentes principales del sistema implementado son: módulo de autenticación con roles, módulo de publicación y gestión de vacantes, módulo de postulaciones con seguimiento de estados, módulo de mensajería interna, hoja de vida digital con habilidades y experiencia laboral, perfil de negocio para comerciantes, sistema de soporte y reportes, y panel de administración con estadísticas en tiempo real.'),

        // ── 7. ANTECEDENTES ───────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('7. Antecedentes'),
        blank(),
        p('Los antecedentes revisados muestran que las plataformas digitales han sido utilizadas para resolver problemas de acceso, gestión y visibilidad de oportunidades laborales o comerciales. En el caso de jóvenes en el Área Metropolitana de Buenos Aires, Couto et al. evidencian que el uso de plataformas de empleo influye en las trayectorias laborales, aunque no resuelve completamente las desigualdades estructurales del mercado. Por su parte, Villacís propone una comunidad virtual de negocios para mejorar la interacción económica en Santa Elena, lo que demuestra la pertinencia de las soluciones digitales territoriales. González et al. confirman que una plataforma web puede automatizar y organizar procesos manuales, mejorando eficiencia y trazabilidad.'),

        // ── 8. ORGANIZACIÓN TEÓRICA ────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('8. Organización Teórica'),
        blank(),
        p('La teoría del proyecto se centra en la articulación entre sistemas de información, diseño centrado en el usuario, geolocalización y filtrado por competencias. Un sistema de información laboral permite registrar vacantes, perfiles y coincidencias, mientras que la geolocalización agrega un criterio espacial que mejora la relevancia de las oportunidades mostradas. El emparejamiento por competencias reduce el desajuste entre oferta y demanda laboral, al relacionar necesidades concretas de un empleador con habilidades verificables de un candidato. Adicionalmente, la arquitectura cliente-servidor con API REST garantiza la separabilidad, escalabilidad y seguridad del sistema mediante autenticación JWT.'),

        // ── 9. VARIABLES ──────────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('9. Variables'),
        blank(),
        p('Las variables del proyecto se clasifican en independientes y dependientes, reflejando la relación entre la implementación del sistema y sus efectos esperados en el proceso de vinculación laboral del municipio de Piendamó.'),
        blank(),
        p('Como variables independientes se identifican: la implementación funcional de la plataforma web con módulos de vacantes, perfiles, geolocalización y matching; el uso de algoritmos de emparejamiento por competencias; y la incorporación de geolocalización para filtrar vacantes cercanas.'),
        blank(),
        p('Como variables dependientes se identifican: el tiempo de vinculación laboral (días requeridos para cubrir una vacante), el nivel de satisfacción del usuario medido en escala Likert de 1 a 5, y la reducción de la brecha informativa entre vacantes publicadas y candidatos informados.'),

        // ── 10. DISEÑO DE INVESTIGACIÓN ───────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('10. Diseño de Investigación'),
        blank(),
        p('Para este proyecto se adopta un diseño descriptivo-aplicado con enfoque incremental, orientado tanto a caracterizar las necesidades del contexto laboral de Piendamó como a desarrollar una solución tecnológica funcional que responda directamente a la problemática identificada.'),
        blank(),
        p('El diseño se implementó en cinco fases iterativas: (a) fase de análisis, donde se identificaron los requerimientos funcionales y no funcionales; (b) fase de diseño del backend, con la implementación de la API REST usando Node.js y Express.js; (c) fase de desarrollo del frontend, con la construcción de dashboards diferenciados por rol en React.js; (d) fase de integración y pruebas, verificando el flujo completo de usuario; y (e) fase de refinamiento, incorporando módulos adicionales como landing page, sistema de reportes y carga de fotos de perfil.'),

        // ── 11. METODOLOGÍA ───────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('11. Metodología de Desarrollo'),
        blank(),
        p('El método de desarrollo adoptado es incremental e iterativo, basado en principios ágiles, lo que permitió construir el sistema módulo a módulo y validar cada funcionalidad antes de avanzar a la siguiente.'),
        blank(),
        heading('Stack Tecnológico', 2),
        blank(),
        p('Frontend: React.js con Vite como bundler, CSS modular por componentes, diseño responsive mobile-first. Backend: Node.js con Express.js como framework REST API, arquitectura en capas. Base de datos: PostgreSQL con esquema propio pienda_empleo. Autenticación: JSON Web Tokens (JWT) con bcryptjs. Carga de archivos: Multer para gestión de fotos de perfil.'),
        blank(),
        heading('Módulos Implementados', 2),
        blank(),
        p('El sistema incluye los siguientes módulos funcionales: (1) Autenticación con registro, login y recuperación de contraseña; (2) Vacantes con publicación y activación/desactivación; (3) Postulaciones con seguimiento de estados; (4) Mensajería interna entre usuarios; (5) Hoja de vida digital con habilidades y experiencia; (6) Perfil de negocio para comerciantes; (7) Carga de foto de perfil; (8) Sistema de soporte y reportes; (9) Panel administrativo con estadísticas; y (10) Landing page pública.'),

        // ── 12. RESULTADOS ────────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('12. Resultados'),
        blank(),
        p('Se logró desarrollar una plataforma web funcional denominada PiendaEmpleo, que responde directamente a la problemática de intermediación laboral identificada en el municipio de Piendamó. La plataforma opera con tres roles diferenciados: Buscador de empleo, Comerciante/Empleador y Administrador, cada uno con dashboards y funcionalidades específicas.'),
        blank(),
        p('El buscador de empleo puede explorar vacantes activas por categoría, postularse con un clic, gestionar su hoja de vida digital, enviar y recibir mensajes, y acceder a sus reportes de soporte. El comerciante puede publicar y administrar vacantes, ver el feed de candidatos sugeridos por el algoritmo de matching, revisar postulaciones con gestión de estados y gestionar el perfil de su negocio. El administrador tiene acceso a estadísticas generales, gestión completa de usuarios (CRUD), listado de todas las vacantes y un módulo de reportes con notificación automática.'),
        blank(),
        p('Entre los logros técnicos destacados se encuentran: API REST con 9 módulos independientes y protección de rutas por rol, sistema de mensajería interna con conversaciones persistentes, algoritmo básico de matching por disponibilidad y habilidades, carga de fotos de perfil con Multer, sistema de reportes bidireccional, landing page pública, y diseño responsive funcional en móvil, tablet y escritorio.'),

        // ── 13. CONCLUSIONES ──────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('13. Conclusiones y Recomendaciones'),
        blank(),
        heading('Conclusiones', 2),
        blank(),
        p('Se logró el objetivo principal: PiendaEmpleo es una plataforma web funcional que resuelve la problemática de intermediación laboral en Piendamó mediante tecnología accesible y centrada en el usuario local. La arquitectura modular adoptada permitió desarrollar un sistema robusto y escalable, donde cada módulo puede mejorarse de forma independiente. La diferenciación de roles resultó fundamental para ofrecer experiencias de usuario apropiadas para cada actor. El diseño mobile-first es pertinente para el contexto, y la plataforma demuestra que la tecnología web puede transformar el mercado laboral de municipios rurales.'),
        blank(),
        heading('Recomendaciones', 2),
        blank(),
        p('Se recomienda: (1) integrar WhatsApp Business API para verificación real de celular y notificaciones; (2) desarrollar una aplicación móvil nativa en React Native; (3) ampliar el algoritmo de matching con criterios de habilidades y cercanía geográfica usando PostGIS; (4) realizar una fase de pilotaje real con comerciantes y ciudadanos de Piendamó; y (5) incorporar métricas de uso en el panel administrativo para medir el impacto en la reducción de tiempos de vinculación laboral.'),

        // ── 14. BIBLIOGRAFÍA ──────────────────────────────────────────────
        new Paragraph({ pageBreakBefore: true, children: [new TextRun('')] }),
        heading('Referencias'),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Acuña Maturana, M., & Bravo Ojeda, R. (2005). Estudio analítico de la necesidad de una plataforma de gestión de trabajo en la Universidad de Chile [Tesis de pregrado]. Universidad de Chile. https://repositorio.uchile.cl/handle/2250/138822', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Aznar Ramírez, L. M., Ramírez, G. A., & Santiago, J. D. (s. f.). Diseño e implementación de una aplicación web para conectar empleados independientes con potenciales clientes utilizando un modelo de Service Marketplace. Universidad del Norte. https://manglar.uninorte.edu.co/bitstream/handle/10584/9526/Aznar_Ramirez_Santiago_UWork.pdf', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Congreso de Colombia. (2012). Ley 1581 de 2012 – Régimen General de Protección de Datos Personales. Diario Oficial.', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Couto, B., Carmona, R., Castellano, M., & Rodríguez, L. (s. f.). Plataformas de empleo: Trayectorias laborales y de movilidad de les jóvenes en el Área Metropolitana de Buenos Aires. Universidad Nacional de General Sarmiento. http://repositorio.ungs.edu.ar:8080/xmlui/bitstream/handle/UNGS/918/plataformas_empleo.pdf', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'González, J., Morales, K., Torres, M., Saldana-Barrios, J. J., & Moreno, Y. (s. f.). Plataforma web para la postulación y gestión de solicitudes de trabajos de graduación. Revista de Iniciación Científica. https://revistas.utp.ac.pa/index.php/ric/article/view/4041/4689', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Gutiérrez Muñoz, A. M., Jaramillo Quintero, E. D., & Mazo Urrea, N. J. (s. f.). Desarrollo de un portal web de empleo con diseño responsive orientado a la búsqueda de oportunidades laborales en el sector agrícola del Eje Cafetero. Corporación Universitaria. https://repositorio.ucp.edu.co/entities/publication/718bfb4f-543b-4592-9d49-e4aa9c1abdfd', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Meta Open Source. (2024). React: The library for web and native user interfaces. https://react.dev', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'OpenJS Foundation. (2024). Express.js: Fast, unopinionated web framework for Node.js. https://expressjs.com', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'The PostgreSQL Global Development Group. (2024). PostgreSQL documentation. https://www.postgresql.org/docs', font: FONT, size: FONT_SIZE })] }),
        blank(),
        new Paragraph({ spacing: { line: 480, lineRule: 'auto' }, indent: { hanging: convertInchesToTwip(0.5) }, children: [new TextRun({ text: 'Villacís, D. (s. f.). Comunidad virtual de negocios en la provincia de Santa Elena [Tesina]. http://201.159.223.2/bitstream/123456789/247/1/Tesina_Final-David_Villacis.pdf', font: FONT, size: FONT_SIZE })] }),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync('PiendaEmpleo_Informe_Final.docx', buffer);
  console.log('✅ Documento Word generado: PiendaEmpleo_Informe_Final.docx');
});
