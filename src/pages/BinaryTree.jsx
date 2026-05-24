import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PrismViewer from '../components/PrismViewer';
import { NarratorHUD, ComplexityBox } from '../components/HUD';
import HeapTable from '../components/HeapTable';

const CODES_BST = {
    struct: {
        filename: "arvore.h (Definição)",
        code: `typedef struct No {\n    int valor;\n    struct No* esquerda;\n    struct No* direita;\n} No;`,
        exps: { 0: "Define a estrutura 'No'.", 1: "O número que fica na gaveta.", 2: "Ponteiro (chave) da gaveta da esquerda.", 3: "Ponteiro (chave) da gaveta da direita." }
    },
    insert: {
        filename: "arvore.c (Inserção)",
        code: `No* inserir(No* raiz, int valor) {\n    if (raiz == NULL) return criarNo(valor);\n    if (valor < raiz->valor) \n        raiz->esquerda = inserir(raiz->esquerda, valor);\n    else if (valor > raiz->valor) \n        raiz->direita = inserir(raiz->direita, valor);\n    return raiz;\n}`,
        exps: { 1: "Se não tiver gaveta aqui, cria uma nova!", 3: "Se menor, manda a missão pra esquerda.", 5: "Se maior, manda a missão pra direita." }
    },
    search: {
        filename: "arvore.c (Busca)",
        code: `No* buscar(No* raiz, int valor) {\n    if (raiz == NULL || raiz->valor == valor)\n        return raiz;\n    if (raiz->valor > valor)\n        return buscar(raiz->esquerda, valor);\n    return buscar(raiz->direita, valor);\n}`,
        exps: { 1: "Se chegou no chão (NULL) ou achou, retorna!", 3: "Se o valor atual é maior, o que queremos deve estar na esquerda.", 5: "Senão, só pode estar na direita." }
    }
};

