const API_BASE = '/api/teleport';

// UI Elements
const modeSelect = document.getElementById('mode-select');
const btnRun = document.getElementById('btn-run');
const btnReset = document.getElementById('btn-reset');
const statusIndicator = document.getElementById('status-indicator');
const resultsContent = document.getElementById('results-content');
const eduTitle = document.getElementById('edu-mode-title');
const eduContent = document.getElementById('edu-content');
const numQubitsSlider = document.getElementById('num-qubits');
const numQubitsVal = document.getElementById('num-qubits-val');

// Handle Noise Slider
const noiseSlider = document.getElementById('noise-level');
const noiseVal = document.getElementById('noise-level-val');
if (noiseSlider && noiseVal) {
    noiseSlider.addEventListener('input', () => {
        noiseVal.innerText = noiseSlider.value + '%';
        // Add a glitch effect preview if noise > 0
        if (noiseSlider.value > 0) {
            noiseVal.style.textShadow = `0 0 ${noiseSlider.value / 10}px #ff5555`;
        } else {
            noiseVal.style.textShadow = 'none';
        }
    });
}

// Educational Content Dictionary
const eduData = {
    basic: {
        title: "Basic Single-Qubit Teleportation",
        text: "<p>Quantum teleportation transmits quantum information using classical communication and quantum entanglement.</p><ul class='steps-list'><li><strong>Step 1: Entanglement.</strong> Alice and Bob share a Bell pair.</li><li><strong>Step 2: Measurement.</strong> Alice measures her unknown qubit and her half of the Bell pair.</li><li><strong>Step 3: Communication.</strong> Alice sends her 2 classical bits to Bob.</li><li><strong>Step 4: Reconstruction.</strong> Bob applies conditional X/Z gates to recover the state.</li></ul>"
    },
    multi: {
        title: "Multi-Qubit Teleportation",
        text: "<p>Teleporting multiple qubits requires a dedicated entangled pair and 2 classical bits of communication for <em>each</em> qubit teleported.</p><ul class='steps-list'><li><strong>Parallel Execution:</strong> We create N entangled pairs.</li><li><strong>State Transfer:</strong> We apply the protocol N times.</li><li><strong>Result:</strong> The entire N-qubit quantum register is reconstructed at the destination.</li></ul>"
    },
    communication: {
        title: "Quantum Communication",
        text: "<p>We can encode classical information (like text) into quantum states and teleport them.</p><ul class='steps-list'><li><strong>Encoding:</strong> Text is converted to binary.</li><li><strong>Mapping:</strong> '0' becomes |0⟩ and '1' becomes |1⟩.</li><li><strong>Teleportation:</strong> Each qubit is teleported to the receiver.</li><li><strong>Decoding:</strong> The receiver measures the qubits and converts binary back to text.</li></ul>"
    },
    network: {
        title: "Quantum Network Routing",
        text: "<p>In a quantum network, Alice might not share entanglement directly with Bob. She can use a Quantum Router.</p><ul class='steps-list'><li><strong>Entanglement Swapping:</strong> The router shares one pair with Alice and one with Bob.</li><li><strong>Measurement:</strong> The router performs a Bell measurement on its two qubits.</li><li><strong>Result:</strong> Alice and Bob become entangled without ever interacting!</li></ul>"
    },
    entanglement: {
        title: "Entanglement Visualization",
        text: "<p>Entanglement is the core resource of teleportation. A Bell state is maximally entangled.</p><ul class='steps-list'><li><strong>Superposition & Correlation:</strong> Measuring one qubit instantaneously determines the state of the other.</li><li><strong>Basis:</strong> We demonstrate the 4 Bell states (Φ⁺, Φ⁻, Ψ⁺, Ψ⁻).</li></ul>"
    }
};

