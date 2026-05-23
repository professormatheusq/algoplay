/* ====================================================
   BST.C - MOTOR DE INTERATIVIDADE E SIMULAÇÃO
   ==================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initPointerPlayground();
    initSimulator();
    initCodeViewer();
    initQuiz();
});

/* ====================================================
   1. GERENCIAMENTO DE ABAS (NAVIGATION)
   ==================================================== */
function initTabs() {
    const tabs = document.querySelectorAll(".nav-tab");
    const panes = document.querySelectorAll(".tab-pane");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            panes.forEach(p => p.classList.remove("active"));

            tab.classList.add("active");
            const targetId = `tab-${tab.dataset.tab}`;
            document.getElementById(targetId).classList.add("active");
        });
    });
}

/* ====================================================
   2. PLAYGROUND DE PONTEIROS (ABA TEORIA)
   ==================================================== */
function initPointerPlayground() {
    const btnCreate = document.getElementById("btn-play-create");
    const btnLeft = document.getElementById("btn-play-left");
    const btnRight = document.getElementById("btn-play-right");
    const btnReset = document.getElementById("btn-play-reset");
    const ramView = document.getElementById("ram-view");
    const variablesList = document.getElementById("variables-list");

    let nodes = {}; // Guarda os nós criados no playground

    btnCreate.addEventListener("click", () => {
        nodes.raiz = { addr: "0x3F8A", val: 50, left: "NULL", right: "NULL" };
        renderRAM();
        btnCreate.disabled = true;
        btnLeft.disabled = false;
        btnRight.disabled = false;
    });

    btnLeft.addEventListener("click", () => {
        nodes.esq = { addr: "0x12C4", val: 30, left: "NULL", right: "NULL" };
        nodes.raiz.left = nodes.esq.addr;
        renderRAM();
        btnLeft.disabled = true;
    });

    btnRight.addEventListener("click", () => {
        nodes.dir = { addr: "0x7D9B", val: 70, left: "NULL", right: "NULL" };
        nodes.raiz.right = nodes.dir.addr;
        renderRAM();
        btnRight.disabled = true;
    });

    btnReset.addEventListener("click", () => {
        nodes = {};
        renderRAM();
        btnCreate.disabled = false;
        btnLeft.disabled = true;
        btnRight.disabled = true;
    });

    function renderRAM() {
        ramView.innerHTML = "";
        variablesList.innerHTML = "";

        if (Object.keys(nodes).length === 0) {
            ramView.innerHTML = `<div class="ram-empty-msg">Clique em "criarNo(50)" acima para alocar memória!</div>`;
            variablesList.innerHTML = `<div class="variable-item empty">Nenhuma variável alocada.</div>`;
            return;
        }

        // Desenha os blocos de memória
        for (let key in nodes) {
            const node = nodes[key];
            const isActive = key === "raiz" ? "active" : "";
            
            const nodeEl = document.createElement("div");
            nodeEl.className = `ram-node-box ${isActive}`;
            nodeEl.id = `ram-node-${node.addr}`;
            nodeEl.innerHTML = `
                <div class="ram-node-address">${node.addr}</div>
                <div class="ram-node-fields">
                    <div class="field-part f-left">
                        <span>left</span>
                        <span class="${node.left !== 'NULL' ? 'color-left' : ''}">${node.left}</span>
                    </div>
                    <div class="field-part f-val">
                        <span>data</span>
                        <span class="color-data">${node.val}</span>
                    </div>
                    <div class="field-part f-right">
                        <span>right</span>
                        <span class="${node.right !== 'NULL' ? 'color-right' : ''}">${node.right}</span>
                    </div>
                </div>
            `;
            ramView.appendChild(nodeEl);
        }

        // Desenha as variáveis de ponteiro
        const varRaiz = document.createElement("div");
        varRaiz.className = "variable-item";
        varRaiz.innerHTML = `<span class="var-name">No* raiz</span> = <span class="var-value">${nodes.raiz.addr}</span>`;
        variablesList.appendChild(varRaiz);

        if (nodes.esq) {
            const varEsq = document.createElement("div");
            varEsq.className = "variable-item";
            varEsq.innerHTML = `<span class="var-name">raiz->esquerda</span> = <span class="var-value">${nodes.esq.addr}</span>`;
            variablesList.appendChild(varEsq);
        }

        if (nodes.dir) {
            const varDir = document.createElement("div");
            varDir.className = "variable-item";
            varDir.innerHTML = `<span class="var-name">raiz->direita</span> = <span class="var-value">${nodes.dir.addr}</span>`;
            variablesList.appendChild(varDir);
        }
    }
}

/* ====================================================
   3. SIMULADOR BST INTERATIVO
   ==================================================== */
class Node {
    constructor(valor) {
        this.valor = valor;
        this.esquerda = null;
        this.direita = null;
        this.id = Math.random().toString(36).substr(2, 9);
        // Coordenadas para renderização do SVG
        this.x = 0;
        this.y = 0;
    }
}

