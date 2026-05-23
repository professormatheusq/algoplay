/* ====================================================
   PILHA (STACK) - MOTOR LÚDICO V3
   ==================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initMouseGlow();
    initPointerPlaygroundStack();
    initSimulatorStack();
    initCodeViewerStack();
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

function initPointerPlaygroundStack() {
    const btnCreate = document.getElementById("btn-play-create");
    const btnReset = document.getElementById("btn-play-reset");
    const heapTableBody = document.getElementById("heap-table-body");
    const variablesList = document.getElementById("variables-list");
    let nodes = []; 
    const addrs = ["0x10A", "0x20B", "0x30C", "0x40D"];

    btnCreate.addEventListener("click", () => {
        if(nodes.length >= 4) return;
        const oldTop = nodes.length > 0 ? nodes[nodes.length - 1].addr : "NULL";
        const novo = { addr: addrs[nodes.length], val: Math.floor(Math.random()*90)+10, next: oldTop, var: "Topo" };
        
        // Remove label de 'Topo' dos antigos
        nodes.forEach(n => n.var = "Corpo da Pilha");
        nodes.push(novo);
        
        renderHeap();
    });

    btnReset.addEventListener("click", () => {
        nodes = []; renderHeap();
    });

    function renderHeap() {
        heapTableBody.innerHTML = ""; variablesList.innerHTML = "";
        if (nodes.length === 0) {
            heapTableBody.innerHTML = `<tr class="empty-row"><td colspan="2">Pilha vazia.</td></tr>`;
            return;
        }

        // Renderiza invertido para o TOPO ficar em cima na tabela
        [...nodes].reverse().forEach((node, i) => {
            const row = document.createElement("tr");
            row.className = "anim-row"; row.style.animationDelay = `${i * 0.1}s`;
            row.innerHTML = `
                <td>${node.addr}</td>
                <td><strong style="color:var(--amber)">Valor: ${node.val}</strong> | Abaixo: <span style="color:var(--cyan)">${node.next}</span></td>
            `;
            heapTableBody.appendChild(row);

            if(node.var === "Topo") {
                const varEl = document.createElement("div");
                varEl.className = "variable-item";
                varEl.textContent = `Ponteiro TOPO = ${node.addr}`;
                variablesList.appendChild(varEl);
            }
        });
    }
}

class NodeStack {
    constructor(valor) {
        this.valor = valor;
        this.abaixo = null;
        this.id = Math.random().toString(36).substr(2, 9);
        this.x = 400; this.y = 0;
    }
}

function initSimulatorStack() {
    let topo = null;
    let animationSpeed = 800;
    let isScenarioRunning = false;
    let count = 0; // Quantidade de blocos para controle visual

    const svgGroup = document.getElementById("tree-group-pan");
    const svg = document.getElementById("tree-svg");
    
    const inputVal = document.getElementById("input-val");
    const btnPush = document.getElementById("btn-push");
    const btnPop = document.getElementById("btn-pop");
    const btnClear = document.getElementById("btn-clear-stack");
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
        [btnPush, btnPop, btnClear, btnScenPush, btnScenPop].forEach(b => b.disabled = state);
    }

    function speak(text) {
        narrator.textContent = text;
        narrator.parentElement.style.animation = "none";
        setTimeout(() => narrator.parentElement.style.animation = "float 3s infinite", 50);
    }
    
    function addComp() {
        compBox.textContent = "1 (O(1))";
        compBox.style.transform = "scale(1.5)";
        compBox.style.color = "var(--rose)";
        setTimeout(() => { compBox.style.transform = "scale(1)"; compBox.style.color = "white"; }, 300);
    }

    function sleep(ms) { return new Promise(r => setTimeout(r, ms || animationSpeed)); }

    btnClear.addEventListener("click", () => {
        topo = null; count = 0;
        recalcularLayout(); resetCamera();
        speak("Pilha derrubada!");
    });

    btnPush.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) return speak("Qual o valor do prato que vamos empilhar?");
        inputVal.value = "";
        await triggerPush(val);
    });

    btnPop.addEventListener("click", async () => {
        await triggerPop();
    });

    btnScenPush.addEventListener("click", async () => {
        if(isScenarioRunning) return;
        lockUI(true);
        speak("Construindo a torre prato por prato!");
        topo = null; count = 0; recalcularLayout(); resetCamera();
        await sleep(1000);
        for(let i=1; i<=5; i++) {
            await triggerPush(i*10, true);
            await sleep(500);
        }
        speak("Pilha cheia! O 50 é o Topo e o 10 ficou lá embaixo inacessível!");
        lockUI(false);
    });

    btnScenPop.addEventListener("click", async () => {
        if(isScenarioRunning) return;
        if(!topo) { speak("A pilha tá vazia! Adicione algo primeiro."); return; }
        lockUI(true);
        speak("Esvaziando a pilha usando LIFO (o último sai primeiro)!");
        while(topo != null) {
            await triggerPop(true);
            await sleep(800);
        }
        speak("Pilha vazia!");
        lockUI(false);
    });

    async function triggerPush(val, isAuto=false) {
        if(!isAuto) lockUI(true);
        const novo = new NodeStack(val);
        
        speak(`Push(${val}): Criando o bloco...`);
        addComp();
        await sleep();
        
        novo.abaixo = topo;
        topo = novo;
        count++;
        
        recalcularLayout();
        const nG = document.getElementById(`node-g-${novo.id}`);
        if(nG) {
            nG.classList.add("bouncy");
            // Efeito visual caindo de cima
            const currentY = novo.y;
            nG.style.transform = `translateY(-200px)`;
            setTimeout(() => { nG.style.transform = `translateY(0px)`; }, 50);
        }
        
        speak(`Pronto! O bloco ${val} é o nosso novo TOPO.`);
        await sleep();
        if(!isAuto) lockUI(false);
    }

    async function triggerPop(isAuto=false) {
        if(!topo) {
            speak("A pilha já está vazia! Não tem como dar Pop.");
            return;
        }
        if(!isAuto) lockUI(true);
        
        speak(`Pop(): Removendo o bloco do topo (${topo.valor})...`);
        addComp();
        
        const nG = document.getElementById(`node-g-${topo.id}`);
        if(nG) {
            highlightNode(topo.id, "target");
            await sleep();
            nG.style.transform = `translateY(-300px)`; // voa pra cima
            nG.style.opacity = "0";
        }
        
        await sleep();
        topo = topo.abaixo;
        count--;
        recalcularLayout();
        
        if(topo) speak(`Bloco removido. O novo topo agora é o ${topo.valor}.`);
        else speak("Bloco removido. A pilha ficou vazia!");
        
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
        if (!topo) return;
        
        let curr = topo;
        const x = 400;
        let y = 350; // Começa perto da base da tela
        const gap = 80;
        
        // Como 'topo' é o primeiro da lista ligada, mas o mais ALTO da tela,
        // vamos pré-calcular a altura total para que o fundo fique fixo
        let size = 0;
        let tmp = topo;
        while(tmp) { size++; tmp = tmp.abaixo; }
        
        y = 350 - (size * gap);

        while(curr) {
            y += gap;
            curr.x = x;
            curr.y = y;
            curr = curr.abaixo;
        }
        renderSVG();
    }

    function renderSVG() {
        svgGroup.innerHTML = "";
        if (!topo) return;

        // Base da pilha
        const base = document.createElementNS("http://www.w3.org/2000/svg", "line");
        base.setAttribute("x1", 300); base.setAttribute("y1", 400);
        base.setAttribute("x2", 500); base.setAttribute("y2", 400);
        base.setAttribute("stroke", "rgba(255,255,255,0.2)");
        base.setAttribute("stroke-width", "5");
        svgGroup.appendChild(base);

        const edgesGrp = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const nodesGrp = document.createElementNS("http://www.w3.org/2000/svg", "g");

        let curr = topo;
        while(curr) {
            if (curr.abaixo) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", curr.x); line.setAttribute("y1", curr.y + 25);
                line.setAttribute("x2", curr.abaixo.x); line.setAttribute("y2", curr.abaixo.y - 25);
                line.setAttribute("stroke", "var(--text-muted)");
                line.setAttribute("stroke-width", "3");
                edgesGrp.appendChild(line);
            }

            const nG = document.createElementNS("http://www.w3.org/2000/svg", "g");
            nG.className.baseVal = "svg-node";
            nG.style.transition = "transform 0.5s ease, opacity 0.5s ease";
            if (curr === topo) nG.className.baseVal += " root"; 
            nG.id = `node-g-${curr.id}`;

            const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            rect.setAttribute("x", curr.x - 50); rect.setAttribute("y", curr.y - 25);
            rect.setAttribute("width", 100); rect.setAttribute("height", 50);
            rect.setAttribute("rx", "10"); // bordas arredondadas
            rect.setAttribute("fill", "var(--surface-color)");
            rect.setAttribute("stroke", curr === topo ? "var(--rose)" : "rgba(255,255,255,0.2)");
            rect.setAttribute("stroke-width", "2");
            
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", curr.x); text.setAttribute("y", curr.y + 7);
            text.setAttribute("class", "svg-node-text");
            text.textContent = curr.valor;

            nG.appendChild(rect); nG.appendChild(text);

            if(curr === topo) {
                const topoTxt = document.createElementNS("http://www.w3.org/2000/svg", "text");
                topoTxt.setAttribute("x", curr.x + 80); topoTxt.setAttribute("y", curr.y + 5);
                topoTxt.setAttribute("fill", "var(--rose)"); topoTxt.setAttribute("font-family", "JetBrains Mono");
                topoTxt.setAttribute("font-weight", "bold");
                topoTxt.textContent = "⬅ TOPO";
                nG.appendChild(topoTxt);
            }

            nodesGrp.appendChild(nG);
            curr = curr.abaixo;
        }

        svgGroup.appendChild(edgesGrp);
        svgGroup.appendChild(nodesGrp);
    }
}

const C_CODES_STACK = {
    struct: {
        filename: "pilha.h (Definição)",
        code: `typedef struct No {
    int valor;
    struct No* abaixo;
} No;

No* topo = NULL; // A pilha nasce vazia`,
        exps: { 0: "Nó da pilha.", 1: "O valor que estamos guardando (prato).", 2: "Ponteiro para o prato debaixo.", 5: "O ponteiro mais importante: o TOPO da pilha." }
    },
    push: {
        filename: "pilha.c (Push - Empilhar)",
        code: `void push(int valor) {
    No* novo = criarNo(valor);
    novo->abaixo = topo;
    topo = novo;
}`,
        exps: { 1: "Cria o novo prato.", 2: "O novo prato aponta pra baixo (para o antigo topo).", 3: "O ponteiro TOPO global é atualizado para o novo prato. (O(1))" }
    },
    pop: {
        filename: "pilha.c (Pop - Desempilhar)",
        code: `int pop() {
    if (topo == NULL) return -1; // Erro, pilha vazia!
    
    No* lixo = topo;
    int valorRetornado = lixo->valor;
    
    topo = topo->abaixo; // O topo desce um andar
    free(lixo);
    
    return valorRetornado;
}`,
        exps: { 1: "Nunca tire um prato de uma pia vazia!", 3: "Guarda o prato do topo numa variável temporária (lixo).", 4: "Salva a comida do prato.", 6: "O ponteiro TOPO passa a olhar para o prato debaixo.", 7: "Joga o prato de cima fora da memória.", 9: "Devolve o que a gente salvou. Tudo em O(1)!" }
    }
};

function initCodeViewerStack() {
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
        const item = C_CODES_STACK[key];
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
