import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { motion } from 'framer-motion';
import PageHero from '../../components/public/PageHero.jsx';
import { CASE_TYPES } from '../../utils/constants.js';
import { inquiryApi } from '../../services/index.js';
import Spinner from '../../components/ui/Spinner.jsx';

export default function Booking() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const [done, setDone] = useState(false);

  const onSubmit = async (data) => {
    try {
      await inquiryApi.create({ ...data, source: 'Consultation' });
      setDone(true);
      reset();
    } catch {
      /* toast handled globally */
    }
  };

  return (
    <>
      <PageHero
        breadcrumb="Consultation"
        title="Book a Consultation"
        subtitle="Schedule a confidential consultation with our legal experts."
      />
      <section className="section">
        <div className="container-px max-w-2xl">
          {done ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-10 text-center">
              <span className="text-5xl">✅</span>
              <h2 className="mt-4 font-serif text-2xl font-bold text-navy-900">Request Received</h2>
              <p className="mt-2 text-navy-700/80">
                Thank you for reaching out. Our team will contact you shortly to confirm your consultation.
              </p>
              <button onClick={() => setDone(false)} className="btn-outline mt-6">Book Another</button>
            </motion.div>
          ) : (
            <div className="card p-7">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Full Name *</label>
                    <input className="input" {...register('name', { required: 'Name is required' })} />
                    {errors.name && <p className="form-error">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="label">Phone *</label>
                    <input className="input" {...register('phone', { required: 'Phone is required' })} />
                    {errors.phone && <p className="form-error">{errors.phone.message}</p>}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Email</label>
                    <input className="input" {...register('email')} />
                  </div>
                  <div>
                    <label className="label">Preferred Date</label>
                    <input type="date" className="input" {...register('preferredDate')} />
                  </div>
                </div>
                <div>
                  <label className="label">Practice Area</label>
                  <select className="input" {...register('practiceArea')}>
                    <option value="">Select a practice area</option>
                    {CASE_TYPES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Brief Description *</label>
                  <textarea rows="4" className="input" placeholder="Tell us about your matter..." {...register('inquiry', { required: 'Please describe your matter' })} />
                  {errors.inquiry && <p className="form-error">{errors.inquiry.message}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
                  {isSubmitting ? <Spinner size="sm" /> : 'Request Consultation'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