function initSimulator() {
    let root = null;
    let animationSpeed = 800; // ms
    let activeAnimation = null;
    let isPaused = false;
    let stepResolver = null;

    const svg = document.getElementById("tree-svg");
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

    // Estatísticas
    const statHeight = document.getElementById("stat-height");
    const statCount = document.getElementById("stat-count");
    const statMin = document.getElementById("stat-min");

    // Velocidade
    rangeSpeed.addEventListener("input", (e) => {
        // Inverte o valor para que maior no slider seja menor delay (mais rápido)
        const val = parseInt(e.target.value);
        animationSpeed = 2200 - val;
    });

    // Controles de Playback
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

    // Iniciar com uma árvore legal pré-definida
    criarArvoreInicial();

    // Eventos das Operações
    btnInsert.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val) || val < 1 || val > 99) {
            alert("Por favor, digite um número de 1 a 99.");
            return;
        }
        inputVal.value = "";
        desabilitarBotoes(true);
        
        simStatus.textContent = `Inserindo valor ${val}...`;
        await animateInsert(val);
        
        atualizarMetricas();
        desabilitarBotoes(false);
    });

    btnSearch.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) {
            alert("Digite um número para buscar.");
            return;
        }
        inputVal.value = "";
        desabilitarBotoes(true);
        
        simStatus.textContent = `Buscando valor ${val}...`;
        const encontrado = await animateSearch(val);
        if (encontrado) {
            simStatus.textContent = `Valor ${val} encontrado com sucesso!`;
        } else {
            simStatus.textContent = `Valor ${val} não existe na árvore.`;
        }
        
        desabilitarBotoes(false);
    });

    btnRemove.addEventListener("click", async () => {
        const val = parseInt(inputVal.value);
        if (isNaN(val)) {
            alert("Digite um número para remover.");
            return;
        }
        inputVal.value = "";
        desabilitarBotoes(true);
        
        simStatus.textContent = `Buscando ${val} para remoção...`;
        const existe = await animateSearch(val);
        
        if (existe) {
            simStatus.textContent = `Removendo nó ${val}...`;
            root = removeNode(root, val);
            recalcularLayout();
            renderSVG();
            simStatus.textContent = `Nó ${val} removido e árvore reestruturada!`;
        } else {
            simStatus.textContent = `Valor ${val} não existe na árvore (não pôde ser removido).`;
        }
        
        atualizarMetricas();
        desabilitarBotoes(false);
    });

    btnRandom.addEventListener("click", () => {
        limpar();
        const valores = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 65, 75, 85];
        // Embaralha para ficar uma inserção natural
        valores.sort(() => Math.random() - 0.5);
        // Insere os 7 ou 8 primeiros
        const qtd = 7 + Math.floor(Math.random() * 4);
        for (let i = 0; i < qtd; i++) {
            root = insertNode(root, valores[i]);
        }
        recalcularLayout();
        renderSVG();
        atualizarMetricas();
    });

    btnClear.addEventListener("click", () => {
        limpar();
    });

    // Configuração dos Percursos
    document.querySelectorAll(".btn-traversal").forEach(btn => {
        btn.addEventListener("click", async () => {
            const traversalType = btn.dataset.traversal;
            desabilitarBotoes(true);
            btnPlayPause.disabled = false;
            btnStep.disabled = false;
            
            limparConsoleEStack();
            document.querySelectorAll(".btn-traversal").forEach(b => b.classList.remove("active-traversal"));
            btn.classList.add("active-traversal");
            
            simStatus.textContent = `Iniciando percurso...`;
            
            const output = [];
            if (traversalType === "preorder") {
                await animatePreOrder(root, output);
            } else if (traversalType === "inorder") {
                await animateInOrder(root, output);
            } else if (traversalType === "postorder") {
                await animatePostOrder(root, output);
            }
            
            simStatus.textContent = `Percurso concluído!`;
            desabilitarBotoes(false);
            btnPlayPause.disabled = true;
            btnStep.disabled = true;
            btnPlayPause.textContent = "⏸ Pausar";
            isPaused = false;
        });
    });

    // --- LOGICA DE ALGORITMOS E ANIMAÇÕES ---

    function sleep() {
        return new Promise(resolve => {
            if (isPaused) {
                stepResolver = resolve;
            } else {
                setTimeout(resolve, animationSpeed);
            }
        });
    }

    function desabilitarBotoes(desabilitar) {
        btnInsert.disabled = desabilitar;
        btnSearch.disabled = desabilitar;
        btnRemove.disabled = desabilitar;
        btnRandom.disabled = desabilitar;
        btnClear.disabled = desabilitar;
        document.querySelectorAll(".btn-traversal").forEach(b => b.disabled = desabilitar);
    }

    function limpar() {
        root = null;
        recalcularLayout();
        renderSVG();
        atualizarMetricas();
        limparConsoleEStack();
        simStatus.textContent = "Árvore limpa.";
    }

    function limparConsoleEStack() {
        consoleBox.textContent = "[ ]";
        callStackView.innerHTML = `<div class="stack-empty">Pilha vazia. Inicie uma travessia ou inserção.</div>`;
    }

    function criarArvoreInicial() {
        const valores = [50, 30, 70, 20, 40, 60, 80];
        valores.forEach(v => {
            root = insertNode(root, v);
        });
        recalcularLayout();
        renderSVG();
        atualizarMetricas();
    }

    // BST Algoritmo de Inserção Puro
    function insertNode(node, val) {
        if (node === null) return new Node(val);
        if (val < node.valor) {
            node.esquerda = insertNode(node.esquerda, val);
        } else if (val > node.valor) {
            node.direita = insertNode(node.direita, val);
        }
        return node;
    }

    // BST Algoritmo de Remoção Puro
    function removeNode(node, val) {
        if (node === null) return null;
        if (val < node.valor) {
            node.esquerda = removeNode(node.esquerda, val);
        } else if (val > node.valor) {
            node.direita = removeNode(node.direita, val);
        } else {
            // Caso 1: Nó Folha
            if (node.esquerda === null && node.direita === null) {
                return null;
            }
            // Caso 2: Um Filho
            if (node.esquerda === null) return node.direita;
            if (node.direita === null) return node.esquerda;
            
            // Caso 3: Dois Filhos
            const minRight = findMin(node.direita);
            node.valor = minRight.valor;
            node.direita = removeNode(node.direita, minRight.valor);
        }
        return node;
    }

    function findMin(node) {
        while (node.esquerda !== null) node = node.esquerda;
        return node;
    }

    // Animação de Inserção
    async function animateInsert(val) {
        limparConsoleEStack();
        
        let path = [];
        let curr = root;
        let parent = null;
        
        pushCallStack(`inserir(raiz, ${val})`);
        
        if (root === null) {
            await sleep();
            root = new Node(val);
            recalcularLayout();
            renderSVG();
            highlightNode(root.id, "highlighted");
            popCallStack();
            return;
        }

        while (curr !== null) {
            highlightNode(curr.id, "active");
            path.push(curr.id);
            
            await sleep();
            
            if (val === curr.valor) {
                highlightNode(curr.id, "target");
                simStatus.textContent = `O valor ${val} já existe na BST! Inserção abortada.`;
                await sleep();
                popCallStack();
                renderSVG();
                return;
            }

            parent = curr;
            if (val < curr.valor) {
                simStatus.textContent = `${val} < ${curr.valor}, descendo para a esquerda.`;
                pushCallStack(`inserir(raiz->esquerda, ${val})`);
                curr = curr.esquerda;
            } else {
                simStatus.textContent = `${val} > ${curr.valor}, descendo para a direita.`;
                pushCallStack(`inserir(raiz->direita, ${val})`);
                curr = curr.direita;
            }
        }

        // Insere o novo nó
        const novoNo = new Node(val);
        if (val < parent.valor) {
            parent.esquerda = novoNo;
        } else {
            parent.direita = novoNo;
        }

        // Reconstrói e renderiza
        recalcularLayout();
        renderSVG();
        
        // Destaca o novo nó inserido
        highlightNode(novoNo.id, "highlighted");
        simStatus.textContent = `Caso base atingido: Alocando memória para o nó ${val} e conectando-o!`;
        
        await sleep();
        
        // Desempilha tudo da simulação
        while (callStackView.querySelector(".stack-frame")) {
            popCallStack();
        }
        
        renderSVG(); // Limpa destaques
    }

    // Animação de Busca
    async function animateSearch(val) {
        limparConsoleEStack();
        let curr = root;
        pushCallStack(`buscar(raiz, ${val})`);
        
        while (curr !== null) {
            highlightNode(curr.id, "active");
            await sleep();

            if (curr.valor === val) {
                highlightNode(curr.id, "highlighted");
                popCallStack();
                return true;
            }

            if (val < curr.valor) {
                simStatus.textContent = `${val} < ${curr.valor}, buscando à esquerda.`;
                pushCallStack(`buscar(raiz->esquerda, ${val})`);
                curr = curr.esquerda;
            } else {
                simStatus.textContent = `${val} > ${curr.valor}, buscando à direita.`;
                pushCallStack(`buscar(raiz->direita, ${val})`);
                curr = curr.direita;
            }
        }
        
        // Desempilha a pilha
        while (callStackView.querySelector(".stack-frame")) {
            popCallStack();
        }
        
        return false;
    }

    // Animação de Travessia Pré-Ordem: Raiz -> Esquerda -> Direita
    async function animatePreOrder(node, output) {
        if (node === null) {
            pushCallStack("percurso(NULL)");
            await sleep();
            popCallStack();
            return;
        }

        pushCallStack(`exibirPreOrdem(nó: ${node.valor})`);
        highlightNode(node.id, "active");
        simStatus.textContent = `Visitando raiz: adiciona ${node.valor} ao output.`;
        
        output.push(node.valor);
        updateConsoleOutput(output);
        await sleep();

        // Volta a cor para visitado
        highlightNode(node.id, "visited");

        simStatus.textContent = `Descendo para a esquerda do nó ${node.valor}...`;
        await animatePreOrder(node.esquerda, output);

        simStatus.textContent = `Descendo para a direita do nó ${node.valor}...`;
        await animatePreOrder(node.direita, output);
        
        popCallStack();
    }

    // Animação de Travessia Em-Ordem: Esquerda -> Raiz -> Direita
    async function animateInOrder(node, output) {
        if (node === null) {
            pushCallStack("percurso(NULL)");
            await sleep();
            popCallStack();
            return;
        }

        pushCallStack(`exibirEmOrdem(nó: ${node.valor})`);
        highlightNode(node.id, "active");
        
        simStatus.textContent = `Navegando para o filho esquerdo do nó ${node.valor}...`;
        await sleep();
        await animateInOrder(node.esquerda, output);

        // Processa o nó atual
        highlightNode(node.id, "active");
        simStatus.textContent = `Processando nó ${node.valor}: adiciona ao output.`;
        output.push(node.valor);
        updateConsoleOutput(output);
        await sleep();
        highlightNode(node.id, "visited");

        simStatus.textContent = `Navegando para o filho direito do nó ${node.valor}...`;
        await animateInOrder(node.direita, output);

        popCallStack();
    }

    // Animação de Travessia Pós-Ordem: Esquerda -> Direita -> Raiz
    async function animatePostOrder(node, output) {
        if (node === null) {
            pushCallStack("percurso(NULL)");
            await sleep();
            popCallStack();
            return;
        }

        pushCallStack(`exibirPosOrdem(nó: ${node.valor})`);
        highlightNode(node.id, "active");
        
        simStatus.textContent = `Navegando para o filho esquerdo de ${node.valor}...`;
        await sleep();
        await animatePostOrder(node.esquerda, output);

        simStatus.textContent = `Navegando para o filho direito de ${node.valor}...`;
        await animatePostOrder(node.direita, output);

        // Processa raiz
        highlightNode(node.id, "active");
        simStatus.textContent = `Processando raiz ${node.valor}: adiciona ao output.`;
        output.push(node.valor);
        updateConsoleOutput(output);
        await sleep();
        highlightNode(node.id, "visited");

        popCallStack();
    }

    // Funções de Interface da Simulação
    function pushCallStack(callStr) {
        // Remove mensagem de pilha vazia se houver
        const emptyMsg = callStackView.querySelector(".stack-empty");
        if (emptyMsg) emptyMsg.remove();

        const activeFrame = callStackView.querySelector(".stack-frame.active");
        if (activeFrame) activeFrame.classList.remove("active");

        const frame = document.createElement("div");
        frame.className = "stack-frame active";
        frame.textContent = callStr;
        callStackView.appendChild(frame);
        
        // Auto scroll da pilha
        callStackView.scrollTop = callStackView.scrollHeight;
    }

    function popCallStack() {
        const frames = callStackView.querySelectorAll(".stack-frame");
        if (frames.length > 0) {
            frames[frames.length - 1].remove();
            
            // Re-ativa o anterior
            const newFrames = callStackView.querySelectorAll(".stack-frame");
            if (newFrames.length > 0) {
                newFrames[newFrames.length - 1].classList.add("active");
            } else {
                callStackView.innerHTML = `<div class="stack-empty">Pilha vazia. Inicie uma travessia ou inserção.</div>`;
            }
        }
    }

    function updateConsoleOutput(arr) {
        consoleBox.textContent = "[ " + arr.join(", ") + " ]";
    }

    function highlightNode(nodeId, className) {
        const svgNode = document.getElementById(`node-g-${nodeId}`);
        if (svgNode) {
            // Limpa classes anteriores de destaque
            svgNode.classList.remove("active", "visited", "highlighted", "target");
            if (className) svgNode.classList.add(className);
        }
    }

    // --- SISTEMA DE DESENHO DA ÁRVORE (SVG) ---

    function recalcularLayout() {
        if (root === null) return;
        
        const canvasWidth = 800;
        const initialY = 50;
        const yGap = 75;

        // Distribui coordenados recursivamente
        function setCoordinates(node, x, y, xOffset) {
            if (node === null) return;
            node.x = x;
            node.y = y;
            
            setCoordinates(node.esquerda, x - xOffset, y + yGap, xOffset / 2);
            setCoordinates(node.direita, x + xOffset, y + yGap, xOffset / 2);
        }

        // x da raiz: meio do canvas. offset inicial: largura do canvas / 4
        setCoordinates(root, canvasWidth / 2, initialY, canvasWidth / 4);
    }

    function renderSVG() {
        svg.innerHTML = "";

        if (root === null) {
            svg.innerHTML = `<text x="400" y="225" fill="#64748b" text-anchor="middle" font-family="Outfit" font-size="1.1rem" font-style="italic">Árvore binária vazia</text>`;
            return;
        }

        const edgesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const nodesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");

        // Desenha recursivamente arestas e nós
        function draw(node) {
            if (node === null) return;

            // Desenha conexões para esquerda e direita
            if (node.esquerda !== null) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", node.x);
                line.setAttribute("y1", node.y);
                line.setAttribute("x2", node.esquerda.x);
                line.setAttribute("y2", node.esquerda.y);
                line.setAttribute("class", "svg-edge");
                line.id = `edge-${node.id}-${node.esquerda.id}`;
                edgesGroup.appendChild(line);
                draw(node.esquerda);
            }

            if (node.direita !== null) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", node.x);
                line.setAttribute("y1", node.y);
                line.setAttribute("x2", node.direita.x);
                line.setAttribute("y2", node.direita.y);
                line.setAttribute("class", "svg-edge");
                line.id = `edge-${node.id}-${node.direita.id}`;
                edgesGroup.appendChild(line);
                draw(node.direita);
            }

            // Cria o nó
            const nodeG = document.createElementNS("http://www.w3.org/2000/svg", "g");
            nodeG.className.baseVal = "svg-node";
            if (node === root) {
                nodeG.className.baseVal += " root";
            }
            nodeG.id = `node-g-${node.id}`;

            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", node.x);
            circle.setAttribute("cy", node.y);
            circle.setAttribute("r", 20);
            circle.setAttribute("class", "svg-node-circle");
            
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", node.x);
            text.setAttribute("y", node.y);
            text.setAttribute("class", "svg-node-text");
            text.textContent = node.valor;

            nodeG.appendChild(circle);
            nodeG.appendChild(text);
            nodesGroup.appendChild(nodeG);
        }

        draw(root);
        svg.appendChild(edgesGroup);
        svg.appendChild(nodesGroup);
    }

    function atualizarMetricas() {
        statCount.textContent = countNodes(root);
        statHeight.textContent = getTreeHeight(root);
        
        const minNode = findMin(root);
        statMin.textContent = minNode ? minNode.valor : "-";
    }

    function countNodes(node) {
        if (node === null) return 0;
        return 1 + countNodes(node.esquerda) + countNodes(node.direita);
    }

    function getTreeHeight(node) {
        if (node === null) return -1;
        return 1 + Math.max(getTreeHeight(node.esquerda), getTreeHeight(node.direita));
    }
}

