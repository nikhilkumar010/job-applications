import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Briefcase, FileText, Plus, Users, TrendingUp,
  Clock, Pencil, Building2, Loader2,
} from 'lucide-react';
import { supabase, Job, Application, Profile } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { timeAgo, jobTypeColor, categoryColor } from '../lib/utils';
import Modal from '../components/Modal';

type AppRow = Application & { seeker: Profile };

export default function Dashboard() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<AppRow[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  const load = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('employer_id', profile.id)
      .order('created_at', { ascending: false });
    if (error) {
      console.error(error);
      setJobs([]);
    } else {
      setJobs(data as Job[]);
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    load();
  }, [load]);

  const loadApplicants = useCallback(async (jobId: string) => {
    setLoadingApplicants(true);
    const { data, error } = await supabase
      .from('applications')
      .select('*, seeker:profiles(*)')
      .eq('job_id', jobId)
      .order('created_at', { ascending: false });
    if (error) {
      console.error(error);
      setApplicants([]);
    } else {
      setApplicants((data || []) as unknown as AppRow[]);
    }
    setLoadingApplicants(false);
  }, []);

  const openApplicants = (job: Job) => {
    setSelectedJob(job);
    loadApplicants(job.id);
  };

  const updateStatus = async (appId: string, status: Application['status']) => {
    const { error } = await supabase
      .from('applications')
      .update({ status })
      .eq('id', appId);
    if (error) {
      console.error(error);
      return;
    }
    setApplicants((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status } : a))
    );
  };

  const [appCount, setAppCount] = useState(0);
  useEffect(() => {
    (async () => {
      if (!profile) return;
      const { count } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in(
          'job_id',
          jobs.map((j) => j.id)
        );
      setAppCount(count || 0);
    })();
  }, [profile, jobs]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center">
        <Loader2 className="animate-spin text-brand-500" size={32} />
      </div>
    );
  }

  const openJobs = jobs.filter((j) => j.status === 'open').length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <LayoutDashboard className="text-brand-600" size={28} />
              Employer Dashboard
            </h1>
            <p className="mt-1 text-slate-600">
              Welcome back, {profile?.company_name || profile?.full_name}.
            </p>
          </div>
          <Link to="/post-job" className="btn-primary">
            <Plus size={18} /> Post a Job
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total jobs', value: jobs.length, icon: Briefcase, color: 'from-brand-500 to-brand-700' },
            { label: 'Open positions', value: openJobs, icon: TrendingUp, color: 'from-accent-500 to-accent-700' },
            { label: 'Total applicants', value: appCount, icon: Users, color: 'from-amber-500 to-orange-600' },
            { label: 'Active since', value: profile ? timeAgo(profile.created_at) : '—', icon: Clock, color: 'from-slate-600 to-slate-800' },
          ].map((stat) => (
            <div key={stat.label} className="card p-5 animate-slide-up">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3 shadow-sm`}>
                <stat.icon className="text-white" size={20} />
              </div>
              <div className="font-display text-2xl font-extrabold text-slate-900">{stat.value}</div>
              <div className="text-sm text-slate-500 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Jobs table */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-lg text-slate-900">Your job postings</h2>
          </div>

          {jobs.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Briefcase className="text-slate-400" size={26} />
              </div>
              <h3 className="font-bold text-lg text-slate-900">No jobs posted yet</h3>
              <p className="mt-1 text-slate-500 text-sm">
                Post your first job to start receiving applications.
              </p>
              <Link to="/post-job" className="btn-primary mt-5">
                <Plus size={18} /> Post your first job
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-50/50 transition-colors animate-slide-up"
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center shrink-0">
                    <Building2 className="text-brand-700" size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/jobs/${job.id}`}
                      className="font-bold text-slate-900 hover:text-brand-700 transition-colors block truncate"
                    >
                      {job.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className={`chip ${categoryColor(job.category)} !text-[10px]`}>{job.category}</span>
                      <span className={`chip ${jobTypeColor(job.job_type)} !text-[10px]`}>{job.job_type}</span>
                      <span className={`chip ${job.status === 'open' ? 'bg-accent-100 text-accent-700' : 'bg-slate-100 text-slate-500'} !text-[10px]`}>
                        {job.status}
                      </span>
                      <span className="text-xs text-slate-400">posted {timeAgo(job.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => openApplicants(job)}
                      className="btn-secondary !py-2 !px-3 text-sm"
                    >
                      <Users size={16} /> Applicants
                    </button>
                    <Link
                      to={`/post-job?edit=${job.id}`}
                      className="btn-ghost !py-2 !px-3"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Applicants modal */}
      <Modal
        open={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        title={`Applicants — ${selectedJob?.title || ''}`}
        size="lg"
      >
        {loadingApplicants ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-brand-500" size={28} />
          </div>
        ) : applicants.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <Users className="text-slate-400" size={24} />
            </div>
            <h3 className="font-bold text-slate-900">No applicants yet</h3>
            <p className="text-sm text-slate-500 mt-1">
              When candidates apply, they'll appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {applicants.map((app) => (
              <div key={app.id} className="p-4 rounded-xl border border-slate-200 animate-slide-up">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold shrink-0">
                    {app.seeker?.full_name?.[0]?.toUpperCase() || <FileText size={18} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-900">{app.seeker?.full_name}</div>
                    <div className="text-sm text-slate-500">{app.seeker?.email}</div>
                    {app.seeker?.location && (
                      <div className="text-xs text-slate-400 mt-0.5">{app.seeker.location}</div>
                    )}
                    {app.cover_letter && (
                      <p className="mt-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg line-clamp-3">
                        {app.cover_letter}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{timeAgo(app.created_at)}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 mr-1">Status:</span>
                  {(['pending', 'reviewing', 'accepted', 'rejected'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => updateStatus(app.id, st)}
                      className={`chip !px-2.5 !py-1 capitalize transition-all ${
                        app.status === st
                          ? st === 'accepted'
                            ? 'bg-accent-600 text-white'
                            : st === 'rejected'
                            ? 'bg-red-600 text-white'
                            : st === 'reviewing'
                            ? 'bg-blue-600 text-white'
                            : 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
