import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
    },
    selection: {
        filename: "selection_sort.c",
        code: `void selectionSort(int arr[], int n) {\n    for (int i = 0; i < n-1; i++) { \n        int min_idx = i;\n        for (int j = i+1; j < n; j++) { \n            if (arr[j] < arr[min_idx])\n                min_idx = j;\n        }\n        int temp = arr[min_idx];\n        arr[min_idx] = arr[i];\n        arr[i] = temp;\n    }\n}`,
        exps: {
            2: "Assume que o primeiro não ordenado é o menor.",
            4: "Se achar alguém menor ainda...",
            5: "Atualiza o índice do menor elemento.",
            8: "Coloca o menor elemento no seu lugar definitivo no início!"
        }
    },
    insertion: {
        filename: "insertion_sort.c",
        code: `void insertionSort(int arr[], int n) {\n    for (int i = 1; i < n; i++) {\n        int chave = arr[i];\n        int j = i - 1;\n        while (j >= 0 && arr[j] > chave) {\n            arr[j + 1] = arr[j];\n            j = j - 1;\n        }\n        arr[j + 1] = chave;\n    }\n}`,
        exps: {
            2: "Pega a 'carta' atual para inserir na mão.",
            4: "Enquanto a carta anterior for maior...",
            5: "Desloca a carta anterior para a direita, abrindo espaço.",
            8: "Insere a carta na posição correta!"
        }
    },
    quick: {
        filename: "quick_sort.c",
        code: `void quickSort(int arr[], int low, int high) {\n    if (low < high) {\n        int pi = partition(arr, low, high);\n        quickSort(arr, low, pi - 1);\n        quickSort(arr, pi + 1, high);\n    }\n}\n\nint partition(int arr[], int low, int high) {\n    int pivot = arr[high];\n    int i = (low - 1);\n    for (int j = low; j <= high - 1; j++) {\n        if (arr[j] < pivot) {\n            i++;\n            int temp = arr[i]; arr[i] = arr[j]; arr[j] = temp;\n        }\n    }\n    int temp = arr[i + 1]; arr[i + 1] = arr[high]; arr[high] = temp;\n    return (i + 1);\n}`,
        exps: {
            3: "Divide o array com base num pivô.",
            4: "Ordena recursivamente a metade esquerda.",
            5: "Ordena recursivamente a metade direita.",
            10: "Escolhe o último elemento como pivô.",
            13: "Se for menor que o pivô, joga pra esquerda."
        }
    }
};

