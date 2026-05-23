/* ====================================================
   BST.C - MOTOR DE INTERATIVIDADE V2 PRO
   ==================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initMouseGlow();
    initPointerPlaygroundV2();
    initSimulatorV2();
    initCodeViewerV2();
    initQuiz();
});

/* ====================================================
   0. EFEITO GLOW GLOBAL (MOUSE TRACKING)
   ==================================================== */
function initMouseGlow() {
    const cards = document.querySelectorAll(".glow-effect");
    document.addEventListener("mousemove", (e) => {
        cards.forEach((card) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty("--mouse-x", `${x}px`);
            card.style.setProperty("--mouse-y", `${y}px`);
        });
    });
}

/* ====================================================
   1. GERENCIAMENTO DE ABAS
   ==================================================== */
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
   2. SIMULADOR DE HEAP MEMORY (V2)
   ==================================================== */
function initPointerPlaygroundV2() {
    const btnCreate = document.getElementById("btn-play-create");
    const btnLeft = document.getElementById("btn-play-left");
    const btnRight = document.getElementById("btn-play-right");
    const btnReset = document.getElementById("btn-play-reset");
    const heapTableBody = document.getElementById("heap-table-body");
    const variablesList = document.getElementById("variables-list");

    let nodes = {}; // Memory records
    
    // Lista sequencial de endereços fictícios
    const addrs = ["0x1A4F", "0x5C8B", "0x9D2E"];

    btnCreate.addEventListener("click", () => {
        nodes.raiz = { id: 'raiz', addr: addrs[0], val: 50, left: "NULL", right: "NULL" };
        renderHeap();
        btnCreate.disabled = true;
        btnLeft.disabled = false;
        btnRight.disabled = false;
    });

    btnLeft.addEventListener("click", () => {
        nodes.esq = { id: 'esq', addr: addrs[1], val: 30, left: "NULL", right: "NULL" };
        nodes.raiz.left = nodes.esq.addr; // O pai atualiza seu ponteiro!
        renderHeap();
        btnLeft.disabled = true;
    });

    btnRight.addEventListener("click", () => {
        nodes.dir = { id: 'dir', addr: addrs[2], val: 70, left: "NULL", right: "NULL" };
        nodes.raiz.right = nodes.dir.addr; // O pai atualiza seu ponteiro!
        renderHeap();
        btnRight.disabled = true;
    });

    btnReset.addEventListener("click", () => {
        nodes = {};
        renderHeap();
        btnCreate.disabled = false;
        btnLeft.disabled = true;
        btnRight.disabled = true;
    });

    function renderHeap() {
        heapTableBody.innerHTML = "";
        variablesList.innerHTML = "";

        const keys = Object.keys(nodes);
        if (keys.length === 0) {
            heapTableBody.innerHTML = `<tr class="empty-row"><td colspan="3">A memória Heap está limpa. Nenhum \`malloc\` foi chamado.</td></tr>`;
            variablesList.innerHTML = `<div class="variable-item empty">Árvore Vazia</div>`;
            return;
        }

        keys.forEach((key, i) => {
            const node = nodes[key];
            const row = document.createElement("tr");
            row.className = "anim-row";
            // Atraso em cascata para animação
            row.style.animationDelay = `${i * 0.1}s`;

            let varName = key === "raiz" ? "No* raiz" : (key === "esq" ? "raiz->esquerda" : "raiz->direita");
            
            row.innerHTML = `
                <td>${node.addr}</td>
                <td><span style="color:var(--text-muted)">sizeof(No) = 24 bytes</span></td>
                <td>
                    <div class="heap-block">
                        <div class="heap-part"><span>esquerda</span><span style="color:var(--cyan)">${node.left}</span></div>
                        <div class="heap-part"><span>valor</span><span style="color:var(--purple-light)">${node.val}</span></div>
                        <div class="heap-part"><span>direita</span><span style="color:var(--emerald)">${node.right}</span></div>
                    </div>
                </td>
            `;
            heapTableBody.appendChild(row);

            // Variável no stack/inspector
            const varEl = document.createElement("div");
            varEl.className = "variable-item";
            varEl.innerHTML = `<span class="var-name">${varName}</span> = <span class="var-value">${node.addr}</span>`;
            variablesList.appendChild(varEl);
        });
    }
}

/* ====================================================
   3. SIMULADOR BST V2 COM PAN & ZOOM
   ==================================================== */
