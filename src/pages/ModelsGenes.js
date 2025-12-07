// src/pages/ModelsGenes.js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const ModelsGenes = {
    render: () => {
        return `
        <style>
            .model-wrapper {
                position: relative;
                width: 100%;
                height: 100vh; /* เต็มความสูงหน้าจอ */
                background: #000;
                overflow: hidden;
            }
            #model-container {
                width: 100%;
                height: 100%;
                display: block;
            }
            .model-ui {
                position: absolute;
                top: 20px;
                left: 20px;
                background: rgba(0, 0, 0, 0.8);
                color: #fff;
                padding: 15px;
                border-radius: 8px;
                border: 1px solid #333;
                pointer-events: none; /* ให้คลิกทะลุได้ */
                font-family: 'Inter', sans-serif;
            }
            .model-ui h3 { margin: 0 0 5px 0; color: #646cff; }
            .model-ui p { margin: 2px 0; font-size: 12px; color: #aaa; }
            .highlight { color: #4ade80; font-weight: bold; }
        </style>

        <div class="model-wrapper">
            <div class="model-ui">
                <h3>🧬 High Performance DNA</h3>
                <p>Technology: <span class="highlight">THREE.InstancedMesh</span></p>
                <p>Base Pairs: <span id="count" class="highlight">0</span></p>
                <p>Status: <span id="fps-status" style="color:#4ade80">Running smoothly</span></p>
                <p style="margin-top:10px; font-size:10px; opacity:0.7;">Left Click: Rotate | Right Click: Pan | Scroll: Zoom</p>
            </div>
            <div id="model-container"></div>
        </div>
        `;
    },

    after: () => {
        const container = document.getElementById('model-container');
        
        // --- 1. SETUP THREE.JS ---
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x000000, 0.002);

        const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 2000);
        camera.position.set(0, 50, 150);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.0;

        // Lighting
        const light = new THREE.PointLight(0xffffff, 1);
        light.position.set(50, 50, 50);
        scene.add(light);
        scene.add(new THREE.AmbientLight(0x404040));

        // --- 2. DATA GENERATION ---
        const BASES = ['A', 'T', 'C', 'G'];
        const COUNT = 10000; // จำนวนคู่เบส
        document.getElementById('count').innerText = new Intl.NumberFormat().format(COUNT);

        const sequenceData = [];
        for(let i=0; i<COUNT; i++) {
            sequenceData.push(BASES[Math.floor(Math.random() * 4)]);
        }

        // --- 3. INSTANCED MESH SETUP ---
        // ใช้เทคนิค InstancedMesh เพื่อประสิทธิภาพสูงสุด (วาด 1 ครั้ง ได้เป็นหมื่นชิ้น)
        const sphereGeo = new THREE.SphereGeometry(0.6, 8, 8); 
        const cylinderGeo = new THREE.CylinderGeometry(0.2, 0.2, 3, 6);
        const material = new THREE.MeshPhongMaterial({ shininess: 100 });

        const backboneMesh = new THREE.InstancedMesh(sphereGeo, material, COUNT * 2);
        const bondMesh = new THREE.InstancedMesh(cylinderGeo, material, COUNT * 2);

        scene.add(backboneMesh);
        scene.add(bondMesh);

        // Color Palette (Neon Style)
        const colors = {
            'A': new THREE.Color(0xFF3333), // Red
            'T': new THREE.Color(0x3333FF), // Blue
            'C': new THREE.Color(0x33FF33), // Green
            'G': new THREE.Color(0xFFFF33)  // Yellow
        };
        const white = new THREE.Color(0xDDDDDD);
        const dummy = new THREE.Object3D(); // Helper object

        // --- 4. LOOP SET POSITIONS (DNA Helix Math) ---
        const radius = 6;
        const heightStep = 0.8;
        const rotStep = 0.3; // ความบิดของเกลียว

        for (let i = 0; i < COUNT; i++) {
            const base = sequenceData[i];
            const pair = (base === 'A' ? 'T' : (base === 'T' ? 'A' : (base === 'C' ? 'G' : 'C')));
            
            // ตำแหน่ง Y เริ่มจากตรงกลางกระจายออกบนล่าง
            const y = (i * heightStep) - (COUNT * heightStep / 2);
            const angle = i * rotStep;

            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;

            // --- A. Backbone (เม็ดกลม) ---
            // Left Strand
            dummy.position.set(x - Math.cos(angle)*3, y, z - Math.sin(angle)*3);
            dummy.rotation.set(0,0,0);
            dummy.scale.set(1,1,1);
            dummy.updateMatrix();
            backboneMesh.setMatrixAt(i * 2, dummy.matrix);
            backboneMesh.setColorAt(i * 2, white);

            // Right Strand
            dummy.position.set(x + Math.cos(angle)*3, y, z + Math.sin(angle)*3);
            dummy.updateMatrix();
            backboneMesh.setMatrixAt(i * 2 + 1, dummy.matrix);
            backboneMesh.setColorAt(i * 2 + 1, white);

            // --- B. Bonds (แท่งเชื่อม) ---
            const objectRotation = -angle;

            // Left Stick (Base color)
            dummy.position.set(0, y, 0); 
            dummy.rotation.set(0, objectRotation, Math.PI / 2); 
            dummy.translateX(-1.5); 
            dummy.scale.set(1,1,1);
            dummy.updateMatrix();
            bondMesh.setMatrixAt(i * 2, dummy.matrix);
            bondMesh.setColorAt(i * 2, colors[base]);

            // Right Stick (Pair color)
            dummy.position.set(0, y, 0);
            dummy.rotation.set(0, objectRotation, Math.PI / 2);
            dummy.translateX(1.5);
            dummy.updateMatrix();
            bondMesh.setMatrixAt(i * 2 + 1, dummy.matrix);
            bondMesh.setColorAt(i * 2 + 1, colors[pair]);
        }

        // สำคัญ: ต้อง update instanceMatrix หลังจาก set ค่าเสร็จ
        backboneMesh.instanceMatrix.needsUpdate = true;
        backboneMesh.instanceColor.needsUpdate = true;
        bondMesh.instanceMatrix.needsUpdate = true;
        bondMesh.instanceColor.needsUpdate = true;

        // --- 5. ANIMATION LOOP ---
        let frameId;
        const animate = () => {
            // Check if component is unmounted (เปลี่ยนหน้าแล้วหยุด render)
            if (!document.getElementById('model-container')) {
                renderer.dispose();
                return;
            }

            frameId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        // --- 6. RESIZE HANDLER ---
        const onResize = () => {
            if (!container) return;
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        };
        window.addEventListener('resize', onResize);
    }
};