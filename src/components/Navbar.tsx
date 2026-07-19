import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Briefcase, LogOut, Menu, X, User, Building2, Bookmark, FileText, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../lib/auth';

type NavbarProps = {
  onNavigate?: (path: string) => void;
};

export default function Navbar({ onNavigate }: NavbarProps) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path: string) => {
    setMobileOpen(false);
    onNavigate?.(path);
    navigate(path);
  };

  const handleSignOut = async () => {
    await signOut();
    go('/');
  };

  const seekerLinks = [
    { to: '/jobs', label: 'Browse Jobs', icon: Briefcase },
    { to: '/saved', label: 'Saved Jobs', icon: Bookmark },
    { to: '/applications', label: 'My Applications', icon: FileText },
  ];

  const employerLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/jobs', label: 'Browse Jobs', icon: Briefcase },
    { to: '/post-job', label: 'Post a Job', icon: FileText },
  ];

  const links = profile?.role === 'employer' ? employerLinks : seekerLinks;

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-slate-200/70">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <button onClick={() => go('/')} className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow transition-transform group-hover:scale-105">
              <Briefcase className="text-white" size={20} />
            </div>
            <span className="font-display font-extrabold text-xl text-slate-900 tracking-tight">
              Career<span className="text-brand-600">Ladder</span>
            </span>
          </button>

          {user && (
            <div className="hidden md:flex items-center gap-1">
              {links.map((link) => (
                <button
                  key={link.to}
                  onClick={() => go(link.to)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-brand-700 hover:bg-brand-50 transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </div>
          )}

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <button
                  onClick={() => go('/profile')}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-xs font-bold">
                    {profile?.full_name?.[0]?.toUpperCase() || <User size={16} />}
                  </div>
                  <span className="text-sm font-semibold text-slate-700 max-w-[140px] truncate">
                    {profile?.full_name}
                  </span>
                </button>
                <button onClick={handleSignOut} className="btn-ghost" title="Sign out">
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <button onClick={() => go('/signin')} className="btn-ghost">
                  Sign in
                </button>
                <button onClick={() => go('/signup')} className="btn-primary">
                  Get started
                </button>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden btn-ghost !p-2"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 animate-slide-up">
            {user ? (
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => go('/profile')}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-sm font-bold">
                    {profile?.full_name?.[0]?.toUpperCase() || <User size={16} />}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-slate-900">{profile?.full_name}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      {profile?.role === 'employer' ? <Building2 size={11} /> : <User size={11} />}
                      {profile?.role === 'employer' ? profile?.company_name : 'Job seeker'}
                    </div>
                  </div>
                </button>
                {links.map((link) => (
                  <button
                    key={link.to}
                    onClick={() => go(link.to)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <link.icon size={18} className="text-slate-400" />
                    {link.label}
                  </button>
                ))}
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <button onClick={() => go('/signin')} className="btn-secondary w-full">
                  Sign in
                </button>
                <button onClick={() => go('/signup')} className="btn-primary w-full">
                  Get started
                </button>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
