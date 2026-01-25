import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function RouteDebugger() {
  const location = useLocation();

  useEffect(() => {
    console.log('[DEBUG] RouteDebugger - Current path:', location.pathname);
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RouteDebugger.tsx:8',message:'RouteDebugger - path detected',data:{pathname:location.pathname,isLoginAdmin:location.pathname === '/loginAdmin'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'})}).catch((err)=>{console.error('[DEBUG] Log fetch failed:',err);});
    // #endregion
  }, [location]);

  return null;
}

