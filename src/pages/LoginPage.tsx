import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button, Spinner } from '@/components/ui';
import { Building2 } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { email: 'member@nassi.ng',   role: 'Member' },
  { email: 'buyer@nassi.ng',    role: 'Buyer' },
  { email: 'zone@nassi.ng',     role: 'Zone Admin' },
  { email: 'state@nassi.ng',    role: 'State Admin' },
  { email: 'national@nassi.ng', role: 'National Admin' },
  { email: 'super@nassi.ng',    role: 'Super Admin' },
];

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate   = useNavigate();
  const location   = useLocation();
  const from       = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';

  const [email,    setEmail]    = useState('member@nassi.ng');
  const [password, setPassword] = useState('demo');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) { setError(error); return; }
    navigate(from, { replace: true });
  }

  async function handleDemo(demoEmail: string) {
    setEmail(demoEmail); setError(''); setLoading(true);
    const { error } = await signIn(demoEmail, 'demo');
    setLoading(false);
    if (error) { setError('Demo sign-in failed: ' + error); return; }
    navigate('/dashboard', { replace: true });
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Art panel */}
      <div className="hidden lg:flex flex-col justify-between bg-green-950 p-14 relative overflow-hidden">
        <div className="absolute w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,rgba(201,154,60,.28),transparent_70%)] -top-28 -right-28" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-[12px] bg-gradient-to-br from-brass-500 to-brass-700 grid place-items-center shadow-lg">
              <Building2 size={24} className="text-[#231a06]" />
            </div>
            <div className="font-bold text-[20px] text-white">NASSI <span className="text-brass-300">Connect+</span></div>
          </div>
          <div className="text-[11px] tracking-[.14em] uppercase text-brass-300 mb-4">Official Digital Business Ecosystem</div>
          <h1 className="text-[44px] font-bold tracking-tight text-white leading-[1.08] mb-5 max-w-[440px]">
            Connecting Members, Markets, Opportunities & Growth.
          </h1>
          <p className="text-[#BBD3C8] text-[16px] leading-relaxed max-w-[420px]">
            The Nigerian Association of Small Scale Industrialists' national platform for visibility,
            procurement and Made-in-Nigeria trade — across every state chapter and zone.
          </p>
          <div className="flex gap-8 mt-8">
            {[['220+', 'Verified members'], ['5', 'State chapters'], ['₦2.4B', 'Procurement listed']].map(([v, l]) => (
              <div key={l}>
                <div className="text-[30px] font-bold text-white">{v}</div>
                <div className="text-[#8FB3A6] text-[13px]">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-[#7FA597] text-[12.5px]">Trusted · Professional · Federation-wide</div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-paper p-8">
        <div className="w-full max-w-[400px]">
          <h2 className="text-[27px] font-bold tracking-tight mb-1.5">Sign in</h2>
          <p className="text-ink-500 text-[15px] mb-7">Access your NASSI chapter workspace.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="field">
              <label>Email address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@business.com.ng" required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required />
              <p className="hint">Demo password is <strong>demo</strong> for all accounts.</p>
            </div>
            {error && <p className="text-[13px] text-red-600 font-medium">{error}</p>}
            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              Sign in
            </Button>
          </form>

          <p className="text-center mt-5 text-[14px] text-ink-500">
            New to NASSI?{' '}
            <Link to="/register" className="text-green-700 font-semibold hover:underline">Register your business</Link>
          </p>

          {/* Demo role buttons */}
          <div className="mt-7 pt-6 border-t border-line">
            <p className="text-[11px] font-semibold tracking-[.06em] uppercase text-ink-500 mb-3 text-center">
              Explore as a demo role
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map(a => (
                <button
                  key={a.email}
                  onClick={() => handleDemo(a.email)}
                  disabled={loading}
                  className="btn btn-ghost btn-sm text-[13px]"
                >
                  {loading ? <Spinner size={12} /> : a.role}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
