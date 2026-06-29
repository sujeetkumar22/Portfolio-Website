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

        // Single rAF loop trails the outline toward the cursor (cheap + smooth),
        // instead of spawning a new Web Animation on every mousemove.
        (function animateCursor() {
            outlineX += (mouseX - outlineX) * 0.2;
            outlineY += (mouseY - outlineY) * 0.2;
            if (cursorOutline) {
                cursorOutline.style.left = `${outlineX}px`;
                cursorOutline.style.top = `${outlineY}px`;
            }
            requestAnimationFrame(animateCursor);
        })();

        const interactables = document.querySelectorAll('a, button, .tilt-card, .hover-scale');
        interactables.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });
    }

    // --- Typing Effect ---
    const roles = ["Sujeet Kumar", "a Data Scientist", "a Database Engineer", "a Security Analyst"];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typingText = document.querySelector('.typing-text');

    function typeEffect() {
        if (!typingText) return;
        const currentRole = roles[roleIndex];

        if (isDeleting) {
            typingText.textContent = currentRole.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typingText.textContent = currentRole.substring(0, charIndex + 1);
            charIndex++;
        }

        let typeSpeed = isDeleting ? 40 : 100;

        if (!isDeleting && charIndex === currentRole.length) {
            typeSpeed = 2500;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typeSpeed = 500;
        }

        setTimeout(typeEffect, typeSpeed);
    }

    setTimeout(typeEffect, 1500);

    // --- Navbar Scroll ---
    const navbar = document.querySelector('.navbar');
    let navScrolled = false;
    window.addEventListener('scroll', () => {
        const shouldScroll = window.scrollY > 50;
        if (shouldScroll !== navScrolled) {
            navScrolled = shouldScroll;
            navbar.classList.toggle('scrolled', shouldScroll);
        }
    }, { passive: true });

    // --- Mobile Menu Toggle ---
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

        // Keyboard support (it's a div acting as a button)
        menuBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setMenu(!document.body.classList.contains('menu-open'));
            }
        });

        // Close after tapping a nav link
        if (navLinks) {
            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => setMenu(false));
            });
        }

        // Close if the viewport grows back to desktop width
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) setMenu(false);
        });
    }

    // --- Scroll Animations (Reveal & Progress Bars & Timeline) ---
    const revealElements = document.querySelectorAll('.reveal');
    const progressFills = document.querySelectorAll('.progress-fill');
    const numVals = document.querySelectorAll('.num-val');
    const timelineLine = document.querySelector('.timeline-line-anim');
    const timelineSection = document.querySelector('.education');

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Regular Reveal
                if (entry.target.classList.contains('reveal')) {
                    entry.target.classList.add('active');
                }

                // Progress Bars Animation
                if (entry.target.classList.contains('skills')) {
                    progressFills.forEach(fill => {
                        fill.style.width = fill.getAttribute('data-width');
                        fill.style.transition = "width 1.5s cubic-bezier(0.25, 1, 0.5, 1) 0.5s";
                    });


                }

                // Timeline Animation
                if (entry.target.classList.contains('education') && timelineLine) {
                    timelineLine.style.height = "100%";
                }
            }
        });
    }, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });

    revealElements.forEach(el => scrollObserver.observe(el));
    const skillsSection = document.querySelector('.skills');
    if (skillsSection) scrollObserver.observe(skillsSection);
    if (timelineSection) scrollObserver.observe(timelineSection);


    // --- 3D Tilt Effect on Cards ---
    const tiltCards = document.querySelectorAll('.tilt-card');

    if (window.matchMedia('(pointer: fine)').matches) {
        tiltCards.forEach(card => {
            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                // Smoother, subtle rotation
                const rotateX = ((y - centerY) / centerY) * -5;
                const rotateY = ((x - centerX) / centerX) * 5;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
                card.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';
            });

            card.addEventListener('mouseenter', () => {
                card.style.transition = 'none'; // Remove transition for smooth tracking
            });
        });
    }

    // --- Background Particle Canvas (Neural Network) ---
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

        // Debounce resize so rapid events (mobile URL bar, window drag) don't thrash reinit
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
                this.size = Math.random() * 1.5 + 0.5;
                this.speedX = Math.random() * 0.5 - 0.25;
                this.speedY = Math.random() * 0.5 - 0.25;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x > width || this.x < 0) this.speedX *= -1;
                if (this.y > height || this.y < 0) this.speedY *= -1;
            }
            draw() {
                ctx.fillStyle = 'rgba(0, 218, 243, 0.3)';
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            // Cap the count so large displays don't pay a runaway O(n^2) connection cost
            const numberOfParticles = Math.min(120, Math.floor((width * height) / 14000));
            for (let i = 0; i < numberOfParticles; i++) {
                particles.push(new Particle());
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                // Start at i + 1: a particle never needs to test against itself or earlier pairs
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 100) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(0, 218, 243, ${0.1 - distance / 1000})`;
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

        // Pause the loop when the tab is hidden to save CPU and battery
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
    //  API key and system prompt server-side. No secret is exposed to the
    //  browser. If the proxy is unreachable (e.g. local static preview) or the
    //  quota is exhausted, we fall back to the offline knowledge base below.
    // =============================================
    const CHAT_API_URL = '/api/chat';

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
            if (chatWindow.classList.contains('open')) {
                chatInput.focus();
            }
        });

        chatClose.addEventListener('click', () => {
            chatWindow.classList.remove('open');
        });

        // Send on Enter key
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        chatSend.addEventListener('click', sendMessage);

        // Suggestion chips
        document.querySelectorAll('.ai-suggestion-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const question = chip.getAttribute('data-q');
                chatInput.value = question;
                sendMessage();
                // Remove suggestion chips after clicking
                const suggestionsContainer = chip.parentElement;
                if (suggestionsContainer) suggestionsContainer.remove();
            });
        });
    }

    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Add user message
        appendMessage(text, 'user');
        chatInput.value = '';

        // Add to conversation history
        conversationHistory.push({ role: 'user', parts: [{ text }] });

        // Show typing indicator
        const typingEl = showTypingIndicator();

        // Call Gemini API
        callGeminiAPI(text)
            .then(response => {
                removeTypingIndicator(typingEl);
                appendMessage(response, 'ai');
                conversationHistory.push({ role: 'model', parts: [{ text: response }] });
            })
            .catch(err => {
                removeTypingIndicator(typingEl);
                const errorMsg = err.message.includes('API key')
                    ? '⚠️ API key not configured. The site owner needs to add a Gemini API key.'
                    : '⚠️ Sorry, something went wrong. Please try again.';
                appendMessage(errorMsg, 'ai', true);
            });
    }

    function appendMessage(text, sender, isError = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `ai-message ${sender === 'user' ? 'user-message' : ''}`;

        if (sender === 'ai') {
            msgDiv.innerHTML = `
                <div class="ai-msg-avatar"><span class="material-symbols-outlined">smart_toy</span></div>
                <div class="ai-msg-bubble ${isError ? 'ai-error-bubble' : ''}">${formatMessage(text)}</div>
            `;
        } else {
            msgDiv.innerHTML = `
                <div class="ai-msg-bubble">${escapeHtml(text)}</div>
            `;
        }

        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function formatMessage(text) {
        // Convert markdown-like formatting to HTML
        let formatted = escapeHtml(text);
        // Bold
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Bullet points
        formatted = formatted.replace(/^[-•]\s+(.+)/gm, '<li>$1</li>');
        if (formatted.includes('<li>')) {
            formatted = formatted.replace(/(<li>.*<\/li>)/gs, '<ul style="margin:6px 0;padding-left:16px;">$1</ul>');
        }
        // Line breaks
        formatted = formatted.replace(/\n/g, '<br>');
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
        typingDiv.innerHTML = `
            <div class="ai-msg-avatar"><span class="material-symbols-outlined">smart_toy</span></div>
            <div class="ai-typing-dots"><span></span><span></span><span></span></div>
        `;
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return typingDiv;
    }

    function removeTypingIndicator(el) {
        if (el && el.parentNode) {
            el.parentNode.removeChild(el);
        }
    }

    // --- Offline Fallback Knowledge Base ---
    const OFFLINE_RESPONSES = {
        skills: "Here are Sujeet's key skills! 🚀\n\n**Languages & Core:** Python, SQL, C++, JavaScript, HTML/CSS\n\n**Data Science & ML:** Scikit-Learn, Predictive Modeling, Data Cleaning, EDA, Power BI, Tableau\n\n**Techniques:** Regression, Classification, Decision Trees, Data Visualization, Algorithm Design\n\n**Soft Skills:** Problem Solving, Cross-functional Collaboration, Strategic Thinking, Project Management",

        experience: "Here's Sujeet's professional experience! 💼\n\n**1. Database Engineer Intern — Teleforce** (April 2026 - Present)\n- Administered and scaled PostgreSQL & ClickHouse databases with 50M+ data points\n- Conducted advanced data querying and analytics for operational insights\n- Built robust database models powering AI solutions\n\n**2. Data Science Intern — Unified Mentor** (June 2025 - July 2025)\n- Executed end-to-end EDA and data cleaning on large datasets\n- Developed and validated machine learning models\n- Derived insights from structured data for decision-making\n\n**3. Cybersecurity Intern — CDAC** (May 2025 - July 2025)\n- Hands-on experience securing digital assets\n- Analyzed potential security vulnerabilities\n- Risk mitigation strategies for financial data protection\n\n**4. Team Leader — Viral Fission** (May 2023 - May 2026)\n- Led a community team, driving engagement strategies\n- Demonstrated leadership and communication skills",

        projects: "Here are Sujeet's notable projects! 🚀\n\n**1. Laptop Price Predictor** — ML model predicting market prices using Scikit-Learn, deployed via Streamlit with 92% accuracy.\n\n**2. CreatorCalc** — Algorithmic pricing dashboard for content creators with custom weighted algorithms and real-time lead capture.\n\n**3. Customer Trends & Spending Analysis** — End-to-end analysis using Python, SQL & Power BI to uncover spending patterns.\n\n**4. Elite Influencer** — Full-stack marketplace connecting influencers with brands for optimized marketing campaigns.",

        education: "Here's Sujeet's educational background! 🎓\n\n**1. Master of Computer Science** (2024 - 2026 Expected)\nDepartment of Computer Science, University of Delhi\nCoursework: Machine Learning, Deep Learning, AI, Cloud Computing\n\n**2. B.Sc. Physical Science with Computer Science** (2021 - 2024)\nAcharya Narendra Dev College, University of Delhi\nGPA: 7.64 / 10.0\nCoursework: Data Structures, DBMS, Operating Systems, Computer Networks",

        certifications: "Sujeet holds these certifications! ✅\n\n- **Data Analytics Course** — PW Skills & Microsoft\n- **Career Skills in Data Analytics** — LinkedIn\n- **Data Analytics Job Simulation** — Deloitte Australia\n- **Prompt Design in Vertex AI Skill Badge** — Google",

        contact: "You can reach Sujeet through:\n\n📧 **Email:** sujeetk.work@gmail.com\n📱 **Phone:** +91 7004072847\n📍 **Location:** New Delhi, Delhi, India\n\nHe's available for collaborations, internships, and data-driven projects!",

        about: "Sujeet Kumar is a **Master of Computer Science** candidate at the University of Delhi 🎓\n\nHe specializes in predictive modeling, data analytics, algorithm design, and marketing. He has proven ability to develop and deploy ML solutions using Python, SQL, and Scikit-Learn.\n\nHe combines technical proficiency with team leadership and cybersecurity experience.",

        leadership: "Here are Sujeet's leadership roles! 👥\n\n- **Team Leader** at Viral Fission — Led a community team, structuring business findings and driving engagement strategies\n- **Campus Ambassador** for Realme India and 91 Mobiles\n- **Elite Community Member** at 91 Mobiles",

        default: "Hi! 👋 I'm Sujeet's AI assistant. I can tell you about his:\n\n- 💡 **Skills** — Technical and soft skills\n- 💼 **Experience** — Internships and work history\n- 🚀 **Projects** — ML, web, and data projects\n- 🎓 **Education** — Degrees and coursework\n- ✅ **Certifications** — Professional credentials\n- 📧 **Contact** — How to reach Sujeet\n\nJust ask about any of these topics!"
    };

    function getOfflineResponse(message) {
        const msg = message.toLowerCase();

        if (msg.match(/skill|tech|python|sql|tool|language|stack|arsenal/)) return OFFLINE_RESPONSES.skills;
        if (msg.match(/experience|work|intern|job|career|unified|cdac|viral|teleforce|database/)) return OFFLINE_RESPONSES.experience;
        if (msg.match(/project|laptop|creator|elite|customer|build|portfolio/)) return OFFLINE_RESPONSES.projects;
        if (msg.match(/education|study|degree|university|college|school|gpa|master|bsc/)) return OFFLINE_RESPONSES.education;
        if (msg.match(/certif|course|badge|credential/)) return OFFLINE_RESPONSES.certifications;
        if (msg.match(/contact|email|phone|reach|hire|connect|mail/)) return OFFLINE_RESPONSES.contact;
        if (msg.match(/who|about|tell me|introduce|summary|background/)) return OFFLINE_RESPONSES.about;
        if (msg.match(/lead|leader|ambassador|community|team/)) return OFFLINE_RESPONSES.leadership;
        if (msg.match(/hello|hi |hey|greet/)) return "Hey there! 👋 I'm Sujeet's AI assistant. Ask me about his skills, experience, projects, education, or certifications!";

        return OFFLINE_RESPONSES.default;
    }

    async function callGeminiAPI(userMessage) {
        try {
            const response = await fetch(CHAT_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: conversationHistory })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.error?.message || errorData.error || '';

                // If quota exceeded or rate limited, fall back to offline
                if (response.status === 429 || /quota|RESOURCE_EXHAUSTED/i.test(errorMessage)) {
                    console.warn('Chat API quota exceeded. Using offline fallback.');
                    return getOfflineResponse(userMessage);
                }

                throw new Error(errorMessage || `API Error: ${response.status}`);
            }

            const data = await response.json();
            const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!aiText) {
                // No AI response — fall back to offline
                return getOfflineResponse(userMessage);
            }

            return aiText;
        } catch (err) {
            // Network error, proxy unavailable, or any other failure — fall back to offline
            console.warn('Chat API error, using offline fallback:', err.message);
            return getOfflineResponse(userMessage);
        }
    }

});
