import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import SectionHeading from '../../components/public/SectionHeading.jsx';
import { FIRM, PRACTICE_AREAS, STATS } from '../../utils/constants.js';
import { userApi } from '../../services/index.js';
import { Avatar } from '../../components/ui/index.jsx';
import CountUp from '../../components/ui/CountUp.jsx';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08 } }),
};

const WHY = [
  { icon: '🏆', title: 'Proven Track Record', desc: `Over ${new Date().getFullYear() - FIRM.since} years of courtroom and advisory excellence.`, grad: 'from-amber-400 to-gold-600' },
  { icon: '🤝', title: 'Client-First Approach', desc: 'Transparent communication and dedicated case ownership.', grad: 'from-emerald-400 to-teal-600' },
  { icon: '⚡', title: 'Strategic Litigation', desc: 'Sharp, data-driven legal strategy for the best outcomes.', grad: 'from-blue-500 to-indigo-600' },
  { icon: '🔒', title: 'Integrity & Confidentiality', desc: 'Your matters handled with the utmost discretion.', grad: 'from-rose-400 to-pink-600' },
];

/* Distinct gradient per practice area for colourful icon tiles + accent bars. */
const ICON_GRADIENTS = [
  'from-amber-400 to-gold-600',
  'from-blue-500 to-indigo-600',
  'from-emerald-400 to-teal-600',
  'from-rose-400 to-pink-600',
  'from-violet-500 to-purple-600',
  'from-cyan-400 to-blue-500',
  'from-orange-400 to-red-500',
  'from-fuchsia-500 to-pink-600',
  'from-lime-400 to-green-600',
  'from-sky-400 to-indigo-500',
];

const TESTIMONIALS = [
  { name: 'Suresh Reddy', role: 'Business Owner', text: 'AR LEGAL handled our commercial dispute with remarkable professionalism and won us a favourable settlement.' },
  { name: 'Lakshmi Narayan', role: 'Individual Client', text: 'Their team guided me through a complex property matter with patience and clarity. Highly recommended.' },
  { name: 'Apex Constructions', role: 'Corporate Client', text: 'Reliable corporate advisory and due diligence support. A trusted long-term legal partner.' },
];

