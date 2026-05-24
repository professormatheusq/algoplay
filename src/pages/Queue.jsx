import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PrismViewer from '../components/PrismViewer';
import { NarratorHUD, ComplexityBox } from '../components/HUD';

const CODES_QUEUE = {
    struct: {
        filename: "fila.h (Definição)",
        code: `typedef struct No {\n    int valor;\n    struct No* proximo;\n} No;\n\nNo* inicio = NULL;\nNo* fim = NULL;`,
        exps: { 0: "Nó da fila.", 1: "O valor (cliente).", 2: "Ponteiro para a pessoa que está atrás na fila.", 5: "Ponteiro para a cabeça da fila (Dequeue acontece aqui).", 6: "Ponteiro para a cauda da fila (Enqueue acontece aqui)." }
    },
    enqueue: {
        filename: "fila.c (Enqueue - Entrar)",
        code: `void enqueue(int valor) {\n    No* novo = criarNo(valor);\n    if (fim == NULL) {\n        inicio = novo;\n        fim = novo;\n    } else {\n        fim->proximo = novo;\n        fim = novo;\n    }\n}`,
        exps: { 1: "O cliente chega.", 2: "Se a fila estiver vazia...", 3: "Ele é o primeiro e o último da fila ao mesmo tempo!", 5: "Se já tiver gente na fila...", 6: "A última pessoa da fila passa a apontar pro novato.", 7: "O ponteiro FIM global é atualizado pro novato." }
    },
    dequeue: {
        filename: "fila.c (Dequeue - Sair)",
        code: `int dequeue() {\n    if (inicio == NULL) return -1;\n    \n    No* lixo = inicio;\n    int valorRetornado = lixo->valor;\n    \n    inicio = inicio->proximo; \n    if (inicio == NULL) fim = NULL; \n    \n    free(lixo);\n    return valorRetornado;\n}`,
        exps: { 1: "Fila vazia, não dá pra atender.", 3: "Pega a pessoa do início pra atender.", 6: "O ponteiro INÍCIO avança pra próxima pessoa da fila.", 7: "Se a fila esvaziou de vez, atualizamos o FIM pra NULL também.", 9: "Joga fora o nó da memória." }
    }
};

