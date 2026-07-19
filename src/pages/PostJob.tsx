import { useEffect, useState, FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle, Loader2, Trash2 } from 'lucide-react';
import { supabase, Job } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { JOB_CATEGORIES, JOB_TYPES } from '../lib/utils';
import Modal from '../components/Modal';

export default function PostJob() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [form, setForm] = useState({
    title: '',
    company_name: '',
    description: '',
    location: '',
    job_type: 'full-time',
    category: 'Engineering',
    salary_min: '',
    salary_max: '',
    requirements: '',
    status: 'open',
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!editId);
  const [error, setError] = useState<string | null>(null);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    if (!editId) return;
    (async () => {
      setFetching(true);
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', editId)
        .maybeSingle();
      if (error || !data) {
        setError('Job not found.');
        setFetching(false);
        return;
      }
      const job = data as Job;
      if (job.employer_id !== profile?.id) {
        setError('You can only edit your own jobs.');
        setFetching(false);
        return;
      }
      setForm({
        title: job.title,
        company_name: job.company_name,
        description: job.description,
        location: job.location,
        job_type: job.job_type,
        category: job.category,
        salary_min: job.salary_min?.toString() || '',
        salary_max: job.salary_max?.toString() || '',
        requirements: job.requirements || '',
        status: job.status,
      });
      setFetching(false);
    })();
  }, [editId, profile?.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!profile) return;

    if (form.salary_min && form.salary_max && Number(form.salary_min) > Number(form.salary_max)) {
      setError('Salary minimum cannot exceed salary maximum.');
      return;
    }

    setLoading(true);
    const payload = {
      title: form.title.trim(),
      company_name: form.company_name.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      job_type: form.job_type,
      category: form.category,
      salary_min: form.salary_min ? Number(form.salary_min) : null,
      salary_max: form.salary_max ? Number(form.salary_max) : null,
      requirements: form.requirements.trim() || null,
      status: form.status,
    };

    let result;
    if (editId) {
      result = await supabase.from('jobs').update(payload).eq('id', editId);
    } else {
      result = await supabase.from('jobs').insert({ ...payload, employer_id: profile.id });
    }
    setLoading(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }
    navigate('/dashboard');
  };

  const handleDelete = async () => {
    if (!editId) return;
    const { error } = await supabase.from('jobs').delete().eq('id', editId);
    if (error) {
      setError(error.message);
      setShowDelete(false);
      return;
    }
    navigate('/dashboard');
  };

  if (fetching) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center">
        <Loader2 className="animate-spin text-brand-500" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-5"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {editId ? 'Edit Job Posting' : 'Post a New Job'}
          </h1>
          <p className="mt-1 text-slate-600">
            {editId ? 'Update the details of your job listing.' : 'Reach thousands of qualified candidates.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-7 space-y-5 animate-slide-up">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 animate-scale-in">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="label" htmlFor="title">Job title *</label>
            <input
              id="title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="e.g. Senior Frontend Engineer"
            />
          </div>

          <div>
            <label className="label" htmlFor="company_name">Company name *</label>
            <input
              id="company_name"
              required
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              className="input"
              placeholder="e.g. Acme Corp"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="location">Location *</label>
              <input
                id="location"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input"
                placeholder="e.g. San Francisco, CA or Remote"
              />
            </div>
            <div>
              <label className="label" htmlFor="category">Category *</label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input"
              >
                {JOB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="job_type">Job type *</label>
              <select
                id="job_type"
                value={form.job_type}
                onChange={(e) => setForm({ ...form, job_type: e.target.value })}
                className="input"
              >
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="status">Status</label>
              <select
                id="status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input"
              >
                <option value="open">Open — accepting applications</option>
                <option value="closed">Closed — no longer accepting</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="salary_min">Salary min (USD/yr)</label>
              <input
                id="salary_min"
                type="number"
                min="0"
                value={form.salary_min}
                onChange={(e) => setForm({ ...form, salary_min: e.target.value })}
                className="input"
                placeholder="e.g. 80000"
              />
            </div>
            <div>
              <label className="label" htmlFor="salary_max">Salary max (USD/yr)</label>
              <input
                id="salary_max"
                type="number"
                min="0"
                value={form.salary_max}
                onChange={(e) => setForm({ ...form, salary_max: e.target.value })}
                className="input"
                placeholder="e.g. 120000"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="description">Job description *</label>
            <textarea
              id="description"
              required
              rows={6}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input resize-none"
              placeholder="Describe the role, responsibilities, and what a typical day looks like..."
            />
          </div>

          <div>
            <label className="label" htmlFor="requirements">Requirements</label>
            <textarea
              id="requirements"
              rows={4}
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              className="input resize-none"
              placeholder="List skills, experience, and qualifications needed..."
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
            <button type="submit" disabled={loading} className="btn-primary !py-3">
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {editId ? 'Save Changes' : 'Publish Job'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary !py-3"
            >
              Cancel
            </button>
            {editId && (
              <button
                type="button"
                onClick={() => setShowDelete(true)}
                className="btn-danger !py-3 ml-auto"
              >
                <Trash2 size={18} /> Delete
              </button>
            )}
          </div>
        </form>
      </div>

      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="Delete this job?" size="sm">
        <p className="text-slate-600">
          This will permanently remove the job posting and all applications for it. This action cannot be undone.
        </p>
        <div className="mt-5 flex gap-3">
          <button onClick={() => setShowDelete(false)} className="btn-secondary flex-1">
            Cancel
          </button>
          <button onClick={handleDelete} className="btn-danger flex-1 !bg-red-600 !text-white !border-red-600 hover:!bg-red-700">
            Delete job
          </button>
        </div>
      </Modal>
    </div>
  );
}