// Mode Switching Logic
modeSelect.addEventListener('change', (e) => {
    const mode = e.target.value;
    
    // Update settings visibility
    document.querySelectorAll('.mode-settings').forEach(el => el.classList.remove('active'));
    document.getElementById(`${mode}-settings`)?.classList.add('active');
    
    // Update education panel
    if (eduData[mode]) {
        eduTitle.innerText = eduData[mode].title;
        eduContent.innerHTML = eduData[mode].text;
    }
    
    // Update math panel
    const mathContent = document.getElementById('math-content');
    if (mathContent && mathData[mode]) {
        mathContent.innerHTML = mathData[mode];
    }
    
    resetVisualization();
});

// Initialize on load
modeSelect.dispatchEvent(new Event('change'));

numQubitsSlider.addEventListener('input', (e) => {
    numQubitsVal.innerText = e.target.value;
});

// Run Simulation
btnRun.addEventListener('click', async () => {
    const mode = modeSelect.value;
    statusIndicator.innerText = "Simulating Quantum Circuit...";
    statusIndicator.classList.add('loading');
    btnRun.disabled = true;
    
    try {
        let endpoint = `${API_BASE}/${mode}`;
        let payload = {};
        
        if (mode === 'basic') {
            payload = { initial_state: document.getElementById('initial-state').value };
        } else if (mode === 'multi') {
            payload = { num_qubits: parseInt(numQubitsSlider.value) };
        } else if (mode === 'communication') {
            payload = { message: document.getElementById('comm-message').value };
        } else if (mode === 'entanglement') {
            payload = { state: document.getElementById('bell-state').value };
        } else if (mode === 'qkd') {
            payload = { 
                num_bits: parseInt(document.getElementById('qkd-num-bits').value),
                eavesdropper: document.getElementById('qkd-eve').checked
            };
        }
        
        // Inject global noise parameter
        if (noiseSlider) {
            payload.noise_level = parseInt(noiseSlider.value);
        }
        
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        
        if (data.error) throw new Error(data.error);
        
        displayResults(data);
        animateTeleportation(mode, data);
        
        statusIndicator.innerText = "Simulation Complete.";
    } catch (err) {
        statusIndicator.innerText = `Error: ${err.message}`;
        resultsContent.innerHTML = `<p style="color: red;">${err.message}</p>`;
    } finally {
        statusIndicator.classList.remove('loading');
        btnRun.disabled = false;
    }
});

btnReset.addEventListener('click', () => {
    resetVisualization();
    resultsContent.innerHTML = "<p>Run a simulation to see the results here.</p>";
    statusIndicator.innerText = "Ready to simulate.";
});

function displayResults(data) {
    let html = '';
    let delay = 0;
    for (const [key, value] of Object.entries(data)) {
        if (key === 'circuit_diagram') continue; 
        
        let displayValue = '';
        if (key === 'probabilities' && typeof value === 'object') {
            displayValue = '<div class="prob-container">';
            for(const [state, prob] of Object.entries(value)) {
                const pct = (prob * 100).toFixed(1);
                displayValue += `
                    <div class="prob-row">
                        <span class="prob-label">|${state}⟩</span>
                        <div class="prob-bar-bg">
                            <div class="prob-bar-fill" style="width: ${pct}%;"></div>
                        </div>
                        <span class="prob-pct">${pct}%</span>
                    </div>`;
            }
            displayValue += '</div>';
        } else if (typeof value === 'object') {
            displayValue = `<pre>${JSON.stringify(value, null, 2)}</pre>`;
        } else {
            if (typeof value === 'boolean') {
                const color = value ? '#00ffcc' : '#ff5555';
                displayValue = `<span style="color:${color}; font-weight:bold; text-shadow: 0 0 5px ${color};">${value.toString().toUpperCase()}</span>`;
            } else {
                displayValue = value;
            }
        }
        
        html += `<div class="result-card" style="animation-delay: ${delay}s">
                    <div class="result-key">${key.replace(/_/g, ' ').toUpperCase()}</div>
                    <div class="result-val">${displayValue}</div>
                 </div>`;
        delay += 0.1;
    }
    resultsContent.innerHTML = html;
}

// Canvas & Animation Logic
const canvas = document.getElementById('quantum-canvas');
const ctx = canvas.getContext('2d');
const particlesContainer = document.getElementById('particles');
const nodeAlice = document.getElementById('node-alice');
const nodeBob = document.getElementById('node-bob');
const nodeRouter = document.getElementById('node-router');

