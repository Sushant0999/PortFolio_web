import { SKILLS } from '../data/portfolio';

const CATEGORY_LABEL: Record<string, string> = {
  Language: 'Languages',
  Framework: 'Frameworks & Libraries',
  Domain: 'Engineering Domains',
  Infrastructure: 'Data, Messaging & Infra',
};

export default function Skills() {
  const categories = Array.from(new Set(SKILLS.map(s => s.category)));

  return (
    <div id="skills" className="space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="section-eyebrow">Capability Matrix</p>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
          Technical Stack
        </h2>
        <p className="text-zinc-400 text-sm">
          Core languages, frameworks, architectural domains, and production infrastructure used across my systems.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map(category => {
          const items = SKILLS.filter(s => s.category === category);

          return (
            <div key={category} className="blueprint-panel rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
                <h3 className="text-base font-bold tracking-tight text-[#d8f53e]">
                  {CATEGORY_LABEL[category] ?? category}
                </h3>
                <span className="text-[11px] font-mono text-zinc-500">
                  {items.length} items
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {items.map(skill => (
                  <span
                    key={skill.name}
                    className="px-3 py-1.5 rounded-lg border border-white/10 bg-[#0a0a0a] text-zinc-200 hover:border-[#d8f53e]/45 hover:text-[#d8f53e] transition-colors text-xs font-mono"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
