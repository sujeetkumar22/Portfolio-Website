document.addEventListener('DOMContentLoaded', () => {
    // --- Theme Toggle (Light / Dark) ---
    const root = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (themeMeta) {
            themeMeta.setAttribute('content', theme === 'dark' ? '#0D0E11' : '#F6F5F0');
        }
        try {
            localStorage.setItem('sk-theme', theme);
        } catch (e) {}
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
        });
    }

    // --- Mobile Menu ---
    const menuBtn = document.getElementById('menu-btn');
    const navLinks = document.getElementById('primary-nav');

    function setMenu(open) {
        document.body.classList.toggle('menu-open', open);
        if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    }

    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            setMenu(!document.body.classList.contains('menu-open'));
        });
        if (navLinks) {
            navLinks.querySelectorAll('a').forEach((link) => {
                link.addEventListener('click', () => setMenu(false));
            });
        }
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) setMenu(false);
        });
    }

    // --- Active Nav Link on Scroll ---
    const sections = document.querySelectorAll('section[id]');
    const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
    if (sections.length && navAnchors.length) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        navAnchors.forEach((a) => {
                            a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`);
                        });
                    }
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );
        sections.forEach((s) => observer.observe(s));
    }

    // --- Copy Email Buttons ---
    function copyEmail(btn) {
        const email = btn.dataset.email || 'sujeetk.work@gmail.com';
        const badge = btn.querySelector('.copy-badge');
        const finishCopy = () => {
            btn.classList.add('copied');
            if (badge) badge.textContent = 'Copied';
            setTimeout(() => {
                btn.classList.remove('copied');
                if (badge) badge.textContent = 'Copy';
            }, 2000);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).then(finishCopy).catch(() => fallbackCopy(email, finishCopy));
        } else {
            fallbackCopy(email, finishCopy);
        }
    }

    function fallbackCopy(text, done) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            done();
        } catch (e) {}
        document.body.removeChild(ta);
    }

    document.querySelectorAll('.copy-email-btn').forEach((btn) => {
        btn.addEventListener('click', () => copyEmail(btn));
    });

    // --- Project Filter Tabs ---
    const filterTabs = document.querySelectorAll('.filter-tab');
    const projectItems = document.querySelectorAll('.project-item');

    function setProjectFilter(filter) {
        filterTabs.forEach((tab) => {
            const active = tab.dataset.filter === filter;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', String(active));
        });
        projectItems.forEach((item) => {
            const categories = (item.dataset.category || '').split(/\s+/);
            const show = filter === 'all' || categories.includes(filter);
            item.hidden = !show;
        });
    }

    filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => setProjectFilter(tab.dataset.filter));
    });

    // --- Back to Top ---
    const toTopBtn = document.getElementById('to-top');
    if (toTopBtn) {
        toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // --- Command Palette (⌘K / Ctrl+K) ---
    const cmdTrigger = document.getElementById('cmd-trigger');
    const cmdModal = document.getElementById('cmd-modal');
    const cmdInput = document.getElementById('cmd-input');
    const cmdResults = document.getElementById('cmd-results');

    const COMMANDS = [
        { label: 'Jump to Overview', group: 'Navigate', keywords: 'home hero summary overview', run: () => navigateTo('#top') },
        { label: 'Jump to Experience', group: 'Navigate', keywords: 'teleforce unified mentor cdac viral fission career work intern job', run: () => navigateTo('#experience') },
        { label: 'Jump to Projects', group: 'Navigate', keywords: 'rag research assistant elite influencer creatorcalc pest detection laptop price customer trends', run: () => navigateTo('#projects') },
        { label: 'Jump to Technical Stack', group: 'Navigate', keywords: 'skills postgresql clickhouse python sql faiss bm25 pytorch xgboost power bi tableau', run: () => navigateTo('#skills') },
        { label: 'Jump to Education & Certifications', group: 'Navigate', keywords: 'msc bsc university of delhi degrees certificates pw skills deloitte google credly', run: () => navigateTo('#education') },
        { label: 'Jump to Contact', group: 'Navigate', keywords: 'email hire availability contact linkedin github', run: () => navigateTo('#contact') },
        { label: 'Filter: GenAI & ML Projects', group: 'Filter', keywords: 'ai rag llm pytorch xgboost pest laptop', run: () => { setProjectFilter('ai'); navigateTo('#projects'); } },
        { label: 'Filter: Data Engineering & BI Projects', group: 'Filter', keywords: 'sql power bi tableau analytics creatorcalc', run: () => { setProjectFilter('data'); navigateTo('#projects'); } },
        { label: 'Filter: All Projects', group: 'Filter', keywords: 'show all reset projects', run: () => { setProjectFilter('all'); navigateTo('#projects'); } },
        { label: 'Toggle Light / Dark Mode', group: 'Action', keywords: 'theme light dark appearance color', run: () => applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark') },
        { label: 'Copy Email (sujeetk.work@gmail.com)', group: 'Action', keywords: 'mail clipboard contact', run: () => { const btn = document.querySelector('.copy-email-btn'); if (btn) copyEmail(btn); } },
        { label: 'Ask AI Resume Assistant', group: 'Action', keywords: 'chat bot assistant question', run: () => toggleChat(true) },
        { label: 'Open GitHub Profile', group: 'External', keywords: 'sujeetkumar22 code repositories', run: () => window.open('https://github.com/sujeetkumar22', '_blank', 'noopener,noreferrer') },
        { label: 'Open LinkedIn Profile', group: 'External', keywords: 'social network profile', run: () => window.open('https://www.linkedin.com/in/sujeet-kumar-3979841b8/', '_blank', 'noopener,noreferrer') },
        { label: 'Open Résumé (PDF)', group: 'External', keywords: 'cv pdf download', run: () => window.open('Sujeet_Kumar_Resume.pdf', '_blank', 'noopener,noreferrer') }
    ];

    let cmdSelectedIdx = 0;
    let currentFilteredCommands = COMMANDS;

    function navigateTo(hash) {
        const target = document.querySelector(hash);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    }

    function openCmd() {
        if (!cmdModal) return;
        cmdModal.hidden = false;
        cmdInput.value = '';
        cmdSelectedIdx = 0;
        renderCmdResults('');
        cmdInput.focus();
    }

    function closeCmd() {
        if (!cmdModal) return;
        cmdModal.hidden = true;
    }

    function renderCmdResults(query) {
        const q = query.trim().toLowerCase();
        currentFilteredCommands = COMMANDS.filter((c) =>
            c.label.toLowerCase().includes(q) ||
            c.group.toLowerCase().includes(q) ||
            (c.keywords && c.keywords.toLowerCase().includes(q))
        );
        if (cmdSelectedIdx >= currentFilteredCommands.length) cmdSelectedIdx = 0;

        if (!currentFilteredCommands.length) {
            cmdResults.innerHTML = '<div class="cmd-empty">No matching actions found.</div>';
            return;
        }

        cmdResults.innerHTML = currentFilteredCommands
            .map(
                (cmd, idx) =>
                    `<button type="button" class="cmd-item${idx === cmdSelectedIdx ? ' selected' : ''}" data-idx="${idx}" role="option" aria-selected="${idx === cmdSelectedIdx}">
                        <span>${cmd.label}</span>
                        <span class="cmd-item-group">${cmd.group}</span>
                    </button>`
            )
            .join('');

        cmdResults.querySelectorAll('.cmd-item').forEach((item) => {
            item.addEventListener('click', () => {
                const idx = parseInt(item.dataset.idx, 10);
                runCmd(idx);
            });
        });
    }

    function runCmd(idx) {
        const cmd = currentFilteredCommands[idx];
        if (!cmd) return;
        closeCmd();
        cmd.run();
    }

    if (cmdTrigger && cmdModal) {
        cmdTrigger.addEventListener('click', openCmd);
        cmdModal.addEventListener('click', (e) => {
            if (e.target === cmdModal) closeCmd();
        });
        cmdInput.addEventListener('input', () => {
            cmdSelectedIdx = 0;
            renderCmdResults(cmdInput.value);
        });
        cmdInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (currentFilteredCommands.length) {
                    cmdSelectedIdx = (cmdSelectedIdx + 1) % currentFilteredCommands.length;
                    renderCmdResults(cmdInput.value);
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (currentFilteredCommands.length) {
                    cmdSelectedIdx = (cmdSelectedIdx - 1 + currentFilteredCommands.length) % currentFilteredCommands.length;
                    renderCmdResults(cmdInput.value);
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                runCmd(cmdSelectedIdx);
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (cmdModal && cmdModal.hidden) openCmd();
            else closeCmd();
        } else if (e.key === 'Escape') {
            if (cmdModal && !cmdModal.hidden) closeCmd();
            if (chatWindow && !chatWindow.hidden) toggleChat(false);
            setMenu(false);
        }
    });

    // =============================================
    //  AI RESUME ASSISTANT DRAWER
    // =============================================
    const CHAT_API_URL = '/api/chat';
    const MAX_HISTORY = 20;
    let conversationHistory = [];
    let sending = false;

    const chatToggle = document.getElementById('ai-chat-toggle');
    const chatWindow = document.getElementById('ai-chat-window');
    const chatClose = document.getElementById('ai-chat-close');
    const chatForm = document.getElementById('ai-chat-form');
    const chatInput = document.getElementById('ai-chat-input');
    const chatMessages = document.getElementById('ai-chat-messages');

    function toggleChat(forceOpen) {
        if (!chatWindow || !chatToggle) return;
        const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : chatWindow.hidden;
        chatWindow.hidden = !shouldOpen;
        chatToggle.setAttribute('aria-expanded', String(shouldOpen));
        if (shouldOpen && chatInput) chatInput.focus();
    }

    if (chatToggle && chatWindow) {
        chatToggle.addEventListener('click', () => toggleChat());
        if (chatClose) chatClose.addEventListener('click', () => toggleChat(false));
        if (chatForm) {
            chatForm.addEventListener('submit', (e) => {
                e.preventDefault();
                sendMessage();
            });
        }
        document.querySelectorAll('.ai-suggestion-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                chatInput.value = chip.getAttribute('data-q') || '';
                sendMessage();
                const container = chip.parentElement;
                if (container) container.remove();
            });
        });
    }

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
            .then((response) => {
                removeTypingIndicator(typingEl);
                appendMessage(response, 'ai');
                conversationHistory.push({ role: 'model', parts: [{ text: response }] });
            })
            .catch(() => {
                removeTypingIndicator(typingEl);
                appendMessage(getOfflineResponse(text), 'ai');
            })
            .finally(() => {
                sending = false;
            });
    }

    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `ai-message ${sender === 'user' ? 'user-message' : ''}`;
        const bubble = document.createElement('div');
        bubble.className = 'ai-msg-bubble';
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
        let formatted = escapeHtml(text);
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formatted = formatted.replace(/^\s*[*\-•]\s+(.+)/gm, '<li>$1</li>');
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
        const el = document.createElement('div');
        el.className = 'ai-typing-indicator';
        el.innerHTML = '<span></span><span></span><span></span>';
        chatMessages.appendChild(el);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return el;
    }

    function removeTypingIndicator(el) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    const OFFLINE_RESPONSES = {
        teleforce: "At **Teleforce (Gurgaon)**, Sujeet was promoted to **full-time Database Engineer** (July 2026 – Present) following his internship (April – July 2026):\n\n- Administers high-throughput **PostgreSQL**, **SQL Server**, and **ClickHouse** databases housing **50M+ records** at **99.9% uptime**\n- Reduced critical analytical query runtimes by **35%** via query plan optimization (`EXPLAIN ANALYZE`) and index tuning\n- Designs schemas, dimensional models, automated Python/SQL validation routines, and ETL/ELT pipelines supporting AI-driven products",
        skills: "Sujeet's core engineering capabilities span four areas:\n\n- **Databases & Data Engineering:** PostgreSQL, ClickHouse, SQL Server, Supabase, Redis, ETL/ELT Pipelines, Dimensional Modeling, EXPLAIN ANALYZE, Index Tuning\n- **GenAI & LLM Systems:** RAG Pipelines, Hybrid Search (FAISS + BM25 + RRF), Cross-Encoder Reranking, RAGAS, Groq, Gemini API, HuggingFace, Sentence Transformers, Qdrant, MCP\n- **Machine & Deep Learning:** PyTorch, TensorFlow, Scikit-Learn, XGBoost, MobileNetV3-Large, Predictive Modeling, Statistical & A/B Testing, EDA\n- **Backend & BI:** Python (Pandas, NumPy), Advanced SQL, C++, JavaScript, TypeScript, FastAPI, Next.js, Docker, Streamlit, Power BI (DAX), Tableau, Advanced Excel",
        experience: "Sujeet's verified work experience:\n\n- **Database Engineer — Teleforce, Gurgaon** (Full-time: Jul 2026 – Present; Intern: Apr – Jul 2026): Promoted to full-time; manages 50M+ records in PostgreSQL & ClickHouse at 99.9% uptime; cut query latency by 35%.\n- **Data Science Intern — Unified Mentor** (Jun – Jul 2025): EDA and automated cleaning across 100K+ records, improving model accuracy by 12%; built Scikit-Learn & XGBoost models.\n- **Cybersecurity Intern — C-DAC, Noida** (May – Jul 2025): Vulnerability assessments and risk mitigation for financial data systems.\n- **Team Leader — Viral Fission** (May 2023 – May 2026): Led a cross-functional team of 10+ and delivered quantitative engagement reports.",
        rag: "Sujeet's flagship AI project is the **Advanced ML Research Assistant** (`ml-research-agent-rag.vercel.app`):\n\n- **Retrieval:** Hybrid search fusing FAISS dense embeddings and BM25 sparse search via Reciprocal Rank Fusion (RRF), plus Cross-Encoder Reranking (`ms-marco-MiniLM-L-6-v2`)\n- **RAGAS Evaluation:** **91%** Answer Relevancy, **89%** Context Precision, **88%** Faithfulness, **85%** Context Recall\n- **Deployment:** Containerized FastAPI backend on HuggingFace Spaces, Next.js web app on Vercel, inference via Groq",
        projects: "Key verified projects on Sujeet's portfolio:\n\n- **Advanced ML Research Assistant** — Production RAG pipeline (FAISS + BM25 + Cross-Encoder + Groq, 91% RAGAS Answer Relevancy)\n- **Elite Influencer** — Live AI creator marketplace (`eliteinfluencer.in`) backed by Supabase PostgreSQL & Gemini API\n- **CreatorCalc** — Algorithmic sponsorship pricing dashboard (`creatorcalc.netlify.app`) backed by PostgreSQL\n- **Pest Detection & Classification Framework** — M.Sc. research project; MobileNetV3-Large achieving 95.78% accuracy at 23.5ms latency on Raspberry Pi 4\n- **Laptop Price Predictor** — Scikit-Learn/XGBoost regression pipeline (`R² = 0.91`), live on Streamlit/Render\n- **Customer Trends & Spending Analysis** — Python, PostgreSQL, Power BI & Tableau BI dashboards cutting reporting turnaround by 40%",
        education: "Sujeet completed both degrees at the **University of Delhi**:\n\n- **M.Sc. in Computer Science (2024 – 2026, Completed)** — Department of Computer Science, University of Delhi. Major Project: Mist-Fog-Assisted Real-Time Pest Detection using Deep Transfer Learning (supervised by Dr. Dilip Senapati).\n- **B.Sc. in Physical Science with Computer Science (2021 – 2024, Completed)** — Acharya Narendra Dev College, University of Delhi.",
        certifications: "Sujeet holds four verified certifications:\n\n- **Data Analytics Course** — PW Skills & Microsoft\n- **Data Analytics Job Simulation** — Deloitte Australia\n- **Prompt Design in Vertex AI** — Google Cloud\n- **Career Skills in Data Analytics** — LinkedIn Learning",
        contact: "Sujeet has completed his M.Sc. in Computer Science and is **available immediately** for full-time roles.\n\n- **Email:** sujeetk.work@gmail.com\n- **Location:** New Delhi / Gurgaon, India\n- **LinkedIn:** linkedin.com/in/sujeet-kumar-3979841b8\n- **GitHub:** github.com/sujeetkumar22",
        default: "I can answer questions about Sujeet's **Teleforce database engineering work**, **RAG pipeline**, **deployed projects** (Elite Influencer, CreatorCalc, Pest Detection, Laptop Price Predictor), **skills**, **University of Delhi degrees**, or **contact details**."
    };

    function getOfflineResponse(message) {
        const msg = message.toLowerCase();
        if (msg.match(/teleforce|clickhouse|50m|promot/)) return OFFLINE_RESPONSES.teleforce;
        if (msg.match(/rag|retrieval|research assistant|faiss|bm25|arxiv|llm|genai/)) return OFFLINE_RESPONSES.rag;
        if (msg.match(/skill|tech|python|sql|postgres|stack|tool|bi|power bi|tableau/)) return OFFLINE_RESPONSES.skills;
        if (msg.match(/experience|work|intern|job|career|unified|cdac|c-dac|viral|database engineer/)) return OFFLINE_RESPONSES.experience;
        if (msg.match(/project|laptop|pest|creator|elite|customer|trends|build/)) return OFFLINE_RESPONSES.projects;
        if (msg.match(/education|study|degree|university|college|master|msc|m\.sc|bsc|b\.sc/)) return OFFLINE_RESPONSES.education;
        if (msg.match(/certif|course|badge|credential/)) return OFFLINE_RESPONSES.certifications;
        if (msg.match(/contact|email|reach|hire|connect|mail|linkedin|avail/)) return OFFLINE_RESPONSES.contact;
        if (msg.match(/hello|hi\b|hey|greet/)) return "Hello! Ask me about Sujeet's Database Engineering role at Teleforce, his RAG pipeline, ML projects, or availability.";
        return OFFLINE_RESPONSES.default;
    }

    async function callChatAPI(userMessage) {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 20000);

            const response = await fetch(CHAT_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: conversationHistory }),
                signal: controller.signal
            });
            clearTimeout(timeout);

            if (!response.ok) return getOfflineResponse(userMessage);
            const data = await response.json();
            const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            return aiText || getOfflineResponse(userMessage);
        } catch (err) {
            return getOfflineResponse(userMessage);
        }
    }
});
