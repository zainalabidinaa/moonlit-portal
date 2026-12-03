import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Feeds the cursor position to the hovered button so its edge light follows it.
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    const el = (e.target as Element | null)?.closest?.('.btn') as HTMLElement | null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
