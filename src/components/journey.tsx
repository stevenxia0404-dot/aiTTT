
import { STATIONS } from '@/lib/config';
import { useStore } from '@/lib/store';
import { Check, Lock } from 'lucide-react';

/** 顶部旅程进度条：6 个站点，已完成打勾、当前高亮、未解锁置灰 */
export function ProgressRail({ current, onSelect }: { current: number; onSelect: (station: number) => void }) {
  const { state } = useStore();
  const completed = state?.completed ?? [];
  const furthest = state?.furthest ?? 0;

  return (
    <nav aria-label="学习进度" className="w-full">
      <ol className="flex items-center justify-between gap-1 sm:gap-2">
        {STATIONS.map((s, i) => {
          const done = completed.includes(i);
          const active = i === current;
          const unlocked = i <= furthest;
          return (
            <li key={s.id} className="flex-1 min-w-0">
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && !active && onSelect(i)}
                aria-current={active ? 'step' : undefined}
                aria-label={`第 ${i} 站 ${s.name}${done ? '，已完成' : unlocked ? '' : '，未解锁'}`}
                className={`group w-full flex flex-col items-center gap-1.5 py-1 rounded-xl transition-colors duration-200 ${
                  unlocked && !active ? 'cursor-pointer hover:bg-teal/5' : unlocked ? 'cursor-default' : 'cursor-not-allowed'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-sm font-bold border-2 transition-all duration-200 ${
                    active
                      ? 'bg-coral border-coral text-white scale-110 shadow-[0_4px_12px_-2px_rgba(232,135,91,0.6)]'
                      : done
                        ? 'bg-mintdeep border-mintdeep text-white'
                        : unlocked
                          ? 'bg-cream border-teal/30 text-teal group-hover:border-teal/60'
                          : 'bg-sand border-[#D9CCAC] text-inksoft/50'
                  }`}
                >
                  {done && !active ? <Check className="w-4 h-4" strokeWidth={3} /> : unlocked ? i : <Lock className="w-3.5 h-3.5" />}
                </span>
                <span
                  className={`hidden sm:block text-xs font-bold truncate max-w-full px-1 ${
                    active ? 'text-coraldeep' : done ? 'text-mintdeep' : unlocked ? 'text-teal' : 'text-inksoft/50'
                  }`}
                >
                  {s.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** 站点外壳：纸感卡片 + 站点标题区 */
export function StationShell({
  station,
  kicker,
  title,
  children,
}: {
  station: number;
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  const meta = STATIONS[station];
  return (
    <main className="w-full max-w-2xl mx-auto px-4 sm:px-6 pb-16">
      <div className="paper-card px-6 sm:px-10 pt-8 pb-10 mt-4">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <p className="text-sm font-bold tracking-widest text-coraldeep uppercase">
            第 {station} 站 · {kicker}
          </p>
          <p className="text-sm text-inksoft font-medium">{meta.time}</p>
        </div>
        <h1 className="font-serif text-[26px] sm:text-4xl font-bold text-teal mt-2 mb-6 leading-snug [text-wrap:balance]">{title}</h1>
        {children}
      </div>
    </main>
  );
}

/** 温和的对/错反馈条 */
export function Feedback({ kind, text }: { kind: 'good' | 'bad' | 'info'; text: string }) {
  const styles = {
    good: 'bg-[#E4F2EA] border-[#9CCFB2] text-[#22603D]',
    bad: 'bg-[#FBEBE2] border-[#E8B79E] text-[#8C4A26]',
    info: 'bg-[#E7F3F4] border-[#A8DADC] text-teal',
  }[kind];
  return (
    <div role="status" className={`animate-pop rounded-2xl border-2 px-5 py-4 text-base font-medium leading-relaxed ${styles}`}>
      {text}
    </div>
  );
}

/** 波浪分割线 */
export function Wave({ fill = '#E8DCC4', flip = false }: { fill?: string; flip?: boolean }) {
  return (
    <div aria-hidden className={`w-full overflow-hidden leading-none ${flip ? 'rotate-180' : ''}`}>
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-full h-8 sm:h-10 block">
        <path d="M0,30 C200,60 400,0 600,30 C800,60 1000,0 1200,30 L1200,60 L0,60 Z" fill={fill} />
      </svg>
    </div>
  );
}
