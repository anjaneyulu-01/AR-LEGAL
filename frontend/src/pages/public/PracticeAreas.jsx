import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageHero from '../../components/public/PageHero.jsx';
import { PRACTICE_AREAS } from '../../utils/constants.js';

export default function PracticeAreas() {
  return (
    <>
      <PageHero
        breadcrumb="Practice Areas"
        title="Our Areas of Practice"
        subtitle="Comprehensive legal expertise across litigation, advisory and dispute resolution."
      />
      <section className="section">
        <div className="container-px grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRACTICE_AREAS.map((p, i) => (
            <motion.div
              key={p.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
              className="card group flex flex-col p-7 transition-all hover:-translate-y-1 hover:shadow-luxe"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-navy-900 text-3xl">{p.icon}</div>
              <h3 className="mt-5 font-serif text-xl font-semibold text-navy-900 group-hover:text-gold-600">{p.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-navy-700/80">{p.desc}</p>
              <Link to="/book-consultation" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-gold-600 hover:gap-2">
                Consult an expert →
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="bg-navy-900 py-16">
        <div className="container-px flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">
            Not sure which practice area fits your matter?
          </h2>
          <Link to="/contact" className="btn-gold">Talk to our team</Link>
        </div>
      </section>
    </>
  );
}
