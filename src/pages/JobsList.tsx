import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Filter, X, Briefcase, Loader2 } from 'lucide-react';
import { supabase, Job } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import JobCard from '../components/JobCard';
import { JOB_CATEGORIES, JOB_TYPES } from '../lib/utils';

export default function JobsList() {
  const { user, profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [jobType, setJobType] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const loadSaved = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from('saved_jobs').select('job_id').eq('seeker_id', user.id);
    setSavedIds(new Set((data || []).map((s) => s.job_id)));
  }, [user]);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('jobs').select('*').order('created_at', { ascending: false });

    if (search) query = query.or(`title.ilike.%${search}%,company_name.ilike.%${search}%,description.ilike.%${search}%`);
    if (location) query = query.ilike('location', `%${location}%`);
    if (category) query = query.eq('category', category);
    if (jobType) query = query.eq('job_type', jobType);

    const { data, error } = await query;
    if (error) {
      console.error(error);
      setJobs([]);
    } else {
      setJobs(data as Job[]);
    }
    setLoading(false);
  }, [search, location, category, jobType]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  useEffect(() => {
    const cat = searchParams.get('category') || '';
    setCategory(cat);
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  const toggleSave = async (jobId: string) => {
    if (!user) return;
    if (savedIds.has(jobId)) {
      await supabase.from('saved_jobs').delete().eq('job_id', jobId).eq('seeker_id', user.id);
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(jobId);
        return next;
      });
    } else {
      await supabase.from('saved_jobs').insert({ job_id: jobId, seeker_id: user.id });
      setSavedIds((prev) => new Set(prev).add(jobId));
    }
  };

  const clearFilters = () => {
    setSearch('');
    setLocation('');
    setCategory('');
    setJobType('');
    setSearchParams({});
  };

  const hasFilters = search || location || category || jobType;
  const isEmployer = profile?.role === 'employer';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      {/* Search header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-4">
            {isEmployer ? 'All Job Listings' : 'Find Your Next Job'}
          </h1>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search job title, company, or keyword"
                className="input pl-11"
              />
            </div>
            <div className="relative sm:w-56">
              <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="input pl-11"
              />
            </div>
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="btn-secondary sm:w-auto"
            >
              <Filter size={18} />
              Filters
              {hasFilters && (
                <span className="ml-1 w-5 h-5 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center">
                  {[search, location, category, jobType].filter(Boolean).length}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-slide-up">
              <div>
                <label className="label">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input"
                >
                  <option value="">All categories</option>
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Job type</label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="input"
                >
                  <option value="">All types</option>
                  {JOB_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="mt-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
            >
              <X size={14} /> Clear all filters
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-600">
            {loading ? 'Loading...' : `${jobs.length} job${jobs.length === 1 ? '' : 's'} found`}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-brand-500" size={32} />
          </div>
        ) : jobs.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Briefcase className="text-slate-400" size={26} />
            </div>
            <h3 className="font-bold text-lg text-slate-900">No jobs found</h3>
            <p className="mt-1 text-slate-500 text-sm">
              {hasFilters
                ? 'Try adjusting your search or filters.'
                : 'Check back soon — new jobs are posted daily.'}
            </p>
            {hasFilters && (
              <button onClick={clearFilters} className="btn-secondary mt-4">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                saved={savedIds.has(job.id)}
                onToggleSave={toggleSave}
                showSaveButton={!!user && profile?.role === 'seeker'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