/* Floating gold orb used to add subtle motion to dark bands. */
function Orb({ className, delay = 0 }) {
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute rounded-full bg-gold-500/20 blur-3xl ${className}`}
      animate={{ y: [0, -24, 0], x: [0, 16, 0], opacity: [0.5, 0.8, 0.5] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay }}
    />
  );
}

export default function Home() {
  const [team, setTeam] = useState([]);

  useEffect(() => {
    // Founder is already featured in the hero — show the associates here.
    userApi
      .publicTeam()
      .then((res) => setTeam(res.data.filter((m) => m.designation !== 'Founder').slice(0, 4)))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative flex min-h-screen items-center overflow-hidden bg-gradient-to-r from-emerald-50 via-white to-white dark:from-navy-900 dark:via-navy-950 dark:to-navy-950">
        <Orb className="left-[5%] top-[15%] h-72 w-72 !bg-emerald-400/25" />
        <div className="absolute inset-0 opacity-[0.12] dark:opacity-[0.14]" style={{ backgroundImage: 'radial-gradient(circle at 12% 18%, #10b981 0, transparent 32%)' }} />

        <div className="container-px relative grid items-center gap-12 py-24 lg:grid-cols-2 lg:py-20">
          <motion.div initial="hidden" animate="show" variants={fadeUp} className="text-center lg:text-left">
            <motion.p variants={fadeUp} className="text-sm font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">{FIRM.legalName}</motion.p>
            <motion.h1 variants={fadeUp} custom={1} className="mt-4 font-serif text-4xl font-bold leading-tight text-navy-900 dark:text-white sm:text-6xl lg:text-7xl">
              AR <span className="text-blue-800 dark:text-blue-300">LEGAL</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} className="mt-6 mx-auto max-w-xl text-base leading-relaxed text-navy-700 dark:text-white/75 sm:text-lg lg:mx-0">{FIRM.tagline}</motion.p>
            <motion.div variants={fadeUp} custom={3} className="mt-8 flex flex-wrap justify-center gap-4 lg:mt-10 lg:justify-start">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link to="/book-consultation" className="btn-gold shimmer relative overflow-hidden">Book Consultation</Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/track-case"
                  className="btn border-2 border-navy-900/20 text-navy-900 hover:border-gold-500 hover:text-gold-600 dark:border-white/30 dark:text-white dark:hover:border-gold-500 dark:hover:text-gold-400"
                >
                  Track Your Case
                </Link>
              </motion.div>
            </motion.div>

            {/* Trust highlights — fill the space + introduce the green accent */}
            <motion.div variants={fadeUp} custom={4} className="mt-8 flex flex-wrap justify-center gap-3 lg:mt-10 lg:justify-start">
              {[
                ['⚖️', 'Litigation & Advisory'],
                ['🏛️', 'Trusted Since 2013'],
                ['🤝', 'Strategic & Confidential'],
              ].map(([icon, label]) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-sm font-medium text-navy-800 shadow-sm dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-navy-100"
                >
                  <span>{icon}</span>
                  {label}
                </span>
              ))}
            </motion.div>

            {/* Quick figures (distinct from the photo's stats) */}
            <motion.div variants={fadeUp} custom={5} className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-4 lg:justify-start">
              {[
                ['11', 'Expert Advocates'],
                ['10', 'Practice Areas'],
              ].map(([num, label]) => (
                <div key={label}>
                  <CountUp value={num} className="font-serif text-3xl font-bold text-emerald-700 dark:text-emerald-400" />
                  <p className="text-xs font-medium text-navy-700 dark:text-navy-300">{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative mx-auto mt-8 flex w-full max-w-sm flex-col items-center lg:mt-0"
          >
            {/* Founder portrait — previous size + coloured rounded frame */}
            <div className="relative">
              <div className="absolute -inset-3 rounded-[2rem] bg-blue-500/20 blur-2xl" />
              <div className="relative aspect-[3/4] w-60 overflow-hidden rounded-[2rem] border-4 border-blue-800/40 bg-white shadow-luxe dark:border-navy-700 dark:bg-navy-800 sm:w-72">
                <img
                  src="/team/raghava-ramana.jpg"
                  alt="K. Raghava Ramana, Founder"
                  className="h-full w-full object-contain"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
            </div>

            {/* Name */}
            <div className="mt-4 text-center">
              <p className="font-serif text-2xl font-bold text-gold-600">K. Raghava Ramana</p>
              <p className="text-sm font-medium text-gold-600">
                Founder &amp; Managing Advocate · Since {FIRM.since}
              </p>
            </div>

            {/* Stat divs — animated */}
            <div className="mt-5 grid w-full grid-cols-2 gap-4">
              {[
                [`${new Date().getFullYear() - FIRM.since}+`, 'Years Experience'],
                ['1000+', 'Cases Handled'],
              ].map(([num, label], idx) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 + idx * 0.15 }}
                  whileHover={{ scale: 1.06, y: -4 }}
                  className="rounded-2xl border border-navy-100 bg-white px-4 py-3.5 text-center shadow-sm transition-shadow hover:shadow-luxe dark:border-navy-700 dark:bg-navy-900"
                >
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.6 }}
                  >
                    <CountUp value={num} className="font-serif text-3xl font-bold text-gold-600" />
                    <p className="mt-1 text-xs font-medium text-navy-600">{label}</p>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 lg:block"
          animate={{ y: [0, 10, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        >
          <div className="flex h-9 w-6 items-start justify-center rounded-full border-2 border-navy-400/50 p-1 dark:border-white/40">
            <div className="h-2 w-1 rounded-full bg-gold-500 dark:bg-gold-400" />
          </div>
        </motion.div>
      </section>

      {/* ---------- About ---------- */}
      <section className="section bg-white dark:bg-navy-950">
        <div className="container-px grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="About the Firm" title="A Legacy of Trust & Legal Excellence" center={false} />
            <p className="text-navy-700/80 dark:text-navy-300">
              {FIRM.legalName} is a full-service law firm founded by {FIRM.founder}, practising since {FIRM.since}.
              We combine deep legal expertise with a modern, technology-driven approach to deliver strategic
              solutions across litigation, arbitration and corporate advisory.
            </p>
            <p className="mt-4 text-navy-700/80 dark:text-navy-300">
              Our mission is to protect our clients' interests with integrity, diligence and an unwavering
              commitment to excellence.
            </p>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="mt-8 inline-block">
              <Link to="/about" className="btn-navy">Learn More About Us</Link>
            </motion.div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {WHY.map((w, i) => (
              <motion.div
                key={w.title}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                className="card card-glow p-6"
              >
                <motion.span
                  whileHover={{ scale: 1.12, rotate: 6 }}
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl shadow-lg ${w.grad}`}
                >
                  {w.icon}
                </motion.span>
                <h3 className="mt-4 font-serif text-lg font-semibold text-navy-900 dark:text-navy-50">{w.title}</h3>
                <p className="mt-1 text-sm text-navy-700/80 dark:text-navy-300">{w.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Practice Areas ---------- */}
      <section className="section bg-navy-50/60 dark:bg-navy-900/40">
        <div className="container-px">
          <SectionHeading eyebrow="What We Do" title="Our Practice Areas" subtitle="Comprehensive legal services across diverse domains, tailored to your needs." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PRACTICE_AREAS.map((p, i) => (
              <motion.div
                key={p.slug}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                whileHover={{ y: -8 }}
                className="card card-glow group relative overflow-hidden p-6"
              >
                <span className={`accent-bar bg-gradient-to-r ${ICON_GRADIENTS[i % ICON_GRADIENTS.length]}`} />
                <motion.div
                  whileHover={{ rotate: -8, scale: 1.12 }}
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-2xl shadow-md ${ICON_GRADIENTS[i % ICON_GRADIENTS.length]}`}
                >
                  {p.icon}
                </motion.div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-navy-900 group-hover:text-gold-600 dark:text-navy-50 dark:group-hover:text-gold-400">{p.title}</h3>
                <p className="mt-2 text-sm text-navy-700/80 dark:text-navy-300">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Stats band ---------- */}
      <section className="relative overflow-hidden bg-navy-900 py-16">
        <Orb className="left-1/4 top-0 h-40 w-40" />
        <Orb className="right-1/4 bottom-0 h-48 w-48" delay={1.5} />
        <div className="container-px relative grid grid-cols-2 gap-8 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <CountUp value={s.value} className="font-serif text-4xl font-bold text-gold-400 sm:text-5xl" />
              <p className="mt-2 text-sm text-white/70">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- Team preview ---------- */}
      {team.length > 0 && (
        <section className="section bg-white dark:bg-navy-950">
          <div className="container-px">
            <SectionHeading eyebrow="Our People" title="Meet Our Legal Experts" subtitle="A dedicated team of seasoned advocates and associates." />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((m, i) => (
                <motion.div
                  key={m._id}
                  custom={i}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  whileHover={{ y: -6 }}
                  className="card p-6 text-center"
                >
                  <Avatar name={m.name} src={m.photo} size="lg" />
                  <h3 className="mt-4 font-serif text-lg font-semibold text-navy-900 dark:text-navy-50">{m.name}</h3>
                  <p className="text-sm text-gold-600 dark:text-gold-400">{m.designation}</p>
                  <p className="mt-2 text-xs text-navy-700/70 dark:text-navy-400">{m.qualification}</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link to="/team" className="btn-outline">View Full Team</Link>
            </div>
          </div>
        </section>
      )}

      {/* ---------- Testimonials ---------- */}
      <section className="section bg-navy-50/60 dark:bg-navy-900/40">
        <div className="container-px">
          <SectionHeading eyebrow="Client Voices" title="What Our Clients Say" />
          <div className="grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                className="card p-7"
              >
                <p className="text-gold-500">★★★★★</p>
                <p className="mt-3 text-navy-700/90 dark:text-navy-200">“{t.text}”</p>
                <div className="mt-5 flex items-center gap-3">
                  <Avatar name={t.name} />
                  <div>
                    <p className="text-sm font-semibold text-navy-900 dark:text-navy-50">{t.name}</p>
                    <p className="text-xs text-navy-700/70 dark:text-navy-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="relative overflow-hidden bg-gradient-to-r from-gold-500 to-gold-600 py-16">
        <Orb className="left-10 top-0 h-32 w-32 !bg-white/20" />
        <div className="container-px relative flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <div>
            <h2 className="font-serif text-3xl font-bold !text-navy-900">Ready to discuss your legal matter?</h2>
            <p className="mt-2 font-medium !text-navy-900/80">Book a confidential consultation with our expert team today.</p>
          </div>
          <div className="flex gap-4">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
              <Link to="/book-consultation" className="btn shimmer relative overflow-hidden bg-navy-900 text-white hover:bg-navy-950">Book Consultation</Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
              <Link to="/contact" className="btn !bg-white !text-navy-900 hover:!bg-navy-50">Contact Us</Link>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
