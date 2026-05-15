import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

console.log("--- FABIO VISION BOOTSTRAP START ---");

// Simple error display for the root
window.onerror = (message, source, lineno, colno, error) => {
  const root = document.getElementById('root');
  if (root && root.innerHTML === "") {
    root.innerHTML = `
      <div style="background: #051d16; color: #ff4d4d; padding: 40px; font-family: monospace; min-height: 100vh;">
        <h1 style="font-style: italic; letter-spacing: -2px;">CRASH SYSTÈME</h1>
        <p style="font-size: 10px; text-transform: uppercase; letter-spacing: 2px; opacity: 0.5;">Erreur d'initialisation détectée</p>
        <pre style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 20px; border: 1px solid rgba(255,77,77,0.2); white-space: pre-wrap;">${message}\n\n${error?.stack || ""}</pre>
        <button onclick="window.location.reload()" style="background: #ff4d4d; color: #051d16; border: none; padding: 10px 20px; border-radius: 10px; font-weight: bold; cursor: pointer; margin-top: 20px;">REDÉMARRER</button>
      </div>
    `;
  }
};

try {
  console.log("--- FABIO VISION RENDER ATTEMPT ---");
  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error("Root element not found");
  
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log("--- FABIO VISION RENDER CALLED ---");
} catch (error) {
  console.error("--- FABIO VISION BOOTSTRAP CRASH ---", error);
}
