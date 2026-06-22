/* Co-Virtue Practice Platform Controller v1.0.0 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State Initialization ---
    let currentLang = localStorage.getItem('lang') || 'es';
    let activeTab = 'dashboard';
    
    // Loaded from localStorage or default mock data
    let virtueScores = JSON.parse(localStorage.getItem('virtueScores')) || {
        greek: 4,
        transcendental: 2,
        stoic: 5,
        relational: 3,
        medieval: 1,
        eastern: 2,
        modern: 3,
        civic: 2
    };

    // Meditative singing bowl synthesizer (Web Audio API)
    function playSingingBowl() {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            
            const ctx = new AudioContextClass();
            const now = ctx.currentTime;
            
            // Frequencies that create a rich metallic singing bowl timbre
            const freqs = [180, 271, 362, 543, 724];
            const gains = [0.35, 0.18, 0.12, 0.08, 0.04];
            
            freqs.forEach((f, i) => {
                const osc = ctx.createOscillator();
                const gainNode = ctx.createGain();
                
                osc.type = i === 0 ? 'sine' : 'triangle';
                osc.frequency.setValueAtTime(f, now);
                
                // Add LFO pitch modulation for metallic beating vibrato
                if (i > 0) {
                    const lfo = ctx.createOscillator();
                    const lfoGain = ctx.createGain();
                    lfo.frequency.value = 4 + i * 0.5; // 4 - 6.5 Hz
                    lfoGain.gain.value = 1.5; // Mod depth in Hz
                    lfo.connect(lfoGain);
                    lfoGain.connect(osc.frequency);
                    lfo.start(now);
                    lfo.stop(now + 4);
                }
                
                // Envelope
                gainNode.gain.setValueAtTime(0, now);
                gainNode.gain.linearRampToValueAtTime(gains[i], now + 0.15);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + 4.5);
                
                osc.connect(gainNode);
                gainNode.connect(ctx.destination);
                
                osc.start(now);
                osc.stop(now + 4.5);
            });
        } catch (e) {
            console.warn("Audio Context chime failed", e);
        }
    }

    // Live Socratic Circle simulation variables
    let currentLiveRoleIndex = 1; // 1: Proponent, 2: Scribe, 3: Midwife, 4: Vibe
    let mockScribeContent = "";
    let micStream = null;
    let audioContext = null;
    let analyser = null;
    let microphoneNode = null;
    let javascriptNode = null;
    let isMicEnabled = false;

    // --- Translation Dictionary (ES / EN) ---
    const appTranslations = {
        es: {
            "tab-dash": "Escritorio",
            "tab-altar": "Altar de Dilemas",
            "tab-deck": "Cartas de Reflexión",
            "tab-circle": "Entrar al Círculo",
            "dash-eyebrow": "Bienvenido de nuevo",
            "dash-greeting": "Tu Práctica Contemplativa",
            "dash-sub": "El camino de la sabiduría colectiva no es lineal. Es una espiral de atención, honestidad y presencia.",
            "stat-c-sessions": "Círculos Completados",
            "stat-c-virtues": "Virtudes Cultivadas",
            "stat-c-streak": "Última Integración",
            "compass-title": "Brújula de Virtud",
            "compass-subtitle": "Muestra las familias de virtudes que has trabajado en tus dilemas. Crece con cada sesión para guiar tu equilibrio personal.",
            "scrolls-title": "El Pergamino del Escriba",
            "scrolls-subtitle": "Tus revelaciones y notas clave de sesiones pasadas (Anónimas).",
            "act-dilemma-title": "Dilema Activo",
            "act-dilemma-subtitle": "El foco actual de tu atención antes de entrar al círculo.",
            "dilemma-empty": "No has definido un dilema activo. Tómate unos minutos en el Altar para formularlo.",
            "dilemma-btn-create": "Definir Dilema",
            "altar-eyebrow": "El Espacio del Alquimista",
            "altar-title": "Formula tu Dilema Real",
            "altar-sub": "Un dilema real no es una pregunta técnica. Es una encrucijada donde dos valores u opciones importantes entran en conflicto. Redáctalo con honestidad.",
            "dilemma-label-title": "Título Corto",
            "dilemma-label-desc": "El Conflicto Principal",
            "dilemma-label-virtue": "Virtud de Enfoque Seleccionada",
            "dilemma-btn-save": "Consagrar Dilema",
            "opt-wisdom": "Sabiduría (Griega Clásica)",
            "opt-courage": "Coraje (Griega Clásica)",
            "opt-patience": "Paciencia (Medieval)",
            "opt-justice": "Justicia (Cívica)",
            "opt-humility": "Humildad (Medieval)",
            "opt-equanimity": "Ecuanimidad (Estoica)",
            "letter-title": "Carta Transjetiva",
            "letter-sub": "Escríbete una carta para el futuro al finalizar tu círculo. Te llegará en 30 días.",
            "letter-btn-send": "Sellar Carta (30 Días)",
            "letter-success-t": "¡Carta Sellada!",
            "letter-success-d": "El remitente transjetivo ha guardado tu carta. Será liberada y enviada a tu email en 30 días.",
            "deck-eyebrow": "El Mazo de la Partera",
            "deck-title": "Cartas de Reflexión Socrática",
            "deck-sub": "Preguntas generativas diseñadas para abrir grietas en tus suposiciones lógicas. Elige tu mazo, respira hondo y saca una carta cuando te sientas atorado en tu dilema.",
            "deck-f-all": "Todas",
            "deck-f-ass": "Suposiciones",
            "deck-f-per": "Perspectiva",
            "deck-f-act": "Acción",
            "deck-draw-btn": "Sacar una Carta",
            "circle-status": "Círculo Abierto: En curso",
            "candle-helper": "El Logos responde a tu voz.",
            "mic-activate": "Habilitar Micrófono",
            "mic-deactivate": "Silenciar Micrófono",
            "role-phase-title": "Ronda actual",
            "btn-next-role": "Rotar Roles",
            "scribepad-title": "El Pergamino en Vivo (Scribe Pad)",
            "scribepad-sub": "El Escriba captura aquí las revelaciones clave. Solo editable en el rol de Escriba.",
            "scribe-disclaim": "Solo el Escriba activo puede escribir en el pergamino.",
            "foot-copyright": "© 2026 Co-Virtue · co-virtue.com",
            "circle-virtue-label": "Virtud Primaria:",
            "auth-btn-login": "Entrar",
            "auth-btn-logout": "Salir",
            "auth-title-login": "Iniciar Sesión",
            "auth-title-signup": "Crear Cuenta",
            "auth-sub-login": "Sincroniza tus dilemas y brújula con la nube.",
            "auth-sub-signup": "Únete gratis y guarda tu progreso de forma segura.",
            "auth-label-email": "Correo Electrónico",
            "auth-label-password": "Contraseña",
            "auth-btn-submit": "Entrar",
            "auth-btn-submit-signup": "Registrarse",
            "auth-toggle-signup": "¿No tienes cuenta? Regístrate",
            "auth-toggle-login": "¿Ya tienes cuenta? Inicia sesión",
            "auth-error-invalid": "Credenciales inválidas o correo mal estructurado.",
            "auth-error-generic": "Ocurrió un error. Inténtalo de nuevo.",
            "auth-success-login": "Sesión iniciada con éxito.",
            "auth-success-signup": "Registro exitoso. ¡Bienvenido!"
        },
        en: {
            "tab-dash": "Dashboard",
            "tab-altar": "Dilemma Altar",
            "tab-deck": "Reflection Cards",
            "tab-circle": "Enter the Circle",
            "dash-eyebrow": "Welcome back",
            "dash-greeting": "Your Contemplative Practice",
            "dash-sub": "The path of collective wisdom is not linear. It is a spiral of attention, honesty, and presence.",
            "stat-c-sessions": "Completed Circles",
            "stat-c-virtues": "Cultivated Virtues",
            "stat-c-streak": "Last Integration",
            "compass-title": "Virtue Compass",
            "compass-subtitle": "Shows the virtue families worked on in your dilemmas. It grows with each session to guide your personal balance.",
            "scrolls-title": "The Scribe's Scroll",
            "scrolls-subtitle": "Your insights and key notes from past sessions (Anonymous).",
            "act-dilemma-title": "Active Dilemma",
            "act-dilemma-subtitle": "The current focus of your attention before entering the circle.",
            "dilemma-empty": "You have not defined an active dilemma. Take a few minutes in the Altar to formulate it.",
            "dilemma-btn-create": "Define Dilemma",
            "altar-eyebrow": "The Alchemist's Space",
            "altar-title": "Formulate Your Real Dilemma",
            "altar-sub": "A real dilemma is not a technical question. It is a crossroads where two important values or options conflict. Write it with absolute honesty.",
            "dilemma-label-title": "Short Title",
            "dilemma-label-desc": "The Main Conflict",
            "dilemma-label-virtue": "Focus Virtue Selected",
            "dilemma-btn-save": "Consecrate Dilemma",
            "opt-wisdom": "Wisdom (Classical Greek)",
            "opt-courage": "Courage (Classical Greek)",
            "opt-patience": "Patience (Medieval)",
            "opt-justice": "Justice (Civic)",
            "opt-humility": "Humility (Medieval)",
            "opt-equanimity": "Equanimity (Stoic)",
            "letter-title": "Transjective Letter",
            "letter-sub": "Write a letter to your future self at the end of your circle. It will reach you in 30 days.",
            "letter-btn-send": "Seal Letter (30 Days)",
            "letter-success-t": "Letter Sealed!",
            "letter-success-d": "The transjective sender has saved your letter. It will be released and sent to your email in 30 days.",
            "deck-eyebrow": "The Midwife's Deck",
            "deck-title": "Socratic Reflection Cards",
            "deck-sub": "Generative questions designed to open cracks in your logical assumptions. Choose your deck, take a deep breath, and draw a card when you feel stuck.",
            "deck-f-all": "All",
            "deck-f-ass": "Assumptions",
            "deck-f-per": "Perspective",
            "deck-f-act": "Action",
            "deck-draw-btn": "Draw a Card",
            "circle-status": "Open Circle: In progress",
            "candle-helper": "The Logos responds to your voice.",
            "mic-activate": "Enable Microphone",
            "mic-deactivate": "Mute Microphone",
            "role-phase-title": "Current Round",
            "btn-next-role": "Rotate Roles",
            "scribepad-title": "Live Scribe Scroll (Scribe Pad)",
            "scribepad-sub": "The Scribe captures key breakthroughs here. Editable only in Scribe role.",
            "scribe-disclaim": "Only the active Scribe can write on the scroll.",
            "foot-copyright": "© 2026 Co-Virtue · co-virtue.com",
            "circle-virtue-label": "Primary Virtue:",
            "auth-btn-login": "Sign In",
            "auth-btn-logout": "Log Out",
            "auth-title-login": "Sign In",
            "auth-title-signup": "Create Account",
            "auth-sub-login": "Sync your dilemmas and compass to the cloud.",
            "auth-sub-signup": "Join free and save your progress securely.",
            "auth-label-email": "Email Address",
            "auth-label-password": "Password",
            "auth-btn-submit": "Submit",
            "auth-btn-submit-signup": "Register",
            "auth-toggle-signup": "Don't have an account? Sign up",
            "auth-toggle-login": "Already have an account? Log in",
            "auth-error-invalid": "Invalid credentials or malformed email.",
            "auth-error-generic": "An error occurred. Please try again.",
            "auth-success-login": "Logged in successfully.",
            "auth-success-signup": "Registration successful. Welcome!"
        }
    };

    // --- Compass Family Names (ES / EN) ---
    const compassFamilies = {
        es: ["Griega clásica", "Trascendentales", "Romana y estoica", "Relacional", "Medieval", "Oriental", "Psicología moral", "Cívica"],
        en: ["Classical Greek", "Transcendentals", "Roman & Stoic", "Relational", "Medieval", "Eastern", "Moral Psychology", "Civic"]
    };

    // --- Socratic Reflection Cards deck content (Loaded dynamically from cards.json) ---
    let reflectionCards = [];

    fetch('cards.json')
        .then(res => res.json())
        .then(data => {
            reflectionCards = data;
        })
        .catch(err => {
            console.warn("Failed to load cards.json, utilizing local fallback set.", err);
            reflectionCards = [
                {
                    category: "assumptions",
                    category_en: "ASSUMPTIONS",
                    text: "¿Qué es lo que estás asumiendo como una restricción inalterable que, de hecho, podría cambiar mañana?",
                    text_en: "What are you assuming is an unalterable constraint that could actually change tomorrow?"
                },
                {
                    category: "perspective",
                    category_en: "PERSPECTIVE",
                    text: "Si miraras tu dilema a través de la virtud del Coraje absoluto, ¿qué cambiaría en tu próxima acción?",
                    text_en: "If you looked at your dilemma through the lens of absolute Courage, what would change about your next step?"
                },
                {
                    category: "action",
                    category_en: "ACTION",
                    text: "¿Cuál es un paso tan pequeño e inmediato que no requiere debate lógico, pero que avanza hacia la claridad?",
                    text_en: "What is a step so small and immediate that it requires no logical debate, yet moves you toward clarity?"
                }
            ];
        });

    // --- Live Circle Role Guidelines ---
    const circleRoleDetails = {
        es: {
            1: {
                badge: "ROL I",
                title: "Proponente",
                virtue: "Presencia",
                desc: "Presenta tu dilema con total honestidad. No justifiques ni defiendas; simplemente expón los hechos y las fuerzas en conflicto bajo la lente de la virtud elegida."
            },
            2: {
                badge: "ROL II",
                title: "Escriba",
                virtue: "Escucha",
                desc: "Es tu turno de registrar. Escribe las frases clave, los silencios notables y las palabras repetidas de los compañeros en el Pergamino en Vivo. No edites ni comentes."
            },
            3: {
                badge: "ROL III",
                title: "Parter@",
                virtue: "Claridad",
                desc: "Formula preguntas abiertas basadas únicamente en lo que has escuchado. Ayuda a traer la verdad latente al centro. Prohibido dar consejos o juzgar."
            },
            4: {
                badge: "ROL IV",
                title: "Vibra",
                virtue: "Resonancia",
                desc: "Sostén el silencio. Pon atención a las expresiones faciales, el tono de voz y la atmósfera emocional de la sala. Habla solo si el ritmo del círculo se quiebra."
            }
        },
        en: {
            1: {
                badge: "ROLE I",
                title: "Proponent",
                virtue: "Presence",
                desc: "Present your dilemma with absolute honesty. Do not justify or defend; simply state the facts and conflicting forces through the lens of your selected virtue."
            },
            2: {
                badge: "ROLE II",
                title: "Scribe",
                virtue: "Listening",
                desc: "It is your turn to record. Document key phrases, notable silences, and repeated words from cohort members in the Live Scroll. Do not interpret or edit."
            },
            3: {
                badge: "ROLE III",
                title: "Midwife",
                virtue: "Clarity",
                desc: "Ask open-ended questions based solely on what has been shared. Help bring the latent truth to light. Absolutely no advice-giving or judgment."
            },
            4: {
                badge: "ROLE IV",
                title: "Vibe",
                virtue: "Resonance",
                desc: "Hold the silence. Pay close attention to facial expressions, tone of voice, and the emotional atmosphere of the room. Speak only if the circle's safety is compromised."
            }
        }
    };

    // --- Mock Scribe Archives (for Dashboard) ---
    const mockScrolls = {
        es: [
            { date: "24/05/2026", virtue: "Paciencia", text: "La decisión no se apresura. El silencio del Escriba reveló que mi prisa era miedo a la incertidumbre." },
            { date: "02/06/2026", virtue: "Coraje", text: "Dar el paso dolió, pero habitar el rol de Proponente me hizo ver que la estabilidad era solo inercia." }
        ],
        en: [
            { date: "05/24/2026", virtue: "Patience", text: "Decisions cannot be rushed. The Scribe's silence revealed my haste was just fear of uncertainty." },
            { date: "06/02/2026", virtue: "Courage", text: "Taking the leap hurt, but acting as the Proponent made me realize stability was just inertia." }
        ]
    };

    // --- DOM Elements ---
    const navButtons = document.querySelectorAll('.app-nav-btn');
    const tabContents = document.querySelectorAll('.app-tab-content');
    const langToggleBtn = document.getElementById('app-lang-toggle');
    
    // Altar Elements
    const dilemmaForm = document.getElementById('altar-dilemma-form');
    const dilemmaTitleInput = document.getElementById('dilemma-title');
    const dilemmaContentInput = document.getElementById('dilemma-content');
    const dilemmaVirtueSelect = document.getElementById('dilemma-virtue');
    const dilemmaPreviewBox = document.getElementById('dilemma-preview-box');
    
    // Letters elements
    const sendLetterBtn = document.getElementById('send-letter-btn');
    const transjectiveLetterInput = document.getElementById('transjective-letter-content');
    const letterInputArea = document.getElementById('letter-input-area');
    const letterSuccessBox = document.getElementById('letter-success-box');

    // Cards elements
    const drawCardBtn = document.getElementById('draw-card-btn');
    const reflectionCardElement = document.getElementById('reflection-card-element');
    const cardDisplayCategory = document.getElementById('card-display-category');
    const cardDisplayPrompt = document.getElementById('card-display-prompt');
    const filterButtons = document.querySelectorAll('[data-deck-filter]');
    let currentFilter = 'all';

    // Live room elements
    const micToggleBtn = document.getElementById('mic-toggle-btn');
    const rotateRoleBtn = document.getElementById('rotate-role-btn');
    const liveScribeTextarea = document.getElementById('live-scribe-textarea');
    const circleRoleBadge = document.getElementById('circle-role-badge');
    const circleRoleTitle = document.getElementById('circle-role-title');
    const circleRoleDesc = document.getElementById('circle-role-desc');
    const circleRoleVirtue = document.getElementById('circle-role-virtue');
    const scribePadDisclaimer = document.getElementById('scribe-pad-disclaimer');
    const rolePhaseHint = document.getElementById('role-phase-hint');

    // --- Tab Switching Logic ---
    window.appNavToTab = function(tabId) {
        activeTab = tabId;
        navButtons.forEach(btn => {
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        tabContents.forEach(tab => {
            if (tab.id === `tab-${tabId}`) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        // Trigger compass and dilemma reload if dashboard is active
        if (tabId === 'dashboard') {
            renderActiveDilemma();
            drawVirtueCompass();
        }

        // Play singing bowl chime when entering the circle
        if (tabId === 'circle') {
            playSingingBowl();
        }
    };

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            appNavToTab(tabId);
        });
    });

    // --- Language Translation Engine ---
    function updateAppLanguage(lang) {
        currentLang = lang;
        localStorage.setItem('lang', lang);
        
        // Loop over data-i18n items
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (appTranslations[lang] && appTranslations[lang][key]) {
                const text = appTranslations[lang][key];
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.setAttribute('placeholder', text);
                } else if (el.tagName === 'SELECT') {
                    // Skip select element itself, handle options
                } else {
                    el.innerHTML = text;
                }
            }
        });

        // Translate specific select options
        if (dilemmaVirtueSelect) {
            Array.from(dilemmaVirtueSelect.options).forEach(opt => {
                const i18nKey = opt.getAttribute('data-i18n');
                if (i18nKey && appTranslations[lang][i18nKey]) {
                    opt.textContent = appTranslations[lang][i18nKey];
                }
            });
        }

        // Update nav toggle indicator
        if (langToggleBtn) {
            langToggleBtn.textContent = lang === 'es' ? 'EN' : 'ES';
        }

        // Refresh dynamic dashboard elements
        renderMockScrolls();
        renderActiveDilemma();
        drawVirtueCompass();
        updateLiveCircleUI(currentLiveRoleIndex);
    }

    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            const nextLang = currentLang === 'es' ? 'en' : 'es';
            updateAppLanguage(nextLang);
        });
    }

    // --- Altar Dilemma Form submission ---
    if (dilemmaForm) {
        dilemmaForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const activeDilemma = {
                title: dilemmaTitleInput.value,
                desc: dilemmaContentInput.value,
                virtueKey: dilemmaVirtueSelect.value,
                virtueLabel: dilemmaVirtueSelect.options[dilemmaVirtueSelect.selectedIndex].text
            };

            localStorage.setItem('activeDilemma', JSON.stringify(activeDilemma));
            
            // Increment corresponding score slightly for the compass
            if (activeDilemma.virtueKey === 'wisdom' || activeDilemma.virtueKey === 'courage') virtueScores.greek += 1;
            if (activeDilemma.virtueKey === 'patience' || activeDilemma.virtueKey === 'humility') virtueScores.medieval += 1;
            if (activeDilemma.virtueKey === 'equanimity') virtueScores.stoic += 1;
            if (activeDilemma.virtueKey === 'justice') virtueScores.civic += 1;

            // Persist the updated scores
            localStorage.setItem('virtueScores', JSON.stringify(virtueScores));

            if (supabaseClient && currentUser) {
                await saveDilemmaToSupabase(activeDilemma);
                await updateScoresToSupabase();
            }

            // Clear inputs
            dilemmaTitleInput.value = '';
            dilemmaContentInput.value = '';

            // Redirect back to dashboard to see active dilemma
            appNavToTab('dashboard');
        });
    }

    // Render active dilemma card
    function renderActiveDilemma() {
        if (!dilemmaPreviewBox) return;

        const savedDilemma = localStorage.getItem('activeDilemma');
        if (savedDilemma) {
            const dilemma = JSON.parse(savedDilemma);
            dilemmaPreviewBox.innerHTML = `
                <div class="dilemma-active-content">
                    <h4 class="dilemma-active-title">${escapeHTML(dilemma.title)}</h4>
                    <p class="dilemma-active-desc">${escapeHTML(dilemma.desc)}</p>
                    <span class="dilemma-active-tag">${escapeHTML(dilemma.virtueLabel)}</span>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="clearActiveDilemma()" style="margin-top:12px;">✕ ${currentLang === 'es' ? 'Quitar Dilema' : 'Remove Dilemma'}</button>
            `;
        } else {
            dilemmaPreviewBox.innerHTML = `
                <p class="empty-dilemma-text" data-i18n="dilemma-empty">${appTranslations[currentLang]['dilemma-empty']}</p>
                <button class="btn btn-secondary btn-sm" onclick="appNavToTab('altar')" data-i18n="dilemma-btn-create">${appTranslations[currentLang]['dilemma-btn-create']}</button>
            `;
        }
    }

    window.clearActiveDilemma = async function() {
        localStorage.removeItem('activeDilemma');
        if (supabaseClient && currentUser) {
            await clearActiveDilemmaFromSupabase();
        }
        renderActiveDilemma();
    };

    // --- Transjective Letter Trigger ---
    if (sendLetterBtn) {
        sendLetterBtn.addEventListener('click', () => {
            if (!transjectiveLetterInput.value.trim()) return;

            letterInputArea.style.display = 'none';
            letterSuccessBox.style.display = 'block';

            // Reset after 4 seconds to allow multiple inputs if desired
            setTimeout(() => {
                transjectiveLetterInput.value = '';
                letterInputArea.style.display = 'block';
                letterSuccessBox.style.display = 'none';
            }, 5000);
        });
    }

    // --- Scribe scrolls rendering ---
    function renderMockScrolls() {
        const container = document.getElementById('past-scrolls-list');
        if (!container) return;

        container.innerHTML = '';
        const list = mockScrolls[currentLang];
        list.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'scroll-item';
            itemEl.innerHTML = `
                <div class="scroll-meta">
                    <span>${escapeHTML(item.virtue)}</span>
                    <span>${escapeHTML(item.date)}</span>
                </div>
                <p class="scroll-preview">"${escapeHTML(item.text)}"</p>
            `;
            container.appendChild(itemEl);
        });
    }

    // --- Socratic Reflection Cards deck flipping ---
    if (drawCardBtn && reflectionCardElement) {
        drawCardBtn.addEventListener('click', () => {
            // Flip back first if already flipped
            if (reflectionCardElement.classList.contains('flipped')) {
                reflectionCardElement.classList.remove('flipped');
                setTimeout(drawNewCard, 400); // Draw when card is facing down
            } else {
                drawNewCard();
            }
        });
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-deck-filter');
        });
    });

    function drawNewCard() {
        let deck = reflectionCards;
        if (currentFilter !== 'all') {
            deck = reflectionCards.filter(c => c.category === currentFilter);
        }

        if (deck.length === 0) return;

        const randomCard = deck[Math.floor(Math.random() * deck.length)];
        
        // Update Card HTML text
        cardDisplayCategory.textContent = currentLang === 'es' ? randomCard.category.toUpperCase() : randomCard.category_en;
        cardDisplayPrompt.textContent = currentLang === 'es' ? randomCard.text : randomCard.text_en;

        // Perform Flip animation
        reflectionCardElement.classList.add('flipped');
    }

    if (reflectionCardElement) {
        reflectionCardElement.addEventListener('click', () => {
            reflectionCardElement.classList.toggle('flipped');
        });
    }

    // --- Virtue Compass Canvas drawing ---
    function drawVirtueCompass() {
        const canvas = document.getElementById('virtueCompassCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) - 20;

        ctx.clearRect(0, 0, width, height);

        const families = compassFamilies[currentLang];
        const keys = ['greek', 'transcendental', 'stoic', 'relational', 'medieval', 'eastern', 'modern', 'civic'];
        const numSides = keys.length;

        // 1. Draw web concentric circles / layers
        ctx.strokeStyle = 'rgba(225, 216, 202, 0.08)';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 5; i++) {
            const currentR = radius * (i / 5);
            ctx.beginPath();
            for (let j = 0; j < numSides; j++) {
                const angle = (j * 2 * Math.PI) / numSides - Math.PI / 2;
                const x = centerX + currentR * Math.cos(angle);
                const y = centerY + currentR * Math.sin(angle);
                if (j === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.closePath();
            ctx.stroke();
        }

        // 2. Draw axis lines
        ctx.beginPath();
        for (let j = 0; j < numSides; j++) {
            const angle = (j * 2 * Math.PI) / numSides - Math.PI / 2;
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(x, y);
        }
        ctx.stroke();

        // 3. Draw score polygon
        ctx.fillStyle = 'rgba(199, 91, 51, 0.22)';
        ctx.strokeStyle = '#E08A52';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let j = 0; j < numSides; j++) {
            const scoreVal = virtueScores[keys[j]];
            const normalizedVal = Math.min(Math.max(scoreVal, 0.5), 5) / 5; // clamp between 0.5 and 5
            const currentR = radius * normalizedVal;
            const angle = (j * 2 * Math.PI) / numSides - Math.PI / 2;
            const x = centerX + currentR * Math.cos(angle);
            const y = centerY + currentR * Math.sin(angle);
            if (j === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4. Draw labels around compass
        ctx.fillStyle = 'rgba(225, 216, 202, 0.65)';
        ctx.font = '10px "Hanken Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let j = 0; j < numSides; j++) {
            const angle = (j * 2 * Math.PI) / numSides - Math.PI / 2;
            const x = centerX + (radius + 15) * Math.cos(angle);
            const y = centerY + (radius + 12) * Math.sin(angle);
            
            // Adjust alignments based on angle position
            if (Math.cos(angle) > 0.1) ctx.textAlign = 'left';
            else if (Math.cos(angle) < -0.1) ctx.textAlign = 'right';
            else ctx.textAlign = 'center';

            ctx.fillText(families[j], x, y);
        }

        // Draw legend below
        renderLegend(families);
    }

    function renderLegend(families) {
        const legendContainer = document.getElementById('compass-legend-container');
        if (!legendContainer) return;
        legendContainer.innerHTML = '';
        
        families.forEach((name, i) => {
            const item = document.createElement('div');
            item.className = 'legend-item';
            item.innerHTML = `
                <div class="legend-color" style="background-color: ${i % 2 === 0 ? '#E08A52' : '#6E7E54'}"></div>
                <span>${escapeHTML(name)}</span>
            `;
            legendContainer.appendChild(item);
        });
    }

    // --- Socratic Room Simulation & Sync ---
    function updateLiveCircleUI(roleIndex) {
        const details = circleRoleDetails[currentLang][roleIndex];
        if (!details) return;

        // Shift visual active seat in ring
        const seats = document.querySelectorAll('.seat');
        seats.forEach(s => s.classList.remove('active'));
        
        const activeSeat = document.getElementById(`seat-${roleIndex}`);
        if (activeSeat) activeSeat.classList.add('active');

        // Update Instruction panel content
        circleRoleBadge.textContent = details.badge;
        circleRoleTitle.textContent = details.title;
        circleRoleDesc.textContent = details.desc;
        circleRoleVirtue.textContent = details.virtue;

        // Update Phase hint in controls
        if (rolePhaseHint) {
            rolePhaseHint.innerHTML = `${appTranslations[currentLang]['role-phase-title']}: <strong>${details.title}</strong>`;
        }

        // Scribe specific lock/unlock for notepad
        if (roleIndex === 2) { // Role 2 is Scribe
            liveScribeTextarea.readOnly = false;
            liveScribeTextarea.classList.add('editable');
            liveScribeTextarea.placeholder = currentLang === 'es' 
                ? "Como ESCRIBA, escribe las ideas y palabras clave que surjan aquí..." 
                : "As SCRIBE, write down the key insights and keywords emerging here...";
            scribePadDisclaimer.style.display = 'none';
        } else {
            liveScribeTextarea.readOnly = true;
            liveScribeTextarea.classList.remove('editable');
            liveScribeTextarea.placeholder = currentLang === 'es'
                ? "Solo el Escriba activo puede escribir en el pergamino..."
                : "Only the active Scribe can write on this scroll...";
            scribePadDisclaimer.style.display = 'block';
        }
    }

    if (rotateRoleBtn) {
        rotateRoleBtn.addEventListener('click', () => {
            currentLiveRoleIndex = (currentLiveRoleIndex % 4) + 1;
            updateLiveCircleUI(currentLiveRoleIndex);
            playSingingBowl(); // Meditation ritual transition chime
        });
    }

    // Scribe pad persistence simulation
    if (liveScribeTextarea) {
        liveScribeTextarea.addEventListener('input', (e) => {
            mockScribeContent = e.target.value;
        });
    }

    // Mock Live Socratic Timer Countdown
    let totalSeconds = 12 * 60;
    const timerMinutesEl = document.getElementById('timer-minutes');
    const timerSecondsEl = document.getElementById('timer-seconds');

    function updateLiveTimer() {
        if (!timerMinutesEl || !timerSecondsEl) return;
        
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        
        timerMinutesEl.textContent = minutes.toString().padStart(2, '0');
        timerSecondsEl.textContent = seconds.toString().padStart(2, '0');

        if (totalSeconds > 0) {
            totalSeconds--;
        } else {
            totalSeconds = 12 * 60; // reset
        }
    }
    setInterval(updateLiveTimer, 1000);

    // --- Audio-Reactive live candle control ---
    if (micToggleBtn) {
        micToggleBtn.addEventListener('click', toggleMicrophoneAccess);
    }

    async function toggleMicrophoneAccess() {
        playSingingBowl(); // Meditative feedback sound
        if (isMicEnabled) {
            // Disable Mic
            if (micStream) {
                micStream.getTracks().forEach(track => track.stop());
            }
            if (audioContext) {
                await audioContext.close();
            }
            isMicEnabled = false;
            micToggleBtn.textContent = appTranslations[currentLang]['mic-activate'];
            micToggleBtn.classList.remove('btn-primary');
            micToggleBtn.classList.add('btn-secondary');
            startFakeEmberFlicker();
        } else {
            // Enable Mic
            try {
                micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
                
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                analyser = audioContext.createAnalyser();
                analyser.fftSize = 256;
                
                microphoneNode = audioContext.createMediaStreamSource(micStream);
                
                // Set up script node to sample levels
                javascriptNode = audioContext.createScriptProcessor(2048, 1, 1);
                analyser.connect(javascriptNode);
                javascriptNode.connect(audioContext.destination);
                microphoneNode.connect(analyser);

                javascriptNode.onaudioprocess = () => {
                    const array = new Uint8Array(analyser.frequencyBinCount);
                    analyser.getByteFrequencyData(array);
                    let values = 0;
                    const length = array.length;
                    for (let i = 0; i < length; i++) {
                        values += array[i];
                    }
                    const average = values / length;
                    animateLiveFlame(average);
                };

                isMicEnabled = true;
                micToggleBtn.textContent = appTranslations[currentLang]['mic-deactivate'];
                micToggleBtn.classList.remove('btn-secondary');
                micToggleBtn.classList.add('btn-primary');
                stopFakeEmberFlicker();
            } catch (err) {
                console.warn("Microphone access denied or unsupported, falling back to simulation.", err);
                isMicEnabled = false;
                startFakeEmberFlicker();
            }
        }
    }

    // Animate SVG path flame based on volume input
    const flameOuterPath = document.getElementById('flame-outer-path');
    const liveGlowRing = document.getElementById('live-glow-ring');
    let fakeFlickerInterval = null;

    function animateLiveFlame(level) {
        if (!flameOuterPath) return;

        // Level is normally between 0 and 100. Scale factor should map between 0.8 and 1.8.
        const scaleX = 1 + (level / 150) + (Math.random() * 0.05 - 0.025);
        const scaleY = 1 + (level / 100) + (Math.random() * 0.08 - 0.04);
        
        flameOuterPath.style.transform = `scale(${scaleX}, ${scaleY})`;
        if (liveGlowRing) {
            const glowR = 80 + (level / 3);
            liveGlowRing.setAttribute('r', glowR);
        }
    }

    // Simulated organic flickering when microphone is off
    function startFakeEmberFlicker() {
        if (fakeFlickerInterval) clearInterval(fakeFlickerInterval);

        fakeFlickerInterval = setInterval(() => {
            // Generate minor organic tremors
            const randLevel = Math.random() * 15 + 5; // average low level noise
            animateLiveFlame(randLevel);
        }, 120);
    }

    function stopFakeEmberFlicker() {
        if (fakeFlickerInterval) clearInterval(fakeFlickerInterval);
    }

    // --- Floating Embers Background ---
    function initFloatingEmbers() {
        const container = document.getElementById('particles-container');
        if (!container) return;

        const particleCount = 12;
        container.innerHTML = '';
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const left = Math.random() * 100;
            const size = Math.random() * 3 + 1.5;
            const delay = Math.random() * 8;
            const duration = Math.random() * 6 + 6;
            const drift = Math.random() * 60 - 30;

            particle.style.left = `${left}%`;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.animationDelay = `${delay}s`;
            particle.style.animationDuration = `${duration}s`;
            particle.style.setProperty('--drift', `${drift}px`);
            
            container.appendChild(particle);
        }
    }

    // --- Supabase Backend Integration & Auth Management ---
    let supabaseClient = null;
    let currentUser = null;

    // Dom Elements for Auth
    const authBtn = document.getElementById('auth-btn');
    const userDisplay = document.getElementById('user-display');
    const authModal = document.getElementById('auth-modal');
    const authCloseBtn = document.getElementById('auth-close-btn');
    const authForm = document.getElementById('auth-form');
    const authEmailInput = document.getElementById('auth-email');
    const authPasswordInput = document.getElementById('auth-password');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const authToggleLink = document.getElementById('auth-toggle-link');
    const authErrorMsg = document.getElementById('auth-error-msg');
    const authModalTitle = document.getElementById('auth-modal-title');
    const authModalSub = document.getElementById('auth-modal-sub');

    let isSignUpMode = false;

    // Check if configuration exists and is configured
    if (typeof supabase !== 'undefined' && typeof CONFIG !== 'undefined' && CONFIG.SUPABASE_URL && CONFIG.SUPABASE_URL.indexOf('your-project-url') === -1) {
        supabaseClient = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
    }

    if (supabaseClient) {
        // Listen to Auth state changes
        supabaseClient.auth.onAuthStateChange(async (event, session) => {
            if (session && session.user) {
                currentUser = session.user;
                if (authBtn) authBtn.textContent = currentLang === 'es' ? 'Salir' : 'Log Out';
                if (userDisplay) {
                    userDisplay.textContent = currentUser.email.split('@')[0];
                    userDisplay.style.display = 'inline-block';
                }
                
                // Fetch user data from backend
                await fetchUserDataFromSupabase();
            } else {
                currentUser = null;
                if (authBtn) authBtn.textContent = currentLang === 'es' ? 'Entrar' : 'Sign In';
                if (userDisplay) {
                    userDisplay.textContent = '';
                    userDisplay.style.display = 'none';
                }
                
                // Restore offline local values
                virtueScores = JSON.parse(localStorage.getItem('virtueScores')) || {
                    greek: 4, transcendental: 2, stoic: 5, relational: 3, medieval: 1, eastern: 2, modern: 3, civic: 2
                };
                renderActiveDilemma();
                drawVirtueCompass();
            }
        });
    } else {
        console.info("Supabase not configured. Operating in local storage mode.");
        if (authBtn) {
            authBtn.style.display = 'none'; // Hide auth button if database is not configured
        }
    }

    async function saveDilemmaToSupabase(dilemma) {
        if (!supabaseClient || !currentUser) return;
        try {
            // Delete any existing active dilemmas for this user to keep only one active
            await supabaseClient
                .from('dilemas')
                .delete()
                .eq('user_id', currentUser.id);

            // Insert new active dilemma
            const { error } = await supabaseClient
                .from('dilemas')
                .insert({
                    user_id: currentUser.id,
                    title: dilemma.title,
                    description: dilemma.desc,
                    virtue_key: dilemma.virtueKey,
                    virtue_label: dilemma.virtueLabel
                });
            if (error) throw error;
        } catch (err) {
            console.error("Error saving dilemma to Supabase:", err);
        }
    }

    async function updateScoresToSupabase() {
        if (!supabaseClient || !currentUser) return;
        try {
            const { error } = await supabaseClient
                .from('virtue_scores')
                .upsert({
                    user_id: currentUser.id,
                    greek: virtueScores.greek,
                    transcendental: virtueScores.transcendental,
                    stoic: virtueScores.stoic,
                    relational: virtueScores.relational,
                    medieval: virtueScores.medieval,
                    eastern: virtueScores.eastern,
                    modern: virtueScores.modern,
                    civic: virtueScores.civic,
                    updated_at: new Date().toISOString()
                });
            if (error) throw error;
        } catch (err) {
            console.error("Error updating scores to Supabase:", err);
        }
    }

    async function clearActiveDilemmaFromSupabase() {
        if (!supabaseClient || !currentUser) return;
        try {
            const { error } = await supabaseClient
                .from('dilemas')
                .delete()
                .eq('user_id', currentUser.id);
            if (error) throw error;
        } catch (err) {
            console.error("Error clearing dilemma in Supabase:", err);
        }
    }

    async function fetchUserDataFromSupabase() {
        if (!supabaseClient || !currentUser) return;
        try {
            // Fetch scores
            const { data: scores, error: scoresError } = await supabaseClient
                .from('virtue_scores')
                .select('*')
                .eq('user_id', currentUser.id)
                .single();

            if (scores && !scoresError) {
                virtueScores = {
                    greek: scores.greek,
                    transcendental: scores.transcendental,
                    stoic: scores.stoic,
                    relational: scores.relational,
                    medieval: scores.medieval,
                    eastern: scores.eastern,
                    modern: scores.modern,
                    civic: scores.civic
                };
                localStorage.setItem('virtueScores', JSON.stringify(virtueScores));
                drawVirtueCompass();
            }

            // Fetch active dilemma
            const { data: dilemma, error: dilemmaError } = await supabaseClient
                .from('dilemas')
                .select('*')
                .eq('user_id', currentUser.id)
                .order('created_at', { ascending: false })
                .limit(1);

            if (dilemma && dilemma.length > 0 && !dilemmaError) {
                const activeDilemma = {
                    title: dilemma[0].title,
                    desc: dilemma[0].description,
                    virtueKey: dilemma[0].virtue_key,
                    virtueLabel: dilemma[0].virtue_label
                };
                localStorage.setItem('activeDilemma', JSON.stringify(activeDilemma));
            } else {
                localStorage.removeItem('activeDilemma');
            }
            renderActiveDilemma();
        } catch (err) {
            console.error("Error syncing Supabase user data:", err);
        }
    }

    // Modal Control Event Listeners
    if (authBtn) {
        authBtn.addEventListener('click', async () => {
            if (currentUser) {
                // Logout action
                if (supabaseClient) {
                    await supabaseClient.auth.signOut();
                }
            } else {
                // Open auth modal
                if (authModal) {
                    authModal.style.display = 'flex';
                    isSignUpMode = false;
                    updateAuthModalMode();
                }
            }
        });
    }

    if (authCloseBtn && authModal) {
        authCloseBtn.addEventListener('click', () => {
            authModal.style.display = 'none';
        });
    }

    if (authToggleLink) {
        authToggleLink.addEventListener('click', (e) => {
            e.preventDefault();
            isSignUpMode = !isSignUpMode;
            updateAuthModalMode();
        });
    }

    function updateAuthModalMode() {
        if (!authModalTitle || !authModalSub || !authSubmitBtn || !authToggleLink) return;
        if (authErrorMsg) authErrorMsg.style.display = 'none';
        
        if (isSignUpMode) {
            authModalTitle.textContent = appTranslations[currentLang]['auth-title-signup'];
            authModalSub.textContent = appTranslations[currentLang]['auth-sub-signup'];
            authSubmitBtn.textContent = appTranslations[currentLang]['auth-btn-submit-signup'];
            authToggleLink.textContent = appTranslations[currentLang]['auth-toggle-login'];
        } else {
            authModalTitle.textContent = appTranslations[currentLang]['auth-title-login'];
            authModalSub.textContent = appTranslations[currentLang]['auth-sub-login'];
            authSubmitBtn.textContent = appTranslations[currentLang]['auth-btn-submit'];
            authToggleLink.textContent = appTranslations[currentLang]['auth-toggle-signup'];
        }
    }

    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!supabaseClient) return;

            const email = authEmailInput.value;
            const password = authPasswordInput.value;
            if (authErrorMsg) authErrorMsg.style.display = 'none';

            try {
                if (isSignUpMode) {
                    // Sign Up
                    const { data, error } = await supabaseClient.auth.signUp({
                        email,
                        password
                    });
                    if (error) throw error;
                    
                    // Show a message or login directly
                    if (data && data.user) {
                        alert(currentLang === 'es' ? 'Cuenta creada con éxito. Inicia sesión.' : 'Account created successfully. Please log in.');
                        isSignUpMode = false;
                        updateAuthModalMode();
                    }
                } else {
                    // Sign In
                    const { error } = await supabaseClient.auth.signInWithPassword({
                        email,
                        password
                    });
                    if (error) throw error;
                    
                    // Close modal on success
                    if (authModal) authModal.style.display = 'none';
                }
            } catch (err) {
                console.error("Auth action failed:", err);
                if (authErrorMsg) {
                    authErrorMsg.textContent = err.message || (currentLang === 'es' ? 'Credenciales inválidas.' : 'Invalid credentials.');
                    authErrorMsg.style.display = 'block';
                }
            }
        });
    }

    // Helpers
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    }

    // --- Master Initialization ---
    updateAppLanguage(currentLang);
    initFloatingEmbers();
    renderMockScrolls();
    renderActiveDilemma();
    drawVirtueCompass();
    updateLiveCircleUI(1);
    startFakeEmberFlicker();
});
