// src/pages/Home.js

// ฐานข้อมูลจำลองสำหรับ Preset (เหมือนเดิม)
const POPULAR_GENES = [
  { symbol: "BCO1",    name: "Beta-Carotene Converter (เปลี่ยนเป็น Vit A)" },
  { symbol: "BCO2",    name: "Carotene Cleavage (ย่อยสลายแคโรทีน)" },
  { symbol: "SCARB1",  name: "Carotene Transporter (ตัวรับดูดซึม)" },
  { symbol: "ISX",     name: "Absorption Regulator (คุมการดูดซึม)" },
  { symbol: "BRCA1",   name: "Breast Cancer (มะเร็งเต้านม)" },
  { symbol: "TP53",    name: "Cancer General (ยีนต้านมะเร็ง)" },
  { symbol: "EGFR",    name: "Lung Cancer (มะเร็งปอด)" },
  { symbol: "INS",     name: "Diabetes (เบาหวาน)" }
];

export const Home = {
    render: () => {
        return `
        <div class="py-12 px-6 md:px-32 max-w-7xl mx-auto animate-in fade-in">
            <header class="text-center mb-12">
                <h1 class="text-5xl font-bold mb-4 flex items-center justify-center gap-3 text-white">
                    <span class="filter drop-shadow-lg">🧬</span> DNA Sequence Fetcher
                </h1>
                <p class="text-gray-400 text-lg">Search and retrieve gene sequences from Ensembl database.</p>
            </header>

            <div class="flex justify-center mb-10">
                <div class="flex flex-col md:flex-row gap-3 w-full max-w-4xl">
                    <select id="speciesSelect" class="flex-1 min-w-[180px] h-12">
                        <option value="" disabled selected>⏳ Loading Species...</option>
                    </select>

                    <input type="text" id="geneInput" placeholder="Enter Gene Symbol (e.g. BCO1)" 
                           class="flex-[2] min-w-[200px] h-12" />

                    <button id="fetchBtn" type="button" class="btn-primary min-w-[120px] h-12 text-lg shadow-lg hover:shadow-indigo-500/50 transition-shadow">
                        🔍 ค้นหา
                    </button>
                </div>
            </div>

            <div class="text-center mb-6">
                <p class="text-gray-400 text-sm tracking-wide uppercase">หรือเลือกยีนตัวอย่าง:</p>
            </div>

            <div id="preset-container" class="preset-box mb-12 px-4"></div>

            <div id="loading" style="display: none;" class="text-center mb-8">
                <div class="inline-flex items-center gap-2 px-6 py-3 bg-[#242424] rounded-full text-blue-400 font-medium shadow-md border border-[#333]">
                    <div class="loader"></div> กำลังเชื่อมต่อฐานข้อมูล...
                </div>
            </div>

            <div id="result" class="card fade-in" style="display: none;">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-6 border-b border-[#444] gap-4">
                    <div>
                        <div class="flex items-baseline gap-3">
                            <h2 id="resultSymbol" class="text-4xl font-bold text-[#646cff] mb-1 drop-shadow-md"></h2>
                            <span id="resultId" class="text-sm font-mono text-gray-500 bg-[#1a1a1a] px-2 py-1 rounded"></span>
                        </div>
                        <p id="resultDisease" class="text-gray-300 text-lg mt-1 font-medium"></p>
                    </div>
                    <button id="saveBtn" class="btn-primary bg-emerald-600 hover:bg-emerald-500 shadow-lg hover:shadow-emerald-500/30">
                        💾 บันทึกลง Database
                    </button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-sm">
                    <div class="bg-[#1a1a1a] p-4 rounded-lg border border-[#333]">
                        <p class="mb-2"><strong class="text-gray-400 uppercase text-xs tracking-wider">Species Info</strong></p>
                        <!-- [UPDATED] แสดง Assembly Name ด้วย -->
                        <p class="text-lg text-white font-medium"><span id="resultSpecies"></span></p>
                        <p class="text-xs text-gray-500 mt-1">Assembly: <span id="resultAssembly" class="text-emerald-400"></span></p>
                    </div>
                    <div class="bg-[#1a1a1a] p-4 rounded-lg border border-[#333]">
                         <div class="flex justify-between">
                            <div>
                                <p class="mb-2"><strong class="text-gray-400 uppercase text-xs tracking-wider">Location</strong></p>
                                <p id="resultLocation" class="text-white font-mono text-xs"></p>
                            </div>
                            <div class="text-right">
                                <p class="mb-2"><strong class="text-gray-400 uppercase text-xs tracking-wider">Length</strong></p>
                                <p class="text-white"><span id="seqLength" class="font-mono text-emerald-400"></span> bp</p>
                            </div>
                         </div>
                    </div>
                </div>

                <div>
                    <div class="flex justify-between items-end mb-2">
                        <p class="text-gray-400 font-semibold text-sm">Sequence Preview</p>
                        <span class="text-xs text-gray-600">Scroll to view full sequence</span>
                    </div>
                    <textarea id="seqData" class="dna-sequence-box shadow-inner" readonly spellcheck="false"></textarea>
                </div>
            </div>
        </div>
        `;
    },

    after: async () => {
        // Selectors
        const fetchBtn = document.getElementById('fetchBtn');
        const saveBtn = document.getElementById('saveBtn');
        const geneInput = document.getElementById('geneInput');
        const speciesSelect = document.getElementById('speciesSelect');
        const resultBox = document.getElementById('result');
        const loadingText = document.getElementById('loading');
        const presetContainer = document.getElementById('preset-container');

        // Result Elements
        const resultSymbol = document.getElementById('resultSymbol');
        const resultDisease = document.getElementById('resultDisease');
        const resultSpecies = document.getElementById('resultSpecies');
        const resultAssembly = document.getElementById('resultAssembly'); // [NEW]
        const resultLocation = document.getElementById('resultLocation');
        const resultId = document.getElementById('resultId');
        const seqLengthEl = document.getElementById('seqLength');
        const seqDataEl = document.getElementById('seqData');

        let currentGeneData = null;
        let speciesMap = {}; // [NEW] เก็บข้อมูล Species ทั้งหมด (TaxonID, Name)

        // --- 1. Init Preset Buttons ---
        presetContainer.innerHTML = '';
        POPULAR_GENES.forEach(gene => {
            const btn = document.createElement('button');
            btn.textContent = gene.symbol;
            btn.title = gene.name;
            btn.className = 'preset-btn px-4 py-2 text-base'; 
            btn.addEventListener('click', () => {
                geneInput.value = gene.symbol;
                if(!speciesSelect.value && speciesSelect.querySelector('option[value="homo_sapiens"]')) {
                     speciesSelect.value = "homo_sapiens";
                }
                fetchGeneData();
            });
            presetContainer.appendChild(btn);
        });

        // --- Helper: Find Disease ---
        const findDiseaseName = (symbol) => {
            const found = POPULAR_GENES.find(g => g.symbol.toUpperCase() === symbol.toUpperCase());
            return found ? found.name : "Custom Search";
        };

        // --- 2. Load Species ---
        const loadSpeciesList = async () => {
            try {
                const response = await fetch('http://localhost:3000/api/species/list');
                const result = await response.json();
                
                if(result.success && result.data.length > 0){
                    speciesSelect.innerHTML = '<option value="">-- Select Species --</option>';
                    
                    result.data.forEach(species => {
                        // [NEW] เก็บข้อมูลลง Map เพื่อใช้ตอน Save
                        speciesMap[species.value] = species; 

                        const option = document.createElement('option');
                        option.value = species.value;
                        option.textContent = `${species.label} (${species.common})`; 
                        speciesSelect.appendChild(option);
                    });
                    
                    if (speciesSelect.querySelector('option[value="homo_sapiens"]')) {
                        speciesSelect.value = "homo_sapiens";
                    }
                } else {
                    speciesSelect.innerHTML = '<option value="">❌ No Data</option>';
                }
            } catch (error) {
                console.error("Failed to load species:", error);
                speciesSelect.innerHTML = '<option value="">❌ Server Error</option>';
            }
        };
        await loadSpeciesList();

        // --- 3. Fetch Data ---
        const fetchGeneData = async () => {
            const input = geneInput.value.trim();
            const speciesKey = speciesSelect.value; // e.g. "homo_sapiens"
            
            // ดึงข้อมูล Species เพิ่มเติมจาก Map ที่เราเก็บไว้
            const speciesInfo = speciesMap[speciesKey] || {}; 
            const speciesLabel = speciesInfo.label || speciesKey;

            if (!speciesKey) { alert("Please select a species."); return; }
            if (!input) { alert("Please enter a gene symbol."); return; }

            resultBox.style.display = 'none';
            loadingText.style.display = 'block';

            try {
                let geneId = input;
                let symbolDisplay = input.toUpperCase();
                let locationStr = "Unknown";
                let assemblyName = "Unknown"; // [NEW]

                // Resolve Symbol to ID
                if (!input.toUpperCase().startsWith('ENS')) {
                    const lookupRes = await fetch(`https://rest.ensembl.org/lookup/symbol/${speciesKey}/${input}?content-type=application/json`);
                    if (!lookupRes.ok) throw new Error(`Gene "${input}" not found.`);
                    
                    const lookupData = await lookupRes.json();
                    geneId = lookupData.id;
                    symbolDisplay = lookupData.display_name || input.toUpperCase();
                    locationStr = `${lookupData.seq_region_name}:${lookupData.start}-${lookupData.end}`;
                    assemblyName = lookupData.assembly_name; // [NEW] ได้มาจาก API Lookup
                }

                // Fetch Sequence
                const seqRes = await fetch(`https://rest.ensembl.org/sequence/id/${geneId}?content-type=application/json`);
                if (!seqRes.ok) throw new Error("Sequence not found.");
                const seqData = await seqRes.json();

                const diseaseName = findDiseaseName(symbolDisplay);

                // [UPDATED] เตรียมข้อมูลครบถ้วนสำหรับตาราง species_info
                currentGeneData = {
                    // Gene Data
                    gene_id: geneId,
                    symbol: symbolDisplay,
                    species: speciesKey,
                    disease: diseaseName,
                    // location: locationStr,
                    sequence: seqData.seq,
                    length: seqData.seq.length,
                    
                    // Species Info Data (สำหรับตาราง species_info)
                    production_name: speciesKey,             // e.g. homo_sapiens
                    display_name: speciesInfo.label,         // e.g. Human
                    scientific_name: speciesInfo.label,      // (Ensembl Simple List ไม่ได้ส่ง Scientific มา ให้ใช้ Label แทนไปก่อน หรือจะแปลงจาก value)
                    taxon_id: speciesInfo.taxon_id,          // e.g. 9606
                    assembly_name: assemblyName,             // e.g. GRCh38
                    
                    // UI Display
                    location: locationStr
                };

                // Update UI
                resultSymbol.textContent = currentGeneData.symbol;
                resultDisease.textContent = currentGeneData.disease;
                resultSpecies.textContent = `${currentGeneData.display_name} (${currentGeneData.production_name})`;
                resultAssembly.textContent = currentGeneData.assembly_name;
                resultLocation.textContent = currentGeneData.location;
                resultId.textContent = currentGeneData.id;
                seqLengthEl.textContent = new Intl.NumberFormat().format(currentGeneData.length);
                seqDataEl.value = currentGeneData.sequence;

                resultBox.style.display = 'block';

            } catch (error) {
                alert(`Error: ${error.message}`);
            } finally {
                loadingText.style.display = 'none';
            }
        };

        // --- 4. Save Data ---
        const saveGeneToDb = async () => {
            if (!currentGeneData) return;
            saveBtn.textContent = "⏳ Saving...";
            saveBtn.disabled = true;

            try {
                // ส่งข้อมูลทั้งหมดไป Backend
                const response = await fetch('http://localhost:3000/api/genes/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(currentGeneData)
                });
                const result = await response.json();
                
                if (result.success) {
                    alert("✅ Saved successfully to both Species & Genes tables!");
                } else {
                    alert(`❌ Save failed: ${result.error}`);
                }
            } catch (error) {
                alert("❌ Server Connection Error");
                console.error(error);
            } finally {
                saveBtn.textContent = "💾 บันทึกลง Database";
                saveBtn.disabled = false;
            }
        };

        fetchBtn.addEventListener('click', fetchGeneData);
        saveBtn.addEventListener('click', saveGeneToDb);
        geneInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') fetchGeneData(); });
    }
};