import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Building2, AlertCircle, Briefcase, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../lib/auth';

export default function SignUp() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<'seeker' | 'employer'>('seeker');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (role === 'employer' && !companyName.trim()) {
      setError('Please enter your company name.');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, fullName, role, companyName);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    navigate(role === 'employer' ? '/dashboard' : '/jobs');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-brand-50/50 to-white">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow">
              <Briefcase className="text-white" size={22} />
            </div>
            <span className="font-display font-extrabold text-2xl text-slate-900">
              Career<span className="text-brand-600">Ladder</span>
            </span>
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Create your account</h1>
          <p className="mt-2 text-slate-600">Join CareerLadder and start your journey</p>
        </div>

        <div className="card p-7">
          {error && (
            <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 animate-scale-in">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-5">
            <label className="label">I am a...</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('seeker')}
                className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                  role === 'seeker'
                    ? 'border-brand-500 bg-brand-50 shadow-glow'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {role === 'seeker' && (
                  <Check size={16} className="absolute top-2.5 right-2.5 text-brand-600" />
                )}
                <User size={22} className={role === 'seeker' ? 'text-brand-600' : 'text-slate-400'} />
                <div className="mt-2 font-bold text-sm text-slate-900">Job Seeker</div>
                <div className="text-xs text-slate-500">Find your next role</div>
              </button>
              <button
                type="button"
                onClick={() => setRole('employer')}
                className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                  role === 'employer'
                    ? 'border-brand-500 bg-brand-50 shadow-glow'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {role === 'employer' && (
                  <Check size={16} className="absolute top-2.5 right-2.5 text-brand-600" />
                )}
                <Building2 size={22} className={role === 'employer' ? 'text-brand-600' : 'text-slate-400'} />
                <div className="mt-2 font-bold text-sm text-slate-900">Employer</div>
                <div className="text-xs text-slate-500">Hire great talent</div>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="fullName">Full name</label>
              <div className="relative">
                <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input pl-11"
                  placeholder="Jane Doe"
                />
              </div>
            </div>

            {role === 'employer' && (
              <div className="animate-scale-in">
                <label className="label" htmlFor="companyName">Company name</label>
                <div className="relative">
                  <Building2 size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="companyName"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="input pl-11"
                    placeholder="Acme Corp"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-11"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-11"
                  placeholder="Min. 6 characters"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full !py-3 group">
              {loading ? 'Creating account...' : 'Create Account'}
              {!loading && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/signin" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
