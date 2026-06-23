import { Link } from 'react-router-dom';
import PageHero from '../../components/public/PageHero.jsx';
import SectionHeading from '../../components/public/SectionHeading.jsx';
import { PRACTICE_AREAS } from '../../utils/constants.js';

const PROCESS = [
  { step: '01', title: 'Consultation', desc: 'Book a confidential consultation to discuss your legal matter.' },
  { step: '02', title: 'Case Assessment', desc: 'Our experts assess your case and outline a strategy.' },
  { step: '03', title: 'Representation', desc: 'We handle filings, hearings and negotiations on your behalf.' },
  { step: '04', title: 'Resolution', desc: 'We pursue the best possible outcome and keep you informed throughout.' },
];

const ADDONS = [
  'Legal Notices & Documentation',
  'Contract Drafting & Review',
  'Compliance & Regulatory Advisory',
  'Dispute Resolution & Mediation',
  'Case Tracking & Client Portal',
  'Corporate Retainer Services',
];

export default function Services() {
  return (
    <>
      <PageHero
        breadcrumb="Services"
        title="How We Serve You"
        subtitle="End-to-end legal services backed by experience, strategy and a client-first approach."
      />

      <section className="section">
        <div className="container-px">
          <SectionHeading eyebrow="Our Services" title="Full-Spectrum Legal Support" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PRACTICE_AREAS.map((p) => (
              <div key={p.slug} className="card flex items-start gap-4 p-5">
                <span className="text-2xl">{p.icon}</span>
                <div>
                  <h3 className="font-semibold text-navy-900">{p.title}</h3>
                  <p className="mt-1 text-sm text-navy-700/80">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-navy-50/50">
        <div className="container-px">
          <SectionHeading eyebrow="How It Works" title="Our Process" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((p) => (
              <div key={p.step} className="card relative p-6">
                <span className="font-serif text-5xl font-bold text-gold-500/30">{p.step}</span>
                <h3 className="mt-2 font-serif text-lg font-semibold text-navy-900">{p.title}</h3>
                <p className="mt-2 text-sm text-navy-700/80">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-px grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="More Ways We Help" title="Additional Services" center={false} />
            <ul className="space-y-3">
              {ADDONS.map((a) => (
                <li key={a} className="flex items-center gap-3 text-navy-700/90">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-50 text-gold-600">✓</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>
          <div className="card flex flex-col justify-center bg-navy-900 p-10 text-center">
            <h3 className="font-serif text-2xl font-bold text-white">Begin with a Consultation</h3>
            <p className="mt-3 text-white/70">Let us understand your matter and chart the right legal path forward.</p>
            <Link to="/book-consultation" className="btn-gold mx-auto mt-6">Book Consultation</Link>
          </div>
        </div>
      </section>
    </>
  );
}
