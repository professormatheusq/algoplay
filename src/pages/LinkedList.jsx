import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PrismViewer from '../components/PrismViewer';
import { NarratorHUD, ComplexityBox } from '../components/HUD';
import HeapTable from '../components/HeapTable';

const CODES_LIST = {
    struct: {
        filename: "lista.h (Definição)",
        code: `typedef struct No {\n    int valor;\n    struct No* proximo;\n} No;\n\nNo* cabeca = NULL; // O trem começa vazio`,
        exps: { 0: "Define a estrutura do vagão.", 1: "A carga do vagão.", 2: "O barbante que aponta pro próximo vagão.", 5: "A cabeça da lista, o primeiro vagão de todos." }
    },
    insertStart: {
        filename: "lista.c (Inserir Início)",
        code: `void inserirInicio(int valor) {\n    No* novo = criarNo(valor);\n    novo->proximo = cabeca;\n    cabeca = novo;\n}`,
        exps: { 1: "Cria o vagão.", 2: "Faz o novo vagão apontar pro vagão que era o primeiro.", 3: "Atualiza a variável 'cabeca' pra dizer que o novo assumiu a liderança." }
    },
    insertEnd: {
        filename: "lista.c (Inserir Fim)",
        code: `void inserirFim(int valor) {\n    No* novo = criarNo(valor);\n    if (cabeca == NULL) {\n        cabeca = novo;\n        return;\n    }\n    No* atual = cabeca;\n    while (atual->proximo != NULL) {\n        atual = atual->proximo;\n    }\n    atual->proximo = novo;\n}`,
        exps: { 1: "Aloca a gaveta de memória.", 2: "Se o trem tá vazio...", 3: "Vira a cabeça!", 6: "Se já tem vagões...", 7: "Viaja até o fim...", 8: "Avança...", 10: "Achou o fim! Engata." }
    }
};

