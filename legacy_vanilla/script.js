/* ====================================================
   BST.C - MOTOR LÚDICO V3 (À PROVA DE LEIGOS)
   ==================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initMouseGlow();
    initPointerPlaygroundV2();
    initSimulatorV3();
    initCodeViewerV2();
});

/* ====================================================
   EFEITO GLOW GLOBAL
   ==================================================== */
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

/* ====================================================
   TEORIA E MEMÓRIA HEAP
   ==================================================== */
function initPointerPlaygroundV2() {
    const btnCreate = document.getElementById("btn-play-create");
    const btnLeft = document.getElementById("btn-play-left");
    const btnRight = document.getElementById("btn-play-right");
    const btnReset = document.getElementById("btn-play-reset");
    const heapTableBody = document.getElementById("heap-table-body");
    const variablesList = document.getElementById("variables-list");
    let nodes = {}; 
    const addrs = ["0x1A4F", "0x5C8B", "0x9D2E"];

    btnCreate.addEventListener("click", () => {
        nodes.raiz = { addr: addrs[0], val: 50, left: "NULL", right: "NULL", var: "Raiz" };
        renderHeap();
        btnCreate.disabled = true; btnLeft.disabled = false; btnRight.disabled = false;
    });

    btnLeft.addEventListener("click", () => {
        nodes.esq = { addr: addrs[1], val: 30, left: "NULL", right: "NULL", var: "Filho Esq" };
        nodes.raiz.left = nodes.esq.addr; 
        renderHeap(); btnLeft.disabled = true;
    });

    btnRight.addEventListener("click", () => {
        nodes.dir = { addr: addrs[2], val: 70, left: "NULL", right: "NULL", var: "Filho Dir" };
        nodes.raiz.right = nodes.dir.addr; 
        renderHeap(); btnRight.disabled = true;
    });

    btnReset.addEventListener("click", () => {
        nodes = {}; renderHeap();
        btnCreate.disabled = false; btnLeft.disabled = true; btnRight.disabled = true;
    });

    function renderHeap() {
        heapTableBody.innerHTML = ""; variablesList.innerHTML = "";
        const keys = Object.keys(nodes);
        if (keys.length === 0) {
            heapTableBody.innerHTML = `<tr class="empty-row"><td colspan="2">Memória vazia. Nenhuma gaveta alocada.</td></tr>`;
            return;
        }

        keys.forEach((key, i) => {
            const node = nodes[key];
            const row = document.createElement("tr");
            row.className = "anim-row"; row.style.animationDelay = `${i * 0.1}s`;
            row.innerHTML = `
                <td>${node.addr}</td>
                <td><strong style="color:var(--amber)">Valor: ${node.val}</strong> | Esq: <span style="color:var(--cyan)">${node.left}</span> | Dir: <span style="color:var(--rose)">${node.right}</span></td>
            `;
            heapTableBody.appendChild(row);

            const varEl = document.createElement("div");
            varEl.className = "variable-item";
            varEl.textContent = `${node.var} = ${node.addr}`;
            variablesList.appendChild(varEl);
        });
    }
}

/* ====================================================
   SIMULADOR LÚDICO V3 (CENÁRIOS AUTOMÁTICOS)
   ==================================================== */
class Node {
    constructor(valor) {
        this.valor = valor; this.esquerda = null; this.direita = null;
        this.id = Math.random().toString(36).substr(2, 9);
        this.x = 0; this.y = 0;
    }
}

