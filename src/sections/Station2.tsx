import { useState } from 'react';
import { REDLINE_SCENARIOS } from '@/lib/config';
import { useStore } from '@/lib/store';
import { Feedback } from '@/components/journey';
import { ShieldAlert, ArrowRight, CheckCircle2, Wrench, Ban } from 'lucide-react';

const OPTIONS = [
  { key: 'ok' as const, label: '可以发', icon: CheckCircle2 },
  { key: 'process' as const, label: '处理后可以发', icon: Wrench },
  { key: 'no' as const, label: '不能发', icon: Ban },
];

export default function Station2({ onNext }: { onNext: () => void }) {
  const { track, saveResult } = useStore();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [triedWrong, setTriedWrong] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [finished, setFinished] = useState(false);

  const sc = REDLINE_SCENARIOS[idx];
  const total = REDLINE_SCENARIOS.length;
  const isRight = picked === sc.answer;

  const pick = (key: string) => {
    if (picked === sc.answer) return;
    setAttempts((a) => a + 1);
    const right = key === sc.answer;
    track(2, 'answer', { scenario: sc.id, choice: key, right, attempt: triedWrong ? 2 : 1 });
    setPicked(key);
    if (right && !triedWrong) setFirstTry((n) => n + 1);
    if (!right) setTriedWrong(true);
  };

  const next = () => {
    if (idx + 1 >= total) {
      saveResult({ s2: { firstTryCorrect: firstTry, total, totalAttempts: attempts } }, 2);
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      setTriedWrong(false);
    }
  };

  if (finished) {
    return (
      <div className="animate-fade-up space-y-6">
        <Feedback kind="good" text={`四关都过了！其中 ${firstTry} 关一次判断正确。`} />
        <div className="rounded-2xl bg-teal text-paper px-6 py-6">
          <p className="font-serif text-xl font-bold mb-3">记住这条红线</p>
          <ul className="space-y-2 text-paper/90 leading-relaxed list-disc list-inside">
            <li>个人信息、真实运行事件、内部资料——<span className="font-bold text-gold">不能发</span>。</li>
            <li>非要使用，先<span className="font-bold text-gold">删掉个人信息</span>（脱敏）。</li>
            <li>最稳妥的做法：<span className="font-bold text-gold">素材全部虚构</span>——面授当天我们就这样练。</li>
          </ul>
        </div>
        <button type="button" className="btn-primary w-full sm:w-auto" onClick={onNext}>
          前往下一站 <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldAlert className="w-7 h-7 text-coraldeep shrink-0" />
        <p className="text-lg leading-relaxed">
          假如你想让 AI 帮忙处理工作，下面这些材料能直接发给它吗？
          <span className="font-bold text-teal">（{sc.level}，共 {total} 关）</span>
        </p>
      </div>

      <div key={sc.id} className="animate-fade-up space-y-4">
        <div className="rounded-2xl border-2 border-dashed border-coraldeep/50 bg-[#FBF3E4] px-6 py-5">
          <p className="font-serif text-xl font-bold text-teal leading-relaxed">{sc.material}</p>
        </div>
        <p className="text-inksoft leading-relaxed">{sc.context}</p>
      </div>

      <div className="grid gap-3" role="group" aria-label="判断选项">
        {OPTIONS.map(({ key, label, icon: Icon }) => {
          const isPicked = picked === key;
          const revealed = picked === sc.answer; // 已答对，揭示所有
          let cls = 'border-teal/25 bg-cream text-teal hover:border-teal/60 hover:-translate-y-0.5';
          if (isPicked && key === sc.answer) cls = 'border-mintdeep bg-[#E4F2EA] text-[#22603D]';
          else if (isPicked) cls = 'border-coraldeep bg-[#FBEBE2] text-[#8C4A26]';
          else if (revealed && key === sc.answer) cls = 'border-mintdeep bg-[#E4F2EA] text-[#22603D]';
          else if (revealed) cls = 'border-[#D9CCAC] bg-sand text-inksoft opacity-60';
          return (
            <button
              key={key}
              type="button"
              onClick={() => pick(key)}
              disabled={picked === sc.answer}
              aria-pressed={isPicked}
              className={`flex items-center gap-3 rounded-2xl border-2 px-5 py-4 min-h-[56px] font-bold text-lg text-left cursor-pointer transition-all duration-200 active:translate-y-0 disabled:cursor-default ${cls}`}
            >
              <Icon className="w-6 h-6 shrink-0" />
              {label}
            </button>
          );
        })}
      </div>

      {picked && (
        <div className="space-y-4">
          {isRight ? (
            <>
              <Feedback kind="good" text={`判断正确！${sc.explain}`} />
              <button type="button" className="btn-primary w-full sm:w-auto" onClick={next}>
                {idx + 1 >= total ? '看看小结' : '下一关'} <ArrowRight className="w-5 h-5" />
              </button>
            </>
          ) : (
            <>
              <Feedback kind="bad" text="这个判断有点悬——再想想看，材料里最关键的是什么？" />
              <button type="button" className="btn-ghost" onClick={() => setPicked(null)}>
                再试一次
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