// --- Zoom Controls ---
let currentZoom = 1;
const zoomWrapper = document.getElementById('zoom-wrapper');

function applyZoom() {
    if (zoomWrapper) {
        zoomWrapper.style.zoom = currentZoom;
        // Fallback for browsers that prefer transform scale
        if (navigator.userAgent.toLowerCase().indexOf('firefox') > -1) {
            zoomWrapper.style.transform = `scale(${currentZoom})`;
            zoomWrapper.style.minWidth = `${100 / currentZoom}%`;
            zoomWrapper.style.minHeight = `${100 / currentZoom}%`;
        }
    }
}

document.getElementById('zoom-in').addEventListener('click', () => {
    currentZoom = Math.min(currentZoom + 0.2, 3); // Max zoom 3x
    applyZoom();
});

document.getElementById('zoom-out').addEventListener('click', () => {
    currentZoom = Math.max(currentZoom - 0.2, 0.4); // Min zoom 0.4x
    applyZoom();
});

document.getElementById('zoom-reset').addEventListener('click', () => {
    currentZoom = 1;
    applyZoom();
});

// Mouse wheel zoom support via Ctrl+Scroll
const visualizerContainer = document.querySelector('.visualizer-container');
if (visualizerContainer) {
    visualizerContainer.addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.deltaY < 0) {
                currentZoom = Math.min(currentZoom + 0.1, 3);
            } else {
                currentZoom = Math.max(currentZoom - 0.1, 0.4);
            }
            applyZoom();
        }
    }, { passive: false });
}

function resizeCanvas() {
    const parent = canvas.parentElement;
    // Ensure the canvas is ALWAYS at least 800x400 to fit the full circuit, 
    // or larger if the container has more space.
    const newWidth = Math.max(800, parent.clientWidth);
    const newHeight = Math.max(400, parent.clientHeight);
    
    canvas.width = newWidth;
    canvas.height = newHeight;
    
    // Ensure the overlay perfectly matches the scrollable canvas area
    const overlay = document.getElementById('animation-overlay');
    if (overlay) {
        overlay.style.width = newWidth + 'px';
        overlay.style.height = newHeight + 'px';
    }
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function resetVisualization() {
    // Temporarily reset canvas and overlay to min sizes so the parent container can shrink back down naturally
    canvas.width = 800;
    canvas.height = 400;
    const overlay = document.getElementById('animation-overlay');
    if (overlay) {
        overlay.style.width = '800px';
        overlay.style.height = '400px';
    }
    
    // Now recalculate the proper dimensions based on the unstretched parent
    resizeCanvas();
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particlesContainer.innerHTML = '';
    nodeAlice.style.display = 'none';
    nodeBob.style.display = 'none';
    nodeBob.innerText = "Bob (Receiver)";
    nodeBob.style.background = "";
    nodeBob.style.color = "";
    nodeBob.style.transform = "";
    nodeBob.style.transition = "";
    nodeRouter.style.display = 'none';
    const nodeEve = document.getElementById('node-eve');
    if (nodeEve) nodeEve.style.display = 'none';
    
    const asciiContainer = document.getElementById('circuit-ascii');
    if (asciiContainer) asciiContainer.innerText = '';
}

async function animateTeleportation(mode, data) {
    resetVisualization();
    
    if (mode === 'network') {
        nodeRouter.style.display = 'block';
    }
    
    // For communication, let's show the nodes to visualize the message passing
    if (mode === 'communication') {
        nodeAlice.style.display = 'block';
        nodeBob.style.display = 'block';
        
        let binaryStr = data.binary_encoded || "01010101";
        if (binaryStr.length > 20) binaryStr = binaryStr.substring(0, 20) + "...";
        
        const chars = binaryStr.split('');
        
        chars.forEach((char, index) => {
            setTimeout(() => {
                const el = document.createElement('div');
                el.className = 'floating-bit';
                el.innerText = char;
                
                // Start exactly at Alice's CSS position
                el.style.left = '40px'; // Alice is at left: 20px
                el.style.top = '40px';  // Alice is at top: 20px
                particlesContainer.appendChild(el);
                
                // Force reflow for animation to trigger
                void el.offsetWidth;
                
                // End exactly at Bob's CSS position using calc
                el.style.left = 'calc(100% - 80px)'; // Bob is at right: 20px
                el.style.top = 'calc(100% - 40px)';  // Bob is at bottom: 20px
                
                setTimeout(() => el.remove(), 1500);
            }, index * 150);
        });
        
        // Transform the Bob node into the received message exactly when the last bit arrives
        setTimeout(() => {
            nodeBob.innerText = "Received: " + data.received_message;
            nodeBob.style.transition = "all 0.5s ease-out";
            nodeBob.style.background = "rgba(0, 255, 204, 0.2)";
            nodeBob.style.color = "#00ffcc";
            nodeBob.style.transform = "scale(1.1)";
        }, chars.length * 150 + 1500);
    }
    
    document.getElementById('circuit-ascii').style.display = 'none';
    
    if (mode === 'communication' || mode === 'qkd') {
        document.getElementById('quantum-canvas').style.display = 'none';
        return; // Handled dynamically above without canvas
    }
    
    document.getElementById('quantum-canvas').style.display = 'block';
    resizeCanvas();
    
    if (mode === 'basic') await animBasic(data);
    else if (mode === 'multi') await animMulti(data);
    else if (mode === 'entanglement') await animEntanglement(data);
    else if (mode === 'network') await animNetwork(data);
    else if (mode === 'qkd') await animQKD(data);
}

// --- Canvas Drawing Utilities ---
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function drawLine(ctx, x1, y1, x2, y2, color='#e0e0ff', dashed=false) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    if (dashed) ctx.setLineDash([5, 5]);
    else ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
}

