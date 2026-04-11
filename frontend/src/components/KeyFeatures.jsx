import { useInView } from '../hooks/useInView';

const features = [
  {
    title: 'Manage and access all tasks in one place',
    description: 'Keep every task, subtask, and dependency in one secure place—accessible, organized, and always up to date.',
    bars: [70, 85, 60],
  },
  {
    title: 'Track progress and deadlines effortlessly',
    description: 'Monitor due dates, blockers, and completion with real-time tracking and clear visibility for the whole team.',
    bars: [90, 45, 75],
  },
  {
    title: 'Track every project in real time',
    description: 'Visualize and monitor ongoing work. Ensure every task is on track, on time, and assigned to the right people.',
    bars: [65, 80, 55],
  },
];

export default function KeyFeatures() {
  const [ref, inView] = useInView({ threshold: 0.1 });
  return (
    <section ref={ref} id="product" className={`py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Key features to power your team
        </h2>
        <p className="text-slate-400 text-lg">
          Discover the tools that help you streamline delivery, boost efficiency, and keep everyone aligned.
        </p>
      </div>
      <div className="space-y-24">
        {features.map((feature, i) => (
          <div
            key={feature.title}
            className={`grid lg:grid-cols-2 gap-12 items-center ${i % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}
          >
            <div className={i % 2 === 1 ? 'lg:order-2' : ''}>
              <h3 className="text-2xl font-bold text-white mb-4">{feature.title}</h3>
              <p className="text-slate-400 text-lg mb-6">{feature.description}</p>
              <a href="#product" className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors">
                Learn More
                <span>→</span>
              </a>
            </div>
            <div className={`relative ${i % 2 === 1 ? 'lg:order-1' : ''}`}>
              <div className="rounded-2xl border border-slate-600/50 bg-slate-800/60 p-6 shadow-xl">
                <div className="space-y-4">
                  {feature.bars.map((w, j) => (
                    <div key={j} className="h-3 rounded-full bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-700"
                        style={{ width: `${w}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-6 grid grid-cols-3 gap-2">
                  {['Tasks', 'Done', 'In progress'].map((label, j) => (
                    <div key={j} className="p-2 rounded-lg bg-slate-700/50 text-center text-slate-400 text-xs">
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