export default function Sorting() {
  const [activeTab, setActiveTab] = useState('simulador');
  const [activeAlgo, setActiveAlgo] = useState('bubble');
  
  const [array, setArray] = useState([
      { id: '1', val: 50 }, { id: '2', val: 20 }, { id: '3', val: 80 },
      { id: '4', val: 10 }, { id: '5', val: 60 }, { id: '6', val: 30 }
  ]);
  
  const [isLocked, setIsLocked] = useState(false);
  const [narratorMsg, setNarratorMsg] = useState("Array bagunçado. Escolha um algoritmo de ordenação!");
  const [steps, setSteps] = useState(0);

  const [activeIndices, setActiveIndices] = useState([]);
  const [targetIndex, setTargetIndex] = useState(null);
  const [sortedIndices, setSortedIndices] = useState([]);

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const generateRandom = () => {
      const newArr = [];
      for(let i=0; i<8; i++) {
          newArr.push({ id: Math.random().toString(36).substr(2,9), val: Math.floor(Math.random() * 90) + 10 });
      }
      setArray(newArr);
      setSortedIndices([]);
      setTargetIndex(null);
      setSteps(0);
      setNarratorMsg("Novo array gerado!");
  };

  const runBubbleSort = async () => {
      setIsLocked(true); setActiveAlgo('bubble');
      setSteps(0); setSortedIndices([]); setTargetIndex(null);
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
                  let temp = currentArr[j]; currentArr[j] = currentArr[j+1]; currentArr[j+1] = temp;
                  setArray([...currentArr]);
                  await sleep(800);
              }
          }
          setSortedIndices(prev => [...prev, n - i - 1]);
          setNarratorMsg(`O maior da rodada chegou na posição final!`);
          await sleep(600);
      }
      
      setSortedIndices(Array.from(Array(n).keys()));
      setActiveIndices([]);
      setNarratorMsg("Bubble Sort concluído! O(n²) no pior caso.");
      setIsLocked(false);
  };

  const runSelectionSort = async () => {
      setIsLocked(true); setActiveAlgo('selection');
      setSteps(0); setSortedIndices([]); setTargetIndex(null);
      let currentArr = [...array];
      let n = currentArr.length;
      let comparisons = 0;

      setNarratorMsg("Iniciando Selection Sort! Vamos procurar o menor valor e jogá-lo pro começo.");
      await sleep(1500);

      for (let i = 0; i < n - 1; i++) {
          let min_idx = i;
          setTargetIndex(min_idx);
          setNarratorMsg(`O menor provisório é ${currentArr[min_idx].val}. Procurando menores...`);
          await sleep(800);

          for (let j = i + 1; j < n; j++) {
              setActiveIndices([j]);
              comparisons++; setSteps(comparisons);
              await sleep(400);

              if (currentArr[j].val < currentArr[min_idx].val) {
                  min_idx = j;
                  setTargetIndex(min_idx);
                  setNarratorMsg(`Achamos um novo menor: ${currentArr[min_idx].val}!`);
                  await sleep(600);
              }
          }
          
          if(min_idx !== i) {
              setNarratorMsg(`Trocando o menor (${currentArr[min_idx].val}) com a posição ${i}...`);
              setActiveIndices([i, min_idx]);
              let temp = currentArr[min_idx]; currentArr[min_idx] = currentArr[i]; currentArr[i] = temp;
              setArray([...currentArr]);
              await sleep(1000);
          } else {
              setNarratorMsg(`O elemento ${currentArr[i].val} já estava no lugar certo!`);
              await sleep(600);
          }
          
          setSortedIndices(prev => [...prev, i]);
      }
      
      setSortedIndices(Array.from(Array(n).keys()));
      setActiveIndices([]); setTargetIndex(null);
      setNarratorMsg("Selection Sort concluído! O(n²) de complexidade sempre.");
      setIsLocked(false);
  };

  const runInsertionSort = async () => {
      setIsLocked(true); setActiveAlgo('insertion');
      setSteps(0); setSortedIndices([0]); setTargetIndex(null);
      let currentArr = [...array];
      let n = currentArr.length;
      let comparisons = 0;

      setNarratorMsg("Iniciando Insertion Sort! Inserindo os elementos um a um na parte ordenada (esquerda).");
      await sleep(1500);

      for (let i = 1; i < n; i++) {
          let chave = currentArr[i];
          let j = i - 1;
          
          setTargetIndex(i);
          setNarratorMsg(`Analisando a 'carta' ${chave.val}...`);
          await sleep(1000);

          while (j >= 0) {
              setActiveIndices([j]);
              comparisons++; setSteps(comparisons);
              await sleep(600);
              
              if(currentArr[j].val > chave.val) {
                  setNarratorMsg(`${currentArr[j].val} é maior! Abrindo espaço para a direita...`);
                  currentArr[j + 1] = currentArr[j];
                  currentArr[j] = chave; // para o framer motion animar junto
                  setArray([...currentArr]);
                  await sleep(800);
                  j = j - 1;
              } else {
                  setNarratorMsg(`${currentArr[j].val} não é maior. Encontramos o lugar certo!`);
                  await sleep(600);
                  break;
              }
          }
          
          currentArr[j + 1] = chave;
          setArray([...currentArr]);
          
          let novosOrdenados = [];
          for(let k=0; k<=i; k++) novosOrdenados.push(k);
          setSortedIndices(novosOrdenados);
      }
      
      setActiveIndices([]); setTargetIndex(null);
      setNarratorMsg("Insertion Sort concluído! Muito rápido para arrays quase ordenados.");
      setIsLocked(false);
  };

  const runQuickSort = async () => {
      setIsLocked(true); setActiveAlgo('quick');
      setSteps(0); setSortedIndices([]); setTargetIndex(null);
      let currentArr = [...array];
      let comparisons = 0;
      
      setNarratorMsg("Iniciando Quick Sort! Escolhendo um pivô e dividindo (O(n log n)).");
      await sleep(1500);

      const partition = async (low, high) => {
          let pivot = currentArr[high].val;
          setTargetIndex(high);
          setNarratorMsg(`Pivô atual: ${pivot}. Menores pra esquerda, maiores pra direita.`);
          await sleep(1000);
          
          let i = low - 1;
          for (let j = low; j < high; j++) {
              setActiveIndices([j, high]);
              comparisons++; setSteps(comparisons);
              await sleep(600);
              
              if (currentArr[j].val < pivot) {
                  i++;
                  if(i !== j) {
                      setNarratorMsg(`${currentArr[j].val} é menor q o pivô. Jogando para a esquerda.`);
                      let temp = currentArr[i]; currentArr[i] = currentArr[j]; currentArr[j] = temp;
                      setArray([...currentArr]);
                      await sleep(800);
                  }
              }
          }
          
          if(i+1 !== high) {
              setNarratorMsg(`Colocando o pivô ${pivot} na sua posição correta definitiva.`);
              let temp = currentArr[i + 1]; currentArr[i + 1] = currentArr[high]; currentArr[high] = temp;
              setArray([...currentArr]);
              await sleep(800);
          }
          
          setSortedIndices(prev => [...prev, i+1]);
          return i + 1;
      };

      const quickSort = async (low, high) => {
          if (low < high) {
              let pi = await partition(low, high);
              await quickSort(low, pi - 1);
              await quickSort(pi + 1, high);
          } else if(low === high) {
              setSortedIndices(prev => [...prev, low]);
          }
      };

      await quickSort(0, currentArr.length - 1);
      
      setActiveIndices([]); setTargetIndex(null);
      setNarratorMsg("Quick Sort concluído! Dividir para conquistar é o poder.");
      setIsLocked(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
      <header className="main-header glass-panel glow-effect">
        <div className="logo">
          <span className="logo-icon">📊</span>
          <div className="logo-text">
            <h1 style={{color: 'white', margin: 0}}>Módulo 2: <span className="badge-v2" style={{ background: 'var(--blue)' }}>Sorting</span></h1>
            <p>Algoritmos de Ordenação: Escolha o melhor método para organizar seus dados.</p>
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
                <div className="quick-setup-row" style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
                  <button onClick={generateRandom} disabled={isLocked} className="btn btn-secondary">🎲 Gerar Array Aleatório</button>
                </div>
                <h3>⚙️ Algoritmos</h3>
                <div className="quick-setup-row" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button onClick={runBubbleSort} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--rose)' }}>▶️ Rodar Bubble Sort</button>
                  <button onClick={runSelectionSort} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--cyan)', color: 'black' }}>▶️ Rodar Selection Sort</button>
                  <button onClick={runInsertionSort} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--amber)', color: 'black' }}>▶️ Rodar Insertion Sort</button>
                  <button onClick={runQuickSort} disabled={isLocked} className="btn btn-primary" style={{ background: 'var(--purple)' }}>▶️ Rodar Quick Sort</button>
                </div>
              </div>
            </div>

            <div className="simulator-arena">
              <div className="hud-top">
                <NarratorHUD text={narratorMsg} />
                <ComplexityBox steps={steps} bigO={activeAlgo === 'quick' ? "O(n log n)" : activeAlgo === 'selection' ? "Sempre O(n²)" : "Pior caso O(n²)"} color="var(--blue)" />
              </div>
              
              <div className="card glass-panel glow-effect tree-viewport">
                <div className="svg-container" style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '40px', gap: '15px', height: '350px' }}>
                  
                  {array.map((item, index) => {
                      const isActive = activeIndices.includes(index);
                      const isTarget = targetIndex === index;
                      const isSorted = sortedIndices.includes(index);
                      
                      let bg = 'var(--surface-color)';
                      let borderColor = 'rgba(255,255,255,0.2)';
                      
                      if (isActive) {
                          bg = 'rgba(137, 180, 250, 0.4)'; // blue
                          borderColor = 'var(--blue)';
                      } 
                      if (isTarget) {
                          bg = 'rgba(249, 226, 175, 0.4)'; // amber
                          borderColor = 'var(--amber)';
                      }
                      if (isSorted && !isActive && !isTarget) {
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
              {Object.keys(CODES_SORT).map(key => (
                  <button 
                      key={key}
                      className={`code-select-btn ${activeAlgo === key ? 'active' : ''}`} 
                      style={activeAlgo === key ? { backgroundColor: 'var(--blue)', borderColor: 'var(--blue)' } : {}}
                      onClick={() => setActiveAlgo(key)}
                  >
                      {key.toUpperCase()} SORT
                  </button>
              ))}
            </div>
            <PrismViewer 
                filename={CODES_SORT[activeAlgo].filename} 
                code={CODES_SORT[activeAlgo].code} 
                explanations={CODES_SORT[activeAlgo].exps} 
            />
          </div>
        </section>
      )}
      
      {activeTab === 'teoria' && (
        <section className="tab-pane active">
           <div className="card glass-panel glow-effect" style={{ borderColor: 'var(--blue)' }}>
              <h2>O que é Ordenação (Sorting)?</h2>
              <p className="intro-text">
                  Ordenar dados é uma das tarefas clássicas da computação. Existem várias estratégias:
              </p>
              <ul style={{ color: 'var(--text-secondary)', lineHeight: '1.8', marginLeft: '20px' }}>
                  <li><strong>Bubble Sort (Bolha):</strong> Compara vizinhos e troca se estiverem fora de ordem. O maior elemento "borbulha" para o final. Lento: O(n²).</li>
                  <li><strong>Selection Sort (Seleção):</strong> Varre a lista procurando o menor elemento absoluto e o coloca na primeira posição livre. Lento: O(n²).</li>
                  <li><strong>Insertion Sort (Inserção):</strong> Simula organizar cartas de baralho na mão. Pega um elemento de cada vez e insere na posição correta da parte ordenada. Lento mas bom para semi-ordenados.</li>
                  <li><strong>Quick Sort:</strong> A Joia da Coroa. Escolhe um "pivô", joga tudo que é menor pra esquerda, maior pra direita, e repete a mágica (recursão). Muito rápido: O(n log n).</li>
              </ul>
           </div>
        </section>
      )}
    </div>
  );
}