function initSimulatorV3() {
    let root = null;
    let animationSpeed = 800; // delay base
    let totalComparisons = 0;
    let isScenarioRunning = false;

    const svgGroup = document.getElementById("tree-group-pan");
    const svg = document.getElementById("tree-svg");
    
    // Controles
    const inputVal = document.getElementById("input-val");
    const btnInsert = document.getElementById("btn-insert");
    const btnSearch = document.getElementById("btn-search");
    const btnClear = document.getElementById("btn-clear-tree");
    const rangeSpeed = document.getElementById("range-speed");
    
    // Cenários
    const btnScenRandom = document.getElementById("btn-scen-random");
    const btnScenWorst = document.getElementById("btn-scen-worst");
    const btnScenBest = document.getElementById("btn-scen-best");
    
    // HUD
    const narrator = document.getElementById("sim-narrator");
    const compBox = document.getElementById("sim-comparisons");

    // PAN E ZOOM
    let isPanning = false, startPoint = {x:0,y:0}, currentPan = {x:0,y:0}, currentScale = 1.0;
    svg.addEventListener("mousedown", e => { isPanning = true; startPoint = { x: e.clientX - currentPan.x, y: e.clientY - currentPan.y }; });
    window.addEventListener("mousemove", e => { if (!isPanning) return; currentPan.x = e.clientX - startPoint.x; currentPan.y = e.clientY - startPoint.y; updateTransform(); });
    window.addEventListener("mouseup", () => isPanning = false);
    svg.addEventListener("wheel", e => { e.preventDefault(); let s = currentScale + (e.deltaY < 0 ? 0.05 : -0.05); currentScale = Math.min(Math.max(0.3, s), 2.5); updateTransform(); });
    function updateTransform() { svgGroup.setAttribute("transform", `translate(${currentPan.x}, ${currentPan.y}) scale(${currentScale})`); }
    function resetCamera() { currentPan = {x:0,y:0}; currentScale = 1.0; updateTransform(); }

    // VELOCIDADE
    rangeSpeed.addEventListener("input", e => animationSpeed = 1550 - parseInt(e.target.value));

    // MODO LIVRE
    btnInsert.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return speak("Ei, digite um número primeiro!");
        inputVal.value = "";
        await triggerInsert(val);
    });

    btnSearch.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return speak("Qual número você quer buscar?");
        inputVal.value = "";
        await triggerSearch(val);
    });

    btnClear.addEventListener("click", () => {
        root = null; totalComparisons = 0; compBox.textContent = "0";
        recalcularLayoutE_Renderizar(); resetCamera();
        speak("BOOM! Tudo limpo. Vamos começar de novo!");
    });

    // CENÁRIOS
    btnScenRandom.addEventListener("click", () => {
        const vals = []; while(vals.length < 10) { let v = Math.floor(Math.random()*90)+10; if(!vals.includes(v)) vals.push(v); }
        runScenario(vals, "Construindo uma árvore aleatória de 10 nós! Sente e assista o show!");
    });
    
    btnScenWorst.addEventListener("click", () => {
        runScenario([10, 20, 30, 40, 50, 60], "Veja o Pior Caso! Inserir em ordem crescente transforma a árvore em uma linguiça (Lista Encadeada).");
    });

    btnScenBest.addEventListener("click", () => {
        runScenario([50, 25, 75, 10, 30, 60, 90], "Caso Ideal! Inserindo na ordem certa, a árvore cresce balanceada e bonita!");
    });

    async function runScenario(values, introText) {
        if(isScenarioRunning) return;
        lockUI(true);
        root = null; totalComparisons = 0; compBox.textContent = "0";
        recalcularLayoutE_Renderizar(); resetCamera();
        
        speak(introText);
        await sleep(2000);
        
        for(let v of values) {
            await triggerInsert(v, true);
            await sleep(1000);
        }
        
        speak("Cenário concluído! Incrível, não?");
        lockUI(false);
    }

    function lockUI(state) {
        isScenarioRunning = state;
        [btnInsert, btnSearch, btnClear, btnScenRandom, btnScenWorst, btnScenBest].forEach(b => b.disabled = state);
    }

    function speak(text) {
        narrator.textContent = text;
        narrator.parentElement.style.animation = "none";
        setTimeout(() => narrator.parentElement.style.animation = "float 3s infinite", 50);
    }
    
    function addComp() {
        totalComparisons++;
        compBox.textContent = totalComparisons;
        compBox.style.transform = "scale(1.5)";
        compBox.style.color = "var(--rose)";
        setTimeout(() => { compBox.style.transform = "scale(1)"; compBox.style.color = "white"; }, 300);
    }

    function sleep(ms) { return new Promise(r => setTimeout(r, ms || animationSpeed)); }

    async function triggerInsert(val, isAuto=false) {
        if(!isAuto) lockUI(true);
        
        if (root === null) {
            speak(`A árvore está vazia. O número ${val} será a nossa Raiz!`);
            await sleep();
            root = new Node(val);
            recalcularLayoutE_Renderizar(false);
            
            // Pop Anim
            const nG = document.getElementById(`node-g-${root.id}`);
            nG.classList.add("bouncy");
            
            if(!isAuto) lockUI(false);
            return;
        }

        let curr = root;
        let parent = null;

        speak(`Vamos procurar um lugar para o ${val}...`);
        await sleep();

        while (curr !== null) {
            highlightNode(curr.id, "active");
            addComp();
            
            if (val === curr.valor) {
                speak(`Vish, o número ${val} já existe! Não vamos fazer nada.`);
                highlightNode(curr.id, "target");
                await sleep();
                renderSVG(); 
                if(!isAuto) lockUI(false);
                return;
            }
            
            parent = curr;
            if (val < curr.valor) {
                speak(`Opa, ${val} é menor que ${curr.valor}. Indo para a ESQUERDA!`);
                await sleep();
                curr = curr.esquerda;
            } else {
                speak(`Legal, ${val} é maior que ${curr.valor}. Indo para a DIREITA!`);
                await sleep();
                curr = curr.direita;
            }
            if (curr) highlightNode(parent.id, ""); // remove glow do anterior
        }

        const novo = new Node(val);
        if (val < parent.valor) parent.esquerda = novo;
        else parent.direita = novo;

        speak(`Chegamos no fim da linha! Plantando o ${val} aqui!`);
        recalcularLayoutE_Renderizar(false);
        
        const edgeId = `edge-${parent.id}-${novo.id}`;
        animarAresta(edgeId);
        
        const novoG = document.getElementById(`node-g-${novo.id}`);
        if(novoG) novoG.classList.add("bouncy");
        
        await sleep();
        renderSVG();
        if(!isAuto) lockUI(false);
    }

    async function triggerSearch(val) {
        lockUI(true);
        speak(`Iniciando a busca pelo número ${val}...`);
        let curr = root;
        await sleep();

        while (curr !== null) {
            highlightNode(curr.id, "active");
            addComp();
            
            if (curr.valor === val) {
                speak(`🎉 ACHEI! O número ${val} está bem aqui!`);
                highlightNode(curr.id, "target");
                await sleep(2000);
                renderSVG();
                lockUI(false);
                return;
            }
            
            if (val < curr.valor) {
                speak(`${val} é menor que ${curr.valor}. Olhando à ESQUERDA...`);
                await sleep();
                curr = curr.esquerda;
            } else {
                speak(`${val} é maior que ${curr.valor}. Olhando à DIREITA...`);
                await sleep();
                curr = curr.direita;
            }
        }
        
        speak(`😔 Chegamos no chão (NULL) e não encontramos o ${val}. Ele não está na árvore!`);
        await sleep(2000);
        renderSVG();
        lockUI(false);
    }

    function highlightNode(id, cls) {
        const nodeG = document.getElementById(`node-g-${id}`);
        if(nodeG) {
            nodeG.classList.remove("active", "target");
            if(cls) nodeG.classList.add(cls);
        }
    }

    function recalcularLayoutE_Renderizar() {
        if (root === null) { svgGroup.innerHTML = ""; return; }
        const baseX = 400; const initialY = 50; const yGap = 80;
        function setCoordinates(node, x, y, xOffset) {
            if (!node) return;
            node.x = x; node.y = y;
            setCoordinates(node.esquerda, x - xOffset, y + yGap, xOffset / 1.7);
            setCoordinates(node.direita, x + xOffset, y + yGap, xOffset / 1.7);
        }
        setCoordinates(root, baseX, initialY, 200);
        renderSVG();
    }

    function renderSVG() {
        svgGroup.innerHTML = "";
        if (!root) return;

        const edgesGrp = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const nodesGrp = document.createElementNS("http://www.w3.org/2000/svg", "g");

        function draw(node) {
            if (!node) return;
            if (node.esquerda) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", node.x); line.setAttribute("y1", node.y);
                line.setAttribute("x2", node.esquerda.x); line.setAttribute("y2", node.esquerda.y);
                line.setAttribute("class", "svg-edge");
                line.id = `edge-${node.id}-${node.esquerda.id}`;
                edgesGrp.appendChild(line); draw(node.esquerda);
            }
            if (node.direita) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", node.x); line.setAttribute("y1", node.y);
                line.setAttribute("x2", node.direita.x); line.setAttribute("y2", node.direita.y);
                line.setAttribute("class", "svg-edge");
                line.id = `edge-${node.id}-${node.direita.id}`;
                edgesGrp.appendChild(line); draw(node.direita);
            }

            const nG = document.createElementNS("http://www.w3.org/2000/svg", "g");
            nG.className.baseVal = "svg-node";
            if (node === root) nG.className.baseVal += " root";
            nG.id = `node-g-${node.id}`;

            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", node.x); circle.setAttribute("cy", node.y);
            circle.setAttribute("r", 25);
            circle.setAttribute("class", "svg-node-circle");
            
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", node.x); text.setAttribute("y", node.y);
            text.setAttribute("class", "svg-node-text");
            text.textContent = node.valor;

            nG.appendChild(circle); nG.appendChild(text);
            nodesGrp.appendChild(nG);
        }

        draw(root);
        svgGroup.appendChild(edgesGrp);
        svgGroup.appendChild(nodesGrp);
    }

    function animarAresta(idAresta) {
        const line = document.getElementById(idAresta);
        if(line) {
            const x1 = parseFloat(line.getAttribute("x1")), y1 = parseFloat(line.getAttribute("y1"));
            const x2 = parseFloat(line.getAttribute("x2")), y2 = parseFloat(line.getAttribute("y2"));
            const length = Math.hypot(x2 - x1, y2 - y1);
            line.style.strokeDasharray = length; line.style.strokeDashoffset = length;
            line.classList.add("drawn-anim"); 
        }
    }
}

