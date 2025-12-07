// src/pages/Simulators.js

export const Simulators = {
    render: () => {
        return `
        <!-- CSS เฉพาะสำหรับหน้านี้ (Embedded เพื่อความสะดวก) -->
        <style>
            .sim-container {
                position: relative;
                width: 100%;
                height: calc(100vh - 64px); /* หักความสูง Navbar/Header ถ้ามี */
                background: radial-gradient(circle, #34495e 0%, #1a1a1a 100%);
                overflow: hidden;
            }
            canvas {
                display: block;
                width: 100%;
                height: 100%;
            }
            #ui-container {
                position: absolute;
                top: 20px;
                left: 20px;
                background: rgba(255, 255, 255, 0.95);
                color: #333;
                padding: 20px;
                border-radius: 12px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.4);
                width: 320px;
                z-index: 10;
                font-family: 'Inter', sans-serif;
            }
            .sim-h2 { margin: 0 0 10px 0; border-bottom: 2px solid #e67e22; padding-bottom: 5px; font-size: 20px; font-weight: bold; color: #2c3e50; }
            .control-group { margin-bottom: 15px; }
            .sim-label { display: block; font-size: 14px; margin-bottom: 5px; font-weight: 600;}
            input[type="range"] { width: 100%; cursor: pointer; accent-color: #e67e22; }
            .legend { display: flex; align-items: center; margin-top: 6px; font-size: 13px; }
            .dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; margin-right: 8px; }
            .sim-btn {
                background: #e74c3c; color: white; border: none; padding: 10px; 
                width: 100%; border-radius: 6px; cursor: pointer; font-size: 14px;
                transition: 0.2s; font-weight: 600;
            }
            .sim-btn:hover { background: #c0392b; transform: translateY(-1px); }
            #stats { margin-top: 15px; font-family: monospace; font-size: 14px; color: #555; background: #f1f1f1; padding: 10px; border-radius: 6px;}
        </style>

        <div class="sim-container">
            <div id="ui-container" class="fade-in">
                <h2 class="sim-h2">🔬 Biosynthesis Simulation</h2>
                <p style="font-size: 13px; color: #666; margin-bottom: 15px;">จำลองปฏิกิริยาเคมี Cyclization (Lycopene → β-Carotene)</p>

                <div class="control-group">
                    <label class="sim-label">Gene Expression (Enzyme Count): <span id="enzyme-val" style="color:#e67e22; font-weight:bold;">5</span></label>
                    <input type="range" id="enzyme-slider" min="0" max="20" value="5">
                    <div style="font-size: 11px; color: #7f8c8d; margin-top: 4px;">
                        0 = ปิดยีน (แดง/มะเขือเทศ) | 20 = เปิดยีน (ส้ม/แครอท)
                    </div>
                </div>

                <div class="control-group">
                    <div class="legend"><span class="dot" style="background: #ff4444;"></span> Lycopene (โซ่ตรง)</div>
                    <div class="legend"><span class="dot" style="background: #ff9f43;"></span> Beta-Carotene (วงแหวน)</div>
                    <div class="legend"><span class="dot" style="border: 2px solid #2ecc71; background: transparent;"></span> Enzyme LCY-b</div>
                </div>

                <button id="resetBtn" class="sim-btn">Reset Molecules</button>
                
                <div id="stats">
                    🔴 Lycopene: <span id="count-lyco">0</span><br>
                    🟠 B-Carotene: <span id="count-beta">0</span>
                </div>
            </div>

            <canvas id="simCanvas"></canvas>
        </div>
        `;
    },

    after: () => {
        const canvas = document.getElementById('simCanvas');
        const ctx = canvas.getContext('2d');
        const slider = document.getElementById('enzyme-slider');
        const enzymeVal = document.getElementById('enzyme-val');
        const resetBtn = document.getElementById('resetBtn');
        const countLyco = document.getElementById('count-lyco');
        const countBeta = document.getElementById('count-beta');
        
        let width, height;
        let molecules = [];
        let enzymes = [];
        let animationId; // เก็บ ID เพื่อสั่งหยุด Animation เมื่อเปลี่ยนหน้า
        
        // Constants
        const MOLECULE_COUNT = 80;
        const MOLECULE_SIZE = 40; 
        
        // --- CLASSES ---
        class Molecule {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.8;
                this.vy = (Math.random() - 0.5) * 0.8;
                this.angle = Math.random() * Math.PI * 2;
                this.rotationSpeed = (Math.random() - 0.5) * 0.02;
                
                this.type = 'LYCOPENE'; 
                this.progress = 0; 
                this.isReacting = false;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.angle += this.rotationSpeed;

                if(this.x < 0 || this.x > width) this.vx *= -1;
                if(this.y < 0 || this.y > height) this.vy *= -1;

                if (this.isReacting) {
                    this.progress += 0.01; 
                    if (this.progress >= 1) {
                        this.progress = 1;
                        this.type = 'CAROTENE';
                        this.isReacting = false;
                    }
                }
            }

            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.angle);

                const r = 255;
                const g = 68 + (159 - 68) * this.progress;
                const b = 68 + (67 - 68) * this.progress;
                
                ctx.strokeStyle = `rgb(${r},${g},${b})`;
                ctx.lineWidth = 4;
                ctx.lineCap = 'round';

                const len = MOLECULE_SIZE / 2;
                const bend = this.progress * 10; 

                ctx.beginPath();
                ctx.moveTo(-len + bend, -bend); 
                if(this.progress > 0.5) {
                     ctx.arc(-len + bend, 0, 5 * this.progress, 0, Math.PI * 2);
                } else {
                     ctx.lineTo(0, 0);
                }
                
                ctx.moveTo(0, 0);
                if(this.progress > 0.5) {
                    ctx.lineTo(len - bend, 0);
                    ctx.arc(len - bend, 0, 5 * this.progress, 0, Math.PI * 2);
                } else {
                    ctx.lineTo(len, 0);
                }

                ctx.stroke();
                
                // Carbon dots
                ctx.fillStyle = `rgb(${r},${g},${b})`;
                for(let i=-2; i<=2; i++) {
                    ctx.beginPath();
                    ctx.arc(i * 8, 0, 2, 0, Math.PI*2);
                    ctx.fill();
                }

                ctx.restore();
            }
        }

        class Enzyme {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.speed = 2.5;
                this.target = null;
                this.state = 'HUNTING'; 
            }

            update() {
                if (this.state === 'HUNTING') {
                    let minDist = Infinity;
                    let closestMol = null;

                    molecules.forEach(m => {
                        if (m.type === 'LYCOPENE' && !m.isReacting) {
                            const d = Math.hypot(m.x - this.x, m.y - this.y);
                            if (d < minDist) {
                                minDist = d;
                                closestMol = m;
                            }
                        }
                    });

                    this.target = closestMol;

                    if (this.target) {
                        const angle = Math.atan2(this.target.y - this.y, this.target.x - this.x);
                        this.x += Math.cos(angle) * this.speed;
                        this.y += Math.sin(angle) * this.speed;

                        if (minDist < 20) {
                            this.state = 'BINDING';
                            this.target.isReacting = true;
                        }
                    } else {
                        this.x += (Math.random() - 0.5) * 2;
                        this.y += (Math.random() - 0.5) * 2;
                    }
                } else if (this.state === 'BINDING') {
                    if (this.target) {
                        this.x = this.target.x;
                        this.y = this.target.y;
                        
                        if (this.target.type === 'CAROTENE') {
                            this.state = 'HUNTING';
                            this.target = null;
                            // Push away effect
                            this.x += (Math.random() - 0.5) * 60;
                            this.y += (Math.random() - 0.5) * 60;
                        }
                    }
                }

                if(this.x < 0) this.x = width;
                if(this.x > width) this.x = 0;
                if(this.y < 0) this.y = height;
                if(this.y > height) this.y = 0;
            }

            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                
                ctx.fillStyle = 'rgba(46, 204, 113, 0.3)';
                ctx.strokeStyle = '#2ecc71';
                ctx.lineWidth = 2;
                
                ctx.beginPath();
                ctx.arc(0, 0, 15, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#fff';
                ctx.font = '10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('LCY-b', 0, -20);

                ctx.restore();
            }
        }

        // --- SYSTEM LOGIC ---

        function resize() {
            // ปรับขนาดให้เต็ม Container
            const container = canvas.parentElement;
            width = container.clientWidth;
            height = container.clientHeight;
            canvas.width = width;
            canvas.height = height;
        }

        function resetSimulation() {
            molecules = [];
            for(let i=0; i<MOLECULE_COUNT; i++) {
                molecules.push(new Molecule());
            }
        }

        function updateEnzymes() {
            const count = parseInt(slider.value);
            enzymeVal.innerText = count;
            
            if (count > enzymes.length) {
                for(let i=enzymes.length; i<count; i++) enzymes.push(new Enzyme());
            } else {
                enzymes.splice(count);
            }
        }

        function animate() {
            // IMPORTANT: หยุด Loop ถ้า Canvas หายไปจากหน้าจอ (เปลี่ยนหน้า)
            if (!document.getElementById('simCanvas')) return;

            ctx.clearRect(0, 0, width, height);

            let lycoCount = 0;
            let betaCount = 0;

            molecules.forEach(m => {
                m.update();
                m.draw();
                if(m.type === 'LYCOPENE') lycoCount++;
                else betaCount++;
            });

            enzymes.forEach(e => {
                e.update();
                e.draw();
            });

            if(countLyco) countLyco.innerText = lycoCount;
            if(countBeta) countBeta.innerText = betaCount;

            animationId = requestAnimationFrame(animate);
        }

        // --- Init ---
        window.addEventListener('resize', resize);
        slider.addEventListener('input', updateEnzymes);
        resetBtn.addEventListener('click', resetSimulation);

        // Start
        resize();
        resetSimulation();
        updateEnzymes();
        animate();
    }
};