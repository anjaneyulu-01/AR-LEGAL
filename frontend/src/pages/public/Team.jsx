import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import PageHero from '../../components/public/PageHero.jsx';
import SectionHeading from '../../components/public/SectionHeading.jsx';
import { userApi } from '../../services/index.js';
import { Avatar } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';

const ORDER = ['Founder', 'Senior Associate', 'Junior Associate', 'Clerk'];

function TeamCard({ m, i }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: (i % 4) * 0.06 }}
      className="card group overflow-hidden text-center"
    >
      <div className="bg-navy-900 p-8">
        <Avatar name={m.name} src={m.photo} size="lg" />
      </div>
      <div className="p-5">
        <h3 className="font-serif text-lg font-semibold text-navy-900 dark:text-navy-50">{m.name}</h3>
        <p className="text-sm font-medium text-gold-600 dark:text-gold-400">{m.designation}</p>
        {m.qualification && (
          <p className="mt-1 inline-block rounded-full bg-gold-50 px-2.5 py-0.5 text-xs font-medium text-gold-700 dark:bg-navy-800 dark:text-gold-400">
            {m.qualification}
          </p>
        )}
        <div className="mt-3 space-y-1.5 text-left text-xs text-navy-700/80 dark:text-navy-300">
          {m.lawSchool && <p>🎓 {m.lawSchool}</p>}
          {m.practiceSince && <p>⚖️ Practising since {m.practiceSince} · {new Date().getFullYear() - m.practiceSince}+ yrs</p>}
          {m.previousAssociation && <p>🤝 {m.previousAssociation}</p>}
        </div>
        {m.specializations?.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {m.specializations.map((s) => (
              <span key={s} className="rounded-full bg-navy-50 px-2 py-0.5 text-[10px] font-medium text-navy-700 dark:bg-navy-800 dark:text-navy-200">{s}</span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function Team() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .publicTeam()
      .then((res) => setTeam(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const grouped = ORDER.map((role) => ({
    role,
    members: team.filter((m) => m.designation === role),
  })).filter((g) => g.members.length);

  return (
    <>
      <PageHero
        breadcrumb="Our Team"
        title="Meet Our Legal Experts"
        subtitle="A dedicated team of advocates and associates committed to your success."
      />
      <section className="section">
        <div className="container-px">
          {loading ? (
            <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          ) : grouped.length === 0 ? (
            <p className="text-center text-navy-700">Team profiles are being updated. Please check back soon.</p>
          ) : (
            grouped.map((g) => (
              <div key={g.role} className="mb-16 last:mb-0">
                <SectionHeading eyebrow={g.role === 'Founder' ? 'Leadership' : 'Our People'} title={`${g.role}s`.replace('Founders', 'Founder')} />
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {g.members.map((m, i) => (
                    <TeamCard key={m._id} m={m} i={i} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