/* ====================================================
   CÓDIGO C (PRISM JS) - IGUAL A V2, MAS CORES V3 NO CSS
   ==================================================== */
const C_CODES_V3 = {
    struct: {
        filename: "arvore.h (Definição de Nó)",
        code: `typedef struct No {
    int valor;
    struct No* esquerda;
    struct No* direita;
} No;`,
        exps: { 0: "Define a estrutura 'No'.", 1: "O número que fica na gaveta.", 2: "Ponteiro (chave) da gaveta da esquerda.", 3: "Ponteiro (chave) da gaveta da direita." }
    },
    insert: {
        filename: "arvore.c (Inserção)",
        code: `No* inserir(No* raiz, int valor) {
    if (raiz == NULL) return criarNo(valor);
    if (valor < raiz->valor) 
        raiz->esquerda = inserir(raiz->esquerda, valor);
    else if (valor > raiz->valor) 
        raiz->direita = inserir(raiz->direita, valor);
    return raiz;
}`,
        exps: { 1: "Se não tiver gaveta aqui, cria uma nova!", 3: "Se menor, manda a missão pra esquerda.", 5: "Se maior, manda a missão pra direita." }
    },
    delete: {
        filename: "arvore.c (Remoção)",
        code: `// Simplificado para didática básica
No* remover(No* raiz, int valor) {
    if (!raiz) return NULL;
    if (valor < raiz->valor) raiz->esquerda = remover(raiz->esquerda, valor);
    else if (valor > raiz->valor) raiz->direita = remover(raiz->direita, valor);
    else {
        // Encontrou! Agora trata os casos 1, 2 e 3...
        // ... (Para ver os 3 casos, olhe o código fonte completo!)
    }
    return raiz;
}`,
        exps: { 2: "Não encontrou.", 3: "Busca na esquerda pra remover.", 4: "Busca na direita pra remover.", 6: "Aqui é onde a mágica de re-ligar ponteiros acontece!" }
    },
    traversals: {
        filename: "arvore.c (Percursos)",
        code: `void exibirOrdemCrescente(No* raiz) {
    if (raiz) {
        exibirOrdemCrescente(raiz->esquerda);
        printf("%d ", raiz->valor);
        exibirOrdemCrescente(raiz->direita);
    }
}`,
        exps: { 2: "Desce tudo pela esquerda primeiro (os menores).", 3: "Imprime o valor atual.", 4: "Depois explora a direita (os maiores)." }
    }
};

function initCodeViewerV2() {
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
        const item = C_CODES_V3[key];
        filename.textContent = item.filename;
        codeBlock.innerHTML = item.code;
        if (window.Prism) Prism.highlightElement(codeBlock);

        const parentPre = codeBlock.parentElement;
        const oldLayer = parentPre.querySelector(".prism-interactive-layer");
        if(oldLayer) oldLayer.remove();

        const layer = document.createElement("div");
        layer.className = "prism-interactive-layer";
        
        const linesCount = item.code.split('\n').length;
        const lineHeight = 24; // Ajustado no CSS V3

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
        expBox.innerHTML = `<div class="exp-title">Atenção na linha ${line + 1}:</div><div class="exp-desc">${text}</div>`;
    }

    function hideExp() {
        expBox.classList.remove("active-exp");
        expBox.innerHTML = `<div class="exp-placeholder"><span class="exp-icon">👉</span><p>Passe o mouse pelo código!</p></div>`;
    }
}
