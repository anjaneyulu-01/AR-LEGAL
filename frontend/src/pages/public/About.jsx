import { motion } from 'framer-motion';
import PageHero from '../../components/public/PageHero.jsx';
import SectionHeading from '../../components/public/SectionHeading.jsx';
import { FIRM } from '../../utils/constants.js';

const VALUES = [
  { icon: '⚖️', title: 'Integrity', desc: 'We uphold the highest ethical standards in every matter we handle.' },
  { icon: '🎯', title: 'Excellence', desc: 'Relentless pursuit of the best possible outcome for our clients.' },
  { icon: '🤝', title: 'Commitment', desc: 'Dedicated, personalised attention to every client relationship.' },
  { icon: '💼', title: 'Professionalism', desc: 'Disciplined, well-prepared and strategic legal representation.' },
];

const JOURNEY = [
  { year: '2013', title: 'The Foundation', desc: `${FIRM.founder} begins practising with A. Venkatesh, laying the foundation for the firm.` },
  { year: '2016', title: 'Growing Practice', desc: 'Expanded into commercial and corporate litigation with notable wins.' },
  { year: '2019', title: 'Team Expansion', desc: 'Onboarded senior and junior associates across practice areas.' },
  { year: '2023', title: 'Full-Service Firm', desc: 'Established as a trusted full-service law firm serving diverse clients.' },
  { year: 'Today', title: 'Digital-First', desc: 'Embracing technology to deliver transparent, efficient legal services.' },
];

export default function About() {
  return (
    <>
      <PageHero breadcrumb="About Us" title="About AR LEGAL" subtitle={FIRM.tagline} />

      <section className="section">
        <div className="container-px grid items-center gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700 p-8">
              <div className="flex h-full flex-col justify-end">
                <span className="font-serif text-6xl font-bold text-gold-500">KR</span>
                <h3 className="mt-4 font-serif text-2xl font-bold text-white">{FIRM.founder}</h3>
                <p className="text-gold-400">Founder & Managing Advocate</p>
                <p className="mt-2 text-sm text-white/70">Practising since {FIRM.since}</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-3">
            <SectionHeading eyebrow="The Founder" title={`${FIRM.founder}`} center={false} />
            <p className="text-navy-700/80">
              {FIRM.founder} (Kova) is a qualified advocate with extensive experience in both litigation and
              legal advisory. He graduated from Osmania University in {FIRM.since} and began his career in
              litigation, training under the esteemed Senior Advocate A. Venkatesh — a widely respected
              advocate across the Telugu States — before establishing his independent practice.
            </p>
            <p className="mt-4 text-navy-700/80">
              His practice focuses on civil and commercial litigation, dispute resolution, insolvency
              proceedings, family law and general corporate advisory. He has represented and advised a broad
              spectrum of clients — individuals, businesses and institutions — offering strategic legal counsel
              tailored to their unique needs, and is recognised for his practical approach and deep
              understanding of the law in handling complex legal matters.
            </p>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="card border-l-4 border-l-gold-500 p-5">
                <h4 className="font-serif text-lg font-semibold text-navy-900">Our Mission</h4>
                <p className="mt-2 text-sm text-navy-700/80">
                  To deliver strategic, ethical and effective legal solutions that protect and advance our
                  clients' interests.
                </p>
              </div>
              <div className="card border-l-4 border-l-navy-900 p-5">
                <h4 className="font-serif text-lg font-semibold text-navy-900">Our Vision</h4>
                <p className="mt-2 text-sm text-navy-700/80">
                  To be among the most trusted and technologically progressive law firms, setting the
                  benchmark for client service.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Journey timeline */}
      <section className="section bg-navy-50/50">
        <div className="container-px">
          <SectionHeading eyebrow="Our Story" title="Professional Journey" />
          <div className="relative mx-auto max-w-3xl">
            <div className="absolute left-4 top-0 h-full w-0.5 bg-gold-500/30 sm:left-1/2" />
            {JOURNEY.map((j, i) => (
              <motion.div
                key={j.year}
                initial={{ opacity: 0, x: i % 2 ? 30 : -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className={`relative mb-8 pl-12 sm:w-1/2 sm:pl-0 ${i % 2 ? 'sm:ml-auto sm:pl-12' : 'sm:pr-12 sm:text-right'}`}
              >
                <div className={`absolute top-1 h-4 w-4 rounded-full border-2 border-gold-500 bg-white left-2 sm:left-auto ${i % 2 ? 'sm:-left-2' : 'sm:-right-2'}`} />
                <div className="card p-5">
                  <span className="font-serif text-xl font-bold text-gold-600">{j.year}</span>
                  <h4 className="mt-1 font-semibold text-navy-900">{j.title}</h4>
                  <p className="mt-1 text-sm text-navy-700/80">{j.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core values */}
      <section className="section">
        <div className="container-px">
          <SectionHeading eyebrow="What Drives Us" title="Core Values" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="card p-6 text-center">
                <span className="text-4xl">{v.icon}</span>
                <h3 className="mt-3 font-serif text-lg font-semibold text-navy-900">{v.title}</h3>
                <p className="mt-2 text-sm text-navy-700/80">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
