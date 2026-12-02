import { ReactNode, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

interface AdminRouteProps {
  children: ReactNode;
}

export default function AdminRoute({ children }: AdminRouteProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // Check localStorage for admin auth
    const auth = localStorage.getItem('adminAuth');
    const isAuth = auth === 'true';
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminRoute.tsx:12',message:'AdminRoute checking auth',data:{isAuth,authValue:auth},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    
    setIsAuthenticated(isAuth);
  }, []);

  if (isAuthenticated === null) {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminRoute.tsx:18',message:'AdminRoute showing loading',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminRoute.tsx:28',message:'AdminRoute redirecting to login',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch(()=>{});
    // #endregion
    return <Navigate to="/admin/login" replace />;
  }

  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminRoute.tsx:33',message:'AdminRoute allowing access',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
  // #endregion

  return <>{children}</>;
}

