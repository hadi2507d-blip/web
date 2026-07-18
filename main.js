/* ==========================================================================
   Aetheris AI - Core JavaScript Interface
   Contains:
   - Dynamic Word-by-Word Text Splitting on Page Load
   - Staggered Intersection Observer Scroll Reveal for Cards and Texts
   - Real-time Scroll Depth Page Progress Bar
   - Scroll-Driven Process Timeline Activation & Filling
   - 3D Interactive WebGL Neural Network (Three.js)
   - 3D Card Tilt Interaction (Parallax Hover)
   - 3D Scroll-Driven Parallax and Animations
   - Global Interactivity (Calculator, Nav, Forms)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. DYNAMIC WORD-BY-WORD TEXT SPLITTING
    // ==========================================================================
    const revealTextElements = document.querySelectorAll('.reveal-text');
    revealTextElements.forEach(element => {
        const rawText = element.innerText;
        element.innerHTML = ''; // clear original text node
        
        const words = rawText.split(/\s+/); // split by whitespace
        words.forEach((word, index) => {
            const span = document.createElement('span');
            span.innerText = word;
            span.className = 'reveal-word';
            span.style.setProperty('--word-index', index);
            element.appendChild(span);
            
            // Add spacing between words
            if (index < words.length - 1) {
                element.appendChild(document.createTextNode(' '));
            }
        });
    });

    // ==========================================================================
    // 2. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
    // ==========================================================================
    const animatableElements = document.querySelectorAll('.reveal-card, .reveal-text');
    const animationObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Keep observing in case we want exit animations, but for crisp entry:
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    animatableElements.forEach(element => {
        animationObserver.observe(element);
    });

    // ==========================================================================
    // 3. TOP SCROLL PROGRESS BAR
    // ==========================================================================
    const topScrollProgress = document.getElementById('top-scroll-progress');
    window.addEventListener('scroll', () => {
        if (!topScrollProgress) return;
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalHeight > 0) {
            const progress = (window.scrollY / totalHeight) * 100;
            topScrollProgress.style.width = `${progress}%`;
        }
    });

    // ==========================================================================
    // 4. SCROLL-DRIVEN TIMELINE FILLING & STEP ACTIVATION
    // ==========================================================================
    const processSection = document.querySelector('.process-section');
    const timelineIndicator = document.getElementById('timeline-indicator');
    const timelineSteps = document.querySelectorAll('.timeline-step');

    window.addEventListener('scroll', () => {
        if (!processSection || !timelineIndicator || timelineSteps.length === 0) return;
        
        const rect = processSection.getBoundingClientRect();
        const sectionHeight = rect.height;
        const viewportHeight = window.innerHeight;
        
        // Timeline scroll calculation
        // Start filling when timeline is at 60% viewport height, end when timeline reaches 20% viewport height
        const startThreshold = viewportHeight * 0.7;
        const endThreshold = viewportHeight * 0.3;
        
        const scrolledIntoSection = startThreshold - rect.top;
        const scrollDistance = sectionHeight - (startThreshold - endThreshold);
        
        let scrollRatio = scrolledIntoSection / scrollDistance;
        scrollRatio = Math.max(0, Math.min(1, scrollRatio));
        
        // Update timeline progress bar fill
        timelineIndicator.style.width = `${scrollRatio * 100}%`;
        
        // Staggered step active state triggers
        const stepCount = timelineSteps.length;
        timelineSteps.forEach((step, idx) => {
            // Distribute steps evenly along ratio curve (0.0, 0.33, 0.66, 1.0)
            const stepActivationRatio = idx / (stepCount - 1);
            if (scrollRatio >= stepActivationRatio * 0.9) { // 90% tolerance for snap-active feel
                step.classList.add('active');
            } else {
                // Keep the first step active if we are close to the section
                if (idx === 0 && rect.top < startThreshold) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            }
        });
    });

    // Support step clicks as a backup interaction
    timelineSteps.forEach(step => {
        step.addEventListener('click', () => {
            const stepNum = parseInt(step.dataset.step, 10);
            const fillPercent = (stepNum / timelineSteps.length) * 100;
            timelineIndicator.style.width = `${fillPercent}%`;
            
            timelineSteps.forEach(s => {
                const sNum = parseInt(s.dataset.step, 10);
                if (sNum <= stepNum) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
        });
    });

    // ==========================================================================
    // 5. THREE.JS 3D INTERACTIVE NEURAL NETWORK
    // ==========================================================================
    const heroVisual = document.getElementById('hero-3d-container');
    const fallbackElement = document.getElementById('spline-fallback-element');
    
    if (heroVisual && typeof THREE !== 'undefined') {
        initThreeDScene();
    }

    function initThreeDScene() {
        if (fallbackElement) {
            fallbackElement.style.display = 'none';
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, heroVisual.clientWidth / heroVisual.clientHeight, 0.1, 100);
        camera.position.z = 5.5;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(heroVisual.clientWidth, heroVisual.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        heroVisual.appendChild(renderer.domElement);

        window.addEventListener('resize', () => {
            camera.aspect = heroVisual.clientWidth / heroVisual.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(heroVisual.clientWidth, heroVisual.clientHeight);
        });

        function createParticleTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            
            const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
            gradient.addColorStop(0.2, 'rgba(0, 113, 227, 0.8)');
            gradient.addColorStop(0.5, 'rgba(191, 90, 242, 0.2)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, 64, 64);
            return new THREE.CanvasTexture(canvas);
        }

        const particleCount = 140;
        const particleGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        const originalPositions = [];
        
        const sphereRadius = 2.2;
        for (let i = 0; i < particleCount; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            
            const x = sphereRadius * Math.sin(phi) * Math.cos(theta);
            const y = sphereRadius * Math.sin(phi) * Math.sin(theta);
            const z = sphereRadius * Math.cos(phi);
            
            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            originalPositions.push({ x, y, z });

            velocities.push({
                x: (Math.random() - 0.5) * 0.005,
                y: (Math.random() - 0.5) * 0.005,
                z: (Math.random() - 0.5) * 0.005,
                speed: 0.2 + Math.random() * 0.8,
                phase: Math.random() * Math.PI * 2
            });
        }

        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const particleMaterial = new THREE.PointsMaterial({
            size: 0.15,
            map: createParticleTexture(),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
        scene.add(particleSystem);

        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x0071e3,
            transparent: true,
            opacity: 0.15,
            blending: THREE.AdditiveBlending
        });

        const lineGeometry = new THREE.BufferGeometry();
        let lineMesh = new THREE.LineSegments(lineGeometry, lineMaterial);
        scene.add(lineMesh);

        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;

        window.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        });

        let time = 0;
        let targetScrollRotation = 0;
        let currentScrollRotation = 0;

        window.addEventListener('scroll', () => {
            const scrollPercent = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
            targetScrollRotation = scrollPercent * Math.PI * 4;
        });

        function animate() {
            requestAnimationFrame(animate);
            time += 0.003;

            targetX = mouseX * 0.6;
            targetY = mouseY * 0.6;
            camera.position.x += (targetX - camera.position.x) * 0.05;
            camera.position.y += (targetY - camera.position.y) * 0.05;
            camera.lookAt(scene.position);

            currentScrollRotation += (targetScrollRotation - currentScrollRotation) * 0.08;

            const posAttr = particleGeometry.attributes.position;
            const positionsArr = posAttr.array;
            const linePositions = [];

            for (let i = 0; i < particleCount; i++) {
                const orig = originalPositions[i];
                const vel = velocities[i];
                
                const waveOffset = Math.sin(time * vel.speed * 4 + vel.phase) * 0.15;
                const distanceRatio = 1 + waveOffset;

                const rotSpeed = 0.0005 * vel.speed;
                const cosR = Math.cos(rotSpeed);
                const sinR = Math.sin(rotSpeed);

                const rx = orig.x * cosR - orig.z * sinR;
                const rz = orig.x * sinR + orig.z * cosR;
                orig.x = rx;
                orig.z = rz;

                positionsArr[i * 3] = orig.x * distanceRatio;
                positionsArr[i * 3 + 1] = orig.y * distanceRatio;
                positionsArr[i * 3 + 2] = orig.z * distanceRatio;
            }

            particleSystem.rotation.y = time * 2.0 + currentScrollRotation;
            particleSystem.rotation.x = time * 0.5;
            
            posAttr.needsUpdate = true;

            const positionsGlobal = [];
            for (let i = 0; i < particleCount; i++) {
                const vecA = new THREE.Vector3(positionsArr[i*3], positionsArr[i*3+1], positionsArr[i*3+2]);
                vecA.applyMatrix4(particleSystem.matrixWorld);
                positionsGlobal.push(vecA);
            }

            const maxConnectDistance = 1.6;
            for (let i = 0; i < particleCount; i++) {
                const posA = positionsGlobal[i];
                let connections = 0;
                
                for (let j = i + 1; j < particleCount; j++) {
                    if (connections > 3) break;
                    
                    const posB = positionsGlobal[j];
                    const dist = posA.distanceTo(posB);

                    if (dist < maxConnectDistance) {
                        linePositions.push(
                            positionsArr[i * 3], positionsArr[i * 3 + 1], positionsArr[i * 3 + 2],
                            positionsArr[j * 3], positionsArr[j * 3 + 1], positionsArr[j * 3 + 2]
                        );
                        connections++;
                    }
                }
            }

            lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
            lineMesh.rotation.copy(particleSystem.rotation);

            renderer.render(scene, camera);
        }

        animate();
    }

    // ==========================================================================
    // 6. 3D CARD TILT INTERACTION (PARALLAX HOVER EFFECT)
    // ==========================================================================
    const cards = document.querySelectorAll('.service-card, .calc-panel, .contact-form-container');
    
    cards.forEach(card => {
        card.style.transformStyle = 'preserve-3d';
        card.style.perspective = '1000px';

        const icon = card.querySelector('.service-icon, .success-icon');
        const title = card.querySelector('.service-title-text, .panel-title, .contact-headline');

        if (icon) icon.style.transition = 'transform 0.2s ease-out';
        if (title) title.style.transition = 'transform 0.2s ease-out';

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const xOffset = (x / rect.width) - 0.5;
            const yOffset = (y / rect.height) - 0.5;
            
            const rotateX = -yOffset * 16;
            const rotateY = xOffset * 16;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
            card.style.borderColor = 'var(--color-primary)';
            card.style.boxShadow = `
                ${-xOffset * 15}px ${-yOffset * 15}px 30px rgba(0, 113, 227, 0.08), 
                0 10px 40px rgba(0,0,0,0.4)
            `;

            if (icon) icon.style.transform = 'translateZ(30px)';
            if (title) title.style.transform = 'translateZ(15px)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
            card.style.borderColor = 'var(--color-border)';
            card.style.boxShadow = 'none';

            if (icon) icon.style.transform = 'translateZ(0)';
            if (title) title.style.transform = 'translateZ(0)';
        });
    });

    // ==========================================================================
    // 7. 3D SCROLL-DRIVEN PARALLAX (BACKGROUND ELEMENTS)
    // ==========================================================================
    const orb1 = document.getElementById('orb-1');
    const orb2 = document.getElementById('orb-2');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        if (orb1) {
            orb1.style.transform = `translate3d(${-scrolled * 0.1}px, ${scrolled * 0.25}px, 0) scale(${1 + scrolled * 0.0005})`;
        }
        if (orb2) {
            orb2.style.transform = `translate3d(${scrolled * 0.08}px, ${-scrolled * 0.15}px, 0) scale(${1 - scrolled * 0.0002})`;
        }
    });

    // ==========================================================================
    // 8. INTERACTIVE PRICING CALCULATOR
    // ==========================================================================
    const calcWeb = document.getElementById('calc-web');
    const calcChat = document.getElementById('calc-chat');
    const calcAgent = document.getElementById('calc-agent');
    const addonDb = document.getElementById('addon-db');
    const addonApis = document.getElementById('addon-apis');
    const addonVoice = document.getElementById('addon-voice');

    const estimatePrice = document.getElementById('estimate-price');
    const estimateTime = document.getElementById('estimate-time');
    const estimateSupport = document.getElementById('estimate-support');
    const calcSummaryList = document.getElementById('calc-summary-list');

    const calculatorInputs = document.querySelectorAll('#calculator input[type="checkbox"]');

    function updateCalculator() {
        let totalPrice = 0;
        let totalWeeks = 0;
        let monthlySupport = 99;
        let selectedServices = [];

        calculatorInputs.forEach(input => {
            const cardParent = input.closest('.calc-option-card');
            const pillParent = input.closest('.calc-pill');
            
            if (input.checked) {
                if (cardParent) cardParent.classList.add('checked');
                if (pillParent) pillParent.classList.add('checked');
                
                totalPrice += parseInt(input.dataset.price || 0, 10);
                totalWeeks += parseInt(input.dataset.duration || 0, 10);
            } else {
                if (cardParent) cardParent.classList.remove('checked');
                if (pillParent) pillParent.classList.remove('checked');
            }
        });

        if (calcWeb && calcWeb.checked) {
            selectedServices.push('AI-Powered Web Application');
            monthlySupport += 100;
        }
        if (calcChat && calcChat.checked) {
            selectedServices.push('Retrieval-Augmented Chatbot (RAG)');
            monthlySupport += 50;
        }
        if (calcAgent && calcAgent.checked) {
            selectedServices.push('Autonomous Agent & Workflows');
            monthlySupport += 150;
        }
        if (addonDb && addonDb.checked) {
            selectedServices.push('Vector Database (Integration)');
        }
        if (addonApis && addonApis.checked) {
            selectedServices.push('Enterprise API Synchronization');
        }
        if (addonVoice && addonVoice.checked) {
            selectedServices.push('Natural Voice Interface Layer');
        }

        if (selectedServices.length === 0) {
            estimatePrice.textContent = '0';
            estimateTime.textContent = '0 Weeks';
            estimateSupport.textContent = '$0 / mo';
            calcSummaryList.innerHTML = '<li class="empty-list-note"><span class="bullet" style="background-color: var(--color-text-secondary)"></span>Select at least one module</li>';
            return;
        }

        animateValue(estimatePrice, parseInt(estimatePrice.textContent.replace(/,/g, ''), 10) || 0, totalPrice, 400);
        
        estimateTime.textContent = totalWeeks === 1 ? '1 Week' : `${totalWeeks} Weeks`;
        estimateSupport.textContent = `$${monthlySupport} / mo`;

        calcSummaryList.innerHTML = '';
        selectedServices.forEach(service => {
            const li = document.createElement('li');
            li.innerHTML = `<span class="bullet"></span>${service}`;
            calcSummaryList.appendChild(li);
        });
    }

    function animateValue(obj, start, end, duration) {
        if (start === end) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const currentVal = Math.floor(progress * (end - start) + start);
            obj.textContent = currentVal.toLocaleString();
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    calculatorInputs.forEach(input => {
        input.addEventListener('change', updateCalculator);
    });

    updateCalculator();

    // ==========================================================================
    // 9. CONTACT FORM SUBMISSION
    // ==========================================================================
    const contactForm = document.getElementById('agency-contact-form');
    const formSuccessOverlay = document.getElementById('form-success-msg');
    const formResetBtn = document.getElementById('form-reset-btn');
    const formSubmitBtn = document.getElementById('form-submit-btn');

    if (contactForm && formSuccessOverlay) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitText = formSubmitBtn.querySelector('span');
            const originalText = submitText.textContent;
            submitText.textContent = 'Queueing Request...';
            formSubmitBtn.disabled = true;

            setTimeout(() => {
                formSuccessOverlay.classList.add('active');
                submitText.textContent = originalText;
                formSubmitBtn.disabled = false;
                contactForm.reset();
                
                document.querySelectorAll('.floating-group input, .floating-group textarea, .floating-group select').forEach(input => {
                    input.blur();
                });
            }, 1200);
        });

        if (formResetBtn) {
            formResetBtn.addEventListener('click', () => {
                formSuccessOverlay.classList.remove('active');
            });
        }
    }
});
