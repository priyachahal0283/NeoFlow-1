export default function Empowering() {
  return (
    <section id="about" className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
            Empowering teams with modern tools to deliver better outcomes.
          </h2>
          <p className="text-slate-400 text-lg">
            We believe project management should be simple, collaborative, and scalable. Built by people who ship products daily, our mission is to help every team hit their goals without the chaos.
          </p>
        </div>
        <div className="relative flex justify-center lg:justify-end">
          <div className="absolute inset-0 bg-cyan-500/10 rounded-2xl blur-2xl" />
          <div className="relative rounded-2xl border border-slate-600/50 bg-slate-800/60 p-4 shadow-xl transform rotate-[2deg] hover:rotate-0 transition-transform duration-500 w-full max-w-md">
            <div className="rounded-xl bg-slate-900/90 border border-slate-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-700 text-slate-400 text-sm">Project list</div>
              <div className="p-4 space-y-3">
                {['Website Redesign', 'Q1 Launch', 'API v2'].map((project, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/80">
                    <span className="text-white font-medium">{project}</span>
                    <span className="text-cyan-400 text-sm">{[72, 45, 90][i]}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