/* ====================================================
   4. BIBLIOTECA DE CODIGO C INTERATIVO
   ==================================================== */
const C_CODES = {
    struct: {
        filename: "arvore.h (Definição)",
        code: `typedef struct No {
    int valor;
    struct No* esquerda;
    struct No* direita;
} No;`,
        explanations: {
            0: "Aqui declaramos o novo tipo 'No' que representa cada vértice da nossa árvore.",
            1: "Variável inteira para guardar o conteúdo do nó (neste caso, inteiros).",
            2: "Ponteiro autorreferencial para o filho à esquerda (valores menores). Se for NULL, não possui filho esquerdo.",
            3: "Ponteiro autorreferencial para o filho à direita (valores maiores). Se for NULL, não possui filho direito."
        }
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
        explanations: {
            0: "A função recebe a raiz atual e o valor a inserir. Ela retorna a nova raiz da subárvore atualizada.",
            1: "Caso base da recursão: se a subárvore está vazia (NULL), significa que encontramos o local correto de inserção.",
            2: "Chamamos criarNo() que aloca memória dinâmica (malloc) e retorna o novo nó criado.",
            4: "Se o valor inserido for menor que o valor do nó atual, devemos descer na árvore para o lado esquerdo.",
            5: "Ligação crucial: o ponteiro 'raiz->esquerda' recebe a raiz atualizada pela recursão.",
            6: "Se o valor for maior que o valor atual do nó, descemos na árvore para o lado direito.",
            7: "Ligação crucial à direita: o retorno da chamada recursiva reconecta e atualiza o ponteiro 'raiz->direita'.",
            9: "Retorna a raiz atualizada para manter a recursão fluindo até o topo."
        }
    },
    search: {
        filename: "arvore.c (Busca)",
        code: `No* buscar(No* raiz, int valor) {
    if (raiz == NULL || raiz->valor == valor) {
        return raiz;
    }
    if (valor < raiz->valor) {
        return buscar(raiz->esquerda, valor);
    }
    return buscar(raiz->direita, valor);
}`,
        explanations: {
            0: "Retorna o endereço do nó encontrado ou NULL caso o valor não exista na árvore.",
            1: "Caso base: se a árvore é vazia (não achou) ou se o nó atual já contém o valor que buscamos.",
            2: "Retornamos o ponteiro para o nó (ou NULL, se não tiver sido encontrado).",
            4: "Se o valor procurado é menor que o valor do nó atual, a busca continua apenas na subárvore esquerda.",
            7: "Se o valor procurado é maior, resta apenas buscar na subárvore direita."
        }
    },
    delete: {
        filename: "arvore.c (Remoção)",
        code: `No* remover(No* raiz, int valor) {
    if (raiz == NULL) return raiz;
    if (valor < raiz->valor) {
        raiz->esquerda = remover(raiz->esquerda, valor);
    } else if (valor > raiz->valor) {
        raiz->direita = remover(raiz->direita, valor);
    } else {
        if (raiz->esquerda == NULL) {
            No* temp = raiz->direita;
            free(raiz);
            return temp;
        } else if (raiz->direita == NULL) {
            No* temp = raiz->esquerda;
            free(raiz);
            return temp;
        }
        No* temp = encontrarMinimo(raiz->direita);
        raiz->valor = temp->valor;
        raiz->direita = remover(raiz->direita, temp->valor);
    }
    return raiz;
}`,
        explanations: {
            0: "A remoção de um nó reorganiza os ponteiros. Retorna o ponteiro para a nova raiz da subárvore.",
            1: "Caso base: árvore vazia, não há nada a remover.",
            2: "Se o valor a ser removido é menor que o atual, descemos pela esquerda para procurar e remover lá.",
            4: "Se for maior, descemos pela direita.",
            6: "Nó encontrado! Iniciamos as lógicas de remoção.",
            7: "Caso 1 e 2: O nó não tem filho esquerdo. Salvamos o filho direito e liberamos o nó atual.",
            11: "Caso 2: O nó não tem filho direito. Salvamos o filho esquerdo e liberamos o nó atual.",
            15: "Caso 3: O nó tem dois filhos! Procuramos o sucessor em ordem (menor nó da subárvore direita).",
            16: "Substituímos o valor do nó a ser excluído pelo valor do sucessor.",
            17: "Removemos o sucessor redundante da subárvore direita de forma recursiva."
        }
    },
    traversals: {
        filename: "arvore.c (Percursos)",
        code: `// Pré-Ordem (Raiz - Esquerda - Direita)
void exibirPreOrdem(No* raiz) {
    if (raiz != NULL) {
        printf("%d ", raiz->valor);
        exibirPreOrdem(raiz->esquerda);
        exibirPreOrdem(raiz->direita);
    }
}

// Em-Ordem (Esquerda - Raiz - Direita)
void exibirEmOrdem(No* raiz) {
    if (raiz != NULL) {
        exibirEmOrdem(raiz->esquerda);
        printf("%d ", raiz->valor);
        exibirEmOrdem(raiz->direita);
    }
}

// Pós-Ordem (Esquerda - Direita - Raiz)
void exibirPosOrdem(No* raiz) {
    if (raiz != NULL) {
        exibirPosOrdem(raiz->esquerda);
        exibirPosOrdem(raiz->direita);
        printf("%d ", raiz->valor);
    }
}`,
        explanations: {
            2: "Pré-Ordem inicia processando a própria raiz atual (exibe na tela).",
            3: "Depois, desce recursivamente para processar a subárvore esquerda por completo.",
            4: "Por fim, processa toda a subárvore direita recursivamente.",
            11: "Em-Ordem visita primeiro o filho esquerdo, descendo até encontrar o menor valor da árvore.",
            12: "Após visitar a esquerda, exibe o valor da raiz. (Gera saída ordenada na BST!).",
            13: "Por fim, visita os filhos à direita recursivamente.",
            20: "Pós-Ordem desce recursivamente pela esquerda até o limite folha.",
            21: "Em seguida, processa recursivamente os nós da subárvore direita.",
            22: "Apenas após processar esquerda e direita é que o nó raiz é de fato exibido."
        }
    }
};

