import { useState } from 'react';
import { TOOL_CHECKLIST, TOPIC_POOL } from '@/lib/config';
import { useStore } from '@/lib/store';
import { Feedback } from '@/components/journey';
import Certificate from './Certificate';
import { ArrowRight, Check, ClipboardList, Sparkles } from 'lucide-react';

export default function Station5() {
  const { state, track, saveResult, finish } = useStore();
  const [topic, setTopic] = useState(state?.results.taskbook?.topic ?? '');
  const [audience, setAudience] = useState(state?.results.taskbook?.audience ?? '');
  const [objective, setObjective] = useState(state?.results.taskbook?.objective ?? '');
  const [materials, setMaterials] = useState(state?.results.taskbook?.materials ?? '');
  const [checks, setChecks] = useState<string[]>(state?.results.checklist ?? []);
  const [err, setErr] = useState('');

  const done = Boolean(state?.certCode);
  const toggleCheck = (item: string) => {
    setChecks((c) => (c.includes(item) ? c.filter((x) => x !== item) : [...c, item]));
  };

  const submit = () => {
    if (topic.trim().length < 4) { setErr('选题再写具体一点吧（至少 4 个字）。'); return; }
    if (objective.trim().length < 6) { setErr('「学完能做到什么」再写一句吧，哪怕一句话也行。'); return; }
    setErr('');
    const taskbook = { topic: topic.trim(), audience: audience.trim(), objective: objective.trim(), materials: materials.trim() };
    track(5, 'action', { submitTaskbook: taskbook, checklist: checks });
    saveResult({ taskbook, checklist: checks }, 5);
    finish();
  };

  if (done) return <Certificate />;

  return (
    <div className="space-y-8">
      <p className="text-lg leading-relaxed">
        最后一站，把面授当天要用的「任务书」填好——
        培训那天，你们小组就从这张任务书开始做课件。
        全部使用<span className="font-bold text-coraldeep">虚构素材</span>，放心大胆地编。
      </p>

      <div className="rounded-2xl border-2 border-[#D9CCAC] bg-white/50 p-6 space-y-5">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-coraldeep" />
          <p className="font-serif text-xl font-bold text-teal">我的练习任务书</p>
        </div>

        <div>
          <label htmlFor="s5-topic" className="block font-bold mb-1.5">选题（我们组要做什么课）</label>
          <input
            id="s5-topic"
            className="input-warm"
            placeholder="例如：新员工入职安全第一课"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <div className="mt-3">
            <p className="text-sm text-inksoft mb-2 flex items-center gap-1"><Sparkles className="w-4 h-4" /> 没想好？挑一个先用着：</p>
            <div className="flex flex-wrap gap-2">
              {TOPIC_POOL.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className="rounded-full border-2 border-golddeep/40 bg-gold/20 px-4 py-2 min-h-[44px] text-sm font-bold text-teal cursor-pointer transition-all duration-200 hover:bg-gold/40 hover:-translate-y-0.5 active:translate-y-0"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="s5-aud" className="block font-bold mb-1.5">讲给谁听</label>
          <input
            id="s5-aud"
            className="input-warm"
            placeholder="例如：刚入职的新员工，完全没有经验"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="s5-obj" className="block font-bold mb-1.5">学完之后，他们能做到什么？</label>
          <textarea
            id="s5-obj"
            className="input-warm min-h-[96px] resize-y"
            placeholder="例如：能独立按流程接待轮椅旅客，并说清三个注意事项"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
          />
          <p className="text-sm text-inksoft mt-1">小窍门：用「能……」开头，写一个看得见、做得到的动作。</p>
        </div>

        <div>
          <label htmlFor="s5-mat" className="block font-bold mb-1.5">打算用什么素材（都要虚构哦）</label>
          <textarea
            id="s5-mat"
            className="input-warm min-h-[80px] resize-y"
            placeholder="例如：编一个「蓝天服务公司」的案例，人物和数据都虚构"
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-2xl border-2 border-[#D9CCAC] bg-white/50 p-6 space-y-4">
        <p className="font-serif text-xl font-bold text-teal">行前检查：AI 工具准备好了吗</p>
        <div className="space-y-3">
          {TOOL_CHECKLIST.map((item) => {
            const on = checks.includes(item);
            return (
              <button
                key={item}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggleCheck(item)}
                className={`w-full flex items-start gap-3 rounded-2xl border-2 px-5 py-4 min-h-[56px] text-left cursor-pointer transition-all duration-200 ${
                  on ? 'border-mintdeep bg-[#E4F2EA]' : 'border-[#D9CCAC] bg-cream hover:border-teal/40'
                }`}
              >
                <span className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  on ? 'bg-mintdeep border-mintdeep text-white' : 'border-[#C9B98F] bg-white'
                }`}>
                  {on && <Check className="w-4 h-4" strokeWidth={3} />}
                </span>
                <span className={`font-medium leading-relaxed ${on ? 'text-[#22603D]' : 'text-ink'}`}>{item}</span>
              </button>
            );
          })}
        </div>
        {checks.length < TOOL_CHECKLIST.length && (
          <p className="text-sm text-coraldeep font-medium">
            还没全勾上也没关系——面授前记得抽空准备好；实在不会，当天找组长帮忙。
          </p>
        )}
      </div>

      {err && <Feedback kind="bad" text={err} />}

      <button type="button" className="btn-coral w-full" onClick={submit}>
        提交任务书，领取结业凭证 <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}
