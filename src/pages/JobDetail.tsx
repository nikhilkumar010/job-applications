import { useEffect, useState, FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin, DollarSign, Clock, Building2, ArrowLeft, Bookmark, BookmarkCheck,
  CheckCircle2, AlertCircle, Loader2, Send, Briefcase, ListChecks, X,
} from 'lucide-react';
import { supabase, Job } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import Modal from '../components/Modal';
import { timeAgo, formatSalary, categoryColor, jobTypeColor } from '../lib/utils';

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error || !data) {
        setJob(null);
      } else {
        setJob(data as Job);
      }
      setLoading(false);
    })();
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;
    (async () => {
      const { data: sData } = await supabase
        .from('saved_jobs')
        .select('id')
        .eq('job_id', id)
        .eq('seeker_id', user.id)
        .maybeSingle();
      setSaved(!!sData);

      const { data: aData } = await supabase
        .from('applications')
        .select('id')
        .eq('job_id', id)
        .eq('seeker_id', user.id)
        .maybeSingle();
      setApplied(!!aData);
    })();
  }, [user, id]);

  const toggleSave = async () => {
    if (!user || !id) return;
    if (saved) {
      await supabase.from('saved_jobs').delete().eq('job_id', id).eq('seeker_id', user.id);
      setSaved(false);
    } else {
      await supabase.from('saved_jobs').insert({ job_id: id, seeker_id: user.id });
      setSaved(true);
    }
  };

  const handleApply = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;
    setSubmitting(true);
    setError(null);
    const { error } = await supabase
      .from('applications')
      .insert({ job_id: id, seeker_id: user.id, cover_letter: coverLetter || null });
    setSubmitting(false);
    if (error) {
      setError(error.message);
      return;
    }
    setApplied(true);
    setSuccess(true);
    setShowApply(false);
    setCoverLetter('');
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center">
        <Loader2 className="animate-spin text-brand-500" size={32} />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4">
        <div className="card p-10 text-center max-w-md">
          <AlertCircle className="text-slate-400 mx-auto mb-3" size={40} />
          <h2 className="font-bold text-xl text-slate-900">Job not found</h2>
          <p className="text-slate-500 mt-1">This job may have been removed.</p>
          <Link to="/jobs" className="btn-primary mt-5">
            <ArrowLeft size={18} /> Back to jobs
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = profile?.id === job.employer_id;
  const isSeeker = profile?.role === 'seeker';
  const isEmployer = profile?.role === 'employer';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-5"
        >
          <ArrowLeft size={16} /> Back
        </button>

        {success && (
          <div className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-accent-50 border border-accent-200 text-accent-800 animate-scale-in">
            <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Application submitted!</p>
              <p className="text-sm">You can track its status in your applications page.</p>
            </div>
            <button onClick={() => setSuccess(false)} className="ml-auto p-1 hover:bg-accent-100 rounded">
              <X size={16} />
            </button>
          </div>
        )}

        <div className="card p-6 sm:p-8 animate-slide-up">
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shrink-0 shadow-glow">
              <Building2 className="text-white" size={28} />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {job.title}
              </h1>
              <p className="mt-1 text-lg text-slate-600">{job.company_name}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className={`chip ${categoryColor(job.category)}`}>{job.category}</span>
                <span className={`chip ${jobTypeColor(job.job_type)}`}>{job.job_type}</span>
                {job.status === 'closed' && (
                  <span className="chip bg-slate-100 text-slate-600">closed</span>
                )}
              </div>
            </div>
            {isSeeker && (
              <button
                onClick={toggleSave}
                className={`shrink-0 btn-secondary ${saved ? '!border-brand-300 !bg-brand-50' : ''}`}
              >
                {saved ? <BookmarkCheck size={18} className="text-brand-600" /> : <Bookmark size={18} />}
                {saved ? 'Saved' : 'Save'}
              </button>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <MapPin className="text-brand-600 shrink-0" size={20} />
              <div>
                <div className="text-xs text-slate-500 font-medium">Location</div>
                <div className="font-semibold text-slate-900 text-sm">{job.location}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <DollarSign className="text-accent-600 shrink-0" size={20} />
              <div>
                <div className="text-xs text-slate-500 font-medium">Salary</div>
                <div className="font-semibold text-slate-900 text-sm">
                  {formatSalary(job.salary_min, job.salary_max)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <Clock className="text-slate-600 shrink-0" size={20} />
              <div>
                <div className="text-xs text-slate-500 font-medium">Posted</div>
                <div className="font-semibold text-slate-900 text-sm">{timeAgo(job.created_at)}</div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-3">Job description</h2>
            <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{job.description}</p>
          </div>

          {job.requirements && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <ListChecks size={20} className="text-brand-600" />
                Requirements
              </h2>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{job.requirements}</p>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-100">
            {isSeeker ? (
              applied ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-accent-50 border border-accent-200">
                  <CheckCircle2 className="text-accent-600" size={22} />
                  <div>
                    <p className="font-bold text-accent-800">You've applied to this job</p>
                    <p className="text-sm text-accent-700">Track status updates on your applications page.</p>
                  </div>
                  <Link to="/applications" className="btn-secondary ml-auto">View applications</Link>
                </div>
              ) : job.status === 'closed' ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-100 text-slate-600">
                  <Briefcase size={22} />
                  <p className="font-semibold">This job is no longer accepting applications.</p>
                </div>
              ) : (
                <button onClick={() => setShowApply(true)} className="btn-primary !py-3 !px-7 text-base">
                  <Send size={18} /> Apply Now
                </button>
              )
            ) : isOwner ? (
              <div className="flex flex-wrap gap-3">
                <Link to="/dashboard" className="btn-primary">View Applicants</Link>
                <Link to={`/post-job?edit=${job.id}`} className="btn-secondary">Edit Job</Link>
              </div>
            ) : isEmployer ? (
              <p className="text-sm text-slate-500">Sign in as a job seeker to apply for this position.</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                <Link to="/signup" className="btn-primary">Sign up to apply</Link>
                <Link to="/signin" className="btn-secondary">Sign in</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={showApply} onClose={() => setShowApply(false)} title={`Apply for ${job.title}`}>
        {error && (
          <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleApply}>
          <div className="mb-4">
            <label className="label" htmlFor="coverLetter">Cover letter (optional)</label>
            <textarea
              id="coverLetter"
              rows={6}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="input resize-none"
              placeholder="Tell the employer why you're a great fit for this role..."
            />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowApply(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
