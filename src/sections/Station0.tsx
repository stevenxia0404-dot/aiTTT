import { useMemo, useState } from 'react';
import { GROUPS, ROSTER } from '@/lib/config';
import { useStore } from '@/lib/store';
import { Sparkles, MapPin, Clock, Footprints } from 'lucide-react';

export default function Station0({ onNext }: { onNext: () => void }) {
  const { state, login } = useStore();
  const [name, setName] = useState(state?.name ?? '');
  const [empId, setEmpId] = useState(state?.empId ?? '');
  const [manualGroup, setManualGroup] = useState('');
  const [touched, setTouched] = useState(false);

  const trimmed = name.trim();
  const rosterGroup = ROSTER[trimmed];
  const inRoster = Boolean(rosterGroup);
  const group = inRoster ? rosterGroup : manualGroup;
  const ready = trimmed.length >= 2 && empId.trim().length >= 1 && group !== '';

  const hint = useMemo(() => {
    if (!touched || trimmed.length < 2) return null;
    if (inRoster) return { ok: true, text: `找到了：${trimmed}，你在 ${rosterGroup}。` };
    return { ok: false, text: '名单里暂时没找到这个名字，请在下方手动选择你的组别（以培训通知为准）。' };
  }, [touched, trimmed, inRoster, rosterGroup]);

  // 已登录（断点续学）
  if (state) {
    return (
      <div className="animate-fade-up space-y-6">
        <p className="text-lg leading-relaxed">
          欢迎回来，<span className="font-bold text-teal">{state.name}</span>（{state.group}）。
          你的进度已经自动保存好了，接着往下学就好。
        </p>
        <button type="button" className="btn-primary w-full sm:w-auto" onClick={onNext}>
          继续学习 <Footprints className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-5">
      <div className="space-y-4 text-lg leading-relaxed">
        <p>
          这是一段大约 <span className="font-bold text-coraldeep">30–40 分钟</span> 的小旅程。
          一路上你会和几个小互动打交道：分分类、判一判、听听小王的故事，
          还会和一个「AI 助手」（模拟的）聊一次天。
        </p>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Clock, t: '按顺序闯关', d: '六站，一站一站来' },
            { icon: Sparkles, t: '答错没关系', d: '每题都有讲解，可以再来' },
            { icon: MapPin, t: '进度自动保存', d: '中途退出，回来接着学' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-2xl bg-sand px-4 py-4">
              <Icon className="w-6 h-6 text-coraldeep mb-2" />
              <p className="font-bold text-teal">{t}</p>
              <p className="text-sm text-inksoft">{d}</p>
            </div>
          ))}
        </div>
        <p className="text-base text-inksoft">
          走完最后一站，你会领到一张<span className="font-bold text-teal">结业凭证</span>——
          培训那天，它就是你的「入场券」。
        </p>
      </div>

      <div className="rounded-2xl border-2 border-[#D9CCAC] bg-white/50 p-6 space-y-5">
        <p className="font-serif text-xl font-bold text-teal">先认识一下你</p>
        {/* 演示入口：真实名单到位前，供领导审阅时快速看到匹配效果；发布前删除 */}
        <div className="rounded-xl border border-dashed border-golddeep/50 bg-gold/10 px-4 py-2.5">
          <p className="text-xs font-bold text-coraldeep mb-2">【审阅演示】点下面的名字，看匹配效果（正式发布会删除）</p>
          <div className="flex flex-wrap gap-2">
            {['王秀兰', '陈淑珍', '张伟'].map((demo) => (
              <button
                key={demo}
                type="button"
                onClick={() => { setName(demo); setEmpId('DEMO001'); setTouched(true); }}
                className="rounded-full border border-golddeep/50 bg-white/70 px-4 py-2 min-h-[44px] text-sm font-bold text-teal cursor-pointer hover:bg-gold/30 active:scale-95 transition-transform"
              >
                {demo}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label htmlFor="s0-name" className="block font-bold mb-1.5">你的姓名</label>
            <input
              id="s0-name"
              className="input-warm"
              placeholder="请输入真实姓名"
              value={name}
              onChange={(e) => { setName(e.target.value); setTouched(true); }}
              autoComplete="name"
            />
            {hint && (
              <p role="status" className={`mt-2 text-sm font-bold ${hint.ok ? 'text-mintdeep' : 'text-coraldeep'}`}>
                {hint.text}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="s0-emp" className="block font-bold mb-1.5">工号</label>
            <input
              id="s0-emp"
              className="input-warm"
              placeholder="请输入工号"
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              inputMode="text"
            />
          </div>
          {!inRoster && trimmed.length >= 2 && (
            <fieldset>
              <legend className="font-bold mb-2">选择你的组别</legend>
              <div className="flex flex-wrap gap-2">
                {GROUPS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setManualGroup(g)}
                    aria-pressed={manualGroup === g}
                    className={`rounded-full px-5 py-3 min-h-[48px] font-bold border-2 transition-all duration-200 cursor-pointer ${
                      manualGroup === g
                        ? 'bg-teal text-paper border-teal'
                        : 'bg-cream border-[#D9CCAC] text-teal hover:border-teal/50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </div>
        <button
          type="button"
          className="btn-coral w-full"
          disabled={!ready}
          onClick={() => {
            login(trimmed, empId.trim(), group);
            onNext();
          }}
        >
          出发 <Footprints className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