async function drawGate(ctx, x, y, label, color="#00ffcc") {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.strokeStyle = color;
    ctx.fillRect(x - 20, y - 20, 40, 40);
    ctx.strokeRect(x - 20, y - 20, 40, 40);
    ctx.fillStyle = color;
    ctx.font = '16px Orbitron';
    ctx.fillText(label, x - 6, y + 6);
}

async function drawCX(ctx, x, cy, ty) {
    ctx.strokeStyle = "#aa00ff";
    ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x, ty); ctx.stroke();
    ctx.fillStyle = "#aa00ff";
    ctx.beginPath(); ctx.arc(x, cy, 5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, ty, 10, 0, Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x-10, ty); ctx.lineTo(x+10, ty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, ty-10); ctx.lineTo(x, ty+10); ctx.stroke();
}

async function drawMeasure(ctx, x, y) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.strokeStyle = '#ffcc00';
    ctx.fillRect(x - 20, y - 20, 40, 40);
    ctx.strokeRect(x - 20, y - 20, 40, 40);
    ctx.beginPath(); ctx.arc(x, y + 5, 12, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.lineTo(x + 10, y - 5); ctx.stroke();
    ctx.fillStyle = '#ffcc00'; ctx.fillText("M", x - 6, y - 25);
}

function runParticle(sx, sy, ex, ey, type, duration=1000) {
    return new Promise(resolve => {
        const p = document.createElement('div');
        p.className = type;
        p.style.left = sx + 'px';
        p.style.top = sy + 'px';
        p.style.transition = `all ${duration}ms linear`;
        particlesContainer.appendChild(p);
        
        void p.offsetWidth;
        p.style.left = ex + 'px';
        p.style.top = ey + 'px';
        
        setTimeout(() => { p.remove(); resolve(); }, duration);
    });
}

