/* Co-Virtue Unified JS Controller v2.1.0 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State Initialization ---
    let currentLang = localStorage.getItem('lang') || 'es';
    let currentTheme = localStorage.getItem('theme') || 'dark';
    let autoCycleInterval = null;
    let userInteractedWithCircle = false;
    let currentRoleIndex = 1;

    // --- Next Session Variables (Easy to update) ---
    const NEXT_SESSION = {
        date_es: 'Miércoles 24 de Junio',
        date_en: 'Wednesday, June 24',
        time_es: '18:00 (Hora COL)',
        time_en: '18:00 (COT / Colombia time)',
        spots_es: '4 cupos disponibles',
        spots_en: '4 spots remaining',
        urgency_es: 'Próximo círculo: 24 de Junio · 4 cupos disponibles',
        urgency_en: 'Next circle: June 24 · 4 spots remaining'
    };

    // --- DOM Elements ---
    const htmlElement = document.documentElement;
    const navElement = document.getElementById('nav');
    const menuBtn = document.getElementById('menuBtn');
    const navLinks = document.getElementById('navLinks');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const langToggleBtn = document.getElementById('lang-toggle');

    // Background Elements
    const fireOrb = document.getElementById('fireOrb');
    const fireOrbInner = document.getElementById('fireOrbInner');
    const particlesContainer = document.getElementById('particles-container');

    // Socratic Circle SVG elements
    const roleNodes = document.querySelectorAll('.role-node');
    const displayRoleBadge = document.getElementById('display-role-badge');
    const displayRoleTitle = document.getElementById('display-role-title');
    const displayRoleDesc = document.getElementById('display-role-desc');
    const displayRoleVirtue = document.getElementById('display-role-virtue');
    const circleRoleDisplayCard = document.getElementById('circle-role-display-card');

    // Library Section elements
    const libButtons = document.querySelectorAll('.lib-btn');
    const libPanel = document.getElementById('libPanel');
    const libFamilyTitle = document.getElementById('lib-family-title');
    const libFamilyDesc = document.getElementById('lib-family-desc');

    // Reservation Form elements
    const reservationForm = document.getElementById('reservation-form');
    const contactSubmitBtn = document.getElementById('contact-submit-btn');
    const reservaSuccessMsg = document.getElementById('reserva-success-msg');

    // --- Translations Dictionary (ES / EN) ---
    const translations = {
        es: {
            // General & Nav
            "page-title": "Co-Virtue · Una invitación a pensar mejor, en compañía",
            "nav-intro": "El espacio",
            "nav-circle": "El círculo",
            "nav-library": "Biblioteca",
            "nav-cases": "Casos",
            "nav-method": "Metodología",
            "nav-change": "Qué cambia",
            "nav-where": "Dónde funciona",
            "nav-about": "Sobre Carlos",
            "nav-app": "Plataforma",
            "nav-cta": "Reservar",

            // Hero
            "hero-cta-book": "Reserva tu lugar ahora",
            "hero-cta-app": "Plataforma de Práctica",
            "hero-eyebrow": "Diálogo Socrático & Presencia",
            "hero-title": "Co-Virtue",
            "hero-sub": "Toma mejores decisiones cuando pensar a solas ya no funciona.",
            "hero-lede-1": "Reunimos pequeños grupos en diálogos estructurados para encontrar claridad, perspectiva y acción frente a dilemas reales.",
            "hero-lede-2": "Una práctica milenaria apoyada por la ciencia cognitiva y herramientas de reflexión moderna.",
            "hero-cta-biblioteca": "Ver Virtudes",
            "hero-cta-reserva": "Reservar mi lugar",

            // Guide Preview (Trust Block)
            "guide-badge": "Tu Facilitador",
            "guide-title": "Carlos Solano",
            "guide-subtitle": "Físico & Asesor ESG. Más de una década facilitando diálogos y asesorando juntas directivas en la toma de decisiones difíciles.",
            "guide-link-more": "Conocer más sobre Carlos →",

            // Philosophy Teaser
            "philo-eyebrow": "Ciencia y tradición",
            "philo-title": "¿Cuál es el fundamento filosófico?",
            "philo-desc": "Nuestra práctica se apoya en la ciencia cognitiva de John Vervaeke y las tradiciones socráticas clásicas de diálogo.",
            "philo-btn-toggle": "Explorar la filosofía de Co-Virtue",
            "philo-btn-toggle-hide": "Ocultar explicación filosófica",
            "philo-btn-pdf": "Descargar PDF de Fundamentos →",

            // Intro (El espacio)
            "intro-eyebrow": "Antes de explicar",
            "intro-headline": "¿Dónde se encuentra la claridad?",
            "intro-text-1": "Cuando una decisión compleja te da vueltas por semanas, acumular más información o consejos rara vez ayuda. El problema no es la falta de datos, sino la perspectiva desde la cual estás mirando.",
            "intro-text-2": "Co-Virtue es un espacio de diálogo socrático estructurado para cambiar tu marco de visión en compañía de un grupo de práctica.",
            "intro-p1-title": "Estructura Antipolarización",
            "intro-p1-desc": "Los cuatro roles rotativos (Proponente, Escriba, Partera, Vibra) guían el diálogo sin luchas de poder ni debates de ego.",
            "intro-p2-title": "Foco en la Virtud",
            "intro-p2-desc": "Usas la biblioteca de virtudes filosóficas como un lente dinámico para iluminar el dilema desde otro ángulo.",
            "intro-p3-title": "Claridad en una Tarde",
            "intro-p3-desc": "Una sesión de 3 horas de práctica real y honesta rinde más que semanas enteras de sobreanálisis solitario.",
            "intro-text-3": "No es coaching. No es terapia. Es un círculo estructurado diseñado para recuperar el control de tu dilema y destrabar la acción correcta.",

            // Recognition (Quizá ya lo conoces)
            "rec-eyebrow": "Quizá ya lo conoces",
            "rec-title": "La práctica no empieza con una explicación. Empieza al notar y realmente sentir algo que ya conoces.",
            "rec-q1-text": "¿Has estado en una conversación donde emergió algo que ninguna persona trajo sola?",
            "rec-q1-gloss": "No es ganar un debate, sino ver surgir algo <strong>nuevo</strong> en el espacio intermedio. Los filósofos llaman a esta resonancia compartida <strong>transjetividad</strong>.",
            "rec-q2-text": "¿Has sentido que algo más, entre ustedes, inclinaba la conversación hacia la verdad?",
            "rec-q2-gloss": "Hablar desde un centro más allá del ego. En el círculo, encendemos un fuego simbólico: el <strong>Logos</strong>, la inteligencia colectiva que emerge cuando escuchamos con atención plena.",
            "rec-q3-text": "¿Has elegido el coraje, o la paciencia, no como concepto, sino como un lente que lo cambió todo?",
            "rec-q3-gloss": "Encarnar una virtud —como la templanza o el coraje— en lugar de solo teorizar sobre ella. Una hora de práctica honesta aclara más que leer una decena de libros.",
            "rec-hook": "¿Alguna vez has <em>sentido</em> una virtud?",

            // Knowing (Cuatro modos de saber)
            "knowing-eyebrow": "Por qué las palabras no alcanzan",
            "knowing-title": "Existen al menos cuatro modos de saber.",
            "knowing-lede": "La virtud no se puede memorizar. Vive en modos de conocimiento que van más allá de los hechos. Basado en la ciencia cognitiva de John Vervaeke, entrenamos cuatro dimensiones:",
            "knowing-c1-tag": "Saber que",
            "knowing-c1-name": "Lo proposicional",
            "knowing-c1-desc": "Hechos y conceptos. Leer sobre una virtud no te hace habitarla. La autoayuda tradicional suele quedarse aquí.",
            "knowing-c1-ex": "Ejemplo: leer que \"la escucha profunda importa.\"",
            "knowing-c2-tag": "Saber cómo",
            "knowing-c2-name": "Lo procedimental",
            "knowing-c2-desc": "Habilidad y práctica corporal. Así como no aprendes a montar bicicleta leyendo, el círculo entrena la escucha y el diálogo mediante roles rotativos.",
            "knowing-c2-ex": "Ejemplo: la Partera aprendiendo a hacer emerger el significado, a través de cientos de preguntas reales hechas en círculo.",
            "knowing-c3-tag": "Saber cómo se siente",
            "knowing-c3-name": "La Perspectiva",
            "knowing-c3-desc": "El marco mental. Al mirar tu dilema a través de una virtud elegida, este se reconfigura por completo.",
            "knowing-c3-ex": "Ejemplo: el momento en que una conversación gira porque alguien nombra lo que todos sentían pero nadie había dicho.",
            "knowing-c4-tag": "Saber siendo",
            "knowing-c4-name": "Lo participativo",
            "knowing-c4-desc": "La vivencia colectiva. Integrarse al flujo de la conversación hasta que surge una claridad compartida que nadie traía consigo solo.",
            "knowing-c4-ex": "Ejemplo: la sensación corporal, horas después, de que algo cambió en cómo sostienes una decisión — aunque no puedas decir qué.",
            "knowing-note": "El círculo activa estas cuatro formas de saber simultáneamente. Por eso aclara lo que la mente racional no puede destrabar a solas.",

            // Circle Section
            "circle-eyebrow": "Cómo funciona el círculo",
            "circle-title": "Cuatro personas. Una vela al centro. Una virtud como brújula.",
            "circle-lede": "Cuatro roles que rotan, así que cada persona habita cada perspectiva antes de que el círculo se cierre. Cada ronda dura entre 12 y 15 minutos. La estructura sostiene la conversación — no necesitas saber nada de antemano.",
            "circle-n1": "Proponente",
            "circle-n2": "Escriba",
            "circle-n3": "Parter@",
            "circle-n4": "Vibra",
            "circle-virtue-label": "Virtud Primaria:",
            "circle-tip-prompt": "Haz clic en los roles del círculo para explorarlos.",
            "circle-note-footer": "La misma situación, vista desde la paciencia, la justicia o el coraje, se ve distinta — no porque los hechos cambien, sino porque amplías tu rango de visión.",

            // Change (Qué cambia)
            "change-eyebrow": "Qué cambia después",
            "change-title": "No prometemos respuestas. Prometemos un cambio en cómo sostienes la pregunta y navegas una situación real.",
            "change-lede": "Quienes pasan por un círculo suelen describir su experiencia en términos parecidos.",
            "change-b1-title": "Claridad en una tarde",
            "change-b1-desc": "Resolución práctica en 3 horas sobre esa decisión compleja que lleva semanas dándote vueltas.",
            "change-b2-title": "Una nueva perspectiva",
            "change-b2-desc": "No porque los hechos hayan cambiado, sino porque cambió el lugar desde donde miras.",
            "change-b3-title": "Menor carga mental",
            "change-b3-desc": "Liberación y menor carga mental, saliendo del bucle de sobreanálisis solitario.",
            "change-b4-title": "Ser escuchado de verdad",
            "change-b4-desc": "Algo que se siente en el cuerpo antes de poder nombrarlo.",
            "change-b5-title": "Una herramienta práctica",
            "change-b5-desc": "Para volver a usar la próxima vez que aparezca una decisión difícil.",
            "change-b6-title": "Un cambio sutil",
            "change-b6-desc": "En cómo sostienes una sala, cuánto tardas en responder, qué ya no necesitas decir.",
            "change-pull": "Las decisiones más difíciles no están hechas para enfrentarse en soledad. Eso no es debilidad. Así ha funcionado siempre la sabiduría colectiva.",

            // Testimonials
            "test-eyebrow": "Experiencias reales",
            "test-headline": "La voz de quienes ya han participado",
            "test-1-text": "\"Llegué al círculo con una decisión de junta directiva que me quitaba el sueño por semanas. El formato me obligó a escuchar sin responder inmediatamente, lo que destrabó una claridad que no había logrado solo.\"",
            "test-1-name": "Carolina M.",
            "test-1-role": "Directora de Operaciones & Fundadora",
            "test-2-text": "\"La combinación de la biblioteca de virtudes con los roles rotativos saca la discusión del terreno de los egos. No es consultoría tradicional, es un espacio de sabiduría compartida de gran valor.\"",
            "test-2-name": "Andrés F.",
            "test-2-role": "Emprendedor & Inversionista",
            "test-3-text": "\"Al principio me pareció retador el silencio estructurado, pero al final del día sentí una profunda descarga mental y una perspectiva totalmente diferente sobre mi dilema.\"",
            "test-3-name": "Mariana G.",
            "test-3-role": "Directora Creativa",

            // Cases & Social Proof Expansion
            "cases-eyebrow": "Historias de impacto",
            "cases-title": "Casos reales de estudio",
            "cases-microcopy": "Estas historias ilustran la aplicación práctica de Co-Virtue. Analizamos dilemas reales sin la interferencia del ego para destrabar la acción correcta.",
            "case-1-tag": "Tecnología & Scale-ups",
            "case-1-title": "El dilema de la pivotación",
            "case-1-dilema": "Elegir entre pivotar el producto principal de la startup o liquidar la ronda de inversión restante.",
            "case-1-outcome": "Paciencia y Coraje. Se logró un consenso transparente para el pivote en 3 horas sin dañar la relación de socios.",
            "case-2-tag": "Organizaciones & ESG",
            "case-2-title": "Reestructuración directiva",
            "case-2-dilema": "Rediseñar el organigrama del equipo directivo sin generar rumores de inestabilidad corporativa.",
            "case-2-outcome": "Justicia y Veracidad. Transparencia radical y clara que eliminó la resistencia al cambio del equipo directivo.",
            "case-3-tag": "Gobierno Corporativo",
            "case-3-title": "El dilema del crecimiento",
            "case-3-dilema": "Aceptar capital de un fondo agresivo o continuar bootstrapping a un ritmo sostenible.",
            "case-3-outcome": "Templanza y Prudencia. Alineación con el propósito a largo plazo, evitando el burn-out del equipo.",
            "compact-test-section-title": "Perspectivas adicionales",
            "test-4-name": "Sofia V.",
            "test-4-role": "VP de Producto",
            "test-4-text": "\"El silencio estructurado me permitió escuchar ideas que usualmente descarto por ego.\"",
            "test-5-name": "Diego R.",
            "test-5-role": "Director Financiero",
            "test-5-text": "\"Desbloqueamos un dilema de presupuesto en una tarde. La relación coste-tiempo es excelente.\"",
            "test-6-name": "Elena T.",
            "test-6-role": "Consultora Organizacional",
            "test-6-text": "\"La brújula de virtudes le da una estructura objetiva que los equipos de trabajo agradecen.\"",

            // Library
            "lib-eyebrow": "La biblioteca de virtudes",
            "lib-title": "Más de cuarenta virtudes, en ocho familias.",
            "lib-lede": "De tradiciones que abarcan miles de años y varios continentes. Cada familia ofrece un ángulo distinto sobre la misma pregunta humana: ¿cómo se actúa bien cuando las reglas no alcanzan?",
            "lib-b1": "Griega clásica",
            "lib-b2": "Trascendentales",
            "lib-b3": "Romana y estoica",
            "lib-b4": "Teológica y relacional",
            "lib-b5": "Medieval y escolástica",
            "lib-b6": "Oriental",
            "lib-b7": "Psicología moral moderna",
            "lib-b8": "Cívica y democrática",
            "lib-q": "No hay una virtud \"correcta\". Hay una que, hoy, te llama.",
            "lib-search-placeholder": "Buscar virtud (ej: Coraje, Templanza)...",

            // Where (Dónde funciona)
            "where-eyebrow": "Dónde funciona",
            "where-title": "El mismo círculo, distintas mesas.",
            "where-lede": "La estructura es la misma — cuatro roles, una virtud, un dilema real. Lo que cambia es la mesa en la que se sienta el grupo.",
            "where-c1-num": "Organizaciones",
            "where-c1-title": "Decisiones difíciles en equipos de liderazgo",
            "where-c1-desc": "Cuando un equipo de liderazgo se estanca, más reuniones no ayudan. El círculo reestructura la conversación y neutraliza batallas de ego o jerarquía.",
            "where-c1-tags": "Comités · juntas directivas · equipos de fundadores · decisiones de estrategia, sucesión o cambio cultural.",
            "where-c2-num": "Comunidades",
            "where-c2-title": "Resolución de conflictos sin polarizar",
            "where-c2-desc": "Cuando las posturas se polarizan, debatir solo profundiza las trincheras. Enfocamos al grupo en una virtud común en lugar de ver quién gana.",
            "where-c2-tags": "Conflictos vecinales · disputas en ONG y fundaciones · tensiones entre cofundadores · diálogos cívicos y comunitarios.",
            "where-c3-num": "Vínculos cercanos",
            "where-c3-title": "Dinámicas personales y de grupos pequeños",
            "where-c3-desc": "Parejas, socios o amigos en momentos de transición. El formato aporta la intimidad y estructura necesarias para abordar lo que realmente importa.",
            "where-c3-tags": "Parejas · familias · grupos de práctica · círculos de pares · acompañamiento entre amigos en transiciones de vida.",

            // About Carlos
            "about-eyebrow": "Quién sostiene este espacio",
            "about-title": "Soy Carlos.",
            "about-role": "Físico · Practicante",
            "about-caption": "Retiro de práctica · grupo internacional, 2026",
            "about-text-1": "Combino dos mundos: más de una década asesorando a fondos y empresas en impacto social y ambiental (ESG), y una práctica dedicada a facilitar círculos de diálogo reflexivo.",
            "about-text-2": "Trabajar con decisiones de alto impacto y dilemas complejos me enseñó que la claridad y la resiliencia no se encuentran en hojas de cálculo ni en métricas tradicionales.",
            "about-quote": "\"Las herramientas más profundas para navegar la vida no viven en la cabeza de ninguna persona.\"",
            "about-text-3": "A través del diálogo socrático y la ciencia cognitiva, descubrí que la sabiduría práctica surge de la atención compartida y de reglas de conversación honestas.",
            "about-text-4": "Co-Virtue es mi espacio para compartir esta práctica. Facilito cada sesión no como un gurú, sino como un practicante que camina junto al grupo hacia decisiones con más sentido.",

            // Book & Reservation
            "book-eyebrow": "Cómo reservar tu lugar",
            "book-title": "Trae tu dilema. La estructura se encarga del resto.",
            "book-lede": "Los cupos son limitados — entre cuatro y veinte personas por sesión — para preservar la calidad del espacio.",
            "book-col1-title": "Qué traer",
            "book-bring-1": "Un dilema real, algo que de verdad estés cargando.",
            "book-bring-2": "Ropa cómoda y abrigada.",
            "book-bring-3": "Un cuaderno y un lápiz (habrá copias adicionales).",
            "book-bring-4": "Una mente abierta, sin prisa por estar en otro lugar.",
            "book-details-title": "Detalles prácticos",
            "book-detail-1-l": "Duración mínima",
            "book-detail-1-v": "~3 horas",
            "book-detail-2-l": "Aporte sugerido",
            "book-detail-2-sub": "Escala móvil, a voluntad",
            "book-detail-2-v": "$60–100k COP",
            "book-detail-3-l": "Idioma",
            "book-detail-3-v": "Español o inglés",
            "book-access-note": "Si el costo es una barrera, dilo. Estas prácticas han pertenecido a todos durante miles de años — no deberían depender del ingreso.",
            "book-closing": "No hay nada que dominar aquí. Ven con curiosidad, no para tener razón.",

            "reserva-card-title": "Formulario de Reserva",
            "ns-badge-label": "Próximo círculo confirmado",
            "ns-date-label": "FECHA",
            "ns-time-label": "HORA",
            "ns-spots-label": "CUPOS DISPONIBLES",
            "ns-urgency-note": "Los círculos son de cupo limitado (4-6 personas) para asegurar la profundidad del diálogo.",
            "reserva-label-name": "Nombre completo",
            "reserva-placeholder-name": "Ej: Carlos Solano",
            "reserva-label-email": "Correo electrónico",
            "reserva-placeholder-email": "Ej: hola@co-virtue.com",
            "reserva-label-slot": "Selecciona una sesión",
            "reserva-slot-placeholder": "Elige una fecha...",
            "reserva-slot-1": "Miércoles 24 de Junio, 18:00 (4 cupos)",
            "reserva-slot-2": "Sábado 27 de Junio, 10:00 (6 cupos)",
            "reserva-slot-3": "Sesión Corporativa / Organizaciones (A convenir)",
            "reserva-label-contribution": "Tu aporte (Escala móvil):",
            "reserva-label-message": "Describe brevemente tu dilema",
            "reserva-placeholder-message": "Describe aquí tu dilema (opcional y confidencial)...",
            "reserva-btn-submit": "Enviar Solicitud",
            "guarantee-text": "Garantía de Valor: Si al finalizar el círculo sientes que no aportó claridad a tu dilema, te devolvemos el 100% de tu aporte sin preguntas.",
            "reserva-success-title": "¡Solicitud recibida!",
            "reserva-success-desc": "Te escribiremos en las próximas 24 horas para coordinar tu participación.",

            // Footer
            "foot-desc": "Una invitación a pensar mejor, en compañía. Círculos Socráticos para cultivar la sabiduría de forma colectiva.",
            "foot-header-explore": "Explorar",
            "foot-header-reserve": "Reservar",
            "foot-copyright": "© 2026 Co-Virtue · co-virtue.com",
            "foot-tagline": "Las decisiones más difíciles no están hechas para enfrentarse en soledad."
        },
        en: {
            // General & Nav
            "page-title": "Co-Virtue · An invitation to think better, together",
            "nav-intro": "The Space",
            "nav-circle": "The Circle",
            "nav-library": "Library",
            "nav-cases": "Cases",
            "nav-method": "Methodology",
            "nav-change": "What Changes",
            "nav-where": "Where It Works",
            "nav-about": "About Carlos",
            "nav-app": "Platform",
            "nav-cta": "Book Now",

            // Hero
            "hero-cta-book": "Reserve your spot now",
            "hero-cta-app": "Practice Platform",
            "hero-eyebrow": "Socratic Dialogue & Presence",
            "hero-title": "Co-Virtue",
            "hero-sub": "Make better decisions when thinking alone no longer works.",
            "hero-lede-1": "We gather small groups in structured dialogues to find clarity, perspective, and action when facing real dilemmas.",
            "hero-lede-2": "An ancient practice backed by cognitive science and modern tools.",
            "hero-cta-reserva": "Reserve my spot",
            "hero-cta-biblioteca": "View Virtues",

            // Guide Preview (Trust Block)
            "guide-badge": "Your Facilitator",
            "guide-title": "Carlos Solano",
            "guide-subtitle": "Physicist & ESG Advisor. Over a decade of experience facilitating dialogues and advising boards of directors on difficult decisions.",
            "guide-link-more": "Learn more about Carlos →",

            // Philosophy Teaser
            "philo-eyebrow": "Science and tradition",
            "philo-title": "What is the philosophical foundation?",
            "philo-desc": "Our practice is built on cognitive science by John Vervaeke and classical Socratic dialogue traditions.",
            "philo-btn-toggle": "Explore the philosophy of Co-Virtue",
            "philo-btn-toggle-hide": "Hide philosophical explanation",
            "philo-btn-pdf": "Download Foundations PDF →",

            // Intro (El espacio)
            "intro-eyebrow": "Before Explaining",
            "intro-headline": "Where is clarity found?",
            "intro-text-1": "When a complex decision spins in your mind for weeks, gathering more data or external advice rarely helps. The problem is not a lack of information; it is the perspective from which you are looking at it.",
            "intro-text-2": "Co-Virtue offers a structured Socratic dialogue space to shift your perspective in the company of a practice group.",
            "intro-p1-title": "Antipolarization Design",
            "intro-p1-desc": "Four rotating roles (Proponent, Scribe, Midwife, Vibe) guide the dialogue without power dynamics or ego battles.",
            "intro-p2-title": "Focus on Virtue",
            "intro-p2-desc": "You use a library of philosophical virtues as a dynamic lens to reframe your dilemma from another angle.",
            "intro-p3-title": "Clarity in an Afternoon",
            "intro-p3-desc": "A single 3-hour session of honest, structured practice yields more than weeks of solitary overthinking.",
            "intro-text-3": "It is not coaching. It is not therapy. It is a structured circle designed to help you regain clarity and unlock the right course of action.",

            // Recognition
            "rec-eyebrow": "Perhaps you already know it",
            "rec-title": "The practice does not start with an explanation. It starts by noticing and truly feeling something you already know.",
            "rec-q1-text": "Have you been in a conversation where something emerged that no single person brought alone?",
            "rec-q1-gloss": "Not winning a debate, but seeing something <strong>new</strong> emerge in the space between you. Philosophers call this shared resonance <strong>transjectivity</strong>.",
            "rec-q2-text": "Have you felt something else, between you, leaning the conversation toward truth?",
            "rec-q2-gloss": "Speaking from a center beyond the ego. In the circle, we light a symbolic fire: the <strong>Logos</strong>, the collective intelligence that emerges when we listen with full presence.",
            "rec-q3-text": "Have you chosen courage, or patience, not as a concept, but as a lens that changed everything?",
            "rec-q3-gloss": "Embodying a virtue—like patience or courage—rather than just theorizing about it. One honest hour of practice teaches more than reading a dozen books.",
            "rec-hook": "Have you ever <em>felt</em> a virtue?",

            // Knowing
            "knowing-eyebrow": "Why words are not enough",
            "knowing-title": "There are at least four ways of knowing.",
            "knowing-lede": "Virtue cannot be memorized. It lives in ways of knowing that go beyond facts. Based on the cognitive science of John Vervaeke, we train four dimensions:",
            "knowing-c1-tag": "Knowing that",
            "knowing-c1-name": "Propositional",
            "knowing-c1-desc": "Facts and concepts. Reading about a virtue doesn't make you embody it. Traditional self-help usually stops here.",
            "knowing-c1-ex": "Example: reading that \"deep listening matters.\"",
            "knowing-c2-tag": "Knowing how",
            "knowing-c2-name": "Procedural",
            "knowing-c2-desc": "Skill and physical practice. Just as you don't learn to ride a bicycle by reading, the circle trains listening and dialogue through rotating roles.",
            "knowing-c2-ex": "Example: the Midwife learning to draw out meaning through hundreds of real questions asked in circle.",
            "knowing-c3-tag": "Knowing what it feels like",
            "knowing-c3-name": "Perspectival",
            "knowing-c3-desc": "The mental frame. By looking at your dilemma through a chosen virtue, it reconfigures completely.",
            "knowing-c3-ex": "Example: the moment a conversation turns because someone names what everyone felt but no one had said.",
            "knowing-c4-tag": "Knowing by being",
            "knowing-c4-name": "Participatory",
            "knowing-c4-desc": "The collective experience. Integrating into the flow of conversation until a shared clarity arises that no individual brought alone.",
            "knowing-c4-ex": "Example: the physical sensation, hours later, that something changed in how you hold a decision — even if you can't say what.",
            "knowing-note": "The circle activates these four ways of knowing simultaneously. That is why it clears what the rational mind cannot untangle alone.",

            // Circle Section
            "circle-eyebrow": "How the circle works",
            "circle-title": "Four people. A candle in the center. A virtue as a compass.",
            "circle-lede": "Four roles that rotate, so each person inhabits each perspective before the circle closes. Each round lasts between 12 and 15 minutes. The structure holds the conversation — you don't need to know anything beforehand.",
            "circle-n1": "Proponent",
            "circle-n2": "Scribe",
            "circle-n3": "Midwife",
            "circle-n4": "Vibe",
            "circle-virtue-label": "Primary Virtue:",
            "circle-tip-prompt": "Click on the circle roles to explore them.",
            "circle-note-footer": "The same situation, seen from patience, justice, or courage, looks different — not because the facts change, but because you expand your range of vision.",

            // Change
            "change-eyebrow": "What changes after",
            "change-title": "We do not promise answers. We promise a change in how you hold the question and navigate a real situation.",
            "change-lede": "Those who go through a circle often describe their experience in similar terms.",
            "change-b1-title": "Clarity in an afternoon",
            "change-b1-desc": "Practical resolution in 3 hours for that complex decision that has been spinning in your head for weeks.",
            "change-b2-title": "A new perspective",
            "change-b2-desc": "Not because the facts changed, but because the place from which you look shifted.",
            "change-b3-title": "Less mental load",
            "change-b3-desc": "Break free from solitary overthinking and feel a tangible release of mental pressure.",
            "change-b4-title": "Being truly heard",
            "change-b4-desc": "Something felt in the body before it can be named.",
            "change-b5-title": "A practical tool",
            "change-b5-desc": "To use again next time a difficult decision arises.",
            "change-b6-title": "A subtle shift",
            "change-b6-desc": "In how you hold a room, how long you take to respond, what you no longer need to say.",
            "change-pull": "The most difficult decisions are not meant to be faced alone. That is not weakness. That is how collective wisdom has always worked.",

            // Testimonials
            "test-eyebrow": "Real experiences",
            "test-headline": "Voices of those who have participated",
            "test-1-text": "\"I arrived at the circle with a board-level decision that had been keeping me up at night for weeks. The format forced me to listen without immediately responding, unlocking a clarity I hadn't achieved on my own.\"",
            "test-1-name": "Carolina M.",
            "test-1-role": "Operations Director & Founder",
            "test-2-text": "\"The combination of the virtue library with rotating roles takes the discussion out of the realm of egos. It's not traditional consulting; it's a highly valuable space for shared wisdom.\"",
            "test-2-name": "Andrés F.",
            "test-2-role": "Entrepreneur & Investor",
            "test-3-text": "\"At first, the structured silence felt challenging, but by the end of the day, I felt a deep mental relief and a completely new perspective on my dilemma.\"",
            "test-3-name": "Mariana G.",
            "test-3-role": "Creative Director",

            // Cases & Social Proof Expansion
            "cases-eyebrow": "Impact stories",
            "cases-title": "Real case studies",
            "cases-microcopy": "These stories illustrate the practical application of Co-Virtue. We analyze real dilemmas without the interference of ego to unlock correct action.",
            "case-1-tag": "Technology & Scale-ups",
            "case-1-title": "The pivot dilemma",
            "case-1-dilema": "Choosing whether to pivot the startup's core product or wind down the remaining investment round.",
            "case-1-outcome": "Patience and Courage. Transparent consensus for the pivot was achieved in 3 hours without damaging co-founder relationships.",
            "case-2-tag": "Organizations & ESG",
            "case-2-title": "Board restructuring",
            "case-2-dilema": "Redesigning the organizational structure of the executive team without generating rumors of corporate instability.",
            "case-2-outcome": "Justice and Truthfulness. Radical and clear transparency that eliminated resistance to change within the board.",
            "case-3-tag": "Corporate Governance",
            "case-3-title": "The growth dilemma",
            "case-3-dilema": "Accepting aggressive venture capital funding or continuing sustainable bootstrapping.",
            "case-3-outcome": "Temperance and Prudence. Perfect alignment with long-term purpose, preventing executive burn-out.",
            "compact-test-section-title": "Additional perspectives",
            "test-4-name": "Sofia V.",
            "test-4-role": "VP of Product",
            "test-4-text": "\"The structured silence allowed me to listen to ideas that I would usually discard out of ego.\"",
            "test-5-name": "Diego R.",
            "test-5-role": "Chief Financial Officer",
            "test-5-text": "\"We resolved a budget dilemma in one afternoon. The cost-to-time ratio is excellent.\"",
            "test-6-name": "Elena T.",
            "test-6-role": "Organizational Consultant",
            "test-6-text": "\"The virtue compass provides an objective framework that work teams deeply appreciate.\"",

            // Library
            "lib-eyebrow": "The Virtue Library",
            "lib-title": "More than forty virtues, in eight families.",
            "lib-lede": "From traditions spanning thousands of years and several continents. Each family offers a different angle on the same human question: how do you act well when the rules run out?",
            "lib-b1": "Classical Greek",
            "lib-b2": "Transcendentals",
            "lib-b3": "Roman and Stoic",
            "lib-b4": "Theological & Relational",
            "lib-b5": "Medieval & Scholastic",
            "lib-b6": "Eastern",
            "lib-b7": "Modern Moral Psychology",
            "lib-b8": "Civic & Democratic",
            "lib-q": "There is no \"correct\" virtue. There is one that, today, calls to you.",
            "lib-search-placeholder": "Search virtue (e.g., Courage, Temperance)...",

            // Where
            "where-eyebrow": "Where It Works",
            "where-title": "The same circle, different tables.",
            "where-lede": "The structure is the same — four roles, one virtue, one real dilemma. What changes is the table the group sits at.",
            "where-c1-num": "Organizations",
            "where-c1-title": "Difficult decisions in leadership teams",
            "where-c1-desc": "When a leadership team gets stuck, more meetings don't help. The circle restructures the conversation and neutralizes ego or hierarchy battles.",
            "where-c1-tags": "Committees · boards of directors · founder teams · strategy, succession or cultural change decisions.",
            "where-c2-num": "Communities",
            "where-c2-title": "Conflict resolution without polarizing",
            "where-c2-desc": "When stances harden, debating only deepens the trenches. We focus the group on a common virtue instead of seeing who wins.",
            "where-c2-tags": "Neighborhood conflicts · disputes in NGOs and foundations · tensions between co-founders · civic and community dialogues.",
            "where-c3-num": "Close Bonds",
            "where-c3-title": "Personal and small group dynamics",
            "where-c3-desc": "Couples, partners, or friends in times of transition. The format provides the intimacy and structure needed to address what truly matters.",
            "where-c3-tags": "Couples · families · practice groups · peer circles · supporting friends through life transitions.",

            // About Carlos
            "about-eyebrow": "Who holds this space",
            "about-title": "I am Carlos.",
            "about-role": "Physicist · Practitioner",
            "about-caption": "Practice retreat · international group, 2026",
            "about-text-1": "I combine two worlds: over a decade advising funds and companies on social and environmental impact (ESG), and a dedicated practice facilitating reflective dialogue circles.",
            "about-text-2": "Working with high-impact decisions and complex dilemmas taught me that clarity and resilience are not found in spreadsheets or traditional metrics.",
            "about-quote": "\"The deepest tools for navigating life do not live in any single person's head.\"",
            "about-text-3": "Through Socratic dialogue and cognitive science, I discovered that practical wisdom arises from shared attention and honest conversational rules.",
            "about-text-4": "Co-Virtue is my space to share this practice. I facilitate each session not as a guru, but as a practitioner walking alongside the group towards meaningful decisions.",

            // Book & Reservation
            "book-eyebrow": "How to reserve your spot",
            "book-title": "Bring your dilemma. The structure handles the rest.",
            "book-lede": "Spots are limited — between four and twenty people per session — to preserve the quality of the space.",
            "book-col1-title": "What to bring",
            "book-bring-1": "A real dilemma, something you are truly carrying.",
            "book-bring-2": "Comfortable and warm clothing.",
            "book-bring-3": "A notebook and a pencil (additional copies will be available).",
            "book-bring-4": "An open mind, with no hurry to be anywhere else.",
            "book-details-title": "Practical details",
            "book-detail-1-l": "Minimum duration",
            "book-detail-1-v": "~3 hours",
            "book-detail-2-l": "Suggested contribution",
            "book-detail-2-sub": "Sliding scale, voluntary",
            "book-detail-2-v": "$60–100k COP",
            "book-detail-3-l": "Language",
            "book-detail-3-v": "Spanish or English",
            "book-access-note": "If cost is a barrier, say so. These practices have belonged to everyone for thousands of years — they shouldn't depend on income.",
            "book-closing": "There is nothing to master here. Come with curiosity, not to be right.",

            "reserva-card-title": "Reservation Form",
            "ns-badge-label": "Next circle confirmed",
            "ns-date-label": "DATE",
            "ns-time-label": "TIME",
            "ns-spots-label": "SPOTS REMAINING",
            "ns-urgency-note": "Circles are limited to 4-6 participants to preserve dialogue depth.",
            "reserva-label-name": "Full name",
            "reserva-placeholder-name": "e.g., Carlos Solano",
            "reserva-label-email": "Email address",
            "reserva-placeholder-email": "e.g., hello@co-virtue.com",
            "reserva-label-slot": "Select a session",
            "reserva-slot-placeholder": "Choose a date...",
            "reserva-slot-1": "Wednesday Jun 24, 18:00 (4 spots left)",
            "reserva-slot-2": "Saturday Jun 27, 10:00 (6 spots left)",
            "reserva-slot-3": "Corporate / Organization Session (To be scheduled)",
            "reserva-label-contribution": "Your contribution (Sliding scale):",
            "reserva-label-message": "Briefly describe your dilemma",
            "reserva-placeholder-message": "Describe your dilemma here (optional and confidential)...",
            "reserva-btn-submit": "Send Request",
            "guarantee-text": "Value Guarantee: If by the end of the circle you feel it did not bring clarity to your dilemma, we will return 100% of your contribution, no questions asked.",
            "reserva-success-title": "Request received!",
            "reserva-success-desc": "We will write to you in the next 24 hours to coordinate your participation.",

            // Footer
            "foot-desc": "An invitation to think better, together. Socratic Circles to cultivate wisdom collectively.",
            "foot-header-explore": "Explore",
            "foot-header-reserve": "Reserve",
            "foot-copyright": "© 2026 Co-Virtue · co-virtue.com",
            "foot-tagline": "The most difficult decisions are not meant to be faced alone."
        }
    };

    // --- Interactive Role Data (For SVG Click/Cycle) ---
    const roleDetails = {
        es: {
            1: {
                badge: "Rol I",
                title: "Proponente",
                virtue: "Presencia",
                desc: "Plantea la definición de la virtud como herramienta de navegación — la semilla con la que trabajará el círculo."
            },
            2: {
                badge: "Rol II",
                title: "Escriba",
                virtue: "Escucha",
                desc: "Sigue cómo el significado evoluciona, de inicio a fin. Registra los giros y las revelaciones colectivas."
            },
            3: {
                badge: "Rol III",
                title: "Parter@",
                virtue: "Claridad",
                desc: "Mediante preguntas sinceras y oportunas, saca la esencia de la revelación a la luz sin imponer juicios."
            },
            4: {
                badge: "Rol IV",
                title: "Vibra",
                virtue: "Resonancia",
                desc: "Sostiene lo no verbal: gestos, silencios, cambios de tono y de cuerpo. Protege la atmósfera de seguridad del círculo."
            },
            5: {
                badge: "El Centro",
                title: "Logos / El Fuego",
                virtue: "Sabiduría Colectiva",
                desc: "El espacio donde la conversación gira hacia la verdad compartida. Para facilitar o participar en una sesión digital activa, accede al portal interactivo aquí:<br><a href='app/index.html' class='role-card-app-link'>Entrar al Círculo Digital</a>"
            }
        },
        en: {
            1: {
                badge: "Role I",
                title: "Proponent",
                virtue: "Presence",
                desc: "States the definition of the virtue as a navigational tool — the seed the circle will work with."
            },
            2: {
                badge: "Role II",
                title: "Scribe",
                virtue: "Listening",
                desc: "Tracks how the meaning evolves, from beginning to end. Records collective shifts and breakthroughs."
            },
            3: {
                badge: "Role III",
                title: "Midwife",
                virtue: "Clarity",
                desc: "Through sincere and timely questioning, draws the essence of the insight to light without imposing judgment."
            },
            4: {
                badge: "Role IV",
                title: "Vibe",
                virtue: "Resonance",
                desc: "Holds the non-verbal space: gestures, silences, tone shifts. Protects the atmosphere of safety within the circle."
            },
            5: {
                badge: "The Center",
                title: "Logos / The Flame",
                virtue: "Collective Wisdom",
                desc: "The space where the dialogue leans toward shared truth. To facilitate or experience the active digital circle, access the interactive portal here:<br><a href='app/index.html' class='role-card-app-link'>Enter Digital Circle</a>"
            }
        }
    };

    // --- Library category content ---
    const libraryFamilies = {
        es: [
            {
                fam: "Griega clásica",
                desc: "Carácter y juicio para la vida práctica.",
                items: [
                    { name: "Sabiduría (Sophia)", desc: "Ver las cosas como son y discernir la acción correcta.", tip: "Práctica: Pregúntate qué es lo esencial si quitas el ruido." },
                    { name: "Justicia (Dike)", desc: "Dar a cada quien lo que corresponde con armonía.", tip: "Práctica: Considera cómo afecta la decisión a todas las partes." },
                    { name: "Coraje (Andreia)", desc: "Enfrentar el miedo para actuar correctamente.", tip: "Práctica: Identifica qué conversación difícil estás posponiendo." },
                    { name: "Templanza (Sophrosyne)", desc: "Moderación consciente frente a los extremos.", tip: "Práctica: Busca el punto medio entre inacción e impulso." }
                ]
            },
            {
                fam: "Trascendentales",
                desc: "La realidad misma como brújula existencial.",
                items: [
                    { name: "Verdad (Veritas)", desc: "Honestidad radical y alineación con la realidad.", tip: "Práctica: Escribe la verdad más incómoda de tu situación actual." },
                    { name: "Bondad (Bonum)", desc: "Buscar el florecimiento y excelencia moral ajena.", tip: "Práctica: ¿Esta elección ayuda al bien genuino de los demás?" },
                    { name: "Belleza (Pulchrum)", desc: "Apreciación de la proporción y armonía elevadoras.", tip: "Práctica: Elige el camino que traiga más paz y elegancia a largo plazo." },
                    { name: "Unidad (Unum)", desc: "Conexión intrínseca de todo lo vivo y sistémico.", tip: "Práctica: Mira tu dilema como parte de un todo interconectado." }
                ]
            },
            {
                fam: "Romana y estoica",
                desc: "Prudencia, fortaleza y ecuanimidad ante la tempestad.",
                items: [
                    { name: "Fortaleza (Fortitudo)", desc: "Resistencia mental ante la adversidad.", tip: "Práctica: Acepta lo incontrolable y enfócate en tu respuesta." },
                    { name: "Prudencia (Prudentia)", desc: "Previsión práctica de consecuencias reales.", tip: "Práctica: Proyecta los efectos de tu decisión a 10 meses y 10 años." },
                    { name: "Ecuanimidad (Aequanimitas)", desc: "Calma y compostura bajo presiones externas.", tip: "Práctica: Respira hondo: los eventos externos no definen tu valor." },
                    { name: "Autocontrol (Continentia)", desc: "Dominio de impulsos a favor de fines elevados.", tip: "Práctica: Don't let today's urgencies damage tomorrow's goals." }
                ]
            },
            {
                fam: "Teológica y relacional",
                desc: "Virtudes para habitar el misterio y el vínculo humano.",
                items: [
                    { name: "Compasión (Misericordia)", desc: "Empatía en acción para aliviar el dolor ajeno.", tip: "Práctica: Describe tu dilema desde la posición de la otra persona." },
                    { name: "Confianza (Fiducia)", desc: "Certeza en la vida y en nuestra adaptabilidad.", tip: "Práctica: Suelta el resultado final y enfócate en el paso presente." },
                    { name: "Generosidad (Liberalitas)", desc: "Compartir tiempo y recursos con desinterés.", tip: "Práctica: Ofrece ayuda honesta a alguien sin esperar reciprocidad." },
                    { name: "Amistad (Amicitia)", desc: "Cercanía fundada en la benevolencia y la verdad.", tip: "Práctica: Conversa sobre tu dilema con un amigo en total vulnerabilidad." }
                ]
            },
            {
                fam: "Medieval y escolástica",
                desc: "Lo que sostiene la comunidad y el aprendizaje mutuo.",
                items: [
                    { name: "Humildad (Humilitas)", desc: "Reconocer las limitaciones propias con gracia.", tip: "Práctica: Admite qué parte de tu dilema no sabes resolver solo." },
                    { name: "Paciencia (Patientia)", desc: "Soportar la espera sin perder la paz interna.", tip: "Práctica: Deja reposar la decisión 24 horas más sin actuar." },
                    { name: "Gratitud (Gratitudo)", desc: "Reconocer y celebrar el regalo del presente.", tip: "Práctica: Nombra tres aprendizajes valiosos de esta dificultad." },
                    { name: "Diligencia (Sedulitas)", desc: "Esfuerzo enfocado y amor por el trabajo bien hecho.", tip: "Práctica: Ejecuta la siguiente tarea con absoluta presencia." }
                ]
            },
            {
                fam: "Oriental",
                desc: "Benevolencia, presencia y el arte del fluir.",
                items: [
                    { name: "Humanidad (Ren)", desc: "Empatía fundamental hacia todo ser sintiente.", tip: "Práctica: Asegúrate de que tu decisión respete la dignidad de todos." },
                    { name: "Rectitud (Yi)", desc: "Actuar por justicia intrínseca, no por beneficio.", tip: "Práctica: Elige lo correcto aun cuando sea la opción más costosa." },
                    { name: "No-apego (Aparigraha)", desc: "Soltar el aferramiento a ideas o resultados.", tip: "Práctica: Renuncia a tener la razón y ábrete a lo inesperado." },
                    { name: "Atención Plena (Sati)", desc: "Consciencia del presente sin juzgar.", tip: "Práctica: Observa tu dilema actual sin etiquetarlo como bueno o malo." }
                ]
            },
            {
                fam: "Psicología moral moderna",
                desc: "Fortalezas de carácter validadas por la ciencia moral.",
                items: [
                    { name: "Integridad", desc: "Alineación de valores, palabras y conductas.", tip: "Práctica: ¿Esta decisión te enorgullecería ante tu mejor versión?" },
                    { name: "Perseverancia", desc: "Esfuerzo constante ante la adversidad.", tip: "Práctica: Divide la resolución en micro-acciones y haz la primera." },
                    { name: "Curiosidad", desc: "Interés genuino por explorar y comprender.", tip: "Práctica: Escucha y analiza activamente la opinión opuesta." },
                    { name: "Imparcialidad", desc: "Justicia basada en la equidad objetiva.", tip: "Práctica: Juzga la situación dejando de lado simpatías personales." }
                ]
            },
            {
                fam: "Cívica y democrática",
                desc: "Corresponsabilidad y civilidad para el bien común.",
                items: [
                    { name: "Solidaridad", desc: "Apoyo mutuo en pos de la cohesión común.", tip: "Práctica: ¿Cómo puede tu resolución fortalecer a tu equipo?" },
                    { name: "Responsabilidad", desc: "Responder por los actos y honrar los pactos.", tip: "Práctica: Asume la autoría de tu situación sin culpar a otros." },
                    { name: "Civilidad", desc: "Respeto por la dignidad del otro en el disenso.", tip: "Práctica: Expresa tu desacuerdo cuidando siempre el tono." },
                    { name: "Colaboración", desc: "Sinergia activa para metas compartidas.", tip: "Práctica: Co-crea la solución con los afectados por la decisión." }
                ]
            }
        ],
        en: [
            {
                fam: "Classical Greek",
                desc: "Character and judgment for practical living.",
                items: [
                    { name: "Wisdom (Sophia)", desc: "Seeing things as they are and discerning correct action.", tip: "Practice: Ask yourself what is essential if you remove the noise." },
                    { name: "Justice (Dike)", desc: "Giving everyone their due and seeking harmony.", tip: "Practice: Consider how the choice affects all stakeholders." },
                    { name: "Courage (Andreia)", desc: "Facing fear to do what is morally right.", tip: "Practice: Identify the difficult conversation you are delaying." },
                    { name: "Temperance (Sophrosyne)", desc: "Mindful moderation against emotional extremes.", tip: "Practice: Find the middle ground between inaction and impulse." }
                ]
            },
            {
                fam: "Transcendentals",
                desc: "Reality itself as an existential compass.",
                items: [
                    { name: "Truth (Veritas)", desc: "Radical honesty and alignment with objective reality.", tip: "Practice: Write down the most uncomfortable truth of your situation." },
                    { name: "Goodness (Bonum)", desc: "Seeking the flourishing and moral benefit of others.", tip: "Practice: Does this choice foster the genuine good of others?" },
                    { name: "Beauty (Pulchrum)", desc: "Appreciating order and harmony that elevate the soul.", tip: "Practice: Pick the path that brings the most peace and elegance." },
                    { name: "Unity (Unum)", desc: "Essential interconnectedness of all life systems.", tip: "Practice: Look at your dilemma as part of a larger, unified system." }
                ]
            },
            {
                fam: "Roman and Stoic",
                desc: "Prudence, fortitude, and composure in the storm.",
                items: [
                    { name: "Fortitude (Fortitudo)", desc: "Mental toughness and resilience in adversity.", tip: "Practice: Accept what is outside your control and focus on your response." },
                    { name: "Prudence (Prudentia)", desc: "Practical foresight to choose the best means.", tip: "Practice: Project the effects of your choice 10 months and 10 years out." },
                    { name: "Equanimity (Aequanimitas)", desc: "Calm and composure under external pressure.", tip: "Practice: Take a deep breath: external events do not define your worth." },
                    { name: "Self-Control (Continentia)", desc: "Mastering impulses in favor of higher goals.", tip: "Practice: Don't let today's urgencies damage tomorrow's goals." }
                ]
            },
            {
                fam: "Theological & Relational",
                desc: "Virtues for inhabiting mystery and the human bond.",
                items: [
                    { name: "Compassion (Misericordia)", desc: "Empathy in action to relieve another's pain.", tip: "Practice: Describe your dilemma from the other person's view." },
                    { name: "Trust (Fiducia)", desc: "Faith in life's flow and our own adaptability.", tip: "Practice: Let go of the final outcome and focus on the step." },
                    { name: "Generosity (Liberalitas)", desc: "Freely sharing time and resources with others.", tip: "Practice: Offer honest help to someone without expecting return." },
                    { name: "Friendship (Amicitia)", desc: "Closeness founded on mutual goodwill and truth.", tip: "Practice: Talk about your dilemma with a trusted friend in vulnerability." }
                ]
            },
            {
                fam: "Medieval & Scholastic",
                desc: "What sustains community and mutual learning.",
                items: [
                    { name: "Humility (Humilitas)", desc: "Gracefully recognizing one's own limitations.", tip: "Practice: Admit what part of the dilemma you cannot solve alone." },
                    { name: "Patience (Patientia)", desc: "Bearing delays and setbacks without losing inner peace.", tip: "Practice: Let the decision rest for another 24 hours." },
                    { name: "Gratitude (Gratitudo)", desc: "Recognizing and celebrating the gift of the present.", tip: "Practice: Name three valuable insights gained from this hardship." },
                    { name: "Diligence (Sedulitas)", desc: "Focused effort and love for a task well done.", tip: "Practice: Perform your next task with absolute presence." }
                ]
            },
            {
                fam: "Eastern",
                desc: "Benevolence, presence, and the art of flowing.",
                items: [
                    { name: "Humanity (Ren)", desc: "Inherent empathy and respect for all living beings.", tip: "Practice: Ensure your decision respects everyone's dignity." },
                    { name: "Righteousness (Yi)", desc: "Doing good for the sake of good, not self-interest.", tip: "Practice: Choose the right path even if it is the most costly." },
                    { name: "Non-attachment (Aparigraha)", desc: "Letting go of clinging to ideas or results.", tip: "Practice: Let go of needing to be right and embrace the open path." },
                    { name: "Mindfulness (Sati)", desc: "Non-judgmental awareness of the present moment.", tip: "Practice: Observe your current dilemma without labeling it good or bad." }
                ]
            },
            {
                fam: "Modern Moral Psychology",
                desc: "Character strengths validated by moral science.",
                items: [
                    { name: "Integrity", desc: "Total alignment of values, words, and behavior.", tip: "Practice: Would this decision make your best self proud?" },
                    { name: "Perseverance", desc: "Constant effort in the face of obstacles.", tip: "Practice: Break the solution into tiny actions and perform the first." },
                    { name: "Curiosity", desc: "Genuine interest in exploring and learning.", tip: "Practice: Actively listen to and analyze the opposing view." },
                    { name: "Fairness", desc: "Justice based on objective equity.", tip: "Practice: Judge the situation leaving personal feelings aside." }
                ]
            },
            {
                fam: "Civic & Democratic",
                desc: "Mutual responsibility and civility for the common good.",
                items: [
                    { name: "Solidarity", desc: "Mutual support to maintain community cohesion.", tip: "Practice: How can your resolution strengthen your team?" },
                    { name: "Responsibility", desc: "Answering for one's actions and honoring pacts.", tip: "Practice: Take ownership of your situation without blaming others." },
                    { name: "Civility", desc: "Respecting the other's dignity in disagreement.", tip: "Practice: State your disagreement while always keeping respect." },
                    { name: "Collaboration", desc: "Active synergy towards shared achievements.", tip: "Practice: Co-create the solution with those affected by it." }
                ]
            }
        ]
    };

    // --- Dynamic Background Floating Embers ---
    function initEmbers() {
        if (!particlesContainer) return;
        const particleCount = 18;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');

            // Random properties
            const left = Math.random() * 100;
            const size = Math.random() * 3.5 + 1.5;
            const delay = Math.random() * 12;
            const duration = Math.random() * 8 + 8;
            const drift = Math.random() * 80 - 40; // horizontal drift

            particle.style.left = `${left}%`;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.animationDelay = `${delay}s`;
            particle.style.animationDuration = `${duration}s`;
            particle.style.setProperty('--drift', `${drift}px`);

            particlesContainer.appendChild(particle);
        }
    }

    // --- Language Translation Engine ---
    function updateLanguage(lang) {
        currentLang = lang;
        localStorage.setItem('lang', lang);

        // Loop over data-i18n items
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang] && translations[lang][key]) {
                const translationText = translations[lang][key];

                // If it is an input/textarea placeholder
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.setAttribute('placeholder', translationText);
                } else {
                    // Update innerHTML to support <em> tags
                    el.innerHTML = translationText;
                }
            }
        });

        // Update nav toggle indicator
        if (langToggleBtn) {
            langToggleBtn.textContent = lang === 'es' ? 'EN' : 'ES';
        }

        // Update socratic circle display card content
        updateRoleDisplayCard(currentRoleIndex);

        // Update active library panel content
        const activeLibBtn = document.querySelector('.lib-btn.active');
        if (activeLibBtn) {
            const famIndex = parseInt(activeLibBtn.getAttribute('data-family'), 10);
            updateLibraryPanel(famIndex);
        }

        // Adjust document attributes
        htmlElement.setAttribute('lang', lang);

        // Populate upcoming session dates dynamically
        populateNextSession();
    }

    function populateNextSession() {
        const dateEl = document.getElementById('next-session-date');
        const timeEl = document.getElementById('next-session-time');
        const spotsEl = document.getElementById('next-session-spots');
        const heroUrgencyEl = document.getElementById('hero-urgency');

        if (dateEl) {
            dateEl.textContent = currentLang === 'es' ? NEXT_SESSION.date_es : NEXT_SESSION.date_en;
        }
        if (timeEl) {
            timeEl.textContent = currentLang === 'es' ? NEXT_SESSION.time_es : NEXT_SESSION.time_en;
        }
        if (spotsEl) {
            spotsEl.textContent = currentLang === 'es' ? NEXT_SESSION.spots_es : NEXT_SESSION.spots_en;
        }
        if (heroUrgencyEl) {
            const textSpan = heroUrgencyEl.querySelector('span:not(.ns-pulse-dot)');
            if (textSpan) {
                textSpan.textContent = currentLang === 'es' ? NEXT_SESSION.urgency_es : NEXT_SESSION.urgency_en;
            }
        }
    }

    // --- Theme Controller ---
    function updateTheme(theme) {
        currentTheme = theme;
        localStorage.setItem('theme', theme);
        htmlElement.setAttribute('data-theme', theme);
    }

    // --- Scroll Linked Ambient Orb System (IntersectionObserver) ---
    function initScrollFlameLink() {
        if (!fireOrb || !fireOrbInner) return;

        // Coordinate Mapping per Section:
        const orbPositions = {
            "top": { x: 50, y: 50, s: 1.0 },
            "intro": { x: 82, y: 42, s: 0.88 },
            "recognition": { x: 18, y: 48, s: 0.92 },
            "knowing": { x: 74, y: 52, s: 0.96 },
            "circle": { x: 26, y: 50, s: 1.05 },
            "change": { x: 80, y: 44, s: 0.88 },
            "library": { x: 50, y: 50, s: 1.0 },
            "where": { x: 20, y: 52, s: 0.92 },
            "about": { x: 82, y: 46, s: 0.88 },
            "book": { x: 50, y: 55, s: 1.05 }
        };

        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.22
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const sectionId = entry.target.id;
                    const pos = orbPositions[sectionId];
                    if (pos) {
                        // Apply CSS inline coordinates with smooth transitions
                        fireOrb.style.left = `${pos.x}%`;
                        fireOrb.style.top = `${pos.y}%`;
                        fireOrb.style.transform = `translate(-50%, -50%) scale(${pos.s})`;

                        fireOrbInner.style.left = `${pos.x}%`;
                        fireOrbInner.style.top = `${pos.y}%`;
                        fireOrbInner.style.transform = `translate(-50%, -50%) scale(${pos.s})`;
                    }
                }
            });
        }, observerOptions);

        // Bind sections
        document.querySelectorAll('header, section').forEach(section => {
            if (section.id) observer.observe(section);
        });
    }

    // --- Interactive Socratic Circle SVG Handlers ---
    function updateRoleDisplayCard(index) {
        const details = roleDetails[currentLang][index];
        if (!details) return;

        circleRoleDisplayCard.classList.add('card-transitioning');

        setTimeout(() => {
            displayRoleBadge.textContent = details.badge;
            displayRoleTitle.textContent = details.title;
            displayRoleDesc.innerHTML = details.desc;
            displayRoleVirtue.textContent = details.virtue;
            circleRoleDisplayCard.classList.remove('card-transitioning');
        }, 150);
    }

    function selectRoleNode(node) {
        const index = parseInt(node.getAttribute('data-role'), 10);
        currentRoleIndex = index;
        roleNodes.forEach(n => n.classList.remove('active'));
        const logosCandle = document.getElementById('logos-candle');
        if (logosCandle) logosCandle.classList.remove('active');
        node.classList.add('active');
        updateRoleDisplayCard(index);
    }

    function startAutoCycle() {
        if (autoCycleInterval) clearInterval(autoCycleInterval);

        autoCycleInterval = setInterval(() => {
            if (userInteractedWithCircle) {
                clearInterval(autoCycleInterval);
                return;
            }
            // Only advance when the section is visible
            const circleSection = document.getElementById('circle');
            if (!circleSection) return;
            const rect = circleSection.getBoundingClientRect();
            if (rect.bottom < 0 || rect.top > window.innerHeight) return;

            currentRoleIndex = (currentRoleIndex % 4) + 1;
            const nextNode = document.querySelector(`.role-node[data-role="${currentRoleIndex}"]`);
            if (nextNode) selectRoleNode(nextNode);
        }, 5000);
    }

    function initInteractiveCircle() {
        roleNodes.forEach(node => {
            node.addEventListener('click', () => {
                userInteractedWithCircle = true;
                if (autoCycleInterval) clearInterval(autoCycleInterval);
                selectRoleNode(node);
            });

            node.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    userInteractedWithCircle = true;
                    if (autoCycleInterval) clearInterval(autoCycleInterval);
                    selectRoleNode(node);
                }
            });
        });

        const logosCandle = document.getElementById('logos-candle');
        if (logosCandle) {
            logosCandle.style.cursor = 'pointer';
            logosCandle.setAttribute('tabindex', '0');
            logosCandle.setAttribute('role', 'button');
            logosCandle.setAttribute('aria-label', 'Logos - Fuego Central');

            logosCandle.addEventListener('click', () => {
                userInteractedWithCircle = true;
                if (autoCycleInterval) clearInterval(autoCycleInterval);
                roleNodes.forEach(n => n.classList.remove('active'));
                logosCandle.classList.add('active');
                updateRoleDisplayCard(5);
            });

            logosCandle.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    userInteractedWithCircle = true;
                    if (autoCycleInterval) clearInterval(autoCycleInterval);
                    roleNodes.forEach(n => n.classList.remove('active'));
                    logosCandle.classList.add('active');
                    updateRoleDisplayCard(5);
                }
            });
        }

        const firstNode = document.querySelector('.role-node[data-role="1"]');
        if (firstNode) firstNode.classList.add('active');
        updateRoleDisplayCard(1);
        startAutoCycle();
    }

    // --- Library Category panel controller ---
    let activeFamilyIndex = 0;

    function renderVirtues(items) {
        const grid = document.querySelector('.virtues-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        if (items.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.textContent = currentLang === 'es' ? 'No se encontraron virtudes.' : 'No virtues found.';
            grid.appendChild(noResults);
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'virtue-card reveal in'; // Immediate show on render
            
            const nameEl = document.createElement('h4');
            nameEl.textContent = item.name;
            
            const descEl = document.createElement('p');
            descEl.textContent = item.desc;
            
            const tipEl = document.createElement('small');
            tipEl.innerHTML = `<strong>${currentLang === 'es' ? 'Práctica' : 'Practice'}:</strong> ${item.tip.replace(/^(Práctica|Practice):\s*/, '')}`;
            
            card.appendChild(nameEl);
            card.appendChild(descEl);
            card.appendChild(tipEl);
            grid.appendChild(card);
        });
    }

    function updateLibraryPanel(index) {
        activeFamilyIndex = index;
        const familyData = libraryFamilies[currentLang][index];
        if (!familyData) return;

        libPanel.classList.add('fade');
        setTimeout(() => {
            libFamilyTitle.textContent = familyData.fam;
            if (libFamilyDesc) {
                libFamilyDesc.textContent = familyData.desc;
            }
            const searchInput = document.getElementById('lib-search');
            if (searchInput && searchInput.value.trim() !== '') {
                handleLibrarySearch(searchInput.value.trim());
            } else {
                renderVirtues(familyData.items);
            }
            libPanel.classList.remove('fade');
        }, 180);
    }

    function handleLibrarySearch(query) {
        const normalizedQuery = query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const allItems = [];
        libraryFamilies[currentLang].forEach(fam => {
            fam.items.forEach(item => {
                allItems.push(item);
            });
        });

        const filtered = allItems.filter(item => {
            const nameNorm = item.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            const descNorm = item.desc.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            return nameNorm.includes(normalizedQuery) || descNorm.includes(normalizedQuery);
        });

        renderVirtues(filtered);
    }

    function initLibraryPanel() {
        libButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                libButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const searchInput = document.getElementById('lib-search');
                if (searchInput) searchInput.value = ''; // Reset search on category change

                const index = parseInt(btn.getAttribute('data-family'), 10);
                updateLibraryPanel(index);
            });
        });

        const searchInput = document.getElementById('lib-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.trim();
                if (query === '') {
                    updateLibraryPanel(activeFamilyIndex);
                } else {
                    handleLibrarySearch(query);
                }
            });
        }

        // Initialize default Classic Greek view
        updateLibraryPanel(0);
    }

    // --- Reservation Form Submission handler ---
    // Uses Formspree (free tier, no backend needed on Hostinger).
    // ⚠️  BEFORE LAUNCH: Replace FORMSPREE_ID below with your real form ID.
    //     1. Go to https://formspree.io and create a free account
    //     2. Create a new form → copy the ID (e.g. "xyyznbpq")
    //     3. Replace 'FORMSPREE_ID' with that value
    const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xykqgglw';
    let formSubmitting = false;

    if (FORMSPREE_ENDPOINT.includes('FORMSPREE_ID')) {
        console.warn('⚠️ Co-Virtue: Formspree endpoint not configured. Replace FORMSPREE_ID in main.js before launching.');
    }

    function initReservationForm() {
        if (!reservationForm) return;

        const nameInput = document.getElementById('contact-name');
        const emailInput = document.getElementById('contact-email');
        const slotSelect = document.getElementById('session-slot');

        const validateField = (input, validationFn) => {
            if (!input) return false;
            const isValid = validationFn(input.value);
            if (isValid) {
                input.classList.remove('is-invalid');
                input.classList.add('is-valid');
            } else {
                input.classList.remove('is-valid');
                input.classList.add('is-invalid');
            }
            return isValid;
        };

        const validateName = (val) => val.trim().length >= 3;
        const validateEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
        const validateSlot = (val) => val !== '';

        if (nameInput) {
            nameInput.addEventListener('blur', () => validateField(nameInput, validateName));
            nameInput.addEventListener('input', () => {
                if (nameInput.classList.contains('is-invalid')) {
                    validateField(nameInput, validateName);
                }
            });
        }
        if (emailInput) {
            emailInput.addEventListener('blur', () => validateField(emailInput, validateEmail));
            emailInput.addEventListener('input', () => {
                if (emailInput.classList.contains('is-invalid')) {
                    validateField(emailInput, validateEmail);
                }
            });
        }
        if (slotSelect) {
            slotSelect.addEventListener('change', () => validateField(slotSelect, validateSlot));
        }

        reservationForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (formSubmitting) return;

            const isNameValid = validateField(nameInput, validateName);
            const isEmailValid = validateField(emailInput, validateEmail);
            const isSlotValid = validateField(slotSelect, validateSlot);

            if (!isNameValid || !isEmailValid || !isSlotValid) {
                if (!isNameValid && nameInput) nameInput.focus();
                else if (!isEmailValid && emailInput) emailInput.focus();
                else if (!isSlotValid && slotSelect) slotSelect.focus();
                return;
            }

            formSubmitting = true;
            contactSubmitBtn.disabled = true;
            contactSubmitBtn.textContent = currentLang === 'es' ? 'Enviando...' : 'Sending...';

            try {
                const data = new FormData(reservationForm);
                const res = await fetch(FORMSPREE_ENDPOINT, {
                    method: 'POST',
                    body: data,
                    headers: { Accept: 'application/json' }
                });

                if (res.ok) {
                    reservationForm.style.display = 'none';
                    reservaSuccessMsg.style.display = 'block';
                    reservaSuccessMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                } else {
                    throw new Error('server error');
                }
            } catch {
                contactSubmitBtn.disabled = false;
                contactSubmitBtn.textContent = currentLang === 'es'
                    ? 'Error — intenta de nuevo'
                    : 'Error — please try again';
                formSubmitting = false;
            }
        });
    }

    function initContributionSlider() {
        const slider = document.getElementById('contribution-slider');
        const display = document.getElementById('contribution-display');
        if (!slider || !display) return;

        const updateDisplay = () => {
            const val = parseInt(slider.value, 10);
            const formatted = val.toLocaleString('en-US');
            display.textContent = `$${formatted} COP`;
        };

        slider.addEventListener('input', updateDisplay);
        updateDisplay();
    }

    function initStickyCTA() {
        const stickyCta = document.getElementById('sticky-cta');
        const heroSection = document.getElementById('top');
        const bookSection = document.getElementById('book');
        if (!stickyCta) return;

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const heroHeight = heroSection ? heroSection.offsetHeight : 500;
            const bookTop = bookSection ? bookSection.offsetTop : document.body.offsetHeight;

            // Show if past hero, and not yet reached booking section
            if (scrollY > heroHeight && scrollY < bookTop - 350) {
                stickyCta.classList.add('visible');
            } else {
                stickyCta.classList.remove('visible');
            }
        });
    }

    // --- Nav scroll visual updates & mobile menu ---
    function initNavScroll() {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 40) {
                navElement.classList.add('scrolled');
            } else {
                navElement.classList.remove('scrolled');
            }
        });
    }

    function initMobileMenu() {
        if (!menuBtn || !navLinks) return;

        menuBtn.addEventListener('click', () => {
            const isOpen = navLinks.classList.contains('open');
            navLinks.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', !isOpen);
        });

        // Close menu on link click
        navLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                navLinks.classList.remove('open');
                menuBtn.setAttribute('aria-expanded', false);
            });
        });
    }

    // --- Scroll reveal animation init ---
    function initScrollReveals() {
        const revealElements = document.querySelectorAll('.reveal');
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    revealObserver.unobserve(entry.target); // trigger once
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    }

    // --- Event Listeners configuration ---
    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            const nextLang = currentLang === 'es' ? 'en' : 'es';
            updateLanguage(nextLang);
        });
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
            updateTheme(nextTheme);
        });
    }

    function initPhilosophyToggle() {
        const toggleBtn = document.getElementById('toggle-philosophy-btn');
        const expandedContent = document.getElementById('philosophy-expanded-content');
        if (!toggleBtn || !expandedContent) return;

        toggleBtn.addEventListener('click', () => {
            const isExpanded = expandedContent.classList.contains('expanded');
            if (isExpanded) {
                expandedContent.classList.remove('expanded');
                toggleBtn.setAttribute('data-i18n', 'philo-btn-toggle');
                toggleBtn.textContent = currentLang === 'es' ? 'Explorar la filosofía de Co-Virtue' : 'Explore the philosophy of Co-Virtue';
                toggleBtn.setAttribute('aria-expanded', 'false');
            } else {
                expandedContent.classList.add('expanded');
                toggleBtn.setAttribute('data-i18n', 'philo-btn-toggle-hide');
                toggleBtn.textContent = currentLang === 'es' ? 'Ocultar explicación filosófica' : 'Hide philosophical explanation';
                toggleBtn.setAttribute('aria-expanded', 'true');
                
                // Smooth scroll to content
                setTimeout(() => {
                    expandedContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 150);
            }
        });
    }

    // --- Master Initialization ---
    updateLanguage(currentLang);
    updateTheme(currentTheme);
    initEmbers();
    initScrollFlameLink();
    initInteractiveCircle();
    initLibraryPanel();
    initReservationForm();
    initContributionSlider();
    initStickyCTA();
    initNavScroll();
    initMobileMenu();
    initScrollReveals();
    initPhilosophyToggle();
});
