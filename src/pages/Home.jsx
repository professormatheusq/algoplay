import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="home-container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* Hero Section */}
      <header className="main-header glass-panel glow-effect" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '60px 40px', marginTop: '20px' }}>
        <div className="logo-icon" style={{ fontSize: '4rem', marginBottom: '20px' }}>✨</div>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: 'white', marginBottom: '15px' }}>AlgoPlay</h1>
        <p style={{ fontSize: '1.4rem', color: 'var(--text-secondary)', maxWidth: '700px', lineHeight: 1.6 }}>
          Bem-vindo ao mundo das Estruturas de Dados em C. Esqueça os quadros negros: aqui a gente <strong>vê</strong> a memória funcionando. Siga a trilha abaixo para dominar a máquina.
        </p>
      </header>

      {/* Trilha de Aprendizado */}
      <div className="roadmap" style={{ padding: '40px 0' }}>
        <h2 style={{ textAlign: 'center', color: 'var(--purple)', marginBottom: '40px', fontSize: '2rem' }}>🗺️ Sua Trilha de Estudos</h2>

        {/* Módulo 1: Fundamentos */}
        <div className="roadmap-module" style={{ marginBottom: '50px' }}>
            <h3 style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px', color: 'white' }}>
               Módulo 1: Fundamentos da Máquina
            </h3>
            <div className="structures-grid">
                <Link to="/ponteiros" className="struct-card glass-panel glow-effect" style={{ borderColor: 'var(--purple)' }}>
                    <span className="struct-icon">🗄️</span>
                    <h2>Ponteiros e Memória</h2>
                    <p>Entenda o que são endereços (0x...) e como o C gerencia a memória antes de qualquer coisa.</p>
                </Link>
                <Link to="/ordenacao" className="struct-card glass-panel glow-effect" style={{ borderColor: 'var(--blue)' }}>
                    <span className="struct-icon">📊</span>
                    <h2>Algoritmos de Ordenação</h2>
                    <p>Arrays e loops. Como os computadores organizam dados? (Bubble, Selection, Quick Sort)</p>
                </Link>
            </div>
        </div>

        {/* Módulo 2: Estruturas Lineares */}
        <div className="roadmap-module" style={{ marginBottom: '50px' }}>
            <h3 style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px', color: 'white' }}>
               Módulo 2: Estruturas Lineares
            </h3>
            <div className="structures-grid">
                <Link to="/lista-encadeada" className="struct-card glass-panel glow-effect" style={{ borderColor: 'var(--emerald)' }}>
                    <span className="struct-icon">🔗</span>
                    <h2>Lista Encadeada</h2>
                    <p>O "trem" da memória. Veja como os nós se conectam por ponteiros em locais diferentes.</p>
                </Link>
                <Link to="/pilha" className="struct-card glass-panel glow-effect" style={{ borderColor: 'var(--rose)' }}>
                    <span className="struct-icon">🥞</span>
                    <h2>Pilha (Stack)</h2>
                    <p>LIFO puro. O último prato a entrar é o primeiro a sair. Essencial para recursão.</p>
                </Link>
                <Link to="/fila" className="struct-card glass-panel glow-effect" style={{ borderColor: 'var(--orange)' }}>
                    <span className="struct-icon">🚶</span>
                    <h2>Fila (Queue)</h2>
                    <p>FIFO. O primeiro a chegar é o primeiro a ser atendido. Entenda os ponteiros Início e Fim.</p>
                </Link>
            </div>
        </div>

        {/* Módulo 3: Estruturas Não-Lineares */}
        <div className="roadmap-module" style={{ marginBottom: '50px' }}>
            <h3 style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px', color: 'white' }}>
               Módulo 3: Estruturas Não-Lineares
            </h3>
            <div className="structures-grid">
                <Link to="/arvore-binaria" className="struct-card glass-panel glow-effect" style={{ borderColor: 'var(--cyan)' }}>
                    <span className="struct-icon">🌳</span>
                    <h2>Árvore Binária (BST)</h2>
                    <p>Busca ultra rápida em O(log n). Entenda como os caminhos se bifurcam a cada decisão.</p>
                </Link>
                
                {/* Placeholder para futuros */}
                <div className="struct-card glass-panel" style={{ opacity: 0.5, cursor: 'not-allowed', filter: 'grayscale(1)' }}>
                    <span className="struct-icon">🕸️</span>
                    <h2>Grafos</h2>
                    <p>Em breve... Algoritmo de Dijkstra, conexões de redes sociais e mapas.</p>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}
