import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, Loader2, MapPin, Building2, Clock, CheckCircle2, XCircle,
  Eye, Hourglass,
} from 'lucide-react';
import { supabase, Application, Job } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { timeAgo, jobTypeColor } from '../lib/utils';

type AppRow = Application & { job: Job };

const statusConfig: Record<string, { color: string; icon: typeof Eye; label: string }> = {
  pending: { color: 'bg-amber-100 text-amber-700', icon: Hourglass, label: 'Pending' },
  reviewing: { color: 'bg-blue-100 text-blue-700', icon: Eye, label: 'Reviewing' },
  accepted: { color: 'bg-accent-100 text-accent-700', icon: CheckCircle2, label: 'Accepted' },
  rejected: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Rejected' },
};

export default function Applications() {
  const { user } = useAuth();
  const [apps, setApps] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('applications')
      .select('*, job:jobs(*)')
      .eq('seeker_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      console.error(error);
      setApps([]);
    } else {
      setApps((data || []) as unknown as AppRow[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = filter === 'all' ? apps : apps.filter((a) => a.status === filter);

  const counts = apps.reduce<Record<string, number>>((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center">
        <Loader2 className="animate-spin text-brand-500" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <FileText className="text-brand-600" size={28} />
            My Applications
          </h1>
          <p className="mt-1 text-slate-600">Track the status of every job you've applied to.</p>
        </div>

        {apps.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setFilter('all')}
              className={`chip !px-3.5 !py-1.5 ${filter === 'all' ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
            >
              All ({apps.length})
            </button>
            {Object.entries(statusConfig).map(([key, cfg]) => (
              counts[key] ? (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`chip !px-3.5 !py-1.5 ${filter === key ? 'bg-brand-600 text-white' : cfg.color}`}
                >
                  {cfg.label} ({counts[key]})
                </button>
              ) : null
            ))}
          </div>
        )}

        {apps.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <FileText className="text-slate-400" size={26} />
            </div>
            <h3 className="font-bold text-lg text-slate-900">No applications yet</h3>
            <p className="mt-1 text-slate-500 text-sm">
              Start applying to jobs to track them here.
            </p>
            <Link to="/jobs" className="btn-primary mt-5">Browse jobs</Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-10 text-center text-slate-500">
            No applications with status "{statusConfig[filter]?.label}".
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((app) => {
              const cfg = statusConfig[app.status] || statusConfig.pending;
              const StatusIcon = cfg.icon;
              return (
                <Link
                  key={app.id}
                  to={`/jobs/${app.job.id}`}
                  className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-card hover:border-brand-200 transition-all group animate-slide-up"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center shrink-0 group-hover:from-brand-500 group-hover:to-brand-700 transition-all">
                    <Building2 className="text-brand-700 group-hover:text-white transition-colors" size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 group-hover:text-brand-700 transition-colors truncate">
                      {app.job.title}
                    </h3>
                    <p className="text-sm text-slate-500 truncate">{app.job.company_name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} /> {app.job.location}
                      </span>
                      <span className={`chip ${jobTypeColor(app.job.job_type)} !text-[10px] !px-2 !py-0.5`}>
                        {app.job.job_type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} /> Applied {timeAgo(app.created_at)}
                      </span>
                    </div>
                  </div>
                  <div className={`chip ${cfg.color} !px-3 !py-1.5 shrink-0`}>
                    <StatusIcon size={14} />
                    {cfg.label}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
