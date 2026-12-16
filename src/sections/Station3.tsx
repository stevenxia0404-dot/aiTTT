import { useMemo, useState } from 'react';
import { ADDIE_STAGES, STORY_NODES } from '@/lib/config';
import { useStore } from '@/lib/store';
import { Feedback } from '@/components/journey';
import { ArrowRight, BookOpen, RotateCcw } from 'lucide-react';

type Phase = 'story' | 'reveal' | 'order' | 'done';

export default function Station3({ onNext }: { onNext: () => void }) {
  const { track, saveResult } = useStore();
  const [phase, setPhase] = useState<Phase>('story');
  const [nodeIdx, setNodeIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  // 排序小游戏
  const shuffled = useMemo(() => {
    const arr = ADDIE_STAGES.map((s, i) => ({ ...s, origIdx: i }));
    // 固定乱序（保证不恰好有序）
    return [arr[2], arr[0], arr[4], arr[1], arr[3]];
  }, []);
  const [order, setOrder] = useState<number[]>([]); // 依次点选的 origIdx
  const [orderTries, setOrderTries] = useState(0);
  const [orderWrong, setOrderWrong] = useState(false);

  const node = STORY_NODES[nodeIdx];

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    track(3, 'answer', { node: nodeIdx, choice: i, good: node.choices[i].good });
  };

  const nextNode = () => {
    if (nodeIdx + 1 >= STORY_NODES.length) setPhase('reveal');
    else { setNodeIdx((i) => i + 1); setPicked(null); }
  };

  const pickStage = (origIdx: number) => {
    if (order.includes(origIdx)) return;
    const expected = order.length;
    if (origIdx === expected) {
      const next = [...order, origIdx];
      setOrder(next);
      setOrderWrong(false);
      track(3, 'answer', { orderPick: origIdx, right: true });
      if (next.length === ADDIE_STAGES.length) {
        saveResult({ s3: { orderCorrect: orderTries === 0, attempts: orderTries + 1 } }, 3);
        setPhase('done');
      }
    } else {
      setOrderTries((t) => t + 1);
      setOrderWrong(true);
      track(3, 'answer', { orderPick: origIdx, right: false });
    }
  };

  if (phase === 'reveal') {
    return (
      <div className="animate-fade-up space-y-6">
        <p className="text-lg leading-relaxed">
          回头看，小王这三步——先摸清学员、再边做边调、课后收集反馈——
          其实不知不觉走了一遍全世界课件开发的通用流程：
        </p>
        <div className="rounded-2xl bg-teal text-paper px-6 py-8 text-center space-y-2">
          <p className="text-sm font-bold tracking-[0.3em] text-gold">ADDIE</p>
          <p className="font-serif text-2xl font-bold leading-relaxed">
            分析 → 设计 → 开发 → 实施 → 评估
          </p>
        </div>
        <p className="text-lg leading-relaxed text-inksoft">
          面授那天，你们小组用 AI 开发课件，走的就是这五步。
          先来热热身：下面五张卡片，<span className="font-bold text-teal">按先后顺序点一点</span>。
        </p>
        <button type="button" className="btn-primary w-full sm:w-auto" onClick={() => setPhase('order')}>
          我来试试 <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  if (phase === 'order') {
    return (
      <div className="space-y-6">
        <p className="text-lg leading-relaxed">
          按开发一门课的先后顺序，依次点击卡片
          <span className="font-bold text-teal">（第 {order.length + 1} 步 / 共 5 步）</span>
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {shuffled.map((s) => {
            const pos = order.indexOf(s.origIdx);
            const done = pos !== -1;
            return (
              <button
                key={s.en}
                type="button"
                onClick={() => pickStage(s.origIdx)}
                disabled={done}
                aria-pressed={done}
                className={`relative rounded-2xl border-2 px-4 py-5 min-h-[88px] text-left cursor-pointer transition-all duration-200 disabled:pointer-events-none ${
                  done
                    ? 'border-mintdeep bg-[#E4F2EA]'
                    : orderWrong
                      ? 'border-teal/25 bg-cream hover:border-teal/60 animate-none'
                      : 'border-teal/25 bg-cream hover:border-teal/60 hover:-translate-y-0.5'
                }`}
              >
                {done && (
                  <span className="absolute -top-2.5 -left-2.5 w-8 h-8 rounded-full bg-mintdeep text-white font-bold flex items-center justify-center text-sm">
                    {pos + 1}
                  </span>
                )}
                <p className="font-serif text-xl font-bold text-teal">{s.name}</p>
                <p className="text-xs text-inksoft font-medium">{s.en}</p>
                {done && <p className="text-xs text-[#22603D] mt-1 leading-snug">{s.note}</p>}
              </button>
            );
          })}
        </div>
        {orderWrong && (
          <div className="space-y-3">
            <Feedback kind="bad" text="顺序不太对——想一想：课还没做，能先「评估」吗？学员没分析，能直接「开发」吗？" />
            <button
              type="button"
              className="btn-ghost"
              onClick={() => { setOrder([]); setOrderWrong(false); }}
            >
              <RotateCcw className="w-4 h-4" /> 重新排
            </button>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="animate-fade-up space-y-6">
        <Feedback
          kind="good"
          text={orderTries === 0 ? '一次排对！这五步已经在你脑子里了。' : `排对了！试了 ${orderTries + 1} 次，印象反而更深。`}
        />
        <div className="space-y-3">
          {ADDIE_STAGES.map((s, i) => (
            <div key={s.en} className="flex items-center gap-4 rounded-2xl bg-sand px-5 py-3">
              <span className="w-9 h-9 rounded-full bg-teal text-paper font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <div>
                <p className="font-bold text-teal">{s.name} <span className="text-sm font-medium text-inksoft">{s.en}</span></p>
                <p className="text-sm text-inksoft">{s.note}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-lg leading-relaxed text-inksoft">
          好消息是：这五步里，AI 能在每一步都帮上忙——前提是你会「使唤」它。下一站就来试试。
        </p>
        <button type="button" className="btn-primary w-full sm:w-auto" onClick={onNext}>
          前往下一站 <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  // story 阶段
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <BookOpen className="w-7 h-7 text-coraldeep shrink-0" />
        <p className="text-lg leading-relaxed">
          有位教员叫小王。看看她这三天怎么过——关键处，请你替她拿主意。
          <span className="font-bold text-teal">（{nodeIdx + 1} / {STORY_NODES.length}）</span>
        </p>
      </div>

      <div key={nodeIdx} className="animate-fade-up space-y-5">
        <div className="rounded-2xl bg-sand px-6 py-5">
          <p className="font-serif text-xl font-bold text-teal leading-relaxed">{node.scene}</p>
        </div>
        <p className="text-lg font-bold">{node.question}</p>
        <div className="grid gap-3">
          {node.choices.map((c, i) => {
            const isPicked = picked === i;
            const revealed = picked !== null;
            let cls = 'border-teal/25 bg-cream text-teal hover:border-teal/60 hover:-translate-y-0.5';
            if (revealed && c.good) cls = 'border-mintdeep bg-[#E4F2EA] text-[#22603D]';
            else if (isPicked) cls = 'border-coraldeep bg-[#FBEBE2] text-[#8C4A26]';
            else if (revealed) cls = 'border-[#D9CCAC] bg-sand text-inksoft opacity-60';
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                disabled={picked !== null}
                className={`rounded-2xl border-2 px-5 py-4 min-h-[56px] font-bold text-lg text-left cursor-pointer transition-all duration-200 disabled:cursor-default ${cls}`}
              >
                {c.text}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div className="space-y-4">
            <Feedback kind={node.choices[picked].good ? 'good' : 'bad'} text={node.choices[picked].feedback} />
            {(node.choices[picked].good || node.choices.every((c) => !c.good || picked !== null)) && (
              node.choices[picked].good ? (
                <button type="button" className="btn-primary w-full sm:w-auto" onClick={nextNode}>
                  {nodeIdx + 1 >= STORY_NODES.length ? '故事讲完了' : '继续听'} <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button type="button" className="btn-ghost" onClick={() => setPicked(null)}>
                  再想想
                </button>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
