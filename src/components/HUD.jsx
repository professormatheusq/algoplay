import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function NarratorHUD({ text, isSpeaking }) {
  return (
    <motion.div 
      className="narrator-box glass-panel glow-effect" 
      style={{ borderColor: 'var(--purple)' }}
      animate={{ y: [0, -10, 0] }}
      transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
    >
      <span className="narrator-icon">🦉</span>
      <div className="narrator-text">
        {text}
      </div>
    </motion.div>
  );
}

export function ComplexityBox({ steps, bigO, color = 'var(--amber)' }) {
  const [scale, setScale] = useState(1);

  // Efeito de pulso sempre que os passos mudam
  useEffect(() => {
    setScale(1.5);
    const t = setTimeout(() => setScale(1), 300);
    return () => clearTimeout(t);
  }, [steps]);

  return (
    <div className="complexity-box glass-panel glow-effect" style={{ borderColor: color }}>
      <div className="comp-label" style={{ color }}>Passos (Big O)</div>
      <motion.div 
        className="comp-value" 
        animate={{ scale, color: scale > 1 ? color : '#fff' }}
        transition={{ duration: 0.2 }}
      >
        {steps}
      </motion.div>
      <div className="comp-info">{bigO}</div>
    </div>
  );
}