// --- Mode Animations ---
async function animBasic(data) {
    const startX = 30, endX = canvas.width - 20 > 700 ? canvas.width - 20 : 700;
    const q0y = 80, q1y = 160, q2y = 240;
    ctx.font = '14px Orbitron'; ctx.fillStyle = '#e0e0ff';
    ctx.fillText("Q0 (Alice)  |"+(data.initial_state||'0')+"⟩", 10, q0y - 15);
    ctx.fillText("Q1 (Entang) |0⟩", 10, q1y - 15);
    ctx.fillText("Q2 (Bob)    |0⟩", 10, q2y - 15);
    
    await drawLine(ctx, startX, q0y, endX, q0y); await sleep(200);
    await drawLine(ctx, startX, q1y, endX, q1y); await sleep(200);
    await drawLine(ctx, startX, q2y, endX, q2y); await sleep(400);
    
    const initState = data.initial_state || "0";
    if (initState === "1") {
        await drawGate(ctx, 80, q0y, "X", "#ff5555"); await sleep(200);
    } else if (initState === "+") {
        await drawGate(ctx, 80, q0y, "H", "#ff5555"); await sleep(200);
    } else if (initState === "-") {
        await drawGate(ctx, 80, q0y, "X", "#ff5555"); await sleep(150);
        await drawGate(ctx, 130, q0y, "H", "#ff5555"); await sleep(150);
    }
    
    await drawGate(ctx, 180, q1y, "H"); await sleep(300);
    await drawCX(ctx, 230, q1y, q2y); await sleep(400);
    
    await drawCX(ctx, 300, q0y, q1y); await sleep(300);
    await drawGate(ctx, 360, q0y, "H"); await sleep(300);
    await drawMeasure(ctx, 420, q0y); await sleep(200);
    await drawMeasure(ctx, 420, q1y); await sleep(400);
    
    await drawLine(ctx, 420, q1y+20, 420, q2y, '#ffcc00', true);
    await drawLine(ctx, 420, q2y, 480, q2y, '#ffcc00', true); await sleep(200);
    await drawGate(ctx, 480, q2y, "X", "#aa00ff"); await sleep(300);
    
    await drawLine(ctx, 420, q0y+20, 540, q0y, '#ffcc00', true);
    await drawLine(ctx, 540, q0y, 540, q2y, '#ffcc00', true); await sleep(200);
    await drawGate(ctx, 540, q2y, "Z", "#aa00ff"); await sleep(400);
    
    ctx.fillStyle = '#00ffcc';
    ctx.fillText("Output: |"+(data.initial_state||'0')+"⟩", 600, q2y - 15);
    
    await runParticle(startX, q0y, 300, q0y, 'qubit-particle', 800);
    await runParticle(300, q0y, 300, q1y, 'qubit-particle', 300);
    await runParticle(300, q1y, 420, q1y, 'qubit-particle', 500);
    
    let p1 = runParticle(420, q1y, 480, q2y, 'classical-bit', 600);
    let p2 = runParticle(420, q0y, 540, q2y, 'classical-bit', 800);
    await Promise.all([p1, p2]);
    
    await runParticle(540, q2y, endX, q2y, 'qubit-particle', 500);
}

