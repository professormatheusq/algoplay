import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Layout({ children }) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  // Global Mouse Glow Effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      const cards = document.querySelectorAll(".glow-effect");
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="app-container">
      {!isHome && (
        <header className="main-header glass-panel glow-effect" style={{ marginBottom: '20px' }}>
          <div className="logo">
            <span className="logo-icon">✨</span>
            <div className="logo-text">
              <h1>AlgoPlay</h1>
              <p>Módulos de Aprendizagem</p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
             <Link to="/" className="btn btn-primary">⬅️ Voltar para Home</Link>
          </div>
        </header>
      )}
      
      <main className="main-content">
        {children}
      </main>

      <footer className="main-footer" style={{ textAlign: 'center', marginTop: '20px', padding: '20px', color: 'var(--text-muted)' }}>
        <p><strong>AlgoPlay</strong> - Explorando Estruturas de Dados de forma visual e lúdica. 🚀</p>
      </footer>
    </div>
  );
}
