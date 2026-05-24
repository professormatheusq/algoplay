import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PrismViewer from '../components/PrismViewer';
import { NarratorHUD, ComplexityBox } from '../components/HUD';

const CODES_STACK = {
    struct: {
        filename: "pilha.h (Definição)",
        code: `typedef struct No {\n    int valor;\n    struct No* abaixo;\n} No;\n\nNo* topo = NULL; // A pilha nasce vazia`,
        exps: { 0: "Nó da pilha.", 1: "O valor que estamos guardando (prato).", 2: "Ponteiro para o prato debaixo.", 5: "O ponteiro mais importante: o TOPO da pilha." }
    },
    push: {
        filename: "pilha.c (Push - Empilhar)",
        code: `void push(int valor) {\n    No* novo = criarNo(valor);\n    novo->abaixo = topo;\n    topo = novo;\n}`,
        exps: { 1: "Cria o novo prato.", 2: "O novo prato aponta pra baixo (para o antigo topo).", 3: "O ponteiro TOPO global é atualizado para o novo prato. (O(1))" }
    },
    pop: {
        filename: "pilha.c (Pop - Desempilhar)",
        code: `int pop() {\n    if (topo == NULL) return -1;\n    \n    No* lixo = topo;\n    int valorRetornado = lixo->valor;\n    \n    topo = topo->abaixo;\n    free(lixo);\n    \n    return valorRetornado;\n}`,
        exps: { 1: "Nunca tire um prato de uma pia vazia!", 3: "Guarda o prato do topo numa variável temporária (lixo).", 4: "Salva a comida do prato.", 6: "O ponteiro TOPO passa a olhar para o prato debaixo.", 7: "Joga o prato de cima fora da memória.", 9: "Devolve o que a gente salvou. Tudo em O(1)!" }
    }
};

