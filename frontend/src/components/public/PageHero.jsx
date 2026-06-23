import { motion } from 'framer-motion';

/** Inner-page hero band used by all secondary public pages. */
export default function PageHero({ title, subtitle, breadcrumb }) {
  return (
    <section className="relative overflow-hidden bg-navy-900 pb-16 pt-36">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #D4AF37 0, transparent 35%), radial-gradient(circle at 80% 70%, #D4AF37 0, transparent 35%)' }} />
      <div className="container-px relative text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {breadcrumb && <p className="eyebrow">{breadcrumb}</p>}
          <h1 className="mt-2 font-serif text-4xl font-bold text-white sm:text-5xl">{title}</h1>
          {subtitle && <p className="mx-auto mt-4 max-w-2xl text-white/70">{subtitle}</p>}
          <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-gold-500" />
        </motion.div>
      </div>
    </section>
  );
}
