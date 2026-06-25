document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const page1 = document.getElementById('page-1');
    const page2 = document.getElementById('page-2');
    const page3 = document.getElementById('page-3');
    const page4 = document.getElementById('page-4');
    const page5 = document.getElementById('page-5');
    const page6 = document.getElementById('page-6');
    const page7 = document.getElementById('page-7');
    const btnStart = document.getElementById('btn-start');
    const btnNoMood = document.getElementById('btn-no-mood');
    const musicToggle = document.getElementById('music-toggle');
    const beatingHeartContainer = document.getElementById('beating-heart-container');
    const statsCard = document.getElementById('stats-card');
    const hoursCountSpan = document.getElementById('hours-count');
    const minutesCountSpan = document.getElementById('minutes-count');
    const treeCanvas = document.getElementById('tree-canvas');
    const tCtx = treeCanvas.getContext('2d');
    const treeCue = document.getElementById('tree-cue');
    
    // Videos & Overlays
    const bdayVideo = document.getElementById('bday-video');
    const videoOverlay = document.getElementById('video-overlay');
    const video1 = document.getElementById('video1');
    const video1Overlay = document.getElementById('video1-overlay');
    const video2 = document.getElementById('video2');
    const video2Overlay = document.getElementById('video2-overlay');

    // Particle Canvas configuration
    const sparkleCanvas = document.getElementById('sparkle-canvas');
    const sCtx = sparkleCanvas.getContext('2d');
    let particles = [];
    let isWinter = false;

    // Tree Drawing variables
    let branches = [];
    let leaves = [];
    let treeGrowing = false;
    let treeFullyGrown = false;
    let treeShaking = false;
    let leavesDetached = false;

    // Wind line particles
    let windLines = [];

    // Web Audio API State
    let audioCtx = null;
    let isPlaying = false;
    let musicTimer = null;
    let noteIndex = 0;

    // A Thousand Years Melody Notes
    const melody = [
        [392.00, 400], [392.00, 400], [392.00, 400], 
        [369.99, 400], [369.99, 200], [392.00, 200], [369.99, 400], [329.63, 400], [293.66, 600],
        [392.00, 400], [392.00, 400], [440.00, 400], [493.88, 400], [440.00, 800],
        [392.00, 400], [392.00, 400], [392.00, 400], 
        [369.99, 400], [369.99, 200], [392.00, 200], [369.99, 400], [329.63, 400], [293.66, 600],
        [392.00, 400], [392.00, 400], [440.00, 400], [493.88, 400], [440.00, 800],
        [493.88, 400], [523.25, 400], [587.33, 400], [493.88, 600], [440.00, 600],
        [493.88, 400], [523.25, 400], [587.33, 400], [493.88, 400], [440.00, 400], [392.00, 400], [440.00, 400], [493.88, 400], [440.00, 800],
        [369.99, 400], [392.00, 400], [440.00, 400], [392.00, 800],
        [587.33, 600], [554.37, 400], [493.88, 400], [440.00, 400], [392.00, 800],
        [440.00, 400], [493.88, 400], [392.00, 400], [293.66, 400], [392.00, 400], [392.00, 200], [440.00, 200],
        [493.88, 600], [440.00, 800],
        [392.00, 400], [392.00, 400], [440.00, 400], [493.88, 600], [440.00, 600], [392.00, 1000]
    ];

    // Resize Canvases
    function resizeCanvases() {
        sparkleCanvas.width = window.innerWidth;
        sparkleCanvas.height = window.innerHeight;
        
        const rect = treeCanvas.getBoundingClientRect();
        treeCanvas.width = rect.width || 450;
        treeCanvas.height = rect.height || 500;
    }
    resizeCanvases();
    window.addEventListener('resize', resizeCanvases);

    // Evasive "Not in mood" Button Logic (Page 1)
    function moveNoMoodButton() {
        const padding = 20;
        const maxX = window.innerWidth - btnNoMood.offsetWidth - padding;
        const maxY = window.innerHeight - btnNoMood.offsetHeight - padding;

        const randomX = Math.max(padding, Math.floor(Math.random() * maxX));
        const randomY = Math.max(padding, Math.floor(Math.random() * maxY));

        btnNoMood.style.position = 'fixed';
        btnNoMood.style.left = `${randomX}px`;
        btnNoMood.style.top = `${randomY}px`;
        btnNoMood.style.zIndex = '999';
    }

    btnNoMood.addEventListener('mouseover', moveNoMoodButton);
    btnNoMood.addEventListener('touchstart', (e) => {
        e.preventDefault();
        moveNoMoodButton();
    });

    // Floating Hearts System (Page 1 loop)
    function spawnFloatingHeart() {
        if (page3.classList.contains('active') || page4.classList.contains('active') || page5.classList.contains('active') || page6.classList.contains('active') || page7.classList.contains('active') || isWinter) return;

        const heart = document.createElement('div');
        heart.classList.add('floating-heart');
        heart.innerHTML = ['💖', '💕', '💗', '❤️', '🌸'][Math.floor(Math.random() * 5)];
        
        const startX = Math.random() * window.innerWidth;
        heart.style.left = `${startX}px`;
        
        const size = Math.random() * 20 + 15;
        const drift = Math.random() * 80 - 40;
        const duration = Math.random() * 4 + 4;
        const rot = Math.random() * 90 - 45;
        const opacity = Math.random() * 0.4 + 0.4;

        heart.style.setProperty('--heart-size', `${size}px`);
        heart.style.setProperty('--drift', `${drift}px`);
        heart.style.setProperty('--float-dur', `${duration}s`);
        heart.style.setProperty('--rotate', `${rot}deg`);
        heart.style.setProperty('--max-opacity', opacity);

        document.body.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, duration * 1000);
    }

    setInterval(spawnFloatingHeart, 500);

    // Page 1 Transition
    btnStart.addEventListener('click', () => {
        page1.classList.remove('active');
        page2.classList.add('active');
        musicToggle.classList.remove('hidden');
        startMusic();
    });

    // Web Audio Synthesizer Box
    function initAudio() {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    function playNote(freq, duration) {
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.2, audioCtx.currentTime + 0.04);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (duration / 1000) * 2.2);

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, audioCtx.currentTime);

        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + (duration / 1000) * 2.2);
    }

    function playNextNote() {
        if (!isPlaying) return;
        const [freq, duration] = melody[noteIndex];
        playNote(freq, duration);
        noteIndex = (noteIndex + 1) % melody.length;
        musicTimer = setTimeout(playNextNote, duration + 120);
    }

    function startMusic() {
        if (!audioCtx) initAudio();
        isPlaying = true;
        musicToggle.classList.add('playing');
        playNextNote();
    }

    function stopMusic() {
        isPlaying = false;
        musicToggle.classList.remove('playing');
        clearTimeout(musicTimer);
    }

    musicToggle.addEventListener('click', () => {
        if (isPlaying) stopMusic();
        else startMusic();
    });

    // Page 2: Heart drop triggers tree emergence
    beatingHeartContainer.addEventListener('click', (e) => {
        e.stopPropagation();
        beatingHeartContainer.classList.add('dropped');

        setTimeout(() => {
            beatingHeartContainer.classList.add('hidden');
            statsCard.classList.remove('hidden');
            resizeCanvases();
            startTreeGrowth();
            startLiveCounter();
        }, 1100);
    });

    // Date Calculation (June 3, 2001)
    const birthDate = new Date(2001, 5, 3, 0, 0, 0);

    function startLiveCounter() {
        function updateCounter() {
            const now = new Date();
            const differenceMs = now - birthDate;
            const totalHours = Math.floor(differenceMs / (1000 * 60 * 60));
            const totalMinutes = Math.floor((differenceMs / (1000 * 60)) % 60);

            hoursCountSpan.textContent = totalHours.toLocaleString();
            minutesCountSpan.textContent = totalMinutes;
        }
        updateCounter();
        setInterval(updateCounter, 1000 * 15);
    }

    // Branch & Leaf Classes
    class Branch {
        constructor(startX, startY, angle, length, thickness, depth) {
            this.startX = startX;
            this.startY = startY;
            this.angle = angle;
            this.length = length;
            this.thickness = thickness;
            this.depth = depth;

            this.currentLength = 0;
            this.endX = startX;
            this.endY = startY;
            this.childSpawned = false;
            this.isDone = false;
            this.leafSpawned = false;
        }

        update() {
            if (this.currentLength < this.length) {
                this.currentLength += 2.0 - (this.depth * 0.08);
                if (this.currentLength > this.length) {
                    this.currentLength = this.length;
                    this.isDone = true;
                }
                this.endX = this.startX + Math.cos(this.angle) * this.currentLength;
                this.endY = this.startY + Math.sin(this.angle) * this.currentLength;
            } else {
                this.isDone = true;
            }
        }

        draw() {
            tCtx.beginPath();
            tCtx.moveTo(this.startX, this.startY);
            tCtx.lineTo(this.endX, this.endY);
            tCtx.strokeStyle = '#5E4146';
            tCtx.lineWidth = this.thickness;
            tCtx.lineCap = 'round';
            tCtx.stroke();
        }
    }

    class Leaf {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.scale = 0;
            this.targetScale = Math.random() * 8 + 6;
            this.color = ['#FF8FAB', '#FFB3C1', '#FFC2D1', '#FFE5EC', '#FF477E', '#FF0A54'][Math.floor(Math.random() * 6)];
            
            this.vx = 0;
            this.vy = 0;
            this.rotateAngle = 0;
            this.rotateSpeed = Math.random() * 0.12 - 0.06;
            this.detached = false;
        }

        update() {
            if (!this.detached) {
                if (this.scale < this.targetScale) {
                    this.scale += 0.2;
                }
            } else {
                // Leaf fall physics (Slow vertical cascade with slight left wind drift)
                this.vy += 0.05; // gravity
                this.vx += -0.015; // slow left wind drift
                this.x += this.vx;
                this.y += this.vy;
                this.rotateAngle += this.rotateSpeed;

                const groundY = treeCanvas.height - 15;
                if (this.y > groundY) {
                    this.y = groundY;
                    this.vy = 0;
                    this.vx = 0;
                }
            }
        }

        draw() {
            tCtx.save();
            tCtx.translate(this.x, this.y);
            tCtx.rotate(this.rotateAngle);
            tCtx.fillStyle = this.color;
            tCtx.beginPath();
            const size = this.scale;
            tCtx.moveTo(0, 0);
            tCtx.bezierCurveTo(-size/2, -size/2, -size, size/3, 0, size);
            tCtx.bezierCurveTo(size, size/3, size/2, -size/2, 0, 0);
            tCtx.fill();
            tCtx.restore();
        }
    }

    function startTreeGrowth() {
        if (treeGrowing) return;
        treeGrowing = true;

        branches = [];
        leaves = [];

        const trunkX = treeCanvas.width / 2;
        const trunkY = treeCanvas.height - 20;
        const startLength = treeCanvas.height * 0.25;
        
        const trunk = new Branch(trunkX, trunkY, -Math.PI / 2, startLength, 11, 1);
        branches.push(trunk);

        function drawLoop() {
            tCtx.clearRect(0, 0, treeCanvas.width, treeCanvas.height);
            let allFinished = true;

            for (let i = 0; i < branches.length; i++) {
                const b = branches[i];
                b.update();
                b.draw();

                if (!b.isDone) allFinished = false;

                if (b.isDone && !b.childSpawned && b.depth < 8) {
                    b.childSpawned = true;
                    const subBranches = b.depth < 4 ? 3 : (Math.random() > 0.4 ? 3 : 2);
                    const thickness = b.thickness * 0.72;
                    const length = b.length * (Math.random() * 0.12 + 0.7);
                    
                    for (let j = 0; j < subBranches; j++) {
                        let angleOffset = (Math.random() * 0.8 - 0.4);
                        if (subBranches === 3) {
                            if (j === 0) angleOffset = -0.42;
                            if (j === 1) angleOffset = 0;
                            if (j === 2) angleOffset = 0.42;
                        } else {
                            if (j === 0) angleOffset = -0.34;
                            if (j === 1) angleOffset = 0.34;
                        }
                        const newAngle = b.angle + angleOffset;
                        const child = new Branch(b.endX, b.endY, newAngle, length, thickness, b.depth + 1);
                        branches.push(child);
                    }
                }

                if (b.isDone && b.depth >= 4 && !b.leafSpawned) {
                    b.leafSpawned = true;
                    const leafCount = Math.floor(Math.random() * 2) + 3;
                    for (let l = 0; l < leafCount; l++) {
                        const offsetX = Math.random() * 16 - 8;
                        const offsetY = Math.random() * 16 - 8;
                        leaves.push(new Leaf(b.endX + offsetX, b.endY + offsetY));
                    }
                }
            }

            leaves.forEach(l => {
                l.update();
                l.draw();
            });

            if (!allFinished || branches.length < 180 || leaves.some(l => l.scale < l.targetScale) || leavesDetached) {
                if (allFinished && branches.length >= 180 && !treeFullyGrown && !leavesDetached) {
                    treeFullyGrown = true;
                    treeCue.classList.remove('hidden');
                }
                requestAnimationFrame(drawLoop);
            }
        }
        drawLoop();
    }

    // Trigger tree shaking & transition to Winter
    treeCanvas.addEventListener('click', () => {
        if (!treeFullyGrown || treeShaking || leavesDetached) return;
        treeShaking = true;
        treeCue.classList.add('hidden');
        treeCanvas.classList.add('shake');

        // Step 1: Detach initial set (30%) of leaves first to start falling slowly
        setTimeout(() => {
            leavesDetached = true; // Signals drawLoop to keep animating
            
            const firstBatchCount = Math.floor(leaves.length * 0.3);
            // Shuffle/randomize leaf indices
            const indices = Array.from({ length: leaves.length }, (_, i) => i);
            indices.sort(() => Math.random() - 0.5);

            for (let i = 0; i < firstBatchCount; i++) {
                const leaf = leaves[indices[i]];
                leaf.detached = true;
                leaf.vx = Math.random() * -0.6 - 0.2;
                leaf.vy = Math.random() * 0.3 + 0.1;
            }

            // Begin smooth winter theme transition immediately
            isWinter = true;
            document.body.classList.add('winter-theme');
            statsCard.classList.add('hidden');
            initParticles();
            spawnWindLines();
        }, 200);

        // Step 2: Detach the complete canopy (remaining 70% of leaves)
        setTimeout(() => {
            leaves.forEach(l => {
                if (!l.detached) {
                    l.detached = true;
                    l.vx = Math.random() * -1.0 - 0.3; // blow left slowly
                    l.vy = Math.random() * 0.4 + 0.1;  // push downward gently
                }
            });
        }, 1100);

        // Stop tree shaking animation after 1.8 seconds
        setTimeout(() => {
            treeCanvas.classList.remove('shake');
        }, 1800);

        // Move to Page 3 (Video)
        setTimeout(() => {
            page2.classList.remove('active');
            page3.classList.add('active');
            stopMusic();
        }, 4500);
    });

    // Page 3 Video setup (birthday.mp4)
    videoOverlay.addEventListener('click', () => {
        videoOverlay.classList.add('fade-out');
        bdayVideo.play();
    });

    bdayVideo.addEventListener('ended', () => {
        page3.classList.remove('active');
        page4.classList.add('active');

        // Transition from Page 4 to Page 5 after 7 seconds
        setTimeout(() => {
            page4.classList.remove('active');
            page5.classList.add('active');
            
            // Try to autoplay video1
            video1.play().then(() => {
                video1Overlay.classList.add('fade-out');
            }).catch(err => {
                console.log("Autoplay blocked for video1, showing play overlay.");
            });
        }, 7000);
    });

    // Page 5 Video setup (video1.mp4)
    video1Overlay.addEventListener('click', () => {
        video1Overlay.classList.add('fade-out');
        video1.play();
    });

    video1.addEventListener('ended', () => {
        page5.classList.remove('active');
        page6.classList.add('active');
        
        // Try to autoplay video2
        video2.play().then(() => {
            video2Overlay.classList.add('fade-out');
        }).catch(err => {
            console.log("Autoplay blocked for video2, showing play overlay.");
        });
    });

    // Page 6 Video setup (video2.mp4)
    video2Overlay.addEventListener('click', () => {
        video2Overlay.classList.add('fade-out');
        video2.play();
    });

    video2.addEventListener('ended', () => {
        page6.classList.remove('active');
        page4.classList.add('active'); // Return to Page 4 selfie
    });

    // Draw real looking vector snowflake
    function drawSnowflake(ctx, x, y, size) {
        ctx.save();
        ctx.strokeStyle = 'rgba(224, 247, 250, 0.85)';
        ctx.lineWidth = size * 0.22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            ctx.moveTo(x, y);
            const dx = Math.cos(i * Math.PI / 3) * size;
            const dy = Math.sin(i * Math.PI / 3) * size;
            ctx.lineTo(x + dx, y + dy);
            
            const bx1 = Math.cos(i * Math.PI / 3 - 0.5) * size * 0.4;
            const by1 = Math.sin(i * Math.PI / 3 - 0.5) * size * 0.4;
            const bx2 = Math.cos(i * Math.PI / 3 + 0.5) * size * 0.4;
            const by2 = Math.sin(i * Math.PI / 3 + 0.5) * size * 0.4;
            
            ctx.moveTo(x + dx * 0.55, y + dy * 0.55);
            ctx.lineTo(x + dx * 0.55 + bx1, y + dy * 0.55 + by1);
            ctx.moveTo(x + dx * 0.55, y + dy * 0.55);
            ctx.lineTo(x + dx * 0.55 + bx2, y + dy * 0.55 + by2);
        }
        ctx.stroke();
        ctx.restore();
    }

    // Particle Systems (Hearts or snowflakes)
    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * sparkleCanvas.width;
            this.y = Math.random() * sparkleCanvas.height;
            this.size = Math.random() * 3 + 1;
            this.alpha = Math.random() * 0.6 + 0.2;
            
            if (isWinter) {
                this.speedX = Math.random() * -3.5 - 2.5;
                this.speedY = Math.random() * 2.0 + 1.5;
                this.size = Math.random() * 7 + 4;
            } else {
                this.speedX = Math.random() * 0.4 - 0.2;
                this.speedY = Math.random() * 0.6 + 0.2;
            }
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (isWinter) {
                if (this.y > sparkleCanvas.height || this.x < -10) {
                    this.reset();
                    this.y = 0;
                    this.x = sparkleCanvas.width + 10;
                }
            } else {
                if (this.y > sparkleCanvas.height) {
                    this.reset();
                    this.y = 0;
                }
            }
        }
        draw() {
            if (isWinter) {
                drawSnowflake(sCtx, this.x, this.y, this.size);
            } else {
                sCtx.beginPath();
                sCtx.fillStyle = `rgba(255, 143, 171, ${this.alpha})`;
                sCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                sCtx.fill();
            }
        }
    }

    function initParticles() {
        particles = [];
        const count = isWinter ? 140 : 40;
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();

    // Wind line particles
    function spawnWindLines() {
        windLines = [];
        setInterval(() => {
            if (isWinter && !page3.classList.contains('active')) {
                windLines.push({
                    x: sparkleCanvas.width + 100,
                    y: Math.random() * sparkleCanvas.height,
                    length: Math.random() * 150 + 100,
                    speed: Math.random() * 12 + 8,
                    opacity: Math.random() * 0.3 + 0.1
                });
            }
        }, 300);
    }

    function drawWindLines() {
        sCtx.strokeStyle = 'rgba(224, 247, 250, 0.25)';
        sCtx.lineWidth = 2.5;
        for (let i = windLines.length - 1; i >= 0; i--) {
            const w = windLines[i];
            w.x -= w.speed;
            
            sCtx.beginPath();
            sCtx.moveTo(w.x, w.y);
            sCtx.lineTo(w.x + w.length, w.y);
            sCtx.stroke();

            if (w.x + w.length < -100) {
                windLines.splice(i, 1);
            }
        }
    }

    function animateParticles() {
        sCtx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        if (isWinter) {
            drawWindLines();
        }

        requestAnimationFrame(animateParticles);
    }
    animateParticles();
});
