import './style.css'

// // รายชื่อยีนและโรค (Database จำลองของเรา)
// const POPULAR_GENES = [
//   { symbol: "BRCA1", name: "Breast Cancer (มะเร็งเต้านม)" },
//   { symbol: "TP53",  name: "Cancer General (ยีนต้านมะเร็ง)" },
//   { symbol: "EGFR",  name: "Lung Cancer (มะเร็งปอด)" },
//   { symbol: "INS",   name: "Diabetes (เบาหวาน)" },
//   { symbol: "ACE2",  name: "COVID-19 Receptor" },
//   { symbol: "APP",   name: "Alzheimer's (อัลไซเมอร์)" },
//   { symbol: "DMD",   name: "Muscular Dystrophy (กล้ามเนื้ออ่อนแรง)" }
// ];

// const fetchBtn = document.querySelector('#fetchBtn');
// const geneInput = document.querySelector('#geneInput');
// const speciesSelect = document.querySelector('#speciesSelect'); // Dropdown เลือกสัตว์
// const resultBox = document.querySelector('#result');
// const loadingText = document.querySelector('#loading');
// const geneDesc = document.querySelector('#geneDesc');
// const seqLength = document.querySelector('#seqLength');
// const seqData = document.querySelector('#seqData');
// const presetContainer = document.querySelector('#preset-container');

// // --- 1. สร้างปุ่ม Preset ---
// function initPresetButtons() {
//     POPULAR_GENES.forEach(gene => {
//         const btn = document.createElement('button');
//         btn.textContent = gene.name;
//         btn.className = 'preset-btn';
//         btn.addEventListener('click', () => {
//             geneInput.value = gene.symbol;
//             fetchGeneData(gene.symbol); // เรียกฟังก์ชันหลัก
//         }); 
//         presetContainer.appendChild(btn);
//     });
// }
// initPresetButtons();

// // --- Helper: หา ID จาก API ---
// async function resolveGeneId(input, species) {
//     if (input.toUpperCase().startsWith('ENS')) return input;
    
//     // ยิง API ไปถาม ID
//     const lookupUrl = `https://rest.ensembl.org/lookup/symbol/${species}/${input}?content-type=application/json`;
//     const response = await fetch(lookupUrl, { headers: { 'Content-Type': 'application/json' } });
//     if (!response.ok) throw new Error(`ไม่พบยีน "${input}" ในเผ่าพันธุ์นี้`);
    
//     const data = await response.json();
//     return data.id;
// }

// // --- Helper: ค้นหาชื่อโรคจาก List ของเรา ---
// function findDiseaseName(symbol) {
//     const found = POPULAR_GENES.find(g => g.symbol.toUpperCase() === symbol.toUpperCase());
//     return found ? found.name : "Custom Search (ค้นหาเอง)";
// }

// // --- 2. ฟังก์ชันหลัก (Main) ---
// async function fetchGeneData(userInput) {
//   resultBox.style.display = 'none';
//   loadingText.style.display = 'block';

//   // ดึงค่า Species (Value และ Text ที่โชว์ใน Dropdown)
//   const speciesValue = speciesSelect.value; 
//   const speciesLabel = speciesSelect.options[speciesSelect.selectedIndex].text; // เช่น "Mouse (หนู)"

//   loadingText.textContent = `⏳ กำลังค้นหา "${userInput}" (${speciesLabel})...`;

//   try {
//     const geneId = await resolveGeneId(userInput, speciesValue);

//     loadingText.textContent = `🧬 เจอ ID: ${geneId} | กำลังดึง Sequence...`;
    
//     const seqUrl = `https://rest.ensembl.org/sequence/id/${geneId}?content-type=application/json;type=genomic`;
//     const response = await fetch(seqUrl, { headers: { 'Content-Type': 'application/json' } });

//     if (!response.ok) throw new Error(`ดึง Sequence ไม่สำเร็จ`);

//     const data = await response.json();

//     // หาชื่อโรคเตรียมไว้
//     const diseaseName = findDiseaseName(userInput);

//     // ✅ ส่งข้อมูลครบชุดไปให้ renderData
//     renderData(data, geneId, userInput, speciesLabel, diseaseName);

//   } catch (error) {
//     alert(`❌ Error: ${error.message}`);
//     console.error(error);
//   } finally {
//     loadingText.style.display = 'none';
//   }
// }

// const saveBtn = document.querySelector('#saveBtn');
// let currentGeneData = null; // ตัวแปรพักข้อมูล เพื่อรอการบันทึก

// // --- 3. ฟังก์ชันแสดงผล (Render) ---
// function renderData(data, id, symbol, speciesText, disease) {
//     resultBox.style.display = 'block';

//     // เก็บข้อมูลลงตัวแปร Global รอไว้
//     currentGeneData = {
//         gene_id: id,
//         symbol: symbol,
//         species: speciesText,
//         disease: disease,
//         sequence: data.seq
//     };
    
