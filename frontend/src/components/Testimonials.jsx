import { useInView } from '../hooks/useInView';

const testimonials = [
  {
    quote: 'Neoflow replaced four different tools for us. One place for tasks, docs, and goals—finally.',
    name: 'Sarah Chen',
    role: 'Head of Product, TechCorp',
  },
  {
    quote: 'We ship twice as fast now. The automation and views are exactly what our engineering team needed.',
    name: 'Marcus Webb',
    role: 'Engineering Lead, ScaleUp',
  },
  {
    quote: 'Real-time visibility into every project. No more status meetings—everyone just checks Neoflow.',
    name: 'Elena Rodriguez',
    role: 'Operations Director, GrowthLab',
  },
  {
    quote: 'Best project management tool we\'ve used. Simple for the team, powerful for leadership.',
    name: 'James Okonkwo',
    role: 'CTO, BuildStack',
  },
  {
    quote: 'The reporting and dashboards saved us dozens of hours every month. Game changer.',
    name: 'Priya Sharma',
    role: 'PMO Lead, GlobalSoft',
  },
  {
    quote: 'From chaos to clarity in weeks. Neoflow scales with us without the complexity.',
    name: 'David Kim',
    role: 'VP Engineering, DataFlow',
  },
];

export default function Testimonials() {
  const [ref, inView] = useInView({ threshold: 0.1 });
  return (
    <section ref={ref} className={`py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
      <div className="text-center mb-16">
        <div className="inline-block px-4 py-2 rounded-full bg-slate-800 text-slate-400 text-sm font-medium mb-6">
          What They Say
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Helping teams work smarter—don't just take our word for it
        </h2>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Real stories from team leads who simplified their workflow and hit their goals with Neoflow.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((t) => (
          <div
            key={t.name}
            className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:border-cyan-500/20 transition-all duration-300"
          >
            <p className="text-slate-300 mb-6 italic">"{t.quote}"</p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                {t.name.charAt(0)}
              </div>
              <div>
                <p className="text-white font-semibold">{t.name}</p>
                <p className="text-slate-500 text-sm">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
