import { motion } from 'framer-motion';

export default function SectionHeading({ eyebrow, title, subtitle, center = true, light = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`${center ? 'mx-auto max-w-2xl text-center' : ''} mb-12`}
    >
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className={`mt-2 font-serif text-3xl font-bold sm:text-4xl ${light ? 'text-white' : 'text-navy-900'}`}>
        {title}
      </h2>
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className={`mt-4 h-1 w-20 rounded-full bg-gradient-to-r from-gold-400 to-gold-600 ${center ? 'mx-auto' : ''}`}
      />
      {subtitle && (
        <p className={`mt-4 text-base leading-relaxed ${light ? 'text-white/70' : 'text-navy-700/80'}`}>
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
