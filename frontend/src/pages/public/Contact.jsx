import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHero from '../../components/public/PageHero.jsx';
import { FIRM } from '../../utils/constants.js';
import { inquiryApi } from '../../services/index.js';
import Spinner from '../../components/ui/Spinner.jsx';

export default function Contact() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await inquiryApi.create({ ...data, source: 'Contact' });
      toast.success('Thank you! Our team will contact you shortly.');
      reset();
    } catch (err) {
      toast.error(err.message || 'Failed to send. Please try again.');
    }
  };

  return (
    <>
      <PageHero breadcrumb="Contact" title="Get in Touch" subtitle="We're here to help with your legal needs. Reach out today." />

      <section className="section">
        <div className="container-px grid gap-10 lg:grid-cols-2">
          {/* Info */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-navy-900">Contact Information</h2>
            <p className="mt-3 text-navy-700/80">
              Have a question or need legal assistance? Send us a message and our team will respond promptly.
            </p>
            <div className="mt-8 space-y-5">
              {[
                ['📍', 'Office', FIRM.address],
                ['✉️', 'Email', FIRM.email],
                ['📞', 'Phone', FIRM.phone],
                ['🕐', 'Hours', 'Mon – Sat: 9:30 AM – 7:00 PM'],
              ].map(([icon, label, value]) => (
                <div key={label} className="flex items-start gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-xl">{icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{label}</p>
                    <p className="text-sm text-navy-700/80">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="card p-7">
            <h3 className="font-serif text-xl font-semibold text-navy-900">Send us a message</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
              <div>
                <label className="label">Full Name</label>
                <input className="input" placeholder="Your name" {...register('name', { required: 'Name is required' })} />
                {errors.name && <p className="form-error">{errors.name.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Phone</label>
                  <input className="input" placeholder="Mobile number" {...register('phone', { required: 'Phone is required' })} />
                  {errors.phone && <p className="form-error">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input" placeholder="you@example.com" {...register('email')} />
                </div>
              </div>
              <div>
                <label className="label">Subject</label>
                <input className="input" placeholder="How can we help?" {...register('subject')} />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea rows="4" className="input" placeholder="Describe your legal matter..." {...register('inquiry', { required: 'Message is required' })} />
                {errors.inquiry && <p className="form-error">{errors.inquiry.message}</p>}
              </div>
              <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
                {isSubmitting ? <Spinner size="sm" /> : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
