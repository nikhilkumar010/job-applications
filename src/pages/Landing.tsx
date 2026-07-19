import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, Search, TrendingUp, Users, ShieldCheck, Zap, Globe } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { JOB_CATEGORIES } from '../lib/utils';

export default function Landing() {
  const { user } = useAuth();
  const ctaTo = user ? '/jobs' : '/signup';
  const ctaLabel = user ? 'Browse Jobs' : 'Get Started Free';

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-accent-50" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-200/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-accent-200/40 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur border border-brand-100 text-brand-700 text-sm font-semibold mb-6 shadow-sm">
                <Zap size={14} className="fill-brand-500 text-brand-500" />
                Over 10,000 jobs posted this month
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.05] tracking-tight">
                Find the job
                <br />
                you actually{' '}
                <span className="bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">
                  deserve
                </span>
              </h1>
              <p className="mt-6 text-lg text-slate-600 max-w-xl leading-relaxed">
                CareerLadder connects talented professionals with companies that value them.
                Browse thousands of openings, apply with one click, and track every application.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={ctaTo} className="btn-primary text-base px-6 py-3 group">
                  {ctaLabel}
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <Link to="/jobs" className="btn-secondary text-base px-6 py-3">
                  <Search size={18} />
                  Explore Jobs
                </Link>
              </div>

              <div className="mt-10 flex items-center gap-6 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-accent-600" />
                  Verified employers
                </div>
                <div className="flex items-center gap-2">
                  <Users size={18} className="text-brand-600" />
                  50k+ active users
                </div>
              </div>
            </div>

            <div className="relative animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <div className="card p-6 rotate-1 hover:rotate-0 transition-transform duration-500">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                    <Building2 className="text-white" size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Senior Frontend Engineer</h3>
                    <p className="text-sm text-slate-500">Acme Corp · San Francisco</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="chip bg-blue-100 text-blue-700">Engineering</span>
                  <span className="chip bg-teal-100 text-teal-700">remote</span>
                  <span className="chip bg-emerald-100 text-emerald-700">$140k–$180k</span>
                </div>
                <p className="text-sm text-slate-600 mb-4">
                  Build delightful user experiences for millions of customers using React, TypeScript, and modern tooling.
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-400">2h ago</span>
                  <span className="btn-primary !py-1.5 !px-3 text-sm">Apply now</span>
                </div>
              </div>

              <div className="card p-5 -mt-6 -rotate-2 hover:rotate-0 transition-transform duration-500 ml-12">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center">
                    <TrendingUp className="text-white" size={18} />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-medium">Application sent</div>
                    <div className="font-bold text-slate-900">Product Designer · Notion</div>
                  </div>
                  <span className="chip bg-accent-100 text-accent-700 ml-auto">accepted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Active jobs', value: '12,500+', icon: Briefcase },
              { label: 'Companies hiring', value: '3,200+', icon: Building2 },
              { label: 'Talented seekers', value: '50,000+', icon: Users },
              { label: 'Countries', value: '40+', icon: Globe },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-brand-50 text-brand-600 mb-2">
                  <stat.icon size={20} />
                </div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">{stat.value}</div>
                <div className="text-sm text-slate-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Browse by category
            </h2>
            <p className="mt-3 text-slate-600">
              Explore opportunities across the industries shaping tomorrow.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {JOB_CATEGORIES.map((cat, i) => (
              <Link
                key={cat}
                to={`/jobs?category=${encodeURIComponent(cat)}`}
                className="card p-5 text-center hover:border-brand-300 hover:shadow-card transition-all group animate-slide-up"
                style={{ animationDelay: `${i * 0.04}s` }}
              >
                <div className="w-10 h-10 rounded-xl bg-brand-50 group-hover:bg-brand-600 flex items-center justify-center mx-auto mb-3 transition-colors">
                  <Briefcase className="text-brand-600 group-hover:text-white transition-colors" size={18} />
                </div>
                <div className="font-semibold text-sm text-slate-800 group-hover:text-brand-700 transition-colors">
                  {cat}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gradient-to-b from-white to-brand-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              How it works
            </h2>
            <p className="mt-3 text-slate-600">Three simple steps to your next career move.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Create your profile',
                desc: 'Sign up as a job seeker or employer in seconds. Add your details and preferences.',
                icon: Users,
              },
              {
                step: '02',
                title: 'Discover matches',
                desc: 'Browse thousands of openings filtered by category, location, and job type.',
                icon: Search,
              },
              {
                step: '03',
                title: 'Apply & track',
                desc: 'Submit applications with a cover letter, save jobs for later, and track status updates.',
                icon: TrendingUp,
              },
            ].map((item, i) => (
              <div
                key={item.step}
                className="relative card p-7 animate-slide-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="absolute top-6 right-6 font-display text-4xl font-extrabold text-slate-100">
                  {item.step}
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mb-4 shadow-glow">
                  <item.icon className="text-white" size={22} />
                </div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-10 sm:p-14 text-center shadow-glow">
            <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-20 -left-10 w-72 h-72 bg-accent-400/20 rounded-full blur-3xl" />
            <div className="relative">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                Ready to take the next step?
              </h2>
              <p className="mt-4 text-brand-100 max-w-xl mx-auto">
                Join thousands of professionals advancing their careers on CareerLadder today.
              </p>
              <Link
                to={ctaTo}
                className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-brand-700 font-bold hover:bg-brand-50 active:scale-[0.98] transition-all shadow-lg"
              >
                {ctaLabel}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