export default function Stack() {
  const [activeTab, setActiveTab] = useState('simulador');
  const [activeCode, setActiveCode] = useState('struct');
  
  // Estado do Simulador
  const [stack, setStack] = useState([]); // [{id, val}]
  const [inputValue, setInputValue] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [narratorMsg, setNarratorMsg] = useState("A pilha tá vazia! Manda o primeiro bloco.");
  const [steps, setSteps] = useState(0);

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const handlePush = async (valStr) => {
    const val = parseInt(valStr);
    if (isNaN(val)) {
        setNarratorMsg("Digite um número válido para empilhar!");
        return;
    }
    
    setIsLocked(true);
    setNarratorMsg(`Push(${val}): Preparando para empilhar...`);
    setInputValue('');
    await sleep(600);

    setSteps(prev => prev + 1);
    setStack(prev => [{ id: Math.random().toString(36).substr(2, 9), val }, ...prev]);
    
    setNarratorMsg(`Bloco ${val} adicionado! Ele é o nosso novo TOPO (O(1)).`);
    setIsLocked(false);
  };

  const handlePop = async () => {
    if (stack.length === 0) {
      setNarratorMsg("A pilha já está vazia! Não tem como dar Pop.");
      return;
    }
    setIsLocked(true);
    setNarratorMsg(`Pop(): Removendo o TOPO (${stack[0].val})...`);
    await sleep(600);
    
    setSteps(prev => prev + 1);
    setStack(prev => prev.slice(1));
    
    setNarratorMsg(`Pronto! O bloco foi removido no estilo LIFO.`);
    setIsLocked(false);
  };

  const handleClear = () => {
      setStack([]);
      setSteps(0);
      setNarratorMsg("Tudo limpo! A pilha sumiu.");
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
      <header className="main-header glass-panel glow-effect">
        <div className="logo">
          <span className="logo-icon">🥞</span>
          <div className="logo-text">
            <h1 style={{color: 'white', margin: 0}}>A Estrutura <span className="badge-v2" style={{ background: 'var(--rose)' }}>Pilha</span></h1>
            <p>Stack LIFO: O último a entrar, primeiro a sair.</p>
          </div>
        </div>
        <nav className="nav-tabs">
          <button className={`nav-tab ${activeTab === 'teoria' ? 'active' : ''}`} onClick={() => setActiveTab('teoria')}>🧠 O Conceito</button>
          <button className={`nav-tab ${activeTab === 'simulador' ? 'active' : ''}`} onClick={() => setActiveTab('simulador')}>🎮 Simulador</button>
          <button className={`nav-tab ${activeTab === 'codigo' ? 'active' : ''}`} onClick={() => setActiveTab('codigo')}>💻 Código em C</button>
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
                    onKeyDown={e => e.key === 'Enter' && handlePush(inputValue)}
                  />
                  <button onClick={() => handlePush(inputValue)} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--rose)' }}>Push</button>
                </div>
                <div className="quick-setup-row">
                  <button onClick={handlePop} disabled={isLocked} className="btn btn-outline-danger">Pop (Remover)</button>
                  <button onClick={handleClear} disabled={isLocked} className="btn btn-danger">💥 Limpar</button>
                </div>
              </div>
            </div>

            <div className="simulator-arena">
              <div className="hud-top">
                <NarratorHUD text={narratorMsg} />
                <ComplexityBox steps={steps} bigO="Na pilha, tudo é O(1)!" color="var(--rose)" />
              </div>
              
              <div className="card glass-panel glow-effect tree-viewport">
                <div className="svg-container" style={{ position: 'relative', display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', paddingBottom: '20px', overflowY: 'auto' }}>
                  
                  {/* Base visual da pilha */}
                  <div style={{ width: '200px', height: '10px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', flexShrink: 0 }} />
                  
                  {/* Os blocos são renderizados com Framer Motion de baixo pra cima via column-reverse */}
                  <AnimatePresence>
                    {[...stack].reverse().map((node, i) => {
                      const isTop = i === stack.length - 1;
                      return (
                        <motion.div
                          key={node.id}
                          layout
                          initial={{ opacity: 0, y: -200 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -200, scale: 0.8 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                          style={{
                              width: '120px', height: '60px', background: 'var(--surface-color)',
                              border: `2px solid ${isTop ? 'var(--rose)' : 'rgba(255,255,255,0.2)'}`,
                              borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              marginBottom: '10px', fontSize: '1.5rem', fontWeight: 900, color: 'white',
                              position: 'relative', zIndex: i
                          }}
                        >
                          {node.val}
                          {isTop && (
                              <motion.div 
                                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                style={{ position: 'absolute', left: '130px', color: 'var(--rose)', fontSize: '1rem', whiteSpace: 'nowrap', fontWeight: 'bold' }}
                              >
                                ⬅ TOPO
                              </motion.div>
                          )}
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
              {Object.keys(CODES_STACK).map(key => (
                <button 
                  key={key} 
                  className={`code-select-btn ${activeCode === key ? 'active' : ''}`}
                  onClick={() => setActiveCode(key)}
                  style={activeCode === key ? { backgroundColor: 'var(--rose)', borderColor: 'var(--rose)' } : {}}
                >
                  {key.toUpperCase()}
                </button>
              ))}
            </div>
            <PrismViewer 
                filename={CODES_STACK[activeCode].filename} 
                code={CODES_STACK[activeCode].code} 
                explanations={CODES_STACK[activeCode].exps} 
            />
          </div>
        </section>
      )}
      
      {activeTab === 'teoria' && (
        <section className="tab-pane active">
           <div className="card glass-panel glow-effect" style={{ borderColor: 'var(--rose)' }}>
              <h2>🥞 O que é uma Pilha?</h2>
              <p className="intro-text">
                  Pense em uma pilha de pratos na pia. Você sempre pega do <strong>TOPO</strong>. Essa é a regra <strong>LIFO</strong> (Last In, First Out).
              </p>
           </div>
        </section>
      )}
    </div>
  );
}