export default function Queue() {
  const [activeTab, setActiveTab] = useState('simulador');
  const [activeCode, setActiveCode] = useState('struct');
  
  const [queue, setQueue] = useState([]); 
  const [inputValue, setInputValue] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [narratorMsg, setNarratorMsg] = useState("A padaria abriu! Fila vazia.");
  const [steps, setSteps] = useState(0);

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const handleEnqueue = async (valStr) => {
    const val = parseInt(valStr);
    if (isNaN(val)) {
        setNarratorMsg("Digite a senha do cliente!");
        return;
    }
    
    setIsLocked(true);
    setNarratorMsg(`Enqueue(${val}): Cliente chegou...`);
    setInputValue('');
    await sleep(600);

    setSteps(prev => prev + 1);
    setQueue(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), val }]);
    
    setNarratorMsg(`O ${val} entrou no FIM da fila.`);
    setIsLocked(false);
  };

  const handleDequeue = async () => {
    if (queue.length === 0) {
      setNarratorMsg("A fila está vazia! Não há quem atender.");
      return;
    }
    setIsLocked(true);
    setNarratorMsg(`Dequeue(): Atendendo o INÍCIO da fila (${queue[0].val})...`);
    await sleep(600);
    
    setSteps(prev => prev + 1);
    setQueue(prev => prev.slice(1));
    
    setNarratorMsg(`Cliente atendido e removido (FIFO).`);
    setIsLocked(false);
  };

  const handleClear = () => {
      setQueue([]);
      setSteps(0);
      setNarratorMsg("Fila zerada!");
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
      <header className="main-header glass-panel glow-effect">
        <div className="logo">
          <span className="logo-icon">🚶</span>
          <div className="logo-text">
            <h1 style={{color: 'white', margin: 0}}>A Estrutura <span className="badge-v2" style={{ background: 'var(--orange)' }}>Fila</span></h1>
            <p>Queue FIFO: O primeiro a entrar é o primeiro a sair.</p>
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
                    onKeyDown={e => e.key === 'Enter' && handleEnqueue(inputValue)}
                  />
                  <button onClick={() => handleEnqueue(inputValue)} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--orange)' }}>Enqueue</button>
                </div>
                <div className="quick-setup-row">
                  <button onClick={handleDequeue} disabled={isLocked} className="btn btn-outline-danger">Dequeue (Atender)</button>
                  <button onClick={handleClear} disabled={isLocked} className="btn btn-danger">💥 Limpar</button>
                </div>
              </div>
            </div>

            <div className="simulator-arena">
              <div className="hud-top">
                <NarratorHUD text={narratorMsg} />
                <ComplexityBox steps={steps} bigO="Entrar e sair é O(1)!" color="var(--orange)" />
              </div>
              
              <div className="card glass-panel glow-effect tree-viewport">
                <div className="svg-container" style={{ position: 'relative', display: 'flex', alignItems: 'center', padding: '40px', overflowX: 'auto', gap: '20px' }}>
                  
                  {queue.length === 0 && (
                      <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', margin: '0 auto' }}>Nenhum cliente na fila.</div>
                  )}

                  <AnimatePresence>
                    {queue.map((node, i) => {
                      const isInicio = i === 0;
                      const isFim = i === queue.length - 1;
                      
                      return (
                        <motion.div
                          key={node.id}
                          layout
                          initial={{ opacity: 0, x: 100 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, y: -100, scale: 0.8 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                          style={{
                              minWidth: '80px', height: '80px', background: 'var(--surface-color)',
                              border: `2px solid ${isFim ? 'var(--orange)' : 'var(--text-muted)'}`,
                              borderColor: isInicio ? 'var(--emerald)' : (isFim ? 'var(--orange)' : 'rgba(255,255,255,0.2)'),
                              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '1.5rem', fontWeight: 900, color: 'white', position: 'relative', flexShrink: 0
                          }}
                        >
                          {node.val}
                          {isInicio && (
                              <div style={{ position: 'absolute', top: '-30px', color: 'var(--emerald)', fontSize: '0.8rem', whiteSpace: 'nowrap', fontWeight: 'bold' }}>
                                INÍCIO ⬇
                              </div>
                          )}
                          {isFim && (
                              <div style={{ position: 'absolute', bottom: '-30px', color: 'var(--orange)', fontSize: '0.8rem', whiteSpace: 'nowrap', fontWeight: 'bold' }}>
                                ⬆ FIM
                              </div>
                          )}
                          {i < queue.length - 1 && (
                              <div style={{ position: 'absolute', right: '-25px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', fontSize: '1.5rem' }}>
                                  →
                              </div>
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
              {Object.keys(CODES_QUEUE).map(key => (
                <button 
                  key={key} 
                  className={`code-select-btn ${activeCode === key ? 'active' : ''}`}
                  onClick={() => setActiveCode(key)}
                  style={activeCode === key ? { backgroundColor: 'var(--orange)', borderColor: 'var(--orange)' } : {}}
                >
                  {key.toUpperCase()}
                </button>
              ))}
            </div>
            <PrismViewer 
                filename={CODES_QUEUE[activeCode].filename} 
                code={CODES_QUEUE[activeCode].code} 
                explanations={CODES_QUEUE[activeCode].exps} 
            />
          </div>
        </section>
      )}
      
      {activeTab === 'teoria' && (
        <section className="tab-pane active">
           <div className="card glass-panel glow-effect" style={{ borderColor: 'var(--orange)' }}>
              <h2>🚶 O que é uma Fila?</h2>
              <p className="intro-text">
                  Exatamente igual à fila do banco. Quem entra vai pro Fim, e o atendente chama quem está no Início.
              </p>
           </div>
        </section>
      )}
    </div>
  );
}
