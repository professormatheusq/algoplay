import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HeapTable({ memory }) {
  // memory is an array of objects: { id, addr, varName, val, extra }
  return (
    <div className="card glass-panel glow-effect">
        <h3 style={{ margin: 0 }}>🗄️ RAM / Gavetas de Memória</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '15px' }}>Acompanhe o que está guardado nos endereços físicos do computador.</p>
        <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
            <table className="heap-table" style={{ width: '100%' }}>
                <thead>
                    <tr>
                        <th style={{ width: '120px' }}>Endereço</th>
                        <th>Conteúdo da Gaveta</th>
                    </tr>
                </thead>
                <tbody>
                    <AnimatePresence>
                        {memory.length === 0 ? (
                            <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                <td colSpan="2" style={{ textAlign: 'center', opacity: 0.5, padding: '20px' }}>Memória vazia. Nada alocado.</td>
                            </motion.tr>
                        ) : (
                            memory.map((slot) => (
                                <motion.tr 
                                    key={slot.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    style={{ background: slot.highlight ? 'rgba(136, 57, 239, 0.2)' : 'transparent', transition: 'background 0.3s' }}
                                >
                                    <td style={{ color: 'var(--cyan)', fontWeight: 'bold' }}>{slot.addr}</td>
                                    <td>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span>
                                                <strong style={{ color: 'var(--amber)' }}>{slot.val}</strong>
                                                {slot.extra && <span style={{ marginLeft: '10px', fontSize: '0.9em', color: 'var(--text-secondary)' }}>| {slot.extra}</span>}
                                            </span>
                                            {slot.varName && (
                                                <span style={{ background: 'var(--purple-dark)', color: 'white', padding: '2px 8px', borderRadius: '5px', fontSize: '0.8em', fontWeight: 'bold' }}>
                                                    {slot.varName}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </motion.tr>
                            ))
                        )}
                    </AnimatePresence>
                </tbody>
            </table>
        </div>
    </div>
  );
}
