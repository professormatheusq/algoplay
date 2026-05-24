import React, { useEffect, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.min.css';
import 'prismjs/plugins/line-numbers/prism-line-numbers.min.css';

// Prism Plugins are not easily imported in Vite/React without extra config,
// we might rely on the global prismjs package, but let's implement our custom overlay anyway.

export default function PrismViewer({ filename, code, explanations }) {
  const [activeLine, setActiveLine] = useState(null);

  useEffect(() => {
    Prism.highlightAll();
  }, [code]);

  const linesCount = code.split('\n').length;
  const lineHeight = 24;

  return (
    <div className="code-display-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
      <div className="card glass-panel code-viewer-card">
        <div className="code-header">
          <span className="code-filename">{filename}</span>
        </div>
        <div className="code-container" style={{ position: 'relative' }}>
          <pre style={{ margin: 0, height: '400px', borderRadius: '0 0 20px 20px', background: 'rgba(0,0,0,0.6)', fontSize: '16px' }}>
            <code className="language-c">{code}</code>
          </pre>
          
          <div className="prism-interactive-layer" style={{ position: 'absolute', top: 0, left: 0, width: '100%', pointerEvents: 'none' }}>
            {Array.from({ length: linesCount }).map((_, i) => {
              const hasExp = explanations[i] !== undefined;
              return (
                <div
                  key={i}
                  className={`interactive-line-overlay ${hasExp ? 'has-exp' : ''}`}
                  style={{
                    position: 'absolute',
                    top: `${i * lineHeight + 15}px`, // 15px padding do pre
                    width: '100%',
                    height: `${lineHeight}px`,
                    cursor: hasExp ? 'pointer' : 'default',
                    pointerEvents: hasExp ? 'auto' : 'none',
                    borderLeft: hasExp ? '4px solid var(--purple)' : 'none',
                    background: hasExp ? (activeLine === i ? 'rgba(136, 57, 239, 0.3)' : 'rgba(255,255,255,0.03)') : 'transparent',
                    borderLeftColor: activeLine === i ? 'var(--cyan)' : 'var(--purple)',
                    transition: '0.2s',
                    zIndex: 10
                  }}
                  onMouseEnter={() => hasExp && setActiveLine(i)}
                  onMouseLeave={() => hasExp && setActiveLine(null)}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="card glass-panel code-explanation-card">
        <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '10px', color: 'var(--purple)' }}>
          Entendendo o Código
        </h3>
        <div className={`explanation-box ${activeLine !== null ? 'active-exp' : ''}`}>
          {activeLine !== null ? (
            <>
              <div className="exp-title">Linha {activeLine + 1}:</div>
              <div className="exp-desc">{explanations[activeLine]}</div>
            </>
          ) : (
            <div className="exp-placeholder" style={{ textAlign: 'center', opacity: 0.7 }}>
              <span className="exp-icon" style={{ fontSize: '2rem' }}>👉</span>
              <p style={{ marginTop: '10px' }}>Passe o mouse pelas linhas marcadas no código para entender o que elas fazem!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
