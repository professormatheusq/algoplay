/* ====================================================
   FILA (QUEUE) - MOTOR LÚDICO V3
   ==================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initMouseGlow();
    initPointerPlaygroundQueue();
    initSimulatorQueue();
    initCodeViewerQueue();
});

function initMouseGlow() {
    const cards = document.querySelectorAll(".glow-effect");
    document.addEventListener("mousemove", (e) => {
        cards.forEach((card) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
            card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
        });
    });
}

function initTabs() {
    const tabs = document.querySelectorAll(".nav-tab");
    const panes = document.querySelectorAll(".tab-pane");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            panes.forEach(p => p.classList.remove("active"));
            tab.classList.add("active");
            document.getElementById(`tab-${tab.dataset.tab}`).classList.add("active");
        });
    });
}

function initPointerPlaygroundQueue() {
    const btnCreate = document.getElementById("btn-play-create");
    const btnReset = document.getElementById("btn-play-reset");
    const heapTableBody = document.getElementById("heap-table-body");
    const variablesList = document.getElementById("variables-list");
    let nodes = []; 
    const addrs = ["0x500", "0x600", "0x700"];

    btnCreate.addEventListener("click", () => {
        if(nodes.length >= 3) return;
        const novo = { addr: addrs[nodes.length], val: Math.floor(Math.random()*90)+10, next: "NULL" };
        if(nodes.length > 0) nodes[nodes.length-1].next = novo.addr;
        nodes.push(novo);
        renderHeap();
    });

    btnReset.addEventListener("click", () => {
        nodes = []; renderHeap();
    });

    function renderHeap() {
        heapTableBody.innerHTML = ""; variablesList.innerHTML = "";
        if (nodes.length === 0) {
            heapTableBody.innerHTML = `<tr class="empty-row"><td colspan="2">Fila vazia.</td></tr>`;
            return;
        }

        nodes.forEach((node, i) => {
            const row = document.createElement("tr");
            row.className = "anim-row"; row.style.animationDelay = `${i * 0.1}s`;
            row.innerHTML = `
                <td>${node.addr}</td>
                <td><strong style="color:var(--amber)">Valor: ${node.val}</strong> | Prox: <span style="color:var(--cyan)">${node.next}</span></td>
            `;
            heapTableBody.appendChild(row);
        });

        const varInicio = document.createElement("div");
        varInicio.className = "variable-item";
        varInicio.textContent = `Ponteiro INÍCIO = ${nodes[0].addr}`;
        variablesList.appendChild(varInicio);

        const varFim = document.createElement("div");
        varFim.className = "variable-item";
        varFim.textContent = `Ponteiro FIM = ${nodes[nodes.length-1].addr}`;
        variablesList.appendChild(varFim);
    }
}

class NodeQueue {
    constructor(valor) {
        this.valor = valor;
        this.proximo = null;
        this.id = Math.random().toString(36).substr(2, 9);
        this.x = 0; this.y = 200;
    }
}

function initSimulatorQueue() {
    let inicio = null;
    let fim = null;
    let animationSpeed = 800;
    let isScenarioRunning = false;

    const svgGroup = document.getElementById("tree-group-pan");
    const svg = document.getElementById("tree-svg");
    
    const inputVal = document.getElementById("input-val");
    const btnEnqueue = document.getElementById("btn-enqueue");
    const btnDequeue = document.getElementById("btn-dequeue");
    const btnClear = document.getElementById("btn-clear-queue");
    const rangeSpeed = document.getElementById("range-speed");
    
    const btnScenPush = document.getElementById("btn-scen-push");
    const btnScenPop = document.getElementById("btn-scen-pop");
    
    const narrator = document.getElementById("sim-narrator");
    const compBox = document.getElementById("sim-comparisons");

    let isPanning = false, startPoint = {x:0,y:0}, currentPan = {x:0,y:0}, currentScale = 1.0;
    svg.addEventListener("mousedown", e => { isPanning = true; startPoint = { x: e.clientX - currentPan.x, y: e.clientY - currentPan.y }; });
    window.addEventListener("mousemove", e => { if (!isPanning) return; currentPan.x = e.clientX - startPoint.x; currentPan.y = e.clientY - startPoint.y; updateTransform(); });
    window.addEventListener("mouseup", () => isPanning = false);
    svg.addEventListener("wheel", e => { e.preventDefault(); let s = currentScale + (e.deltaY < 0 ? 0.05 : -0.05); currentScale = Math.min(Math.max(0.3, s), 2.5); updateTransform(); });
    function updateTransform() { svgGroup.setAttribute("transform", `translate(${currentPan.x}, ${currentPan.y}) scale(${currentScale})`); }
    function resetCamera() { currentPan = {x:0,y:0}; currentScale = 1.0; updateTransform(); }

    rangeSpeed.addEventListener("input", e => animationSpeed = 1550 - parseInt(e.target.value));

    function lockUI(state) {
        isScenarioRunning = state;
        [btnEnqueue, btnDequeue, btnClear, btnScenPush, btnScenPop].forEach(b => b.disabled = state);
    }

    function speak(text) {
        narrator.textContent = text;
        narrator.parentElement.style.animation = "none";
        setTimeout(() => narrator.parentElement.style.animation = "float 3s infinite", 50);
    }
    
    function addComp() {
        compBox.textContent = "1 (O(1))";
        compBox.style.transform = "scale(1.5)";
        compBox.style.color = "var(--orange)";
        setTimeout(() => { compBox.style.transform = "scale(1)"; compBox.style.color = "white"; }, 300);
    }

    function sleep(ms) { return new Promise(r => setTimeout(r, ms || animationSpeed)); }

    btnClear.addEventListener("click", () => {
        inicio = null; fim = null;
        recalcularLayout(); resetCamera();
        speak("A padaria fechou. Fila vazia!");
    });

    btnEnqueue.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return speak("Digite o número da senha primeiro!");
        inputVal.value = "";
        await triggerEnqueue(val);
    });

    btnDequeue.addEventListener("click", async () => {
        await triggerDequeue();
    });

    btnScenPush.addEventListener("click", async () => {
        if(isScenarioRunning) return;
        lockUI(true);
        speak("A galera tá chegando! Vamos colocar eles na fila, um atrás do outro.");
        inicio = null; fim = null; recalcularLayout(); resetCamera();
        await sleep(1000);
        for(let i=1; i<=5; i++) {
            await triggerEnqueue(i*10, true);
            await sleep(500);
        }
        speak("Fila formada! O 10 é o primeiro (INÍCIO) e o 50 é o último (FIM).");
        lockUI(false);
    });

    btnScenPop.addEventListener("click", async () => {
        if(isScenarioRunning) return;
        if(!inicio) { speak("A fila tá vazia! Não tem quem atender."); return; }
        lockUI(true);
        speak("Começando os atendimentos! Vamos chamar sempre quem está no INÍCIO (FIFO).");
        while(inicio != null) {
            await triggerDequeue(true);
            await sleep(800);
        }
        speak("Todo mundo foi atendido!");
        lockUI(false);
    });

    async function triggerEnqueue(val, isAuto=false) {
        if(!isAuto) lockUI(true);
        const novo = new NodeQueue(val);
        
        speak(`Enqueue(${val}): Cliente chegou...`);
        addComp();
        await sleep();
        
        if(!inicio) {
            inicio = novo;
            fim = novo;
            speak(`Fila tava vazia! O ${val} é o INÍCIO e o FIM ao mesmo tempo.`);
        } else {
            fim.proximo = novo;
            fim = novo;
            speak(`O ${val} entrou no final. O ponteiro FIM agora aponta para ele.`);
        }
        
        recalcularLayout();
        const nG = document.getElementById(`node-g-${novo.id}`);
        if(nG) {
            nG.classList.add("bouncy");
            nG.style.transform = `translateX(100px)`;
            setTimeout(() => { nG.style.transform = `translateX(0px)`; }, 50);
        }
        
        await sleep();
        if(!isAuto) lockUI(false);
    }

    async function triggerDequeue(isAuto=false) {
        if(!inicio) {
            speak("Não tem ninguém pra atender!");
            return;
        }
        if(!isAuto) lockUI(true);
        
        speak(`Dequeue(): Chamando o cliente ${inicio.valor} (INÍCIO)...`);
        addComp();
        
        const nG = document.getElementById(`node-g-${inicio.id}`);
        if(nG) {
            highlightNode(inicio.id, "target");
            await sleep();
            nG.style.transform = `translateY(150px)`; // Sai da fila pra baixo
            nG.style.opacity = "0";
        }
        
        await sleep();
        inicio = inicio.proximo;
        if(!inicio) fim = null; // Fila ficou vazia
        
        recalcularLayout();
        
        if(inicio) speak(`Atendimento concluído. O novo primeiro da fila é o ${inicio.valor}.`);
        else speak("Atendimento concluído. A fila acabou!");
        
        await sleep();
        if(!isAuto) lockUI(false);
    }

    function highlightNode(id, cls) {
        const nodeG = document.getElementById(`node-g-${id}`);
        if(nodeG) {
            nodeG.classList.remove("active", "target");
            if(cls) nodeG.classList.add(cls);
        }
    }

    function recalcularLayout() {
        svgGroup.innerHTML = "";
        if (!inicio) return;
        
        let curr = inicio;
        let x = 100;
        const y = 200;
        const gap = 130;

        while(curr) {
            curr.x = x;
            curr.y = y;
            x += gap;
            curr = curr.proximo;
        }
        renderSVG();
    }

    function renderSVG() {
        svgGroup.innerHTML = "";
        if (!inicio) return;

        const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        defs.innerHTML = `<marker id="arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(255,255,255,0.4)"/></marker>`;
        svgGroup.appendChild(defs);

        // Base da fila (trilhos)
        const track1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
        track1.setAttribute("x1", 50); track1.setAttribute("y1", 160);
        track1.setAttribute("x2", fim.x + 80); track1.setAttribute("y2", 160);
        track1.setAttribute("stroke", "rgba(255,255,255,0.1)"); track1.setAttribute("stroke-width", "4");
        svgGroup.appendChild(track1);
        
        const track2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
        track2.setAttribute("x1", 50); track2.setAttribute("y1", 240);
        track2.setAttribute("x2", fim.x + 80); track2.setAttribute("y2", 240);
        track2.setAttribute("stroke", "rgba(255,255,255,0.1)"); track2.setAttribute("stroke-width", "4");
        svgGroup.appendChild(track2);

        const edgesGrp = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const nodesGrp = document.createElementNS("http://www.w3.org/2000/svg", "g");

        let curr = inicio;
        while(curr) {
            if (curr.proximo) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", curr.x); line.setAttribute("y1", curr.y);
                line.setAttribute("x2", curr.proximo.x); line.setAttribute("y2", curr.proximo.y);
                line.setAttribute("class", "svg-edge");
                line.setAttribute("marker-end", "url(#arrow)");
                edgesGrp.appendChild(line);
            }

            const nG = document.createElementNS("http://www.w3.org/2000/svg", "g");
            nG.className.baseVal = "svg-node";
            nG.style.transition = "transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.5s ease";
            if (curr === inicio) nG.className.baseVal += " root"; // Pinta o inicio
            nG.id = `node-g-${curr.id}`;

            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", curr.x); circle.setAttribute("cy", curr.y);
            circle.setAttribute("r", 25);
            circle.setAttribute("class", "svg-node-circle");
            if(curr === fim && curr !== inicio) circle.setAttribute("stroke", "var(--orange)"); // Pinta borda do fim
            
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", curr.x); text.setAttribute("y", curr.y);
            text.setAttribute("class", "svg-node-text");
            text.textContent = curr.valor;

            nG.appendChild(circle); nG.appendChild(text);

            if(curr === inicio) {
                const iniTxt = document.createElementNS("http://www.w3.org/2000/svg", "text");
                iniTxt.setAttribute("x", curr.x); iniTxt.setAttribute("y", curr.y - 35);
                iniTxt.setAttribute("fill", "var(--emerald)"); iniTxt.setAttribute("font-family", "JetBrains Mono");
                iniTxt.setAttribute("font-weight", "bold"); iniTxt.setAttribute("text-anchor", "middle");
                iniTxt.textContent = "INÍCIO ⬇";
                nG.appendChild(iniTxt);
            }
            if(curr === fim) {
                const fimTxt = document.createElementNS("http://www.w3.org/2000/svg", "text");
                fimTxt.setAttribute("x", curr.x); fimTxt.setAttribute("y", curr.y + 45);
                fimTxt.setAttribute("fill", "var(--orange)"); fimTxt.setAttribute("font-family", "JetBrains Mono");
                fimTxt.setAttribute("font-weight", "bold"); fimTxt.setAttribute("text-anchor", "middle");
                fimTxt.textContent = "⬆ FIM";
                nG.appendChild(fimTxt);
            }

            nodesGrp.appendChild(nG);
            curr = curr.proximo;
        }

        svgGroup.appendChild(edgesGrp);
        svgGroup.appendChild(nodesGrp);
    }
}

const C_CODES_QUEUE = {
    struct: {
        filename: "fila.h (Definição)",
        code: `typedef struct No {
    int valor;
    struct No* proximo;
} No;

No* inicio = NULL; // Quem vai ser atendido primeiro
No* fim = NULL;    // Onde os novos clientes entram`,
        exps: { 0: "Nó da fila.", 1: "O valor (cliente).", 2: "Ponteiro para a pessoa que está atrás na fila.", 5: "Ponteiro para a cabeça da fila (Dequeue acontece aqui).", 6: "Ponteiro para a cauda da fila (Enqueue acontece aqui)." }
    },
    enqueue: {
        filename: "fila.c (Enqueue - Entrar)",
        code: `void enqueue(int valor) {
    No* novo = criarNo(valor);
    if (fim == NULL) {
        inicio = novo;
        fim = novo;
    } else {
        fim->proximo = novo;
        fim = novo;
    }
}`,
        exps: { 1: "O cliente chega.", 2: "Se a fila estiver vazia...", 3: "Ele é o primeiro e o último da fila ao mesmo tempo!", 5: "Se já tiver gente na fila...", 6: "A última pessoa da fila passa a apontar pro novato.", 7: "O ponteiro FIM global é atualizado pro novato. (O(1))" }
    },
    dequeue: {
        filename: "fila.c (Dequeue - Sair)",
        code: `int dequeue() {
    if (inicio == NULL) return -1; // Erro, fila vazia!
    
    No* lixo = inicio;
    int valorRetornado = lixo->valor;
    
    inicio = inicio->proximo; 
    
    if (inicio == NULL) {
        fim = NULL; 
    }
    
    free(lixo);
    return valorRetornado;
}`,
        exps: { 1: "Padaria tá vazia, não dá pra atender.", 3: "Pega a pessoa do início pra atender.", 6: "O ponteiro INÍCIO avança pra próxima pessoa da fila.", 8: "Se o início ficou NULL, é porque atendemos o último cliente.", 9: "Então atualizamos o FIM pra NULL também.", 12: "O cliente vai embora feliz!" }
    }
};

function initCodeViewerQueue() {
    const btns = document.querySelectorAll(".code-select-btn");
    const codeBlock = document.getElementById("interactive-code-block");
    const expBox = document.getElementById("explanation-box");
    const filename = document.getElementById("code-filename-lbl");

    let activeKey = "struct"; renderPrismCode("struct");

    btns.forEach(btn => {
        btn.addEventListener("click", () => {
            btns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeKey = btn.dataset.code; renderPrismCode(activeKey);
        });
    });

    function renderPrismCode(key) {
        const item = C_CODES_QUEUE[key];
        filename.textContent = item.filename;
        codeBlock.innerHTML = item.code;
        if (window.Prism) Prism.highlightElement(codeBlock);

        const parentPre = codeBlock.parentElement;
        const oldLayer = parentPre.querySelector(".prism-interactive-layer");
        if(oldLayer) oldLayer.remove();

        const layer = document.createElement("div");
        layer.className = "prism-interactive-layer";
        
        const linesCount = item.code.split('\n').length;
        const lineHeight = 24;

        for(let i=0; i<linesCount; i++) {
            const overlay = document.createElement("div");
            overlay.className = "interactive-line-overlay";
            overlay.style.top = `${i * lineHeight}px`;
            
            if (item.exps[i]) {
                overlay.classList.add("has-exp");
                overlay.addEventListener("mouseenter", () => showExp(i, item.exps[i]));
                overlay.addEventListener("mouseleave", hideExp);
            }
            layer.appendChild(overlay);
        }
        parentPre.style.position = "relative";
        parentPre.appendChild(layer);
        hideExp();
    }

    function showExp(line, text) {
        expBox.classList.add("active-exp");
        expBox.innerHTML = `<div class="exp-title">Linha ${line + 1}:</div><div class="exp-desc">${text}</div>`;
    }

    function hideExp() {
        expBox.classList.remove("active-exp");
        expBox.innerHTML = `<div class="exp-placeholder"><span class="exp-icon">👉</span><p>Passe o mouse pelo código!</p></div>`;
    }
}