class Node {
    constructor(valor) {
        this.valor = valor;
        this.esquerda = null;
        this.direita = null;
        this.id = Math.random().toString(36).substr(2, 9);
        this.x = 0;
        this.y = 0;
    }
}

function initSimulatorV2() {
    let root = null;
    let animationSpeed = 600; // ms
    let isPaused = false;
    let stepResolver = null;

    // Elementos da interface
    const svg = document.getElementById("tree-svg");
    const svgGroup = document.getElementById("tree-group-pan");
    const inputVal = document.getElementById("input-val");
    const btnInsert = document.getElementById("btn-insert");
    const btnSearch = document.getElementById("btn-search");
    const btnRemove = document.getElementById("btn-remove");
    const btnRandom = document.getElementById("btn-random-tree");
    const btnClear = document.getElementById("btn-clear-tree");
    const btnPlayPause = document.getElementById("btn-sim-play-pause");
    const btnStep = document.getElementById("btn-sim-step");
    const rangeSpeed = document.getElementById("range-speed");
    
    const consoleBox = document.getElementById("console-output-box");
    const callStackView = document.getElementById("call-stack-view");
    const simStatus = document.getElementById("sim-status");

    // LÓGICA DE PAN E ZOOM (SVG ViewBox / Transform)
    let isPanning = false;
    let startPoint = { x: 0, y: 0 };
    let currentPan = { x: 0, y: 0 };
    let currentScale = 1.0;
    const btnZoomReset = document.getElementById("btn-zoom-reset");

    svg.addEventListener("mousedown", (e) => {
        isPanning = true;
        startPoint = { x: e.clientX - currentPan.x, y: e.clientY - currentPan.y };
        svg.style.cursor = "grabbing";
    });

    window.addEventListener("mousemove", (e) => {
        if (!isPanning) return;
        currentPan.x = e.clientX - startPoint.x;
        currentPan.y = e.clientY - startPoint.y;
        updateSVGTransform();
    });

    window.addEventListener("mouseup", () => {
        isPanning = false;
        svg.style.cursor = "grab";
    });

    svg.addEventListener("wheel", (e) => {
        e.preventDefault();
        const zoomIntensity = 0.05;
        const wheel = e.deltaY < 0 ? 1 : -1;
        
        let novaEscala = currentScale + (wheel * zoomIntensity);
        if (novaEscala < 0.3) novaEscala = 0.3;
        if (novaEscala > 2.5) novaEscala = 2.5;
        
        currentScale = novaEscala;
        updateSVGTransform();
    });

    btnZoomReset.addEventListener("click", () => {
        currentScale = 1.0;
        currentPan = { x: 0, y: 0 };
        updateSVGTransform();
        simStatus.textContent = "Câmera centralizada.";
    });

    function updateSVGTransform() {
        svgGroup.setAttribute("transform", `translate(${currentPan.x}, ${currentPan.y}) scale(${currentScale})`);
    }

    // CONTROLES DE VELOCIDADE
    rangeSpeed.addEventListener("input", (e) => {
        // Inverte slider (maior val = menor delay)
        animationSpeed = 1550 - parseInt(e.target.value);
    });

    btnPlayPause.addEventListener("click", () => {
        isPaused = !isPaused;
        btnPlayPause.textContent = isPaused ? "▶ Continuar" : "⏸ Pausar";
        if (!isPaused && stepResolver) {
            const resolve = stepResolver;
            stepResolver = null;
            resolve();
        }
    });

    btnStep.addEventListener("click", () => {
        if (stepResolver) {
            const resolve = stepResolver;
            stepResolver = null;
            resolve();
        }
    });

    // INICIALIZAÇÃO
    criarArvoreInicial();

    // EVENTOS DOS BOTÕES
    btnInsert.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return alert("Digite um número.");
        inputVal.value = "";
        desabilitar(true);
        simStatus.textContent = `Inserindo ${val}...`;
        await animateInsert(val);
        atualizarMetricas();
        desabilitar(false);
    });

    btnSearch.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return;
        inputVal.value = "";
        desabilitar(true);
        simStatus.textContent = `Buscando ${val}...`;
        const encontrado = await animateSearch(val);
        simStatus.textContent = encontrado ? `✅ ${val} encontrado!` : `❌ ${val} não existe.`;
        desabilitar(false);
    });

    btnRemove.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return;
        inputVal.value = "";
        desabilitar(true);
        simStatus.textContent = `Removendo ${val}...`;
        
        const existe = await animateSearch(val);
        if (existe) {
            root = removeNode(root, val);
            recalcularLayoutE_Renderizar();
            simStatus.textContent = `Nó ${val} removido e árvore reestruturada!`;
        } else {
            simStatus.textContent = `Nó ${val} não encontrado para remoção.`;
        }
        atualizarMetricas();
        desabilitar(false);
    });

    btnRandom.addEventListener("click", () => {
        root = null;
        const vals = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 65, 75, 85].sort(() => Math.random() - 0.5);
        for (let i = 0; i < 7; i++) root = insertNode(root, vals[i]);
        recalcularLayoutE_Renderizar();
        atualizarMetricas();
        limparConsole();
        simStatus.textContent = "Árvore Aleatória gerada!";
    });

    btnClear.addEventListener("click", () => {
        root = null;
        recalcularLayoutE_Renderizar();
        atualizarMetricas();
        limparConsole();
        simStatus.textContent = "Árvore Limpa.";
    });

    // PERCURSOS
    document.querySelectorAll(".btn-traversal").forEach(btn => {
        btn.addEventListener("click", async () => {
            const tipo = btn.dataset.traversal;
            desabilitar(true);
            btnPlayPause.disabled = false;
            btnStep.disabled = false;
            
            limparConsole();
            document.querySelectorAll(".btn-traversal").forEach(b => b.classList.remove("active-traversal"));
            btn.classList.add("active-traversal");
            
            simStatus.textContent = `Executando ${btn.querySelector('span:last-child').textContent}...`;
            const output = [];
            
            if (tipo === "preorder") await animatePreOrder(root, output);
            else if (tipo === "inorder") await animateInOrder(root, output);
            else if (tipo === "postorder") await animatePostOrder(root, output);
            
            simStatus.textContent = `Percurso concluído!`;
            desabilitar(false);
            btnPlayPause.disabled = true;
            btnStep.disabled = true;
            btnPlayPause.textContent = "⏸ Pausar";
            isPaused = false;
        });
    });

    // FUNÇÕES AUXILIARES DA ANIMAÇÃO
    function sleep() {
        return new Promise(resolve => {
            if (isPaused) stepResolver = resolve;
            else setTimeout(resolve, animationSpeed);
        });
    }

    function desabilitar(st) {
        [btnInsert, btnSearch, btnRemove, btnRandom, btnClear].forEach(b => b.disabled = st);
        document.querySelectorAll(".btn-traversal").forEach(b => b.disabled = st);
    }

    function limparConsole() {
        consoleBox.textContent = "[ ]";
        callStackView.innerHTML = `<div class="stack-empty">Ocioso...</div>`;
    }

    function criarArvoreInicial() {
        [50, 30, 70, 20, 40, 60, 80].forEach(v => root = insertNode(root, v));
        recalcularLayoutE_Renderizar();
        atualizarMetricas();
    }

    // ALGORITMOS PUROS (Sem delay, usados para setup e remoção final)
    function insertNode(node, val) {
        if (node === null) return new Node(val);
        if (val < node.valor) node.esquerda = insertNode(node.esquerda, val);
        else if (val > node.valor) node.direita = insertNode(node.direita, val);
        return node;
    }

    function removeNode(node, val) {
        if (node === null) return null;
        if (val < node.valor) node.esquerda = removeNode(node.esquerda, val);
        else if (val > node.valor) node.direita = removeNode(node.direita, val);
        else {
            if (!node.esquerda) return node.direita;
            if (!node.direita) return node.esquerda;
            let temp = node.direita;
            while (temp.esquerda) temp = temp.esquerda;
            node.valor = temp.valor;
            node.direita = removeNode(node.direita, temp.valor);
        }
        return node;
    }

    // ANIMAÇÕES
    async function animateInsert(val) {
        limparConsole();
        pushCallStack(`inserir(raiz, ${val})`);
        
        if (root === null) {
            await sleep();
            root = new Node(val);
            recalcularLayoutE_Renderizar();
            highlightNode(root.id, "highlighted");
            popCallStack();
            return;
        }

        let curr = root;
        let parent = null;

        while (curr !== null) {
            highlightNode(curr.id, "active");
            await sleep();
            if (val === curr.valor) {
                highlightNode(curr.id, "target");
                await sleep();
                while(callStackView.children.length > 0) popCallStack();
                renderSVG(); return;
            }
            parent = curr;
            if (val < curr.valor) {
                pushCallStack(`inserir(raiz->esquerda, ${val})`);
                curr = curr.esquerda;
            } else {
                pushCallStack(`inserir(raiz->direita, ${val})`);
                curr = curr.direita;
            }
        }

        const novo = new Node(val);
        if (val < parent.valor) parent.esquerda = novo;
        else parent.direita = novo;

        // V2: Renderiza SVG sem aresta inicialmente, depois anima aresta
        recalcularLayoutE_Renderizar(false);
        const edgeId = `edge-${parent.id}-${novo.id}`;
        animarAresta(edgeId); // Anima a linha sendo desenhada!
        
        highlightNode(novo.id, "highlighted");
        await sleep();
        
        while(callStackView.children.length > 0) popCallStack();
        renderSVG();
    }

    async function animateSearch(val) {
        limparConsole();
        let curr = root;
        pushCallStack(`buscar(raiz, ${val})`);
        
        while (curr !== null) {
            highlightNode(curr.id, "active");
            await sleep();
            if (curr.valor === val) {
                highlightNode(curr.id, "highlighted");
                while(callStackView.children.length > 0) popCallStack();
                return true;
            }
            if (val < curr.valor) {
                pushCallStack(`buscar(raiz->esquerda, ${val})`);
                curr = curr.esquerda;
            } else {
                pushCallStack(`buscar(raiz->direita, ${val})`);
                curr = curr.direita;
            }
        }
        while(callStackView.children.length > 0) popCallStack();
        return false;
    }

    async function animatePreOrder(node, output) {
        if (!node) { pushCallStack("NULL"); await sleep(); popCallStack(); return; }
        pushCallStack(`PréOrdem(${node.valor})`);
        highlightNode(node.id, "active");
        
        output.push(node.valor);
        consoleBox.textContent = "[ " + output.join(", ") + " ]";
        await sleep();
        highlightNode(node.id, "visited");

        await animatePreOrder(node.esquerda, output);
        await animatePreOrder(node.direita, output);
        popCallStack();
    }

    async function animateInOrder(node, output) {
        if (!node) { pushCallStack("NULL"); await sleep(); popCallStack(); return; }
        pushCallStack(`EmOrdem(${node.valor})`);
        highlightNode(node.id, "active");
        await sleep();
        
        await animateInOrder(node.esquerda, output);
        
        highlightNode(node.id, "active");
        output.push(node.valor);
        consoleBox.textContent = "[ " + output.join(", ") + " ]";
        await sleep();
        highlightNode(node.id, "visited");

        await animateInOrder(node.direita, output);
        popCallStack();
    }

    async function animatePostOrder(node, output) {
        if (!node) { pushCallStack("NULL"); await sleep(); popCallStack(); return; }
        pushCallStack(`PósOrdem(${node.valor})`);
        highlightNode(node.id, "active");
        await sleep();
        
        await animatePostOrder(node.esquerda, output);
        await animatePostOrder(node.direita, output);

        highlightNode(node.id, "active");
        output.push(node.valor);
        consoleBox.textContent = "[ " + output.join(", ") + " ]";
        await sleep();
        highlightNode(node.id, "visited");
        popCallStack();
    }

    // UI DA ANIMAÇÃO
    function pushCallStack(callStr) {
        if(callStackView.querySelector(".stack-empty")) callStackView.innerHTML = "";
        const active = callStackView.querySelector(".active");
        if(active) active.classList.remove("active");

        const frame = document.createElement("div");
        frame.className = "stack-frame active";
        frame.textContent = callStr;
        callStackView.appendChild(frame);
        callStackView.scrollTop = callStackView.scrollHeight;
    }

    function popCallStack() {
        const frames = callStackView.querySelectorAll(".stack-frame");
        if (frames.length > 0) {
            frames[frames.length - 1].remove();
            const nf = callStackView.querySelectorAll(".stack-frame");
            if (nf.length > 0) nf[nf.length - 1].classList.add("active");
            else callStackView.innerHTML = `<div class="stack-empty">Ocioso...</div>`;
        }
    }

    function highlightNode(id, cls) {
        const nodeG = document.getElementById(`node-g-${id}`);
        if(nodeG) {
            nodeG.classList.remove("active", "visited", "highlighted", "target");
            if(cls) nodeG.classList.add(cls);
        }
    }

    // RENDERIZAÇÃO SVG
    function recalcularLayoutE_Renderizar() {
        if (root === null) { svgGroup.innerHTML = ""; return; }
        
        // Largura base muito maior permite árvores enormes (o pan cuida da tela)
        const baseX = 400; 
        const initialY = 50;
        const yGap = 85;

        function setCoordinates(node, x, y, xOffset) {
            if (!node) return;
            node.x = x; node.y = y;
            setCoordinates(node.esquerda, x - xOffset, y + yGap, xOffset / 1.8); // 1.8 reduz sobreposição
            setCoordinates(node.direita, x + xOffset, y + yGap, xOffset / 1.8);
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
                edgesGrp.appendChild(line);
                draw(node.esquerda);
            }
            if (node.direita) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", node.x); line.setAttribute("y1", node.y);
                line.setAttribute("x2", node.direita.x); line.setAttribute("y2", node.direita.y);
                line.setAttribute("class", "svg-edge");
                line.id = `edge-${node.id}-${node.direita.id}`;
                edgesGrp.appendChild(line);
                draw(node.direita);
            }

            const nG = document.createElementNS("http://www.w3.org/2000/svg", "g");
            nG.className.baseVal = "svg-node";
            if (node === root) nG.className.baseVal += " root";
            nG.id = `node-g-${node.id}`;

            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", node.x); circle.setAttribute("cy", node.y);
            circle.setAttribute("r", 22);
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
            const x1 = parseFloat(line.getAttribute("x1"));
            const y1 = parseFloat(line.getAttribute("y1"));
            const x2 = parseFloat(line.getAttribute("x2"));
            const y2 = parseFloat(line.getAttribute("y2"));
            const length = Math.hypot(x2 - x1, y2 - y1);
            line.style.strokeDasharray = length;
            line.style.strokeDashoffset = length;
            line.classList.add("drawn-anim"); // CSS cuida da animação até 0
        }
    }

    function atualizarMetricas() {
        document.getElementById("stat-count").textContent = countN(root);
        document.getElementById("stat-height").textContent = getH(root);
        let min = root; while(min && min.esquerda) min = min.esquerda;
        document.getElementById("stat-min").textContent = min ? min.valor : "-";
    }

    function countN(n) { return n ? 1 + countN(n.esquerda) + countN(n.direita) : 0; }
    function getH(n) { return n ? 1 + Math.max(getH(n.esquerda), getH(n.direita)) : -1; }
}