function initCodeViewer() {
    const selectorButtons = document.querySelectorAll(".code-select-btn");
    const codeBlock = document.getElementById("interactive-code-block");
    const explanationBox = document.getElementById("explanation-box");
    const codeFilename = document.getElementById("code-filename-lbl");
    const btnCopy = document.getElementById("btn-copy-code");

    let activeKey = "struct";

    // Mostra o código padrão na inicialização
    showCode("struct");

    selectorButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            selectorButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeKey = btn.dataset.code;
            showCode(activeKey);
        });
    });

    btnCopy.addEventListener("click", () => {
        const rawCode = C_CODES[activeKey].code;
        navigator.clipboard.writeText(rawCode).then(() => {
            btnCopy.textContent = "✅ Copiado!";
            setTimeout(() => {
                btnCopy.textContent = "📋 Copiar Código";
            }, 1500);
        });
    });

    function showCode(key) {
        const item = C_CODES[key];
        codeFilename.textContent = item.filename;
        codeBlock.innerHTML = "";
        
        // Reset explanation box
        resetExplanation();

        const lines = item.code.split("\n");
        lines.forEach((lineText, idx) => {
            const lineEl = document.createElement("span");
            lineEl.className = "code-line";
            
            // Adiciona classe de interatividade se houver explicação para essa linha
            if (item.explanations[idx] !== undefined) {
                lineEl.classList.add("interactive-row");
                
                // Eventos de Hover
                lineEl.addEventListener("mouseenter", () => {
                    displayExplanation(idx, item.explanations[idx]);
                    lineEl.classList.add("sim-active");
                });
                
                lineEl.addEventListener("mouseleave", () => {
                    resetExplanation();
                    lineEl.classList.remove("sim-active");
                });
            }

            // Preserva identação
            lineEl.textContent = lineText || " ";
            codeBlock.appendChild(lineEl);
        });
    }

    function displayExplanation(lineNum, text) {
        explanationBox.classList.add("active-exp");
        explanationBox.innerHTML = `
            <div class="exp-title">Linha ${lineNum + 1}</div>
            <div class="exp-desc">${text}</div>
        `;
    }

    function resetExplanation() {
        explanationBox.classList.remove("active-exp");
        explanationBox.innerHTML = `
            <div class="exp-placeholder">
                <span class="exp-icon">🔍</span>
                <p>Passe o mouse por uma linha do código para ver sua explicação passo a passo.</p>
            </div>
        `;
    }
}

