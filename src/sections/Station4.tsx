import { useEffect, useMemo, useState } from 'react';
import { SANDBOX_TOPICS, SANDBOX_V1, SANDBOX_V2 } from '@/lib/config';
import { useStore } from '@/lib/store';
import { Feedback } from '@/components/journey';
import { ArrowRight, Bot, Lightbulb, Send, User } from 'lucide-react';

type Phase = 'brief' | 'generating' | 'hunt' | 'revising' | 'compare' | 'done';

export default function Station4({ onNext }: { onNext: () => void }) {
  const { track, saveResult } = useStore();
  const [phase, setPhase] = useState<Phase>('brief');
  const [topic, setTopic] = useState(SANDBOX_TOPICS[0]);
  const [audience, setAudience] = useState('新入职教员');
  const [shownCount, setShownCount] = useState(0);
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [falseFlags, setFalseFlags] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintedIds, setHintedIds] = useState<Set<string>>(new Set());
  const [wrongTap, setWrongTap] = useState<string | null>(null);
  const [showV2, setShowV2] = useState(false);

  const flaws = useMemo(() => SANDBOX_V1.filter((s) => s.flaw), []);
  const found = useMemo(() => flaws.filter((f) => flagged.has(f.id)).length, [flagged, flaws]);

  const prompt = `你是一位课程设计专家。请为【${audience}】设计一堂 40 分钟的课，主题是《${topic}》，请给出课程框架。`;

  // 生成动画：逐段出现
  useEffect(() => {
    if (phase !== 'generating') return;
    setShownCount(0);
    let n = 0;
    const timer = setInterval(() => {
      n += 1;
      setShownCount(n);
      if (n >= SANDBOX_V1.length + 1) {
        clearInterval(timer);
        setPhase('hunt');
      }
    }, 550);
    return () => clearInterval(timer);
  }, [phase]);

  // 修订动画
  useEffect(() => {
    if (phase !== 'revising') return;
    const t = setTimeout(() => setPhase('compare'), 2200);
    return () => clearTimeout(t);
  }, [phase]);

  const tapSegment = (id: string, flaw?: string) => {
    if (phase !== 'hunt') return;
    if (flagged.has(id)) return;
    if (flaw) {
      const next = new Set(flagged);
      next.add(id);
      setFlagged(next);
      track(4, 'answer', { flag: id, right: true });
      if (next.size === flaws.length) {
        const res = { found: flaws.length, total: flaws.length, hintsUsed: hints, falseFlags };
        track(4, 'action', { allFound: true, ...res });
        setTimeout(() => setPhase('revising'), 900);
      }
    } else {
      setFalseFlags((n) => n + 1);
      track(4, 'answer', { flag: id, right: false });
      setWrongTap(id);
      setTimeout(() => setWrongTap(null), 700);
    }
  };

  const useHint = () => {
    const remaining = flaws.filter((f) => !flagged.has(f.id) && !hintedIds.has(f.id));
    if (!remaining.length) return;
    setHints((h) => h + 1);
    setHintedIds((s) => new Set(s).add(remaining[0].id));
    track(4, 'action', { hint: true });
  };

  if (phase === 'brief') {
    return (
      <div className="animate-fade-up space-y-6">
        <p className="text-lg leading-relaxed">
          这个 AI 助手是<span className="font-bold text-coraldeep">模拟的</span>——
          它说的每句话都是我们提前写好的。放心大胆地试，怎么点都不会坏。
        </p>
        <div className="rounded-2xl border-2 border-[#D9CCAC] bg-white/50 p-6 space-y-4">
          <p className="font-serif text-xl font-bold text-teal">先给它下个任务</p>
          <div>
            <label htmlFor="s4-topic" className="block font-bold mb-1.5">课程主题</label>
            <select id="s4-topic" className="input-warm cursor-pointer" value={topic} onChange={(e) => setTopic(e.target.value)}>
              {SANDBOX_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="s4-aud" className="block font-bold mb-1.5">讲给谁听</label>
            <select id="s4-aud" className="input-warm cursor-pointer" value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option>新入职教员</option>
              <option>在职教员（复训）</option>
              <option>新提拔的班组长</option>
            </select>
          </div>
          <div className="rounded-2xl bg-sand px-5 py-4">
            <p className="text-sm font-bold text-inksoft mb-1">你将发送给 AI 的话：</p>
            <p className="leading-relaxed text-teal font-medium">{prompt}</p>
          </div>
          <button
            type="button"
            className="btn-coral w-full"
            onClick={() => { track(4, 'action', { sendPrompt: prompt }); setPhase('generating'); }}
          >
            <Send className="w-5 h-5" /> 发送给 AI 助手
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'generating' || phase === 'hunt' || phase === 'revising') {
    return (
      <div className="space-y-5">
        {/* 聊天气泡区 */}
        <div className="flex gap-3 items-start">
          <span className="w-9 h-9 rounded-full bg-coral text-white flex items-center justify-center shrink-0 mt-1"><User className="w-5 h-5" /></span>
          <div className="rounded-2xl rounded-tl-sm bg-coral/15 border border-coral/40 px-5 py-4 max-w-[85%]">
            <p className="leading-relaxed text-teal font-medium">{prompt}</p>
          </div>
        </div>

        <div className="flex gap-3 items-start">
          <span className="w-9 h-9 rounded-full bg-teal text-paper flex items-center justify-center shrink-0 mt-1"><Bot className="w-5 h-5" /></span>
          <div className="rounded-2xl rounded-tl-sm bg-white/70 border border-[#D9CCAC] px-5 py-4 max-w-[92%] w-full space-y-3">
            {phase === 'generating' && shownCount === 0 && (
              <p className="text-inksoft font-medium">正在思考<span className="animate-caret">▍</span></p>
            )}
            {SANDBOX_V1.slice(0, Math.max(0, shownCount - 1)).map((seg) => {
              const isFlagged = flagged.has(seg.id);
              const isHinted = hintedIds.has(seg.id) && !isFlagged;
              const isWrongTap = wrongTap === seg.id;
              const clickable = phase === 'hunt' && !isFlagged;
              return (
                <button
                  key={seg.id}
                  type="button"
                  disabled={!clickable}
                  onClick={() => tapSegment(seg.id, seg.flaw)}
                  className={`block w-full text-left rounded-xl px-3 py-2 leading-relaxed transition-all duration-200 animate-fade-up ${
                    seg.id === 'p1' ? 'font-serif font-bold text-teal text-lg' : 'text-ink'
                  } ${
                    isFlagged
                      ? 'bg-gold/40 ring-2 ring-golddeep/60 cursor-default'
                      : isHinted
                        ? 'bg-gold/20 ring-2 ring-dashed ring-golddeep/50 cursor-pointer hover:bg-gold/30'
                        : clickable
                          ? 'cursor-pointer hover:bg-mint/30'
                          : 'cursor-default'
                  } ${isWrongTap ? 'animate-wiggle bg-[#FBEBE2]' : ''}`}
                >
                  {seg.text}
                  {isFlagged && <span className="ml-2 chip bg-golddeep text-white text-xs">找到一个问题</span>}
                </button>
              );
            })}
            {phase === 'revising' && (
              <p className="text-inksoft font-medium animate-fade-up">
                收到你的 {flaws.length} 条意见，我修订一下<span className="animate-caret">▍</span>
              </p>
            )}
          </div>
        </div>

        {phase === 'hunt' && (
          <div className="animate-fade-up space-y-4">
            <div className="rounded-2xl bg-teal text-paper px-5 py-4">
              <p className="font-bold text-lg">
                这份框架里藏着 {flaws.length} 个问题——点点看，把它们找出来。
                <span className="text-gold">（已找到 {found} / {flaws.length}）</span>
              </p>
              <p className="text-paper/80 text-sm mt-1">觉得哪句话不对劲，就点哪句。</p>
            </div>
            {found < flaws.length && (
              <button type="button" className="btn-ghost" onClick={useHint}>
                <Lightbulb className="w-5 h-5" /> 给我一点提示
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (phase === 'compare') {
    return (
      <div className="animate-fade-up space-y-6">
        <Feedback kind="good" text="三个问题都找到了！AI 已经按你的意见改出了第二版。对比一下——" />
        <div className="flex gap-2" role="tablist" aria-label="版本切换">
          {(['第一版', '第二版'] as const).map((label, i) => {
            const active = showV2 === (i === 1);
            return (
              <button
                key={label}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setShowV2(i === 1)}
                className={`flex-1 rounded-full px-4 py-3 min-h-[48px] font-bold border-2 cursor-pointer transition-all duration-200 ${
                  active ? 'bg-teal text-paper border-teal' : 'bg-cream border-[#D9CCAC] text-teal hover:border-teal/50'
                }`}
              >
                {label}{i === 1 && '（修订后）'}
              </button>
            );
          })}
        </div>
        <div className="rounded-2xl bg-white/70 border border-[#D9CCAC] px-5 py-4 space-y-3">
          {(showV2 ? SANDBOX_V2 : SANDBOX_V1.map((s) => s.text)).map((line, i) => (
            <p key={i} className={`leading-relaxed px-3 py-1.5 rounded-lg ${i === 0 ? 'font-serif font-bold text-teal text-lg' : ''} ${
              !showV2 && SANDBOX_V1[i]?.flaw ? 'bg-gold/30' : ''
            }`}>
              {line}
            </p>
          ))}
        </div>
        {!showV2 && (
          <p className="text-sm text-inksoft">黄色标记 = 你找到的三个问题。切到「第二版」看看 AI 怎么改的。</p>
        )}
        {showV2 && (
          <button
            type="button"
            className="btn-primary w-full sm:w-auto"
            onClick={() => { saveResult({ s4: { found: flaws.length, total: flaws.length, hintsUsed: hints, falseFlags } }, 4); setPhase('done'); }}
          >
            我明白了 <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  }

  // done
  return (
    <div className="animate-fade-up space-y-6">
      <div className="rounded-2xl bg-teal text-paper px-6 py-8 text-center space-y-3">
        <p className="font-serif text-2xl font-bold leading-relaxed">你刚刚完成了一次「有效迭代」</p>
        <p className="text-paper/85 leading-relaxed">
          提需求 → 看产出 → 挑毛病 → 再修订<br />
          面授那天，你们小组要反复做的，就是这个循环。
        </p>
      </div>
      <div className="space-y-3">
        {[
          { t: 'AI 给的东西不能直接信', d: `刚才它编了一个很像真的的数据——真实工作中，数字、规章、流程都要人工核实。` },
          { t: '你的经验才是真正的指挥棒', d: '目标对不对、活动合不合理、时间来不来得及，这些判断都靠你。' },
          { t: '改一轮，好一截', d: '别指望一次到位。会挑毛病的人，才能让 AI 越改越好。' },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl bg-sand px-5 py-4">
            <p className="font-bold text-teal">{x.t}</p>
            <p className="text-inksoft leading-relaxed">{x.d}</p>
          </div>
        ))}
      </div>
      <button type="button" className="btn-primary w-full sm:w-auto" onClick={onNext}>
        去领任务书 <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}
