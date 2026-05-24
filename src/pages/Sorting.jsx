import React, { useState } from 'react';
import { motion } from 'framer-motion';
import PrismViewer from '../components/PrismViewer';
import { NarratorHUD, ComplexityBox } from '../components/HUD';

const CODES_SORT = {
    bubble: {
        filename: "bubble_sort.c",
        code: `void bubbleSort(int arr[], int n) {\n    for (int i = 0; i < n-1; i++) { \n        for (int j = 0; j < n-i-1; j++) { \n            if (arr[j] > arr[j+1]) {\n                int temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;\n            }\n        }\n    }\n}`,
        exps: { 
            1: "Loop externo: controla quantas vezes vamos varrer o array.", 
            2: "Loop interno: vai empurrando o maior valor para o final.", 
            3: "Se o cara da esquerda for maior que o da direita...",
            4: "Troca os dois de lugar! (Usa uma variável temp)"
        }
    }
};

export default function Sorting() {
  const [activeTab, setActiveTab] = useState('simulador');
  
  const [array, setArray] = useState([
      { id: '1', val: 50 }, { id: '2', val: 20 }, { id: '3', val: 80 },
      { id: '4', val: 10 }, { id: '5', val: 60 }, { id: '6', val: 30 }
  ]);
  
  const [isLocked, setIsLocked] = useState(false);
  const [narratorMsg, setNarratorMsg] = useState("Array bagunçado. Escolha um algoritmo de ordenação!");
  const [steps, setSteps] = useState(0);

  const [activeIndices, setActiveIndices] = useState([]);
  const [sortedIndices, setSortedIndices] = useState([]);

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const generateRandom = () => {
      const newArr = [];
      for(let i=0; i<8; i++) {
          newArr.push({ id: Math.random().toString(36).substr(2,9), val: Math.floor(Math.random() * 90) + 10 });
      }
      setArray(newArr);
      setSortedIndices([]);
      setSteps(0);
      setNarratorMsg("Novo array gerado!");
  };

  const runBubbleSort = async () => {
      setIsLocked(true);
      setSteps(0);
      setSortedIndices([]);
      let currentArr = [...array];
      let n = currentArr.length;
      let comparisons = 0;

      setNarratorMsg("Iniciando Bubble Sort! Os maiores valores vão 'borbulhar' para a direita.");
      await sleep(1500);

      for (let i = 0; i < n - 1; i++) {
          for (let j = 0; j < n - i - 1; j++) {
              setActiveIndices([j, j + 1]);
              comparisons++; setSteps(comparisons);
              
              setNarratorMsg(`Comparando ${currentArr[j].val} com ${currentArr[j+1].val}...`);
              await sleep(600);

              if (currentArr[j].val > currentArr[j+1].val) {
                  setNarratorMsg(`${currentArr[j].val} é MAIOR! Trocando de lugar...`);
                  // Swap
                  let temp = currentArr[j];
                  currentArr[j] = currentArr[j+1];
                  currentArr[j+1] = temp;
                  setArray([...currentArr]);
                  await sleep(800);
              }
          }
          // The last element in this pass is now sorted
          setSortedIndices(prev => [...prev, n - i - 1]);
          setNarratorMsg(`O maior elemento da rodada chegou na posição final!`);
          await sleep(600);
      }
      
      setSortedIndices(Array.from(Array(n).keys())); // All sorted
      setActiveIndices([]);
      setNarratorMsg("Bubble Sort concluído! Array totalmente ordenado.");
      setIsLocked(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
      <header className="main-header glass-panel glow-effect">
        <div className="logo">
          <span className="logo-icon">📊</span>
          <div className="logo-text">
            <h1 style={{color: 'white', margin: 0}}>Módulo 2: <span className="badge-v2" style={{ background: 'var(--blue)' }}>Sorting</span></h1>
            <p>Algoritmos de Ordenação: Como colocar o caos em ordem.</p>
          </div>
        </div>
        <nav className="nav-tabs">
          <button className={`nav-tab ${activeTab === 'teoria' ? 'active' : ''}`} onClick={() => setActiveTab('teoria')}>🧠 Teoria</button>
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
                <div className="quick-setup-row" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button onClick={runBubbleSort} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--blue)' }}>▶️ Rodar Bubble Sort</button>
                  <button onClick={generateRandom} disabled={isLocked} className="btn btn-secondary">🎲 Gerar Aleatório</button>
                </div>
              </div>
            </div>

            <div className="simulator-arena">
              <div className="hud-top">
                <NarratorHUD text={narratorMsg} />
                <ComplexityBox steps={steps} bigO="Bubble Sort: Pior caso O(n²)" color="var(--blue)" />
              </div>
              
              <div className="card glass-panel glow-effect tree-viewport">
                <div className="svg-container" style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '40px', gap: '15px', height: '350px' }}>
                  
                  {array.map((item, index) => {
                      const isActive = activeIndices.includes(index);
                      const isSorted = sortedIndices.includes(index);
                      
                      let bg = 'var(--surface-color)';
                      let borderColor = 'rgba(255,255,255,0.2)';
                      
                      if (isActive) {
                          bg = 'rgba(137, 180, 250, 0.4)'; // blue
                          borderColor = 'var(--blue)';
                      } else if (isSorted) {
                          bg = 'rgba(166, 227, 161, 0.3)'; // emerald
                          borderColor = 'var(--emerald)';
                      }

                      return (
                        <motion.div
                          key={item.id}
                          layout
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                          style={{
                              width: '60px', 
                              height: `${item.val * 3}px`, 
                              minHeight: '30px',
                              background: bg,
                              border: `2px solid ${borderColor}`,
                              borderRadius: '8px 8px 0 0', 
                              display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
                              paddingTop: '10px',
                              fontSize: '1.2rem', fontWeight: 900, color: 'white', position: 'relative'
                          }}
                        >
                          {item.val}
                        </motion.div>
                      );
                  })}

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
              <button className="code-select-btn active" style={{ backgroundColor: 'var(--blue)', borderColor: 'var(--blue)' }}>BUBBLE SORT</button>
            </div>
            <PrismViewer 
                filename={CODES_SORT.bubble.filename} 
                code={CODES_SORT.bubble.code} 
                explanations={CODES_SORT.bubble.exps} 
            />
          </div>
        </section>
      )}
      
      {activeTab === 'teoria' && (
        <section className="tab-pane active">
           <div className="card glass-panel glow-effect" style={{ borderColor: 'var(--blue)' }}>
              <h2>O que é Ordenação (Sorting)?</h2>
              <p className="intro-text">
                  Ordenar dados é uma das tarefas mais custosas para um computador. O **Bubble Sort** (Ordenação por Bolha) é o método mais simples: ele compara os vizinhos e troca se estiverem fora de ordem. O maior elemento "borbulha" para o fim do array.
              </p>
           </div>
        </section>
      )}
    </div>
  );
}