/* ====================================================
   5. QUIZ E DESAFIOS DIDÁTICOS
   ==================================================== */
const QUIZ_QUESTIONS = [
    {
        category: "Conceitos de Árvores",
        question: "Qual das seguintes características define melhor uma Árvore Binária de Busca (BST)?",
        options: [
            "Todos os nós devem ter exatamente dois filhos.",
            "Para todo nó, os valores na subárvore esquerda são menores e os valores na subárvore direita são maiores.",
            "Os valores são inseridos em ordem sequencial da esquerda para a direita em nível.",
            "É uma árvore onde os nós contêm ponteiros apenas para o nó pai."
        ],
        correctIndex: 1,
        explanation: "Na Árvore Binária de Busca (BST), a propriedade estrutural fundamental é que valores menores ficam na esquerda e valores maiores ficam na direita de qualquer nó raiz, facilitando buscas eficientes."
    },
    {
        category: "Percursos",
        question: "Se fizermos um percurso Em-Ordem (In-order) em uma Árvore Binária de Busca contendo elementos inteiros, como será a saída de dados?",
        options: [
            "A saída exibirá os números em ordem decrescente.",
            "A saída exibirá os números em ordem crescente de forma ordenada.",
            "A saída exibirá primeiro a raiz e depois as folhas.",
            "A saída será aleatória dependendo da ordem que os nós foram alocados."
        ],
        correctIndex: 1,
        explanation: "Como o percurso Em-Ordem visita (Esquerda, Raiz, Direita), e por definição da BST tudo que é menor está na esquerda e maior na direita, a saída impressa resultará exatamente nos números em ordem crescente."
    },
    {
        category: "Ponteiros em C",
        question: "Dado o código em C: 'No* raiz = NULL;'. O que acontece se tentarmos ler o valor de sua esquerda executando 'raiz->esquerda'?",
        options: [
            "Retorna NULL normalmente.",
            "O programa cria automaticamente um novo nó à esquerda.",
            "Ocorre um erro em tempo de execução (Segmentation Fault / Falha de Segmentação).",
            "O compilador C impede a compilação gerando um erro de sintaxe."
        ],
        correctIndex: 2,
        explanation: "Tentar acessar membros (como ->esquerda ou ->valor) através de um ponteiro que é NULL é chamado de 'desreferenciação de NULL'. Como NULL é equivalente ao endereço 0, o sistema operacional aborta a execução do programa lançando um erro de Segmentation Fault."
    },
    {
        category: "Remoção",
        question: "Na remoção de um nó com DOIS filhos na BST, qual nó costuma substituir o valor do nó a ser removido antes da desalocação?",
        options: [
            "O menor valor encontrado na subárvore direita (sucessor em ordem).",
            "O maior valor encontrado na subárvore direita (antecessor em ordem).",
            "O nó raiz principal da árvore.",
            "Qualquer nó folha aleatório da árvore para não desequilibrar."
        ],
        correctIndex: 0,
        explanation: "Para remover um nó com dois filhos, substitui-se o valor dele pelo valor do sucessor em ordem (menor nó da subárvore direita) ou pelo antecessor em ordem (maior da subárvore esquerda). Isso mantém a propriedade de busca da árvore preservada."
    }
];