export default function LinkedList() {
  const [activeTab, setActiveTab] = useState('simulador');
  const [activeCode, setActiveCode] = useState('struct');
  
  const [list, setList] = useState([]); 
  const [memory, setMemory] = useState([]);
  
  const [inputValue, setInputValue] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [narratorMsg, setNarratorMsg] = useState("Trilhos vazios. Vamos montar um trem!");
  const [steps, setSteps] = useState(0);

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const generateAddress = () => '0x' + Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0');

  const updateMemoryTable = (currentList) => {
      const m = currentList.map((node, i) => {
          const nextNode = currentList[i+1];
          return {
              id: node.id,
              addr: node.addr,
              val: node.val,
              extra: \`Prox: \${nextNode ? nextNode.addr : 'NULL'}\`,
              varName: i === 0 ? 'Cabeça' : ''
          };
      });
      setMemory(m);
  };

  const handleInsertEnd = async (valStr) => {
    const val = parseInt(valStr);
    if (isNaN(val)) return setNarratorMsg("Digite a carga (número)!");
    
    setIsLocked(true);
    setNarratorMsg(\`Inserindo \${val} no final... Procurando o NULL (O(n)).\`);
    setInputValue('');
    
    let currentSteps = 0;
    for(let i=0; i<list.length; i++) {
        await sleep(500);
        setSteps(prev => prev + 1);
        setNarratorMsg(\`Passando pelo vagão \${list[i].val} (Endereço: \${list[i].addr})...\`);
    }

    await sleep(400);
    setSteps(prev => prev + 1);
    
    const newNode = { id: Math.random().toString(36).substr(2, 9), addr: generateAddress(), val };
    const newList = [...list, newNode];
    setList(newList);
    updateMemoryTable(newList);
    
    setNarratorMsg(\`Achou o fim! Vagão \${val} engatado e alocado em \${newNode.addr}.\`);
    setIsLocked(false);
  };

  const handleInsertStart = async (valStr) => {
    const val = parseInt(valStr);
    if (isNaN(val)) return;
    
    setIsLocked(true);
    setInputValue('');
    setNarratorMsg(\`Inserindo \${val} no início. Direto na Cabeça (O(1)).\`);
    await sleep(600);
    
    setSteps(prev => prev + 1);
    const newNode = { id: Math.random().toString(36).substr(2, 9), addr: generateAddress(), val };
    const newList = [newNode, ...list];
    setList(newList);
    updateMemoryTable(newList);
    
    setNarratorMsg(\`Pronto! A nova Cabeça agora é o \${val}.\`);
    setIsLocked(false);
  };

  const handleClear = () => {
      setList([]);
      setMemory([]);
      setSteps(0);
      setNarratorMsg("Trem descarrilado! Lista vazia.");
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
      <header className="main-header glass-panel glow-effect">
        <div className="logo">
          <span className="logo-icon">🔗</span>
          <div className="logo-text">
            <h1 style={{color: 'white', margin: 0}}>A Estrutura <span className="badge-v2" style={{ background: 'var(--emerald)' }}>Lista</span></h1>
            <p>Lista Encadeada: Os nós espalhados que se conectam por ponteiros.</p>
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
                  />
                </div>
                <div className="quick-setup-row">
                  <button onClick={() => handleInsertEnd(inputValue)} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--emerald)' }}>Inserir Fim</button>
                  <button onClick={() => handleInsertStart(inputValue)} disabled={isLocked} className="btn btn-secondary">Inserir Início</button>
                </div>
                <div style={{marginTop: '10px'}}>
                  <button onClick={handleClear} disabled={isLocked} className="btn btn-danger" style={{width: '100%'}}>💥 Limpar Lista</button>
                </div>
              </div>
              
              <div style={{ marginTop: '20px' }}>
                 <HeapTable memory={memory} />
              </div>
            </div>

            <div className="simulator-arena">
              <div className="hud-top">
                <NarratorHUD text={narratorMsg} />
                <ComplexityBox steps={steps} bigO="Fim = O(n), Início = O(1)" color="var(--emerald)" />
              </div>
              
              <div className="card glass-panel glow-effect tree-viewport">
                <div className="svg-container" style={{ position: 'relative', display: 'flex', alignItems: 'center', padding: '40px', overflowX: 'auto', gap: '50px' }}>
                  
                  {list.length === 0 && (
                      <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', margin: '0 auto' }}>A lista (trem) está vazia.</div>
                  )}

                  <AnimatePresence>
                    {list.map((node, i) => {
                      const isHead = i === 0;
                      
                      return (
                        <motion.div
                          key={node.id}
                          layout
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0 }}
                          transition={{ type: "spring", stiffness: 200, damping: 20 }}
                          style={{
                              minWidth: '60px', height: '60px', background: 'var(--surface-color)',
                              border: \`3px solid \${isHead ? 'var(--amber)' : 'var(--emerald)'}\`,
                              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '1.2rem', fontWeight: 900, color: 'white', position: 'relative', flexShrink: 0
                          }}
                        >
                          {node.val}
                          {isHead && (
                              <div style={{ position: 'absolute', top: '-30px', color: 'var(--amber)', fontSize: '0.8rem', whiteSpace: 'nowrap', fontWeight: 'bold' }}>
                                CABEÇA
                              </div>
                          )}
                          
                          <div style={{ position: 'absolute', right: '-40px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '1rem', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
                              <span style={{ fontSize: '1.5rem', marginRight: '5px'}}>→</span>
                              {i === list.length - 1 ? <span style={{color: 'var(--rose)'}}>NULL</span> : null}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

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
              {Object.keys(CODES_LIST).map(key => (
                <button 
                  key={key} 
                  className={`code-select-btn \${activeCode === key ? 'active' : ''}`}
                  onClick={() => setActiveCode(key)}
                  style={activeCode === key ? { backgroundColor: 'var(--emerald)', borderColor: 'var(--emerald)' } : {}}
                >
                  {key.toUpperCase()}
                </button>
              ))}
            </div>
            <PrismViewer 
                filename={CODES_LIST[activeCode].filename} 
                code={CODES_LIST[activeCode].code} 
                explanations={CODES_LIST[activeCode].exps} 
            />
          </div>
        </section>
      )}
      
      {activeTab === 'teoria' && (
        <section className="tab-pane active">
           <div className="card glass-panel glow-effect" style={{ borderColor: 'var(--emerald)' }}>
              <h2>🔗 O que é uma Lista Encadeada?</h2>
              <p className="intro-text">
                  Diferente de um Array onde tudo fica grudadinho na memória, na Lista Encadeada cada "vagão" fica em um lugar aleatório, e eles usam cordas (ponteiros) para achar o próximo vagão.
              </p>
           </div>
        </section>
      )}
    </div>
  );
}
