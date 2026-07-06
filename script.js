document.addEventListener('DOMContentLoaded', () => {

    // --- Custom Cursor ---
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    if (window.matchMedia('(pointer: fine)').matches) {
        let mouseX = 0, mouseY = 0, outlineX = 0, outlineY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (cursorDot) {
                cursorDot.style.left = `${mouseX}px`;
                cursorDot.style.top = `${mouseY}px`;
            }
        }, { passive: true });

        // Single rAF loop trails the outline toward the cursor
        (function animateCursor() {
            outlineX += (mouseX - outlineX) * 0.18;
            outlineY += (mouseY - outlineY) * 0.18;
            if (cursorOutline) {
                cursorOutline.style.left = `${outlineX}px`;
                cursorOutline.style.top = `${outlineY}px`;
            }
            requestAnimationFrame(animateCursor);
        })();

        document.querySelectorAll('a, button, .tilt-card, .tag').forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });
    }

    // --- Rotating role in hero eyebrow ---
    const roles = ['GENAI / LLM ENGINEER', 'DATA ENGINEER', 'DATABASE ENGINEER', 'ML ENGINEER'];
    const roleEl = document.querySelector('.rotating-role');
    if (roleEl) {
        let roleIndex = 0, charIndex = roles[0].length, deleting = true;
        // Start deleting the server-rendered text after a pause
        function typeRole() {
            const current = roles[roleIndex];
            if (deleting) {
                charIndex--;
                roleEl.textContent = current.substring(0, charIndex);
                if (charIndex === 0) {
                    deleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    setTimeout(typeRole, 350);
                    return;
                }
                setTimeout(typeRole, 28);
            } else {
                charIndex++;
                roleEl.textContent = roles[roleIndex].substring(0, charIndex);
                if (charIndex === roles[roleIndex].length) {
                    deleting = true;
                    setTimeout(typeRole, 2600);
                    return;
                }
                setTimeout(typeRole, 55);
            }
        }
        setTimeout(typeRole, 2600);
    }

    // --- Navbar scroll state ---
    const navbar = document.querySelector('.navbar');
    let navScrolled = false;
    window.addEventListener('scroll', () => {
        const shouldScroll = window.scrollY > 40;
        if (shouldScroll !== navScrolled) {
            navScrolled = shouldScroll;
            navbar.classList.toggle('scrolled', shouldScroll);
        }
    }, { passive: true });

    // --- Mobile menu ---
    const menuBtn = document.querySelector('.menu-btn');
    const navLinks = document.querySelector('.nav-links');

    function setMenu(open) {
        document.body.classList.toggle('menu-open', open);
        if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    }

    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            setMenu(!document.body.classList.contains('menu-open'));
        });
        if (navLinks) {
            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => setMenu(false));
            });
        }
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) setMenu(false);
        });
    }

    // --- Active nav link highlighting ---
    const sections = document.querySelectorAll('section[id]');
    const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navAnchors.forEach(a => {
                    a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`);
                });
            }
        });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => sectionObserver.observe(s));

    // --- Reveal on scroll ---
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealElements.forEach(el => revealObserver.observe(el));

    // --- Count-up stats ---
    const counters = document.querySelectorAll('.count-up');
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            observer.unobserve(el);

            const target = parseFloat(el.dataset.target);
            const decimals = parseInt(el.dataset.decimals || '0', 10);
            const suffix = el.dataset.suffix || '';
            const duration = 1600;
            let start = null;

            function step(ts) {
                if (!start) start = ts;
                const progress = Math.min((ts - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 4);
                el.textContent = (target * eased).toFixed(decimals) + suffix;
                if (progress < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        });
    }, { threshold: 0.4 });
    counters.forEach(c => counterObserver.observe(c));

    // --- Subtle 3D tilt on portrait ---
    const tiltCards = document.querySelectorAll('.tilt-card');
    if (window.matchMedia('(pointer: fine)').matches) {
        tiltCards.forEach(card => {
            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const rotateX = ((e.clientY - rect.top - rect.height / 2) / rect.height) * -7;
                const rotateY = ((e.clientX - rect.left - rect.width / 2) / rect.width) * 7;
                card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
                card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
            });
            card.addEventListener('mouseenter', () => { card.style.transition = 'none'; });
        });
    }

    // --- Back to top ---
    const toTop = document.querySelector('.to-top');
    if (toTop) {
        toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // --- Background constellation canvas ---
    const canvas = document.getElementById('bg-canvas');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        let animationId = null;

        function resizeCanvas() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        }

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                resizeCanvas();
                initParticles();
            }, 200);
        });
        resizeCanvas();

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 1.4 + 0.4;
                this.speedX = Math.random() * 0.35 - 0.175;
                this.speedY = Math.random() * 0.35 - 0.175;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x > width || this.x < 0) this.speedX *= -1;
                if (this.y > height || this.y < 0) this.speedY *= -1;
            }
            draw() {
                ctx.fillStyle = 'rgba(129, 140, 248, 0.35)';
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            const count = Math.min(90, Math.floor((width * height) / 20000));
            for (let i = 0; i < count; i++) particles.push(new Particle());
        }

        function animateParticles() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < 110) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(129, 140, 248, ${0.09 - distance / 1400})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            animationId = requestAnimationFrame(animateParticles);
        }

        function startAnimation() {
            if (animationId === null) animationId = requestAnimationFrame(animateParticles);
        }
        function stopAnimation() {
            if (animationId !== null) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopAnimation();
            else startAnimation();
        });

        initParticles();
        startAnimation();
    }

    // =============================================
    //  AI CHATBOT
    //  Requests go to the /api/chat serverless proxy, which holds the Gemini
    //  API key and system prompt server-side. If the proxy is unreachable
    //  (e.g. local static preview) or the quota is exhausted, we fall back to
    //  the offline knowledge base below — the widget always answers.
    // =============================================
    const CHAT_API_URL = '/api/chat';
    const MAX_HISTORY = 20;

    let conversationHistory = [];

    const chatToggle = document.getElementById('ai-chat-toggle');
    const chatWindow = document.getElementById('ai-chat-window');
    const chatClose = document.getElementById('ai-chat-close');
    const chatInput = document.getElementById('ai-chat-input');
    const chatSend = document.getElementById('ai-chat-send');
    const chatMessages = document.getElementById('ai-chat-messages');

    if (chatToggle && chatWindow) {
        chatToggle.addEventListener('click', () => {
            chatWindow.classList.toggle('open');
            if (chatWindow.classList.contains('open')) chatInput.focus();
        });

        chatClose.addEventListener('click', () => chatWindow.classList.remove('open'));

        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') chatWindow.classList.remove('open');
        });

        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        chatSend.addEventListener('click', sendMessage);

        document.querySelectorAll('.ai-suggestion-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                chatInput.value = chip.getAttribute('data-q');
                sendMessage();
                const suggestionsContainer = chip.parentElement;
                if (suggestionsContainer) suggestionsContainer.remove();
            });
        });
    }

    let sending = false;

    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text || sending) return;
        sending = true;

        appendMessage(text, 'user');
        chatInput.value = '';

        conversationHistory.push({ role: 'user', parts: [{ text }] });
        if (conversationHistory.length > MAX_HISTORY) {
            conversationHistory = conversationHistory.slice(-MAX_HISTORY);
        }

        const typingEl = showTypingIndicator();

        callChatAPI(text)
            .then(response => {
                removeTypingIndicator(typingEl);
                appendMessage(response, 'ai');
                conversationHistory.push({ role: 'model', parts: [{ text: response }] });
            })
            .catch(() => {
                // callChatAPI already falls back internally; this is a last resort.
                removeTypingIndicator(typingEl);
                appendMessage(getOfflineResponse(text), 'ai');
            })
            .finally(() => { sending = false; });
    }

    function appendMessage(text, sender, isError = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `ai-message ${sender === 'user' ? 'user-message' : ''}`;
        const bubble = document.createElement('div');
        bubble.className = `ai-msg-bubble ${isError ? 'ai-error-bubble' : ''}`;
        if (sender === 'ai') {
            bubble.innerHTML = formatMessage(text);
        } else {
            bubble.textContent = text;
        }
        msgDiv.appendChild(bubble);
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function formatMessage(text) {
        // Convert light markdown to HTML (input is escaped first)
        let formatted = escapeHtml(text);
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formatted = formatted.replace(/^[*\-•]\s+(.+)/gm, '<li>$1</li>');
        if (formatted.includes('<li>')) {
            formatted = formatted.replace(/((?:<li>.*?<\/li>\n?)+)/gs, '<ul>$1</ul>');
        }
        formatted = formatted.replace(/\n/g, '<br>');
        formatted = formatted.replace(/<\/li><br>/g, '</li>');
        formatted = formatted.replace(/<ul><br>/g, '<ul>');
        formatted = formatted.replace(/<br><\/ul>/g, '</ul>');
        return formatted;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    }

    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'ai-typing-indicator';
        typingDiv.innerHTML = '<div class="ai-typing-dots"><span></span><span></span><span></span></div>';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return typingDiv;
    }

    function removeTypingIndicator(el) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    // --- Offline fallback knowledge base (mirrors the résumé) ---
    const OFFLINE_RESPONSES = {
        skills: "Here are Sujeet's key skills 🚀\n\n**Languages & Databases:** Python, SQL (Advanced), PostgreSQL, ClickHouse, SQL Server, C++, JavaScript\n\n**GenAI & LLM:** RAG Pipelines, LLM Orchestration, FAISS, Hybrid Search (BM25 + Dense), Cross-Encoder Reranking, RAGAS Evaluation, Groq, HuggingFace, Sentence Transformers, Prompt Engineering\n\n**ML & Deep Learning:** TensorFlow, PyTorch, Scikit-Learn, XGBoost, Streamlit, EDA, Classification, Regression\n\n**Data Engineering & BI:** ETL/ELT, Data Warehousing, Power BI, Tableau, Pandas, NumPy, Docker, FastAPI",

        experience: "Here's Sujeet's professional experience 💼\n\n**1. Database Engineer Intern — Teleforce, Gurgaon** (April 2026 – Present)\n- Administers PostgreSQL & ClickHouse databases with 50M+ records at 99.9% uptime\n- Query optimization cutting critical runtimes by ~35%\n- Schema design and pipeline architecture for AI products\n\n**2. Data Science Intern — Unified Mentor** (June – July 2025)\n- End-to-end EDA on 100K+ record datasets, improving model accuracy by ~12%\n- Predictive models with Scikit-Learn and XGBoost\n\n**3. Cybersecurity Intern — C-DAC, Noida** (May – July 2025)\n- Vulnerability assessments and risk mitigation for financial data systems\n\n**4. Team Leader — Viral Fission** (May 2023 – May 2026)\n- Led a cross-functional community team of 10+",

        rag: "Sujeet's flagship project is the **Advanced ML Research Assistant** — a production-grade RAG pipeline ✦\n\n- **Hybrid Search:** FAISS vector DB (BAAI/bge-base-en-v1.5, 768-dim) + BM25 sparse retrieval fused via Reciprocal Rank Fusion\n- **Cross-Encoder Reranking** (ms-marco-MiniLM-L-6-v2) over 25 retrieved candidates\n- **RAGAS benchmarks:** 91% Answer Relevancy, 89% Context Precision, 88% Faithfulness, 85% Context Recall\n- **Stack:** Dockerized FastAPI on HuggingFace Spaces, Next.js + Three.js frontend on Vercel, LLM inference via Groq\n\nTry it live: ml-research-agent-rag.vercel.app",

        projects: "Here are Sujeet's notable projects 🚀\n\n**1. Advanced ML Research Assistant** — Production RAG pipeline with hybrid search (FAISS + BM25), cross-encoder reranking, and RAGAS evaluation (91% answer relevancy). FastAPI + Docker + Next.js + Groq.\n\n**2. Pest Detection & Classification** (M.Sc. project) — Mist-Fog-Cloud architecture with MobileNetV3-Large, 23.5ms inference on Raspberry Pi 4.\n\n**3. Laptop Price Predictor** — XGBoost regression model with R² of 0.91, deployed on Streamlit.\n\n**4. Customer Trends & Spending Analysis** — 200K+ records analyzed with Python, SQL, and Power BI/Tableau.\n\n**5. Elite Influencer** — Live full-stack creator marketplace at eliteinfluencer.in.",

        education: "Here's Sujeet's educational background 🎓\n\n**1. M.Sc. Computer Science** (2024 – 2026 expected)\nDepartment of Computer Science, University of Delhi\nCoursework: Machine Learning, Deep Learning, AI, Cloud Computing\nMajor project: Mist-Fog-Assisted Real-Time Pest Detection using Deep Transfer Learning (MobileNetV3-Large)\n\n**2. B.Sc. Physical Science with Computer Science** (2021 – 2024)\nAcharya Narendra Dev College, University of Delhi\nCoursework: Data Structures & Algorithms, DBMS, Operating Systems, Computer Networks",

        certifications: "Sujeet holds these certifications ✅\n\n- **Data Analytics Course** — PW Skills & Microsoft\n- **Data Analytics Job Simulation** — Deloitte Australia\n- **Career Skills in Data Analytics** — LinkedIn Learning\n- **Prompt Design in Vertex AI** — Google",

        contact: "You can reach Sujeet through:\n\n📧 **Email:** sujeetk.work@gmail.com\n📍 **Location:** New Delhi, India\n🔗 **LinkedIn:** linkedin.com/in/sujeet-kumar-3979841b8\n💻 **GitHub:** github.com/sujeetkumar22\n\nHe's open to full-time roles, internships, and collaborations!",

        about: "Sujeet Kumar is a **Database Engineer & ML/GenAI Engineer** 🎓\n\nHe's currently a Database Engineer Intern at Teleforce, administering 50M+ record PostgreSQL and ClickHouse databases, and an M.Sc. Computer Science candidate at the University of Delhi.\n\nHis flagship work is a production RAG pipeline with hybrid search and RAGAS evaluation (91% answer relevancy). He also builds ML models with TensorFlow, PyTorch, Scikit-Learn and XGBoost, and has cybersecurity experience from C-DAC.",

        leadership: "Here are Sujeet's leadership roles 👥\n\n- **Team Leader** at Viral Fission — led a cross-functional community team of 10+, presenting data-driven strategy to senior management\n- **Campus Ambassador** for Realme India and 91Mobiles\n- **Elite Community Member** at 91Mobiles",

        default: "Hi! 👋 I'm Sujeet's AI assistant. I can tell you about his:\n\n- ✦ **RAG pipeline** — his flagship GenAI project\n- 💡 **Skills** — databases, ML, GenAI, BI\n- 💼 **Experience** — Teleforce, Unified Mentor, C-DAC\n- 🚀 **Projects** — ML, deep learning, and full-stack work\n- 🎓 **Education** — M.Sc. at University of Delhi\n- 📧 **Contact** — how to reach him\n\nJust ask about any of these!"
    };

    function getOfflineResponse(message) {
        const msg = message.toLowerCase();

        if (msg.match(/rag|retrieval|research assistant|faiss|bm25|arxiv|llm|genai|hybrid search/)) return OFFLINE_RESPONSES.rag;
        if (msg.match(/skill|tech|python|sql|clickhouse|postgres|tool|language|stack|arsenal/)) return OFFLINE_RESPONSES.skills;
        if (msg.match(/experience|work|intern|job|career|unified|cdac|c-dac|viral|teleforce|database engineer/)) return OFFLINE_RESPONSES.experience;
        if (msg.match(/project|laptop|pest|creator|elite|customer|trends|build|portfolio/)) return OFFLINE_RESPONSES.projects;
        if (msg.match(/education|study|degree|university|college|school|gpa|master|msc|m\.sc|bsc|b\.sc/)) return OFFLINE_RESPONSES.education;
        if (msg.match(/certif|course|badge|credential/)) return OFFLINE_RESPONSES.certifications;
        if (msg.match(/contact|email|phone|reach|hire|connect|mail|linkedin/)) return OFFLINE_RESPONSES.contact;
        if (msg.match(/lead|leader|ambassador|community|team/)) return OFFLINE_RESPONSES.leadership;
        if (msg.match(/who|about|tell me|introduce|summary|background/)) return OFFLINE_RESPONSES.about;
        if (msg.match(/hello|hi\b|hey|greet/)) return "Hey there! 👋 I'm Sujeet's AI assistant. Ask me about his RAG pipeline, skills, experience, projects, or education!";

        return OFFLINE_RESPONSES.default;
    }

    async function callChatAPI(userMessage) {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 25000);

            const response = await fetch(CHAT_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: conversationHistory }),
                signal: controller.signal
            });
            clearTimeout(timeout);

            if (!response.ok) {
                console.warn(`Chat API returned ${response.status}; using offline fallback.`);
                return getOfflineResponse(userMessage);
            }

            const data = await response.json();
            const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!aiText) return getOfflineResponse(userMessage);

            return aiText;
        } catch (err) {
            // Network error, timeout, proxy unavailable — fall back to offline KB
            console.warn('Chat API error, using offline fallback:', err.message);
            return getOfflineResponse(userMessage);
        }
    }

});