export default function BinaryTree() {
  const [activeTab, setActiveTab] = useState('simulador');
  const [activeCode, setActiveCode] = useState('struct');
  
  const treeRoot = useRef(null);
  
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [memory, setMemory] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [narratorMsg, setNarratorMsg] = useState("A floresta está vazia. Plante a primeira semente (Raiz)!");
  const [steps, setSteps] = useState(0);

  const [activeNodeId, setActiveNodeId] = useState(null);
  const [targetNodeId, setTargetNodeId] = useState(null);

  // Pan and Zoom states
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const calculateLayout = (rootObj) => {
    const n = [];
    const e = [];
    const m = [];
    
    const traverse = (node, x, y, xOffset) => {
        if(!node) return;
        n.push({ id: node.id, val: node.val, x, y, isRoot: node === rootObj });
        m.push({ id: node.id, addr: node.addr, val: node.val, extra: \`Esq: \${node.left ? node.left.addr : 'NULL'} | Dir: \${node.right ? node.right.addr : 'NULL'}\`, varName: node === rootObj ? 'Raiz' : '' });
        
        if(node.left) {
            e.push({ id: \`e-\${node.id}-\${node.left.id}\`, x1: x, y1: y, x2: x - xOffset, y2: y + 80 });
            traverse(node.left, x - xOffset, y + 80, xOffset / 1.7);
        }
        if(node.right) {
            e.push({ id: \`e-\${node.id}-\${node.right.id}\`, x1: x, y1: y, x2: x + xOffset, y2: y + 80 });
            traverse(node.right, x + xOffset, y + 80, xOffset / 1.7);
        }
    };
    traverse(rootObj, 400, 50, 200);
    setNodes(n);
    setEdges(e);
    setMemory(m);
  };

  const generateAddress = () => '0x' + Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0');

  const handleInsert = async (valStr, isAuto = false) => {
    const val = parseInt(valStr);
    if (isNaN(val)) {
        if(!isAuto) setNarratorMsg("Digite um número válido.");
        return;
    }
    
    if(!isAuto) setIsLocked(true);
    setInputValue('');
    
    if(!treeRoot.current) {
        setNarratorMsg(\`A árvore está vazia. O número \${val} será a nossa Raiz!\`);
        await sleep(800);
        treeRoot.current = { id: Math.random().toString(36).substr(2, 9), addr: generateAddress(), val, left: null, right: null };
        calculateLayout(treeRoot.current);
        setSteps(1);
        if(!isAuto) setIsLocked(false);
        return;
    }

    let curr = treeRoot.current;
    let parent = null;
    let newSteps = steps;

    setNarratorMsg(\`Vamos procurar um lugar para o \${val}...\`);
    await sleep(800);

    while(curr !== null) {
        setActiveNodeId(curr.id);
        newSteps++; setSteps(newSteps);
        
        if(val === curr.val) {
            setNarratorMsg(\`Vish, o número \${val} já existe! Não vamos fazer nada.\`);
            setTargetNodeId(curr.id);
            await sleep(1500);
            setActiveNodeId(null); setTargetNodeId(null);
            if(!isAuto) setIsLocked(false);
            return;
        }

        parent = curr;
        if(val < curr.val) {
            setNarratorMsg(\`Opa, \${val} é menor que \${curr.val}. Indo para a ESQUERDA!\`);
            await sleep(800);
            curr = curr.left;
        } else {
            setNarratorMsg(\`Legal, \${val} é maior que \${curr.val}. Indo para a DIREITA!\`);
            await sleep(800);
            curr = curr.right;
        }
    }

    const newNode = { id: Math.random().toString(36).substr(2, 9), addr: generateAddress(), val, left: null, right: null };
    if(val < parent.val) parent.left = newNode;
    else parent.right = newNode;

    setActiveNodeId(null);
    setNarratorMsg(\`Chegamos no fim da linha! Plantando o \${val} aqui!\`);
    calculateLayout(treeRoot.current);
    
    await sleep(800);
    if(!isAuto) setIsLocked(false);
  };

  const handleSearch = async (valStr) => {
      const val = parseInt(valStr);
      if (isNaN(val)) return setNarratorMsg("Qual número você quer buscar?");
      
      setIsLocked(true);
      setInputValue('');
      setNarratorMsg(\`Iniciando a busca pelo número \${val}...\`);
      
      let curr = treeRoot.current;
      await sleep(1000);

      while(curr !== null) {
          setActiveNodeId(curr.id);
          setSteps(prev => prev + 1);

          if (curr.val === val) {
              setNarratorMsg(\`🎉 ACHEI! O número \${val} está bem aqui!\`);
              setTargetNodeId(curr.id);
              await sleep(2000);
              setActiveNodeId(null); setTargetNodeId(null);
              setIsLocked(false);
              return;
          }

          if (val < curr.val) {
              setNarratorMsg(\`\${val} é menor que \${curr.val}. Olhando à ESQUERDA...\`);
              await sleep(800);
              curr = curr.left;
          } else {
              setNarratorMsg(\`\${val} é maior que \${curr.val}. Olhando à DIREITA...\`);
              await sleep(800);
              curr = curr.right;
          }
      }

      setNarratorMsg(\`😔 Chegamos no chão (NULL) e não encontramos o \${val}.\`);
      await sleep(2000);
      setActiveNodeId(null);
      setIsLocked(false);
  };

  const handleClear = () => {
      treeRoot.current = null;
      setNodes([]); setEdges([]); setMemory([]);
      setSteps(0);
      setPan({x:0, y:0}); setScale(1);
      setActiveNodeId(null); setTargetNodeId(null);
      setNarratorMsg("BOOM! Tudo limpo. Vamos começar de novo!");
  };

  // Cenários Automáticos
  const runScenario = async (values, introText) => {
      setIsLocked(true);
      handleClear();
      setNarratorMsg(introText);
      await sleep(2000);
      
      for(let v of values) {
          await handleInsert(v, true);
          await sleep(500);
      }
      
      setNarratorMsg("Cenário concluído! Incrível, não?");
      setIsLocked(false);
  };

  const scenRandom = () => {
      const vals = []; 
      while(vals.length < 7) { let v = Math.floor(Math.random()*90)+10; if(!vals.includes(v)) vals.push(v); }
      runScenario(vals, "Construindo uma árvore aleatória de 7 nós! Sente e assista.");
  };
  
  const scenWorst = () => runScenario([10, 20, 30, 40, 50, 60], "Pior Caso: Inserir em ordem crescente transforma a árvore numa Lista Encadeada (O(n)).");
  const scenBest = () => runScenario([50, 25, 75, 10, 30, 60, 90], "Melhor Caso: Inserindo na ordem certa, a árvore cresce 100% balanceada (O(log n)).");

  // Handlers de Mouse para SVG
  const onWheel = (e) => {
      e.preventDefault();
      let s = scale + (e.deltaY < 0 ? 0.05 : -0.05);
      setScale(Math.min(Math.max(0.3, s), 2.5));
  };
  const onMouseDown = (e) => {
      isDragging.current = true;
      dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };
  const onMouseMove = (e) => {
      if (!isDragging.current) return;
      setPan({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  };
  const onMouseUp = () => isDragging.current = false;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
      <header className="main-header glass-panel glow-effect">
        <div className="logo">
          <span className="logo-icon">🌳</span>
          <div className="logo-text">
            <h1 style={{color: 'white', margin: 0}}>A Estrutura <span className="badge-v2" style={{ background: 'var(--cyan)' }}>Árvore</span></h1>
            <p>Binary Search Tree (BST). Busca rápida em O(log n).</p>
          </div>
        </div>
        <nav className="nav-tabs">
          <button className={`nav-tab \${activeTab === 'teoria' ? 'active' : ''}`} onClick={() => setActiveTab('teoria')}>🧠 O Conceito</button>
          <button className={`nav-tab \${activeTab === 'simulador' ? 'active' : ''}`} onClick={() => setActiveTab('simulador')}>🎮 Simulador</button>
          <button className={`nav-tab \${activeTab === 'codigo' ? 'active' : ''}`} onClick={() => setActiveTab('codigo')}>💻 Código em C</button>
        </nav>
      </header>

      {activeTab === 'simulador' && (
        <section className="tab-pane active">
          <div className="simulator-layout">
            <div className="simulator-sidebar">
              <div className="card glass-panel glow-effect control-group">
                <h3>🕹️ Controles</h3>
                <div className="input-action-row" style={{ marginBottom: '15px' }}>
                  <input 
                    type="number" 
                    value={inputValue} 
                    onChange={e => setInputValue(e.target.value)} 
                    placeholder="Ex: 42" 
                    disabled={isLocked}
                    onKeyDown={e => e.key === 'Enter' && handleInsert(inputValue)}
                  />
                  <button onClick={() => handleInsert(inputValue)} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--cyan)' }}>Inserir</button>
                  <button onClick={() => handleSearch(inputValue)} disabled={isLocked} className="btn btn-secondary">Buscar</button>
                </div>
                <div style={{marginTop: '10px'}}>
                  <button onClick={handleClear} disabled={isLocked} className="btn btn-danger" style={{width: '100%'}}>💥 Derrubar Árvore</button>
                </div>
              </div>
              
              <div className="card glass-panel glow-effect scenario-buttons">
                 <h3>🎬 Cenários Rápidos</h3>
                 <button className="btn btn-scenario" onClick={scenWorst} disabled={isLocked}>
                    <span className="scen-icon">🌭</span>
                    <div className="scen-texts"><strong>Pior Caso (Linguiça)</strong><span>O(n) - Crescente</span></div>
                 </button>
                 <button className="btn btn-scenario" onClick={scenBest} disabled={isLocked}>
                    <span className="scen-icon">🌲</span>
                    <div className="scen-texts"><strong>Melhor Caso</strong><span>O(log n) - Balanceada</span></div>
                 </button>
                 <button className="btn btn-scenario" onClick={scenRandom} disabled={isLocked}>
                    <span className="scen-icon">🎲</span>
                    <div className="scen-texts"><strong>Aleatório</strong><span>10 nós randômicos</span></div>
                 </button>
              </div>
              
              {/* Mostrando como os nós estão na memória fisicamente */}
              <div style={{ marginTop: '20px' }}>
                 <HeapTable memory={memory} />
              </div>

            </div>

            <div className="simulator-arena">
              <div className="hud-top">
                <NarratorHUD text={narratorMsg} />
                <ComplexityBox steps={steps} bigO="Árvore balanceada = O(log n)" color="var(--cyan)" />
              </div>
              
              <div className="card glass-panel glow-effect tree-viewport">
                <div className="viewport-hints">Arraste para mover • Scroll para Zoom</div>
                <div 
                    className="svg-container" 
                    onWheel={onWheel} 
                    onMouseDown={onMouseDown} 
                    onMouseMove={onMouseMove} 
                    onMouseUp={onMouseUp} 
                    onMouseLeave={onMouseUp}
                    style={{ position: 'relative', overflow: 'hidden', cursor: isDragging.current ? 'grabbing' : 'grab' }}
                >
                  <svg width="100%" height="100%" style={{ minHeight: '450px' }}>
                     <g transform={\`translate(\${pan.x}, \${pan.y}) scale(\${scale})\`}>
                        <AnimatePresence>
                          {edges.map(edge => (
                             <motion.line
                                key={edge.id}
                                initial={{ strokeDasharray: 200, strokeDashoffset: 200 }}
                                animate={{ strokeDashoffset: 0 }}
                                transition={{ duration: 0.5 }}
                                x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2}
                                stroke="var(--border-color)" strokeWidth="4" strokeLinecap="round"
                             />
                          ))}
                        </AnimatePresence>

                        <AnimatePresence>
                          {nodes.map(node => {
                              const isActive = node.id === activeNodeId;
                              const isTarget = node.id === targetNodeId;
                              let stroke = node.isRoot ? 'var(--amber)' : 'var(--cyan)';
                              let fill = '#1e1e2e';
                              let nodeScale = 1;

                              if (isActive) { stroke = 'var(--cyan)'; fill = 'rgba(137, 220, 235, 0.3)'; nodeScale = 1.2; }
                              if (isTarget) { stroke = 'var(--emerald)'; fill = 'rgba(166, 227, 161, 0.4)'; nodeScale = 1.3; }

                              return (
                                <motion.g
                                  key={node.id}
                                  layout
                                  initial={{ opacity: 0, scale: 0 }}
                                  animate={{ opacity: 1, scale: nodeScale, x: node.x, y: node.y }}
                                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                >
                                  <motion.circle r="25" fill={fill} stroke={stroke} strokeWidth="4" />
                                  <text fill="white" fontSize="16" fontWeight="bold" textAnchor="middle" dominantBaseline="central">{node.val}</text>
                                </motion.g>
                              );
                          })}
                        </AnimatePresence>
                     </g>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'codigo' && (
        <section className="tab-pane active">
          <div className="code-tab-layout">
            <div className="code-selector">
              {Object.keys(CODES_BST).map(key => (
                <button 
                  key={key} 
                  className={`code-select-btn \${activeCode === key ? 'active' : ''}`}
                  onClick={() => setActiveCode(key)}
                  style={activeCode === key ? { backgroundColor: 'var(--cyan)', borderColor: 'var(--cyan)' } : {}}
                >
                  {key.toUpperCase()}
                </button>
              ))}
            </div>
            <PrismViewer 
                filename={CODES_BST[activeCode].filename} 
                code={CODES_BST[activeCode].code} 
                explanations={CODES_BST[activeCode].exps} 
            />
          </div>
        </section>
      )}
      
      {activeTab === 'teoria' && (
        <section className="tab-pane active">
           <div className="card glass-panel glow-effect" style={{ borderColor: 'var(--cyan)' }}>
              <h2>🌳 O que é uma Árvore Binária?</h2>
              <p className="intro-text">
                  Em vez de guardar dados em linha reta, a árvore divide os caminhos. Menores para a esquerda, maiores para a direita. Isso faz a busca ser incrivelmente rápida (O(log n)).
              </p>
           </div>
        </section>
      )}
    </div>
  );
}
