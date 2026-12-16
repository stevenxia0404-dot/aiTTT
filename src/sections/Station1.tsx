import { useMemo, useState } from 'react';
import { CLASSIFY_ITEMS } from '@/lib/config';
import { useStore } from '@/lib/store';
import { Feedback } from '@/components/journey';
import { Bot, HandMetal, ArrowRight } from 'lucide-react';

type Phase = { idx: number; picked: 'ai' | 'human' | null; wrongFirst: number; correct: number };

export default function Station1({ onNext }: { onNext: () => void }) {
  const { track, saveResult } = useStore();
  const [phase, setPhase] = useState<Phase>({ idx: 0, picked: null, wrongFirst: 0, correct: 0 });
  const [finished, setFinished] = useState(false);

  const item = CLASSIFY_ITEMS[phase.idx];
  const total = CLASSIFY_ITEMS.length;
  const isRight = phase.picked === item.answer;

  const pick = (choice: 'ai' | 'human') => {
    if (phase.picked) return;
    const right = choice === item.answer;
    track(1, 'answer', { item: phase.idx, choice, right });
    setPhase((p) => ({
      ...p,
      picked: choice,
      correct: p.correct + (right ? 1 : 0),
      wrongFirst: p.wrongFirst + (right ? 0 : 1),
    }));
  };

  const next = () => {
    if (phase.idx + 1 >= total) {
      saveResult({ s1: { correct: phase.correct, total, wrongFirst: phase.wrongFirst } }, 1);
      setFinished(true);
    } else {
      setPhase((p) => ({ ...p, idx: p.idx + 1, picked: null }));
    }
  };

  const headline = useMemo(() => {
    if (phase.correct === total) return '满分！你已经很会和 AI 分工了。';
    if (phase.correct >= total - 2) return '很棒！大方向都对了。';
    return '没关系，这正是我们要练的——记住下面这句话就够了。';
  }, [phase.correct, total]);

  if (finished) {
    return (
      <div className="animate-fade-up space-y-6">
        <Feedback kind="good" text={`${headline}（${phase.correct}/${total}）`} />
        <div className="rounded-2xl bg-teal text-paper px-6 py-6 text-center">
          <p className="font-serif text-2xl font-bold leading-relaxed">
            AI 很能干，<br />但最后一道关，永远是你。
          </p>
        </div>
        <p className="text-lg leading-relaxed text-inksoft">
          出点子、改文字、整表格——尽管交给它；
          定目标、做判断、负起责任——这些得是你。
        </p>
        <button type="button" className="btn-primary w-full sm:w-auto" onClick={onNext}>
          前往下一站 <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-lg leading-relaxed">
        下面这些事，哪些可以放心交给 AI，哪些必须人来把关？
        不用紧张，凭直觉选就好——<span className="font-bold text-teal">第 {phase.idx + 1} / {total} 件</span>
      </p>

      <div className="h-2 rounded-full bg-sand overflow-hidden" aria-hidden>
        <div className="h-full bg-coral rounded-full transition-all duration-300" style={{ width: `${(phase.idx / total) * 100}%` }} />
      </div>

      <div key={phase.idx} className="animate-fade-up rounded-2xl border-2 border-[#D9CCAC] bg-white/60 px-6 py-8 text-center">
        <p className="font-serif text-2xl font-bold text-teal leading-snug">{item.text}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => pick('ai')}
          disabled={Boolean(phase.picked)}
          className={`flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-6 min-h-[96px] font-bold text-lg cursor-pointer transition-all duration-200 ${
            phase.picked === 'ai'
              ? isRight ? 'border-mintdeep bg-[#E4F2EA] text-[#22603D]' : 'border-coraldeep bg-[#FBEBE2] text-[#8C4A26]'
              : 'border-teal/25 bg-cream text-teal hover:border-teal/60 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none'
          }`}
        >
          <Bot className="w-7 h-7" />
          能交给 AI
        </button>
        <button
          type="button"
          onClick={() => pick('human')}
          disabled={Boolean(phase.picked)}
          className={`flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-6 min-h-[96px] font-bold text-lg cursor-pointer transition-all duration-200 ${
            phase.picked === 'human'
              ? isRight ? 'border-mintdeep bg-[#E4F2EA] text-[#22603D]' : 'border-coraldeep bg-[#FBEBE2] text-[#8C4A26]'
              : 'border-teal/25 bg-cream text-teal hover:border-teal/60 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none'
          }`}
        >
          <HandMetal className="w-7 h-7" />
          必须人来
        </button>
      </div>

      {phase.picked && (
        <div className="space-y-4">
          <Feedback
            kind={isRight ? 'good' : 'bad'}
            text={(isRight ? '选对了！' : '这次没选对，不过——') + item.why}
          />
          <button type="button" className="btn-primary w-full sm:w-auto" onClick={next}>
            {phase.idx + 1 >= total ? '看看结果' : '下一件'} <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