async function animMulti(data) {
    const startX = 50, endX = canvas.width - 20 > 550 ? canvas.width - 20 : 550;
    const numQubits = data.num_qubits || 2;
    const numLines = numQubits * 3;
    const yOffsets = [];
    
    for (let i = 0; i < numLines; i++) {
        yOffsets.push(40 + i * 40);
    }
    
    const reqHeight = numLines * 40 + 50;
    if (reqHeight > canvas.height) {
        canvas.height = reqHeight;
        const overlay = document.getElementById('animation-overlay');
        if (overlay) overlay.style.height = reqHeight + 'px';
    }
    
    ctx.font = '12px Orbitron'; ctx.fillStyle = '#e0e0ff';
    
    for(let i=0; i<numLines; i++) {
        ctx.fillText(`Q${i}`, 10, yOffsets[i]+5);
        await drawLine(ctx, startX, yOffsets[i], endX, yOffsets[i]);
        await sleep(50);
    }
    await sleep(200);
    
    for(let i=0; i<numQubits; i++) {
        await drawGate(ctx, 100, yOffsets[i*3+1], "H");
        await drawCX(ctx, 150, yOffsets[i*3+1], yOffsets[i*3+2]);
        await sleep(100);
    }
    
    for(let i=0; i<numQubits; i++) {
        await drawCX(ctx, 220, yOffsets[i*3], yOffsets[i*3+1]);
        await drawGate(ctx, 270, yOffsets[i*3], "H");
        await drawMeasure(ctx, 330, yOffsets[i*3]);
        await drawMeasure(ctx, 330, yOffsets[i*3+1]);
        await sleep(100);
    }
    
    let proms = [];
    for(let i=0; i<numQubits; i++) proms.push(runParticle(startX, yOffsets[i*3], 220, yOffsets[i*3], 'qubit-particle', 800));
    await Promise.all(proms);
    
    proms = [];
    for(let i=0; i<numQubits; i++) proms.push(runParticle(220, yOffsets[i*3], 220, yOffsets[i*3+1], 'qubit-particle', 300));
    await Promise.all(proms);
    
    proms = [];
    for(let i=0; i<numQubits; i++) proms.push(runParticle(220, yOffsets[i*3+1], 330, yOffsets[i*3+1], 'qubit-particle', 500));
    await Promise.all(proms);
    
    proms = [];
    for(let i=0; i<numQubits; i++) proms.push(runParticle(330, yOffsets[i*3+1], 400, yOffsets[i*3+2], 'classical-bit', 600));
    await Promise.all(proms);
    
    for(let i=0; i<numQubits; i++) {
        await drawGate(ctx, 400, yOffsets[i*3+2], "X", "#aa00ff");
        await drawGate(ctx, 450, yOffsets[i*3+2], "Z", "#aa00ff");
    }
    
    proms = [];
    for(let i=0; i<numQubits; i++) proms.push(runParticle(450, yOffsets[i*3+2], endX, yOffsets[i*3+2], 'qubit-particle', 500));
    await Promise.all(proms);
}

async function animEntanglement(data) {
    const startX = 50, endX = canvas.width - 20 > 500 ? canvas.width - 20 : 500;
    const q0y = 100, q1y = 200;
    ctx.font = '14px Orbitron'; ctx.fillStyle = '#e0e0ff';
    ctx.fillText("Q0", 10, q0y - 15);
    ctx.fillText("Q1", 10, q1y - 15);
    
    await drawLine(ctx, startX, q0y, endX, q0y); await sleep(200);
    await drawLine(ctx, startX, q1y, endX, q1y); await sleep(400);
    
    const state = data.state_name || "phi_plus";
    if (state === "phi_plus") {
        await drawGate(ctx, 150, q0y, "H"); await sleep(300);
        await drawCX(ctx, 250, q0y, q1y); await sleep(400);
    } else if (state === "phi_minus") {
        await drawGate(ctx, 150, q0y, "X"); await sleep(200);
        await drawGate(ctx, 220, q0y, "H"); await sleep(200);
        await drawCX(ctx, 300, q0y, q1y); await sleep(400);
    } else if (state === "psi_plus") {
        await drawGate(ctx, 150, q0y, "H"); await sleep(200);
        await drawGate(ctx, 150, q1y, "X"); await sleep(200);
        await drawCX(ctx, 250, q0y, q1y); await sleep(400);
    } else if (state === "psi_minus") {
        await drawGate(ctx, 150, q0y, "X"); await sleep(150);
        await drawGate(ctx, 220, q0y, "H"); await sleep(150);
        await drawGate(ctx, 150, q1y, "X"); await sleep(150);
        await drawCX(ctx, 300, q0y, q1y); await sleep(400);
    }
    
    await drawMeasure(ctx, 380, q0y); await sleep(200);
    await drawMeasure(ctx, 380, q1y); await sleep(400);
    
    let p1 = runParticle(startX, q0y, 380, q0y, 'qubit-particle', 1000);
    let p2 = runParticle(startX, q1y, 380, q1y, 'qubit-particle', 1000);
    await Promise.all([p1, p2]);
    
    ctx.strokeStyle = "rgba(0, 255, 204, 0.5)";
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(380, q0y); ctx.lineTo(380, q1y); ctx.stroke();
    ctx.fillStyle = '#00ffcc';
    ctx.fillText("Correlated: " + state, 420, 155);
}

