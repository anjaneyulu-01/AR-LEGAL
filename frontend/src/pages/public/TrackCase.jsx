import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { motion } from 'framer-motion';
import PageHero from '../../components/public/PageHero.jsx';
import { caseApi } from '../../services/index.js';
import { StatusBadge } from '../../components/ui/index.jsx';
import { formatDate } from '../../utils/format.js';
import Spinner from '../../components/ui/Spinner.jsx';

export default function TrackCase() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const onSubmit = async (data) => {
    setError('');
    setResult(null);
    try {
      const res = await caseApi.track(data);
      setResult(res.data);
    } catch (err) {
      setError(err.message || 'No matching case found.');
    }
  };

  return (
    <>
      <PageHero
        breadcrumb="Track Case"
        title="Track Your Case"
        subtitle="Enter your case number and registered mobile number to view your case status."
      />
      <section className="section">
        <div className="container-px max-w-xl">
          <div className="card p-7">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Case Number</label>
                <input className="input uppercase" placeholder="e.g. AR-2025-0001" {...register('caseNumber', { required: 'Case number is required' })} />
                {errors.caseNumber && <p className="form-error">{errors.caseNumber.message}</p>}
              </div>
              <div>
                <label className="label">Registered Mobile Number</label>
                <input className="input" placeholder="e.g. +91 98480 11111" {...register('phone', { required: 'Mobile number is required' })} />
                {errors.phone && <p className="form-error">{errors.phone.message}</p>}
              </div>
              <button type="submit" disabled={isSubmitting} className="btn-navy w-full">
                {isSubmitting ? <Spinner size="sm" /> : 'Track Case'}
              </button>
            </form>

            {error && (
              <div className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}

            {result && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl border border-navy-100 bg-navy-50/50 p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-navy-700/60">{result.caseNumber}</p>
                    <h3 className="mt-1 font-serif text-lg font-semibold text-navy-900">{result.title}</h3>
                  </div>
                  <StatusBadge status={result.status} />
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-navy-700/60">Court</dt>
                    <dd className="font-medium text-navy-900">{result.court || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-navy-700/60">Next Hearing</dt>
                    <dd className="font-medium text-navy-900">{formatDate(result.nextHearingDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-navy-700/60">Assigned Lawyer</dt>
                    <dd className="font-medium text-navy-900">{result.assignedLawyer?.name || 'To be assigned'}</dd>
                  </div>
                  <div>
                    <dt className="text-navy-700/60">Last Updated</dt>
                    <dd className="font-medium text-navy-900">{formatDate(result.lastUpdated)}</dd>
                  </div>
                </dl>
                <p className="mt-5 text-xs text-navy-700/60">
                  For detailed case information and documents, please log in to the client portal.
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
