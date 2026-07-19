import { useEffect, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, MapPin, Phone, Building2, FileText, Save, Loader2,
  CheckCircle2, AlertCircle, Briefcase, Bookmark, Calendar,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { timeAgo } from '../lib/utils';

export default function Profile() {
  const { profile, user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    bio: '',
    phone: '',
    location: '',
    company_name: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [stats, setStats] = useState({ apps: 0, saved: 0, jobs: 0 });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name,
        bio: profile.bio || '',
        phone: profile.phone || '',
        location: profile.location || '',
        company_name: profile.company_name || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [a, s, j] = await Promise.all([
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('seeker_id', user.id),
        supabase.from('saved_jobs').select('*', { count: 'exact', head: true }).eq('seeker_id', user.id),
        supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('employer_id', user.id),
      ]);
      setStats({
        apps: a.count || 0,
        saved: s.count || 0,
        jobs: j.count || 0,
      });
    })();
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) return;
    setLoading(true);
    const payload =
      profile?.role === 'employer'
        ? { full_name: form.full_name.trim(), company_name: form.company_name.trim(), phone: form.phone.trim() || null, location: form.location.trim() || null }
        : { full_name: form.full_name.trim(), bio: form.bio.trim() || null, phone: form.phone.trim() || null, location: form.location.trim() || null };

    const { error } = await supabase.from('profiles').update(payload).eq('id', user.id);
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    await refreshProfile();
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  if (!profile) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center">
        <Loader2 className="animate-spin text-brand-500" size={32} />
      </div>
    );
  }

  const isEmployer = profile.role === 'employer';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6">
          My Profile
        </h1>

        {/* Profile header */}
        <div className="card p-6 mb-6 animate-slide-up">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-3xl font-bold shadow-glow shrink-0">
              {profile.full_name[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-xl font-extrabold text-slate-900">{profile.full_name}</h2>
              <p className="text-slate-600">{profile.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={`chip ${isEmployer ? 'bg-brand-100 text-brand-700' : 'bg-accent-100 text-accent-700'}`}>
                  {isEmployer ? <Building2 size={12} /> : <User size={12} />}
                  {isEmployer ? 'Employer' : 'Job Seeker'}
                </span>
                {profile.company_name && (
                  <span className="chip bg-slate-100 text-slate-600">
                    <Building2 size={12} /> {profile.company_name}
                  </span>
                )}
                {profile.location && (
                  <span className="chip bg-slate-100 text-slate-600">
                    <MapPin size={12} /> {profile.location}
                  </span>
                )}
                <span className="chip bg-slate-100 text-slate-500">
                  <Calendar size={12} /> Joined {timeAgo(profile.created_at)}
                </span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {isEmployer ? (
              <>
                <div className="p-4 rounded-xl bg-brand-50 text-center">
                  <Briefcase className="text-brand-600 mx-auto mb-1" size={20} />
                  <div className="font-display text-xl font-extrabold text-slate-900">{stats.jobs}</div>
                  <div className="text-xs text-slate-500">Jobs posted</div>
                </div>
                <div className="p-4 rounded-xl bg-accent-50 text-center">
                  <FileText className="text-accent-600 mx-auto mb-1" size={20} />
                  <div className="font-display text-xl font-extrabold text-slate-900">{stats.apps}</div>
                  <div className="text-xs text-slate-500">Applications</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-100 text-center">
                  <Calendar className="text-slate-600 mx-auto mb-1" size={20} />
                  <div className="font-display text-xl font-extrabold text-slate-900">{timeAgo(profile.created_at)}</div>
                  <div className="text-xs text-slate-500">Active for</div>
                </div>
              </>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-brand-50 text-center">
                  <FileText className="text-brand-600 mx-auto mb-1" size={20} />
                  <div className="font-display text-xl font-extrabold text-slate-900">{stats.apps}</div>
                  <div className="text-xs text-slate-500">Applications</div>
                </div>
                <div className="p-4 rounded-xl bg-accent-50 text-center">
                  <Bookmark className="text-accent-600 mx-auto mb-1" size={20} />
                  <div className="font-display text-xl font-extrabold text-slate-900">{stats.saved}</div>
                  <div className="text-xs text-slate-500">Saved jobs</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-100 text-center">
                  <Calendar className="text-slate-600 mx-auto mb-1" size={20} />
                  <div className="font-display text-xl font-extrabold text-slate-900">{timeAgo(profile.created_at)}</div>
                  <div className="text-xs text-slate-500">Member for</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Edit form */}
        <form onSubmit={handleSubmit} className="card p-6 sm:p-7 space-y-5 animate-slide-up">
          <h2 className="font-display text-lg font-bold text-slate-900">Edit details</h2>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 animate-scale-in">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-accent-50 border border-accent-200 text-sm text-accent-700 animate-scale-in">
              <CheckCircle2 size={18} />
              Profile updated successfully.
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="full_name">Full name</label>
              <div className="relative">
                <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="full_name"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="input pl-11"
                />
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={profile.email}
                  disabled
                  className="input pl-11 bg-slate-50 text-slate-500"
                />
              </div>
            </div>
          </div>

          {isEmployer ? (
            <div>
              <label className="label" htmlFor="company_name">Company name</label>
              <div className="relative">
                <Building2 size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="company_name"
                  required
                  value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  className="input pl-11"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="label" htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="input resize-none"
                placeholder="A short introduction about yourself, your experience, and what you're looking for..."
              />
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="phone">Phone</label>
              <div className="relative">
                <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input pl-11"
                  placeholder="e.g. +1 555 123 4567"
                />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="location">Location</label>
              <div className="relative">
                <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="input pl-11"
                  placeholder="e.g. New York, NY"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-slate-100">
            <button type="submit" disabled={loading} className="btn-primary !py-3">
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary !py-3"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
