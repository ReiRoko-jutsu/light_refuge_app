import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// #region agent log
fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'index.tsx:5',message:'Entry point executing',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
// #endregion

const container = document.getElementById('root');

// #region agent log
fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'index.tsx:10',message:'Root container check',data:{containerFound:!!container},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
// #endregion

if (!container) {
  throw new Error('Failed to find the root element');
}

const root = createRoot(container);

// #region agent log
fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'index.tsx:18',message:'About to render App',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
// #endregion

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

