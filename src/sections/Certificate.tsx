import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { toPng } from 'html-to-image';
import { decodeCert } from '@/lib/cert';
import { useStore } from '@/lib/store';
import { Download, BadgeCheck, Send } from 'lucide-react';

export default function Certificate() {
  const { state } = useStore();
  const [qr, setQr] = useState('');
  const [saving, setSaving] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const code = state?.certCode ?? '';
  const payload = code ? decodeCert(code).payload : undefined;

  useEffect(() => {
    if (!code) return;
    QRCode.toDataURL(code, { margin: 1, width: 240, color: { dark: '#264653', light: '#FAF6EA' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [code]);

  if (!state || !payload) return null;

  const scores: Array<[string, string]> = [
    ['认识 AI', payload.s1],
    ['信息红线', payload.s2],
    ['ADDIE 排序', payload.s3],
    ['火眼金睛', payload.s4],
  ];

  const download = async () => {
    if (!cardRef.current || saving) return;
    setSaving(true);
    try {
      const url = await toPng(cardRef.current, { pixelRatio: 2, backgroundColor: '#F5F0E1' });
      const a = document.createElement('a');
      a.href = url;
      a.download = `前置课程结业凭证_${payload.n}_${payload.g.replace(/\s/g, '')}.png`;
      a.click();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#E4F2EA] border-2 border-[#9CCFB2] px-5 py-4 text-[#22603D] font-bold flex items-center gap-3 animate-pop">
        <BadgeCheck className="w-7 h-7 shrink-0" />
        <span>全部完成！保存下面的凭证图片，发到工作群即视为完成学习。</span>
      </div>

      {/* 凭证卡：保存的主体，含二维码与防伪校验 */}
      <div ref={cardRef} className="rounded-3xl border-2 border-golddeep/50 bg-gradient-to-b from-cream to-sand p-5 sm:p-7 space-y-4 shadow-[0_16px_40px_-20px_rgba(38,70,83,0.4)]">
        <div className="text-center space-y-1">
          <p className="text-xs font-bold tracking-[0.35em] text-golddeep">AI 课件开发培训</p>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-teal">前置课程 · 结业凭证</p>
          <div aria-hidden className="flex justify-center py-0.5">
            <svg width="150" height="10" viewBox="0 0 160 12"><path d="M2,8 Q40,2 80,8 T158,8" fill="none" stroke="#E8875B" strokeWidth="2.5" strokeLinecap="round"/></svg>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm text-inksoft">学员</p>
            <p className="font-serif text-3xl font-bold text-teal">{payload.n}</p>
            <p className="text-inksoft mt-0.5 text-sm">工号 {payload.e}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-inksoft">面授分组</p>
            <p className="font-serif text-4xl font-bold text-coraldeep">{payload.g}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {scores.map(([label, v]) => (
            <div key={label} className="rounded-xl bg-white/60 border border-[#E2D8BE] px-3 py-2 text-center">
              <p className="text-xs text-inksoft">{label}</p>
              <p className="font-bold text-teal text-lg">{v}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-white/60 border border-[#E2D8BE] px-4 py-2.5">
          <p className="text-xs text-inksoft">我的任务书选题</p>
          <p className="font-bold text-teal leading-snug">{payload.tb}</p>
        </div>

        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="text-sm text-inksoft space-y-0.5">
            <p>学习用时：<span className="font-bold text-teal">{payload.min} 分钟</span></p>
            <p>完成时间：<span className="font-bold text-teal">{payload.done}</span></p>
          </div>
          {qr && <img src={qr} alt="结业凭证二维码" width={80} height={80} className="rounded-lg border border-[#E2D8BE]" />}
        </div>

        <p className="text-center text-sm text-inksoft">保存本图，发到工作群完成打卡</p>
      </div>

      <button type="button" className="btn-coral w-full" onClick={download} disabled={saving}>
        <Download className="w-5 h-5" /> {saving ? '正在生成…' : '保存凭证图片到相册'}
      </button>

      <div className="rounded-2xl bg-sand px-5 py-3.5 flex items-start gap-3">
        <Send className="w-5 h-5 text-coraldeep shrink-0 mt-0.5" />
        <p className="text-sm text-inksoft leading-relaxed">
          保存后，把图片发到培训通知所在的工作群即可，教员按图确认，无需其他操作。
        </p>
      </div>
    </div>
  );
}
