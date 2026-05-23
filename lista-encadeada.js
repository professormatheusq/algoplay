/* ====================================================
   LISTA ENCADEADA - MOTOR LÚDICO V3
   ==================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initMouseGlow();
    initPointerPlaygroundList();
    initSimulatorList();
    initCodeViewerList();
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

function initPointerPlaygroundList() {
    const btnCreate = document.getElementById("btn-play-create");
    const btnRight = document.getElementById("btn-play-right");
    const btnReset = document.getElementById("btn-play-reset");
    const heapTableBody = document.getElementById("heap-table-body");
    const variablesList = document.getElementById("variables-list");
    let nodes = {}; 
    const addrs = ["0x8B22", "0x9F41"];

    btnCreate.addEventListener("click", () => {
        nodes.cabeca = { addr: addrs[0], val: 10, next: "NULL", var: "Cabeça (Head)" };
        renderHeap();
        btnCreate.disabled = true; btnRight.disabled = false;
    });

    btnRight.addEventListener("click", () => {
        nodes.vagao2 = { addr: addrs[1], val: 20, next: "NULL", var: "Nó 2" };
        nodes.cabeca.next = nodes.vagao2.addr; 
        renderHeap(); btnRight.disabled = true;
    });

    btnReset.addEventListener("click", () => {
        nodes = {}; renderHeap();
        btnCreate.disabled = false; btnRight.disabled = true;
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
                <td><strong style="color:var(--amber)">Valor: ${node.val}</strong> | Prox: <span style="color:var(--cyan)">${node.next}</span></td>
            `;
            heapTableBody.appendChild(row);

            const varEl = document.createElement("div");
            varEl.className = "variable-item";
            varEl.textContent = `${node.var} = ${node.addr}`;
            variablesList.appendChild(varEl);
        });
    }
}

class NodeList {
    constructor(valor) {
        this.valor = valor;
        this.proximo = null;
        this.id = Math.random().toString(36).substr(2, 9);
        this.x = 0; this.y = 200;
    }
}

function initSimulatorList() {
    let head = null;
    let animationSpeed = 800;
    let totalComparisons = 0;
    let isScenarioRunning = false;

    const svgGroup = document.getElementById("tree-group-pan");
    const svg = document.getElementById("tree-svg");
    
    const inputVal = document.getElementById("input-val");
    const btnInsertEnd = document.getElementById("btn-insert-end");
    const btnInsertStart = document.getElementById("btn-insert-start");
    const btnSearch = document.getElementById("btn-search");
    const btnRemove = document.getElementById("btn-remove");
    const btnClear = document.getElementById("btn-clear-list");
    const rangeSpeed = document.getElementById("range-speed");
    
    const btnScenAppend = document.getElementById("btn-scen-append");
    const btnScenPrepend = document.getElementById("btn-scen-prepend");
    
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
        [btnInsertEnd, btnInsertStart, btnSearch, btnRemove, btnClear, btnScenAppend, btnScenPrepend].forEach(b => b.disabled = state);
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
        compBox.style.color = "var(--blue)";
        setTimeout(() => { compBox.style.transform = "scale(1)"; compBox.style.color = "white"; }, 300);
    }

    function sleep(ms) { return new Promise(r => setTimeout(r, ms || animationSpeed)); }

    btnClear.addEventListener("click", () => {
        head = null; totalComparisons = 0; compBox.textContent = "0";
        recalcularLayout(); resetCamera();
        speak("Lista explodida! Tudo limpo.");
    });

    btnInsertEnd.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return speak("Digite um número primeiro!");
        inputVal.value = "";
        await triggerInsertEnd(val);
    });

    btnInsertStart.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return speak("Digite um número primeiro!");
        inputVal.value = "";
        await triggerInsertStart(val);
    });

    btnSearch.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return speak("Digite um número primeiro!");
        inputVal.value = "";
        await triggerSearch(val);
    });

    btnRemove.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return speak("Digite um número primeiro!");
        inputVal.value = "";
        await triggerRemove(val);
    });

    btnScenAppend.addEventListener("click", async () => {
        if(isScenarioRunning) return;
        lockUI(true);
        speak("Vamos preencher a lista. Inserindo no FINAL exige caminhar até o fim (O(n)).");
        head = null; recalcularLayout(); totalComparisons = 0; compBox.textContent = "0"; resetCamera();
        await sleep(1500);
        for(let i=1; i<=5; i++) {
            await triggerInsertEnd(i*10, true);
            await sleep(500);
        }
        speak("Acabou! Viu como ele sofre pra achar o último vagão quando a lista é grande?");
        lockUI(false);
    });

    btnScenPrepend.addEventListener("click", async () => {
        if(isScenarioRunning) return;
        lockUI(true);
        speak("Agora vamos inserir no INÍCIO. É instantâneo (O(1)), não importa o tamanho da lista!");
        head = null; recalcularLayout(); totalComparisons = 0; compBox.textContent = "0"; resetCamera();
        await sleep(1500);
        for(let i=5; i>=1; i--) {
            await triggerInsertStart(i*10, true);
            await sleep(500);
        }
        speak("Fantástico! Ele só muda a cabeça e pronto.");
        lockUI(false);
    });

    async function triggerInsertEnd(val, isAuto=false) {
        if(!isAuto) lockUI(true);
        const novo = new NodeList(val);
        
        if (!head) {
            speak(`A lista tá vazia. O ${val} será o nosso primeiro vagão (Cabeça)!`);
            head = novo;
            await sleep();
            recalcularLayout();
            if(!isAuto) lockUI(false);
            return;
        }

        speak(`Adicionando no FIM. Precisamos viajar desde o primeiro vagão até achar o NULL...`);
        await sleep();
        let curr = head;
        
        while (curr.proximo !== null) {
            highlightNode(curr.id, "active");
            addComp();
            speak(`Viajando... Vagão ${curr.valor} tem próximo.`);
            await sleep();
            highlightNode(curr.id, "");
            curr = curr.proximo;
        }
        
        highlightNode(curr.id, "active");
        addComp();
        speak(`Achamos o último vagão (${curr.valor}) que aponta para NULL! Ligando o ${val}...`);
        await sleep();
        curr.proximo = novo;
        highlightNode(curr.id, "");
        
        recalcularLayout();
        const nG = document.getElementById(`node-g-${novo.id}`);
        if(nG) nG.classList.add("bouncy");
        
        await sleep();
        if(!isAuto) lockUI(false);
    }

    async function triggerInsertStart(val, isAuto=false) {
        if(!isAuto) lockUI(true);
        const novo = new NodeList(val);
        speak(`Inserindo ${val} no INÍCIO. É O(1) puro!`);
        addComp();
        await sleep();
        
        novo.proximo = head;
        head = novo;
        
        recalcularLayout();
        const nG = document.getElementById(`node-g-${novo.id}`);
        if(nG) nG.classList.add("bouncy");
        speak(`Pronto! A nova Cabeça agora é o ${val}.`);
        
        await sleep();
        if(!isAuto) lockUI(false);
    }

    async function triggerSearch(val) {
        lockUI(true);
        speak(`Iniciando a busca pelo número ${val}... O trem partiu!`);
        let curr = head;
        await sleep();

        while (curr !== null) {
            highlightNode(curr.id, "active");
            addComp();
            
            if (curr.valor === val) {
                speak(`🎉 ACHEI! O ${val} está bem aqui!`);
                highlightNode(curr.id, "target");
                await sleep(2000);
                highlightNode(curr.id, "");
                lockUI(false);
                return;
            }
            speak(`Não é o ${val}. Indo pro próximo vagão...`);
            await sleep();
            highlightNode(curr.id, "");
            curr = curr.proximo;
        }
        
        speak(`😔 Fim da linha (NULL). O ${val} não está nesse trem!`);
        await sleep(2000);
        lockUI(false);
    }

    async function triggerRemove(val) {
        lockUI(true);
        if(!head) {
            speak("A lista já está vazia!");
            lockUI(false); return;
        }

        speak(`Missão: Remover o nó ${val}. Vamos procurar!`);
        await sleep();

        if (head.valor === val) {
            highlightNode(head.id, "target");
            addComp();
            speak(`Opa, é o primeiro nó! Removendo a Cabeça...`);
            await sleep();
            head = head.proximo;
            recalcularLayout();
            speak(`Pronto! Cortamos o primeiro vagão.`);
            lockUI(false); return;
        }

        let curr = head.proximo;
        let prev = head;

        while (curr !== null) {
            highlightNode(curr.id, "active");
            addComp();
            if (curr.valor === val) {
                speak(`Achamos! O ${prev.valor} agora vai ignorar o ${curr.valor} e apontar direto pro próximo!`);
                highlightNode(curr.id, "target");
                await sleep(1500);
                prev.proximo = curr.proximo;
                recalcularLayout();
                speak(`Vagão desengatado com sucesso.`);
                lockUI(false); return;
            }
            speak(`Não é esse. Avançando...`);
            await sleep();
            highlightNode(curr.id, "");
            prev = curr;
            curr = curr.proximo;
        }

        speak(`Chegamos no NULL. O número ${val} não foi encontrado para remoção.`);
        await sleep();
        lockUI(false);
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
        if (!head) return;
        
        let curr = head;
        let x = 100;
        const y = 200;
        const gap = 150;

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
        if (!head) return;

        // Definir marker para as setas da lista
        const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        defs.innerHTML = `<marker id="arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(255,255,255,0.4)"/></marker>`;
        svgGroup.appendChild(defs);

        const edgesGrp = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const nodesGrp = document.createElementNS("http://www.w3.org/2000/svg", "g");

        let curr = head;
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
            if (curr === head) nG.className.baseVal += " root"; // pra pintar de verde a cabeça
            nG.id = `node-g-${curr.id}`;

            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", curr.x); circle.setAttribute("cy", curr.y);
            circle.setAttribute("r", 25);
            circle.setAttribute("class", "svg-node-circle");
            
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", curr.x); text.setAttribute("y", curr.y);
            text.setAttribute("class", "svg-node-text");
            text.textContent = curr.valor;

            nG.appendChild(circle); nG.appendChild(text);
            
            // Texto em baixo (NULL ou nada)
            if(!curr.proximo) {
                const nullTxt = document.createElementNS("http://www.w3.org/2000/svg", "text");
                nullTxt.setAttribute("x", curr.x + 60); nullTxt.setAttribute("y", curr.y + 5);
                nullTxt.setAttribute("fill", "var(--rose)"); nullTxt.setAttribute("font-family", "JetBrains Mono"); nullTxt.setAttribute("font-weight", "bold");
                nullTxt.textContent = "-> NULL";
                nG.appendChild(nullTxt);
            }

            nodesGrp.appendChild(nG);
            curr = curr.proximo;
        }

        svgGroup.appendChild(edgesGrp);
        svgGroup.appendChild(nodesGrp);
    }
}

const C_CODES_LIST = {
    struct: {
        filename: "lista.h (Definição)",
        code: `typedef struct No {
    int valor;
    struct No* proximo;
} No;

No* cabeca = NULL; // O trem começa vazio`,
        exps: { 0: "Define a estrutura do vagão.", 1: "A carga do vagão.", 2: "O barbante que aponta pro próximo vagão.", 5: "A cabeça da lista, o primeiro vagão de todos." }
    },
    insertEnd: {
        filename: "lista.c (Inserir no Fim)",
        code: `void inserirFim(int valor) {
    No* novo = criarNo(valor);
    if (cabeca == NULL) {
        cabeca = novo;
        return;
    }
    No* atual = cabeca;
    while (atual->proximo != NULL) {
        atual = atual->proximo;
    }
    atual->proximo = novo;
}`,
        exps: { 1: "Aloca a gaveta de memória pro novo vagão.", 2: "Se o trem tá vazio...", 3: "O novo vagão vira a própria cabeça do trem!", 6: "Se já tem vagões, precisamos viajar a partir do primeiro.", 7: "Enquanto não chegar na parede (NULL)...", 8: "Avança para o próximo vagão.", 10: "Achou o fim! Engata o novo vagão lá." }
    },
    insertStart: {
        filename: "lista.c (Inserir no Início)",
        code: `void inserirInicio(int valor) {
    No* novo = criarNo(valor);
    novo->proximo = cabeca;
    cabeca = novo;
}`,
        exps: { 1: "Cria o vagão.", 2: "Faz o novo vagão apontar pro vagão que era o primeiro.", 3: "Atualiza a variável 'cabeca' pra dizer que o novo assumiu a liderança." }
    },
    remove: {
        filename: "lista.c (Remover)",
        code: `void remover(int valor) {
    if (cabeca == NULL) return;
    if (cabeca->valor == valor) {
        No* lixo = cabeca;
        cabeca = cabeca->proximo;
        free(lixo);
        return;
    }
    No* atual = cabeca->proximo;
    No* anterior = cabeca;
    while (atual != NULL && atual->valor != valor) {
        anterior = atual;
        atual = atual->proximo;
    }
    if (atual != NULL) {
        anterior->proximo = atual->proximo;
        free(atual);
    }
}`,
        exps: { 2: "Se for o primeiro vagão que queremos apagar...", 4: "A cabeça passa a ser o SEGUNDO vagão.", 5: "Joga o vagão antigo fora (libera a memória).", 10: "Viaja com dois ponteiros até achar o vagão.", 15: "Desengata o vagão ruim fazendo o anterior apontar pro próximo do ruim." }
    }
};

function initCodeViewerList() {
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
        const item = C_CODES_LIST[key];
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