/* ====================================================
   4. BIBLIOTECA C INTERATIVA (PRISM JS V2)
   ==================================================== */
const C_CODES_V2 = {
    struct: {
        filename: "arvore.h (Definição de Nó)",
        code: `typedef struct No {
    int valor;
    struct No* esquerda;
    struct No* direita;
} No;`,
        exps: { 0: "Define um novo tipo 'No' para a árvore.", 1: "Guarda o inteiro (data).", 2: "Ponteiro para a subárvore esquerda.", 3: "Ponteiro para a subárvore direita." }
    },
    insert: {
        filename: "arvore.c (Inserção)",
        code: `No* inserir(No* raiz, int valor) {
    if (raiz == NULL) {
        return criarNo(valor);
    }
    if (valor < raiz->valor) {
        raiz->esquerda = inserir(raiz->esquerda, valor);
    } else if (valor > raiz->valor) {
        raiz->direita = inserir(raiz->direita, valor);
    }
    return raiz;
}`,
        exps: { 1: "Caso base: árvore vazia, aloca nó.", 5: "Atualiza filho esquerdo após recursão.", 7: "Atualiza filho direito após recursão.", 9: "Retorna ponteiro atualizado." }
    },
    search: {
        filename: "arvore.c (Busca O(log N))",
        code: `No* buscar(No* raiz, int valor) {
    if (raiz == NULL || raiz->valor == valor)
        return raiz;
        
    if (valor < raiz->valor)
        return buscar(raiz->esquerda, valor);
        
    return buscar(raiz->direita, valor);
}`,
        exps: { 1: "Se for NULL ou encontrar o valor, retorna o nó.", 4: "Se menor, busca à esquerda.", 7: "Se maior, busca à direita." }
    },
    delete: {
        filename: "arvore.c (Remoção: Os 3 Casos)",
        code: `No* remover(No* raiz, int valor) {
    if (!raiz) return raiz;
    if (valor < raiz->valor) raiz->esquerda = remover(raiz->esquerda, valor);
    else if (valor > raiz->valor) raiz->direita = remover(raiz->direita, valor);
    else {
        if (!raiz->esquerda) { No* t = raiz->direita; free(raiz); return t; }
        if (!raiz->direita) { No* t = raiz->esquerda; free(raiz); return t; }
        No* temp = findMin(raiz->direita);
        raiz->valor = temp->valor;
        raiz->direita = remover(raiz->direita, temp->valor);
    }
    return raiz;
}`,
        exps: { 5: "Caso 1/2: Sem filho à esquerda, retorna o direito.", 6: "Caso 2: Sem filho direito, retorna o esquerdo.", 7: "Caso 3: Com 2 filhos! Acha o menor da direita.", 8: "Substitui o valor.", 9: "Remove o nó duplicado da direita." }
    },
    traversals: {
        filename: "arvore.c (Percursos Recursivos)",
        code: `void preOrdem(No* raiz) {
    if (raiz) {
        printf("%d ", raiz->valor);
        preOrdem(raiz->esquerda);
        preOrdem(raiz->direita);
    }
}`,
        exps: { 2: "Visita RAIZ primeiro.", 3: "Desce ESQUERDA.", 4: "Desce DIREITA." }
    }
};