function initQuiz() {
    let currentIdx = 0;
    let score = 0;
    let selectedOptionIdx = null;

    const qNum = document.getElementById("quiz-q-num");
    const qCategory = document.getElementById("quiz-q-category");
    const qText = document.getElementById("quiz-q-text");
    const optionsContainer = document.getElementById("quiz-options-container");
    const btnSubmit = document.getElementById("btn-submit-answer");
    const btnNext = document.getElementById("btn-next-question");
    
    const feedbackCard = document.getElementById("quiz-feedback-card");
    const feedbackContent = document.getElementById("quiz-feedback-content");
    const scoreBanner = document.getElementById("quiz-score");

    showQuestion();

    btnSubmit.addEventListener("click", () => {
        if (selectedOptionIdx === null) return;

        const question = QUIZ_QUESTIONS[currentIdx];
        const options = optionsContainer.querySelectorAll(".quiz-option");

        // Desabilita seleção e botão enviar
        options.forEach(opt => opt.style.pointerEvents = "none");
        btnSubmit.disabled = true;

        if (selectedOptionIdx === question.correctIndex) {
            score++;
            options[selectedOptionIdx].classList.add("correct");
            showFeedback(true, question.explanation);
        } else {
            options[selectedOptionIdx].classList.add("wrong");
            options[question.correctIndex].classList.add("correct");
            showFeedback(false, question.explanation);
        }

        updateScoreText();

        btnSubmit.style.display = "none";
        btnNext.style.display = "inline-flex";
    });

    btnNext.addEventListener("click", () => {
        currentIdx++;
        if (currentIdx < QUIZ_QUESTIONS.length) {
            showQuestion();
        } else {
            showQuizCompleted();
        }
    });

    function showQuestion() {
        selectedOptionIdx = null;
        btnSubmit.disabled = true;
        btnSubmit.style.display = "inline-flex";
        btnNext.style.display = "none";

        resetFeedback();

        const question = QUIZ_QUESTIONS[currentIdx];
        qNum.textContent = `Questão ${currentIdx + 1} de ${QUIZ_QUESTIONS.length}`;
        qCategory.textContent = question.category;
        qText.textContent = question.question;

        optionsContainer.innerHTML = "";
        question.options.forEach((optText, idx) => {
            const letter = String.fromCharCode(65 + idx); // A, B, C, D
            const optEl = document.createElement("div");
            optEl.className = "quiz-option";
            optEl.innerHTML = `
                <span class="option-letter">${letter}</span>
                <span>${optText}</span>
            `;
            optEl.addEventListener("click", () => {
                optionsContainer.querySelectorAll(".quiz-option").forEach(o => o.classList.remove("selected"));
                optEl.classList.add("selected");
                selectedOptionIdx = idx;
                btnSubmit.disabled = false;
            });
            optionsContainer.appendChild(optEl);
        });

        updateScoreText();
    }

    function showFeedback(isCorrect, explanation) {
        feedbackCard.style.borderColor = isCorrect ? "var(--emerald)" : "var(--rose)";
        
        feedbackContent.className = "";
        feedbackContent.innerHTML = `
            <div class="feedback-icon">${isCorrect ? "✅" : "❌"}</div>
            <div class="feedback-title ${isCorrect ? 'success-feedback' : 'error-feedback'}">
                ${isCorrect ? "Resposta Correta!" : "Resposta Incorreta"}
            </div>
            <div class="feedback-body">
                ${explanation}
            </div>
        `;
    }

    function resetFeedback() {
        feedbackCard.style.borderColor = "var(--border-color)";
        feedbackContent.className = "feedback-placeholder";
        feedbackContent.innerHTML = `
            <div class="feedback-icon">📝</div>
            <p>Selecione uma resposta e clique em "Responder" para ver o feedback e a explicação técnica detalhada.</p>
        `;
    }

    function showQuizCompleted() {
        qNum.textContent = "Fim do Teste";
        qCategory.textContent = "Resultado";
        qText.textContent = "Parabéns por concluir todos os desafios!";
        
        optionsContainer.innerHTML = `
            <div style="text-align: center; padding: 24px;">
                <span style="font-size: 4rem;">🏆</span>
                <h4 style="font-size: 1.5rem; margin-top: 12px; font-weight: 700;">Seu aproveitamento:</h4>
                <p style="font-size: 1.1rem; color: var(--cyan); margin-top: 4px; font-weight: 600;">
                    ${score} de ${QUIZ_QUESTIONS.length} acertos (${Math.round((score / QUIZ_QUESTIONS.length) * 100)}%)
                </p>
            </div>
        `;

        btnSubmit.style.display = "none";
        btnNext.style.display = "none";

        // Adiciona botão de reiniciar
        const btnRestart = document.createElement("button");
        btnRestart.className = "btn btn-primary";
        btnRestart.textContent = "Reiniciar Quiz";
        btnRestart.addEventListener("click", () => {
            currentIdx = 0;
            score = 0;
            showQuestion();
            btnRestart.remove();
        });
        optionsContainer.appendChild(btnRestart);

        feedbackContent.innerHTML = `
            <div class="feedback-icon">🎓</div>
            <div class="feedback-title success-feedback">Pronto para a Aula!</div>
            <div class="feedback-body">
                Excelente! Você revisou os principais pontos de Árvore Binária em C. Use este quiz em sala para engajar os alunos e revisar antes da atividade prática.
            </div>
        `;
    }

    function updateScoreText() {
        scoreBanner.textContent = `${score} / ${currentIdx + (btnNext.style.display === "none" && currentIdx < QUIZ_QUESTIONS.length ? 0 : 0)}`;
        // Simplificado
        scoreBanner.textContent = `${score} de ${QUIZ_QUESTIONS.length}`;
    }
}
