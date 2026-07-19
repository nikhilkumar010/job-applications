import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Loader2, Trash2 } from 'lucide-react';
import { supabase, Job } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import JobCard from '../components/JobCard';

type SavedRow = { id: string; job_id: string; job: Job };

export default function SavedJobs() {
  const { user } = useAuth();
  const [saved, setSaved] = useState<SavedRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('saved_jobs')
      .select('id, job_id, job:jobs(*)')
      .eq('seeker_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      console.error(error);
      setSaved([]);
    } else {
      setSaved((data || []) as unknown as SavedRow[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (jobId: string) => {
    if (!user) return;
    await supabase.from('saved_jobs').delete().eq('job_id', jobId).eq('seeker_id', user.id);
    setSaved((prev) => prev.filter((s) => s.job_id !== jobId));
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center">
        <Loader2 className="animate-spin text-brand-500" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <Bookmark className="text-brand-600" size={28} />
            Saved Jobs
          </h1>
          <p className="mt-1 text-slate-600">{saved.length} saved job{saved.length === 1 ? '' : 's'}</p>
        </div>

        {saved.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Bookmark className="text-slate-400" size={26} />
            </div>
            <h3 className="font-bold text-lg text-slate-900">No saved jobs yet</h3>
            <p className="mt-1 text-slate-500 text-sm">
              Bookmark jobs you're interested in to find them here later.
            </p>
            <Link to="/jobs" className="btn-primary mt-5">Browse jobs</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {saved.map((s) => (
              <div key={s.id} className="relative group">
                <JobCard job={s.job} saved />
                <button
                  onClick={() => remove(s.job_id)}
                  className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 backdrop-blur shadow-sm text-slate-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                  aria-label="Remove from saved"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
