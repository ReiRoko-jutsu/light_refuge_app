import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function RouteLogger() {
  const location = useLocation();

  useEffect(() => {
    console.log('[DEBUG] Route changed:', location.pathname);
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RouteLogger.tsx:9',message:'Route changed',data:{pathname:location.pathname,search:location.search,hash:location.hash,fullPath:location.pathname + location.search + location.hash},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch((err)=>{console.error('[DEBUG] Log fetch failed:',err);});
    // #endregion
  }, [location]);

  return null;
}