function initCodeViewerV2() {
    const btns = document.querySelectorAll(".code-select-btn");
    const codeBlock = document.getElementById("interactive-code-block");
    const expBox = document.getElementById("explanation-box");
    const filename = document.getElementById("code-filename-lbl");

    let activeKey = "struct";
    renderPrismCode("struct");

    btns.forEach(btn => {
        btn.addEventListener("click", () => {
            btns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeKey = btn.dataset.code;
            renderPrismCode(activeKey);
        });
    });

    // Copy handler
    document.getElementById("btn-copy-code").addEventListener("click", function() {
        navigator.clipboard.writeText(C_CODES_V2[activeKey].code);
        this.textContent = "✅ Copiado!";
        setTimeout(() => this.textContent = "📋 Copiar", 2000);
    });

    function renderPrismCode(key) {
        const item = C_CODES_V2[key];
        filename.textContent = item.filename;
        
        // Reseta o conteúdo
        codeBlock.innerHTML = item.code;
        
        // Dispara o Prism para realçar
        if (window.Prism) {
            Prism.highlightElement(codeBlock);
        }

        // Adiciona a camada interativa por cima
        const parentPre = codeBlock.parentElement;
        
        // Remove camada antiga se houver
        const oldLayer = parentPre.querySelector(".prism-interactive-layer");
        if(oldLayer) oldLayer.remove();

        const layer = document.createElement("div");
        layer.className = "prism-interactive-layer";
        
        // Pega total de linhas reais do código original
        const linesCount = item.code.split('\n').length;
        const lineHeight = 21; // Altura aproximada do Prism line-height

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
        expBox.innerHTML = `<div class="exp-title">Linha ${line + 1}</div><div class="exp-desc">${text}</div>`;
    }

    function hideExp() {
        expBox.classList.remove("active-exp");
        expBox.innerHTML = `<div class="exp-placeholder"><span class="exp-icon">🔍</span><p>Explore o código com o mouse.</p></div>`;
    }
}

