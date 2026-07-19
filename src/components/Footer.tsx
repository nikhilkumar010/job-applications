import { Briefcase, Github, Twitter, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                <Briefcase className="text-white" size={18} />
              </div>
              <span className="font-display font-extrabold text-lg text-slate-900">
                Career<span className="text-brand-600">Ladder</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 max-w-xs">
              Connecting talent with opportunity. Find your next role or hire great people.
            </p>
            <div className="flex gap-2 mt-4">
              {[Twitter, Linkedin, Github].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-brand-600 hover:text-white transition-colors"
                  aria-label="Social link"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900 mb-3">For Job Seekers</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/jobs" className="hover:text-brand-600">Browse Jobs</Link></li>
              <li><Link to="/saved" className="hover:text-brand-600">Saved Jobs</Link></li>
              <li><Link to="/applications" className="hover:text-brand-600">Applications</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900 mb-3">For Employers</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/post-job" className="hover:text-brand-600">Post a Job</Link></li>
              <li><Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link></li>
              <li><Link to="/signup" className="hover:text-brand-600">Hire Talent</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} CareerLadder. All rights reserved.</p>
          <p>Built with React, Tailwind CSS & Supabase.</p>
        </div>
      </div>
    </footer>
  );
}