async function animNetwork(data) {
    const startX = 50, endX = canvas.width - 20 > 550 ? canvas.width - 20 : 550;
    const yOffsets = [80, 160, 240, 320];
    ctx.font = '12px Orbitron'; ctx.fillStyle = '#e0e0ff';
    ctx.fillText("Alice Q0", 10, yOffsets[0]-10);
    ctx.fillText("Router Q1", 10, yOffsets[1]-10);
    ctx.fillText("Router Q2", 10, yOffsets[2]-10);
    ctx.fillText("Bob Q3", 10, yOffsets[3]-10);
    
    for(let i=0; i<4; i++) {
        await drawLine(ctx, startX, yOffsets[i], endX, yOffsets[i]);
        await sleep(150);
    }
    
    await drawGate(ctx, 120, yOffsets[1], "H");
    await drawCX(ctx, 170, yOffsets[1], yOffsets[0]);
    await sleep(200);
    
    await drawGate(ctx, 120, yOffsets[2], "H");
    await drawCX(ctx, 170, yOffsets[2], yOffsets[3]);
    await sleep(400);
    
    ctx.fillText("Entanglement Swapping", 220, 40);
    await drawCX(ctx, 260, yOffsets[1], yOffsets[2]); await sleep(200);
    await drawGate(ctx, 310, yOffsets[1], "H"); await sleep(200);
    await drawMeasure(ctx, 360, yOffsets[1]);
    await drawMeasure(ctx, 360, yOffsets[2]); await sleep(400);
    
    let p1 = runParticle(360, yOffsets[1], 450, yOffsets[0], 'classical-bit', 800);
    let p2 = runParticle(360, yOffsets[2], 450, yOffsets[3], 'classical-bit', 800);
    await Promise.all([p1, p2]);
    
    await drawGate(ctx, 450, yOffsets[0], "Z", "#aa00ff");
    await drawGate(ctx, 450, yOffsets[3], "X", "#aa00ff");
    await sleep(400);
    
    ctx.fillStyle = '#00ffcc';
    ctx.fillText("Direct Entanglement Established!", 360, yOffsets[3]+40);
}

async function animQKD(data) {
    nodeAlice.style.display = 'block';
    nodeBob.style.display = 'block';
    const nodeEve = document.getElementById('node-eve');
    
    if (data.eavesdropper_active && nodeEve) {
        nodeEve.style.display = 'block';
    }
    
    const chars = data.alice_bits.split('');
    const bases = data.alice_bases.split('');
    
    for (let i = 0; i < chars.length; i++) {
        const char = chars[i];
        const basis = bases[i];
        
        const el = document.createElement('div');
        el.className = 'floating-bit';
        el.innerHTML = `${char}<br><span style="font-size:10px; color:#aaa;">[${basis}]</span>`;
        el.style.left = '40px';
        el.style.top = '40px';
        particlesContainer.appendChild(el);
        
        void el.offsetWidth;
        
        if (data.eavesdropper_active && nodeEve) {
            el.style.transition = "all 0.6s ease-in";
            el.style.left = 'calc(50% - 10px)';
            el.style.top = 'calc(50% - 10px)';
            
            await sleep(600);
            el.style.color = '#ff5555'; 
            
            el.style.transition = "all 0.6s ease-out";
            el.style.left = 'calc(100% - 80px)';
            el.style.top = 'calc(100% - 40px)';
            await sleep(600);
        } else {
            el.style.transition = "all 1s ease-in-out";
            el.style.left = 'calc(100% - 80px)';
            el.style.top = 'calc(100% - 40px)';
            await sleep(1000);
        }
        
        el.remove();
        await sleep(50);
    }
    
    nodeBob.innerText = data.protocol_success ? "Key Secured!" : "Hack Detected!";
    nodeBob.style.transition = "all 0.5s ease-out";
    nodeBob.style.background = data.protocol_success ? "rgba(0, 255, 204, 0.2)" : "rgba(255, 85, 85, 0.2)";
    nodeBob.style.color = data.protocol_success ? "#00ffcc" : "#ff5555";
    nodeBob.style.transform = "scale(1.1)";
}