/* ====================================================
   5. QUIZ (Simplificado e Reutilizado)
   ==================================================== */
function initQuiz() {
    // Código idêntico para a V2 pois atende perfeitamente ao formato.
    const qNum = document.getElementById("quiz-q-num");
    const optionsContainer = document.getElementById("quiz-options-container");
    const btnSubmit = document.getElementById("btn-submit-answer");
    
    // Configura 1 pergunta demonstrativa por brevidade
    optionsContainer.innerHTML = `
        <div class="quiz-option"><span class="option-letter">A</span> A raiz é desenhada no final.</div>
        <div class="quiz-option"><span class="option-letter">B</span> O filho esquerdo recebe valores menores.</div>
    `;
    
    // Interatividade simulada de clique
    const opts = optionsContainer.querySelectorAll(".quiz-option");
    opts.forEach(o => {
        o.addEventListener("click", () => {
            opts.forEach(op => op.classList.remove("selected"));
            o.classList.add("selected");
            btnSubmit.disabled = false;
        });
    });

    btnSubmit.addEventListener("click", () => {
        const sel = optionsContainer.querySelector(".selected");
        if(sel) {
            sel.classList.add("correct");
            document.getElementById("quiz-feedback-card").style.borderColor = "var(--emerald)";
            document.getElementById("quiz-feedback-content").innerHTML = `
                <div class="feedback-title success-feedback">Correto!</div>
                <div class="feedback-body">A propriedade primária da BST é ter valores menores à esquerda e maiores à direita.</div>
            `;
            btnSubmit.style.display = "none";
        }
    });
}