//     // ปรับแต่ง HTML ในส่วน Header ของผลลัพธ์
//     geneDesc.innerHTML = `
//         <div style="border-bottom: 1px solid #444; padding-bottom: 10px; margin-bottom: 10px;">
//             <h2 style="margin: 0; color: #646cff;">${symbol.toUpperCase()}</h2>
//             <p style="margin: 5px 0;"><strong>Disease/Role:</strong> ${disease}</p>
//             <p style="margin: 5px 0;"><strong>Species:</strong> ${speciesText}</p>
//             <p style="margin: 5px 0; font-size: 0.9em; color: #888;">
//                 <strong>Gene ID:</strong> ${id} <br>
//                 <strong>Ref:</strong> ${data.desc}
//             </p>
//         </div>
//     `;

//     seqLength.textContent = new Intl.NumberFormat().format(data.seq.length);
//     seqData.value = data.seq;
// }

// fetchBtn.addEventListener('click', () => {
//     const input = geneInput.value.trim();
//     if (input) fetchGeneData(input);
// });

// // ผูก Event ปุ่ม Save
// saveBtn.addEventListener('click', async () => {
//     if (!currentGeneData) return;

//     saveBtn.textContent = "⏳ กำลังบันทึก...";
    
//     try {
//         // ยิงไปหา Node.js Server ของเรา (Port 3000)
//         const response = await fetch('http://localhost:3000/api/save-gene', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(currentGeneData)
//         });

//         const result = await response.json();

//         if (result.success) {
//             alert(`✅ บันทึก ${currentGeneData.symbol} เรียบร้อย!`);
//             saveBtn.textContent = "💾 บันทึกลง Database";
//         } else {
//             throw new Error(result.error);
//         }

//     } catch (error) {
//         alert(`❌ บันทึกไม่สำเร็จ: ${error.message}`);
//         saveBtn.textContent = "💾 ลองใหม่อีกครั้ง";
//     }
// });

// src/main.js
import { Home } from './pages/Home.js';
import { Simulators } from './pages/Simulators.js';
import { ModelsGenes } from './pages/ModelsGenes.js';

// --- Components (Sidebar) ---
const Sidebar = () => {
    const path = window.location.pathname;
    
    // Icon SVG Helper
    const icon = (d) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    
    const menu = [
        { name: 'Home', link: '/', svg: icon('M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z') },
        { name: 'Simulators', link: '/simulators', svg: icon('M22 12h-4l-3 9L9 3l-3 9H2') },
        { name: 'Models Genes', link: '/models', svg: icon('M21 12c0 1.66-4 3-9 3s-9-1.34-9-3') }
    ];

    const linksHtml = menu.map(item => {
        const active = path === item.link ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white';
        return `
            <a href="${item.link}" data-link class="flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${active}">
                ${item.svg}
                <span class="font-medium">${item.name}</span>
            </a>
        `;
    }).join('');

    return `
        <aside class="w-64 bg-slate-900 text-white h-screen sticky top-0 left-0 flex flex-col shadow-xl z-20 hidden md:flex">
            <div class="p-6 border-b border-slate-700 flex items-center gap-3">
                <div class="bg-blue-600 p-2 rounded-lg text-white">
                    ${icon('M2 12h20M2 12l5-5m-5 5l5 5')} <!-- Logo icon placeholder -->
                </div>
                <div>
                    <h1 class="text-xl font-bold tracking-wider">BIO-GENES</h1>
                    <p class="text-xs text-slate-400">Genomic Explorer</p>
                </div>
            </div>
            <nav class="flex-1 p-4 space-y-2">
                ${linksHtml}
            </nav>
            <div class="p-4 border-t border-slate-700 text-xs text-center text-slate-500">
                v1.0.0 Alpha
            </div>
        </aside>
    `;
};

// --- Mock Pages (หน้าอื่นๆ ที่ยังไม่ได้ทำ) ---
const PlaceholderPage = (title) => ({
    render: () => `<div class="p-10"><h1 class="text-2xl font-bold text-slate-400">🚧 ${title} Under Construction</h1></div>`,
    after: () => {}
});

// --- Routes Configuration ---
const routes = {
    '/': Home,
    '/simulators': Simulators,
    '/models': ModelsGenes
};

// --- Router Engine ---
const router = async () => {
    const app = document.getElementById('app');
    const path = window.location.pathname;
    
    // 1. เลือก Page Component (ถ้าไม่เจอให้ไป Home)
    const page = routes[path] || routes['/'];
    
    // 2. Render HTML (Layout = Sidebar + Content)
    app.innerHTML = `
        ${Sidebar()}
        <main class="flex-1 min-w-0 overflow-auto bg-slate-50 min-h-screen">
            ${page.render()}
        </main>
    `;

    // 3. Run Logic (Event Listeners etc.)
    if (page.after) await page.after();
};

// --- Event Handling ---

// 1. Handle Navigation (Click Link -> Change URL -> Router)
document.addEventListener('click', e => {
    const link = e.target.closest('[data-link]');
    if (link) {
        e.preventDefault();
        history.pushState(null, null, link.href);
        router();
    }
});

// 2. Handle Browser Back/Forward
window.addEventListener('popstate', router);

// 3. Initial Load
document.addEventListener('DOMContentLoaded', router);