// Math Data Dictionary
const mathData = {
    basic: `
        <strong>1. State Preparation:</strong>
        <br>Alice's state: |ψ⟩ = α|0⟩ + β|1⟩
        <br><br><strong>2. Bell Pair Generation:</strong>
        <br>|Φ⁺⟩ = (|00⟩ + |11⟩) / √2
        <br>Total state: |ψ⟩ ⊗ |Φ⁺⟩
        <br><br><strong>3. Bell Measurement:</strong>
        <br>Alice applies CNOT and Hadamard.
        <br>The system collapses into one of 4 states (00, 01, 10, 11).
        <br><br><strong>4. Bob's Correction:</strong>
        <br>If 00: Do nothing (I)
        <br>If 01: Apply X gate
        <br>If 10: Apply Z gate
        <br>If 11: Apply XZ gate
        <br>Result: Bob receives exactly |ψ⟩.
    `,
    multi: `
        <strong>Multi-Qubit Teleportation</strong>
        <br>To teleport an N-qubit state |Ψ⟩, we require:
        <br>- N entangled Bell pairs
        <br>- 2N classical bits of communication
        <br><br>Each qubit |ψ_i⟩ of the register is teleported independently using the standard protocol:
        <br>1. CNOT(q_i, epr_i)
        <br>2. H(q_i)
        <br>3. Measure -> 2 classical bits
        <br>4. Apply corrections (X, Z) on Bob's side.
    `,
    communication: `
        <strong>Quantum Communication Encoding</strong>
        <br><strong>1. Binary Conversion:</strong>
        <br>Text -> ASCII -> Binary string.
        <br>'A' = 01000001
        <br><br><strong>2. State Mapping:</strong>
        <br>Bit '0' -> |0⟩ (Ground state)
        <br>Bit '1' -> |1⟩ (Excited state, via X gate)
        <br><br><strong>3. Teleportation:</strong>
        <br>Each mapped state is teleported using a Bell pair.
        <br>Bob measures the state in the Z-basis to recover the binary, which is decoded back to text.
    `,
    network: `
        <strong>Entanglement Swapping</strong>
        <br>Alice wants to teleport to Bob, but they share no direct entanglement. They both share entanglement with a Router.
        <br><br><strong>1. Initial State:</strong>
        <br>|Φ⁺⟩_AR ⊗ |Φ⁺⟩_RB
        <br><br><strong>2. Router Measurement:</strong>
        <br>The Router performs a Bell State Measurement (BSM) on its two qubits.
        <br><br><strong>3. Collapse:</strong>
        <br>This measurement forces Alice's and Bob's qubits into a Bell pair |Φ⁺⟩_AB, establishing a direct quantum link!
    `,
    entanglement: `
        <strong>Bell State Generation</strong>
        <br>The four maximally entangled states form the Bell basis:
        <br>|Φ⁺⟩ = ( |00⟩ + |11⟩ ) / √2
        <br>|Φ⁻⟩ = ( |00⟩ - |11⟩ ) / √2
        <br>|Ψ⁺⟩ = ( |01⟩ + |10⟩ ) / √2
        <br>|Ψ⁻⟩ = ( |01⟩ - |10⟩ ) / √2
        <br><br>Created by applying a Hadamard (H) gate to the first qubit, followed by a CNOT gate targeting the second.
    `,
    qkd: `
        <strong>BB84 Protocol (QKD)</strong>
        <br><strong>1. Encoding:</strong> Alice prepares states randomly in Z-basis {|0⟩, |1⟩} or X-basis {|+⟩, |-⟩}.
        <br><strong>2. Measurement:</strong> Bob measures in random bases.
        <br><strong>3. Sifting:</strong> They publicly compare bases. If they match, they keep the bit.
        <br><br><strong>Eavesdropper (Eve):</strong>
        <br>If Eve intercepts and measures, she collapses the state. When Bob measures, he will have a 25% error rate on the sifted key, exposing the hack!
    `
};
