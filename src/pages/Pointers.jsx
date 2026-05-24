import React, { useState } from 'react';
import PrismViewer from '../components/PrismViewer';
import { NarratorHUD } from '../components/HUD';
import HeapTable from '../components/HeapTable';

const CODES_POINTERS = {
    basic: {
        filename: "ponteiros.c (Conceitos Básicos)",
        code: `int a = 10;\nint* p = &a;\n*p = 20;`,
        exps: { 
            0: "Cria uma gaveta chamada 'a' e guarda o valor 10 nela.", 
            1: "Cria um ponteiro 'p' que guarda o ENDEREÇO de 'a' (o & significa 'endereço de').", 
            2: "Vai até a gaveta que 'p' aponta (usando o *) e troca o valor lá dentro por 20." 
        }
    }
};

export default function Pointers() {
  const [activeTab, setActiveTab] = useState('simulador');
  
  const [memory, setMemory] = useState([]);
  const [isLocked, setIsLocked] = useState(false);
  const [narratorMsg, setNarratorMsg] = useState("Bem-vindo aos fundamentos! Vamos alocar a primeira variável.");
  const [step, setStep] = useState(0);

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const runSimulation = async () => {
    setIsLocked(true);
    setMemory([]);
    setStep(0);
    
    // Passo 1: int a = 10;
    setNarratorMsg("Passo 1: `int a = 10;`. O computador acha uma gaveta vazia (ex: 0x1A4F), dá o apelido de 'a' e coloca 10 dentro.");
    await sleep(2000);
    const varA = { id: 'a', addr: '0x1A4F', varName: 'a', val: '10', highlight: true };
    setMemory([varA]);
    setStep(1);
    await sleep(2000);
    
    // Passo 2: int* p = &a;
    setNarratorMsg("Passo 2: `int* p = &a;`. Criamos um ponteiro 'p'. Adivinha? Ele também precisa de uma gaveta! Mas o que ele guarda é o endereço de 'a'.");
    await sleep(2500);
    varA.highlight = false;
    const varP = { id: 'p', addr: '0x5C8B', varName: 'p', val: '0x1A4F', extra: '→ aponta para a', highlight: true };
    setMemory([varA, varP]);
    setStep(2);
    await sleep(2500);

    // Passo 3: *p = 20;
    setNarratorMsg("Passo 3: `*p = 20;`. O asterisco faz o computador seguir o endereço que está em 'p', chegar na gaveta 'a' e trocar o 10 por 20!");
    await sleep(2500);
    varP.highlight = false;
    varA.val = '20';
    varA.highlight = true;
    setMemory([...[varA, varP]]); // force re-render
    setStep(3);
    
    await sleep(2000);
    varA.highlight = false;
    setMemory([...[varA, varP]]);
    setNarratorMsg("Incrível! 'a' mudou para 20 sem a gente escrever `a = 20`. Essa é a magia dos ponteiros!");
    setIsLocked(false);
  };

  const handleClear = () => {
      setMemory([]);
      setStep(0);
      setNarratorMsg("Memória liberada. Pronto para rodar de novo.");
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
      <header className="main-header glass-panel glow-effect">
        <div className="logo">
          <span className="logo-icon">🗄️</span>
          <div className="logo-text">
            <h1 style={{color: 'white', margin: 0}}>Módulo 1: <span className="badge-v2" style={{ background: 'var(--purple)' }}>Ponteiros</span></h1>
            <p>O conceito mais temido e mais poderoso da linguagem C.</p>
          </div>
        </div>
        <nav className="nav-tabs">
          <button className={`nav-tab ${activeTab === 'teoria' ? 'active' : ''}`} onClick={() => setActiveTab('teoria')}>🧠 Teoria e Metáfora</button>
          <button className={`nav-tab ${activeTab === 'simulador' ? 'active' : ''}`} onClick={() => setActiveTab('simulador')}>🎮 Simulador Visual</button>
        </nav>
      </header>

      {activeTab === 'simulador' && (
        <section className="tab-pane active">
          <div className="simulator-layout">
            <div className="simulator-sidebar">
              <div className="card glass-panel glow-effect control-group">
                <h3>🕹️ Controles</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '15px' }}>Vamos rodar um código C passo a passo para ver o que acontece na RAM.</p>
                <button onClick={runSimulation} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--purple)', width: '100%', marginBottom: '10px' }}>
                  ▶️ Executar Passo a Passo
                </button>
                <button onClick={handleClear} disabled={isLocked} className="btn btn-danger" style={{width: '100%'}}>
                  💥 Limpar Memória
                </button>
              </div>

              <div style={{ marginTop: '20px' }}>
                  <PrismViewer 
                      filename={CODES_POINTERS.basic.filename} 
                      code={CODES_POINTERS.basic.code} 
                      explanations={CODES_POINTERS.basic.exps} 
                  />
              </div>
            </div>

            <div className="simulator-arena">
              <div className="hud-top" style={{ gridTemplateColumns: '1fr' }}>
                <NarratorHUD text={narratorMsg} />
              </div>
              
              <div style={{ marginTop: '20px' }}>
                 <HeapTable memory={memory} />
              </div>

              {step === 3 && (
                  <div className="card glass-panel glow-effect" style={{ marginTop: '20px', borderColor: 'var(--emerald)' }}>
                      <h3 style={{ color: 'var(--emerald)', margin: 0 }}>✅ Conceito Dominado!</h3>
                      <p style={{ color: 'var(--text-primary)', marginTop: '10px' }}>
                          Você acabou de ver que um ponteiro não é nada místico. É apenas uma variável comum que, em vez de guardar um número ou letra, guarda o <strong>endereço de outra gaveta</strong>.
                      </p>
                  </div>
              )}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'teoria' && (
        <section className="tab-pane active">
           <div className="card glass-panel glow-effect" style={{ borderColor: 'var(--purple)' }}>
              <h2>O que é um Ponteiro?</h2>
              <p className="intro-text">
                  Imagine que a memória RAM do computador é um hotel gigante com milhões de quartos (gavetas).<br/><br/>
                  Quando você cria uma variável comum (ex: <code>int a = 10;</code>), você aluga o <strong>Quarto 104</strong> e coloca o número 10 lá dentro. Você chama esse quarto de "a".<br/><br/>
                  Um <strong>Ponteiro</strong> é simplesmente um pedaço de papel onde você escreve "Quarto 104". Ele não guarda o valor 10 diretamente, ele apenas <strong>aponta</strong> onde o valor está.
              </p>
           </div>
        </section>
      )}
    </div>
  );
}
