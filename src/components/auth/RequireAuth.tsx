import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Spinner } from '@/components/ui';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-green-950 grid place-items-center">
        <div className="text-center text-green-100">
          <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-brass-500 to-brass-700 grid place-items-center mx-auto mb-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="#231a06" strokeWidth="2"
                 className="w-7 h-7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6" />
            </svg>
          </div>
          <div className="font-bold text-[18px] text-white mb-1">NASSI Connect+</div>
          <Spinner size={20} className="mx-auto text-green-100 opacity-60 mt-3" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}
