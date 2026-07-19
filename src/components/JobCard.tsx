import { Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Bookmark, BookmarkCheck, Building2 } from 'lucide-react';
import { Job } from '../lib/supabase';
import { timeAgo, formatSalary, categoryColor, jobTypeColor } from '../lib/utils';

type JobCardProps = {
  job: Job;
  saved?: boolean;
  onToggleSave?: (jobId: string) => void;
  showSaveButton?: boolean;
};

export default function JobCard({ job, saved, onToggleSave, showSaveButton }: JobCardProps) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="card p-5 group hover:shadow-card hover:border-brand-200 transition-all duration-300 animate-slide-up flex flex-col h-full"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center shrink-0 group-hover:from-brand-500 group-hover:to-brand-700 transition-all">
            <Building2 className="text-brand-700 group-hover:text-white transition-colors" size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 leading-snug group-hover:text-brand-700 transition-colors line-clamp-2">
              {job.title}
            </h3>
            <p className="text-sm text-slate-500 truncate">{job.company_name}</p>
          </div>
        </div>
        {showSaveButton && onToggleSave && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleSave(job.id);
            }}
            className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
            aria-label={saved ? 'Unsave job' : 'Save job'}
          >
            {saved ? <BookmarkCheck size={20} className="text-brand-600" /> : <Bookmark size={20} />}
          </button>
        )}
      </div>

      <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">{job.description}</p>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className={`chip ${categoryColor(job.category)}`}>{job.category}</span>
        <span className={`chip ${jobTypeColor(job.job_type)}`}>{job.job_type}</span>
        {job.status === 'closed' && (
          <span className="chip bg-slate-100 text-slate-500">closed</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
        <span className="flex items-center gap-1">
          <MapPin size={13} /> {job.location}
        </span>
        <span className="flex items-center gap-1">
          <DollarSign size={13} /> {formatSalary(job.salary_min, job.salary_max)}
        </span>
        <span className="flex items-center gap-1 ml-auto">
          <Clock size={13} /> {timeAgo(job.created_at)}
        </span>
      </div>
    </Link>
  );
}
