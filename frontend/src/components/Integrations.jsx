const logos = ['Slack', 'Notion', 'Google', 'GitHub', 'Figma', 'Linear'];

export default function Integrations() {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/50">
      <p className="text-center text-slate-500 text-sm mb-8">Integrates with the tools you already use</p>
      <div className="flex flex-wrap justify-center items-center gap-10 lg:gap-16">
        {logos.map((name, i) => (
          <div
            key={name}
            className="text-slate-500 hover:text-slate-400 font-semibold text-lg transition-colors animate-fade-in opacity-0 fill-mode-forwards"
            style={{ animationDelay: `${0.1 * i}s` }}
          >
            {name}
          </div>
        ))}
      </div>
    </section>
  );
}
