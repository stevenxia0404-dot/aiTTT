import { useMemo, useState } from 'react';
import { decodeCert } from '@/lib/cert';
import type { CertPayload } from '@/lib/types';
import { ShieldCheck, Trash2, Download, PlusCircle, ClipboardPaste } from 'lucide-react';

interface Entry extends CertPayload { addedAt: string }
const KEY = 'qihang_verify_v1';

function loadEntries(): Entry[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
}

export default function VerifyPage() {
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = (list: Entry[]) => {
    setEntries(list);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* ignore */ }
  };

  const addCodes = () => {
    const lines = input.split(/[\n,，;；]+/).map((s) => s.trim()).filter(Boolean);
    if (!lines.length) { setMsg({ ok: false, text: '请先粘贴验证码（每行一个，可批量）。' }); return; }
    let ok = 0, dup = 0, bad = 0;
    const list = [...entries];
    for (const line of lines) {
      const r = decodeCert(line);
      if (!r.ok || !r.payload) { bad++; continue; }
      if (list.some((e) => e.e === r.payload!.e && e.n === r.payload!.n)) { dup++; continue; }
      list.push({ ...r.payload, addedAt: new Date().toISOString() });
      ok++;
    }
    save(list);
    setInput('');
    setMsg({
      ok: bad === 0,
      text: `录入 ${ok} 条${dup ? `，${dup} 条重复已跳过` : ''}${bad ? `，${bad} 条无法识别` : ''}。`,
    });
  };

  const stats = useMemo(() => {
    if (!entries.length) return null;
    const avgMin = Math.round(entries.reduce((a, e) => a + e.min, 0) / entries.length);
    const groups: Record<string, number> = {};
    entries.forEach((e) => { groups[e.g] = (groups[e.g] ?? 0) + 1; });
    return { avgMin, groups };
  }, [entries]);

  const exportCsv = () => {
    const header = '姓名,工号,组别,认识AI,信息红线,ADDIE排序,找问题,选题,用时(分钟),完成时间';
    const rows = entries.map((e) =>
      [e.n, e.e, e.g, e.s1, e.s2, e.s3, e.s4, `"${e.tb.replace(/"/g, '""')}"`, e.min, e.done].join(','));
    const blob = new Blob(['﻿' + [header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `前置课程完成名册_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <main className="min-h-100dvh bg-paper px-4 sm:px-6 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-teal" />
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-teal">结业凭证核验 · 教员专用</h1>
            <p className="text-inksoft text-sm">数据只保存在这台设备的浏览器里，请及时导出 CSV 备份。</p>
          </div>
        </div>

        <div className="paper-card p-6 space-y-4">
          <label htmlFor="verify-input" className="font-bold text-teal">粘贴验证码（每行一个，可一次粘贴多条）</label>
          <textarea
            id="verify-input"
            className="input-warm min-h-[110px] font-mono text-sm resize-y"
            placeholder="KQC1.xxxxx.xxxxxxxxxx"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <div className="flex gap-3 flex-wrap">
            <button type="button" className="btn-coral" onClick={addCodes}>
              <PlusCircle className="w-5 h-5" /> 验证并录入
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={async () => {
                try { setInput(await navigator.clipboard.readText()); } catch { setMsg({ ok: false, text: '读取剪贴板失败，请手动粘贴。' }); }
              }}
            >
              <ClipboardPaste className="w-5 h-5" /> 从剪贴板粘贴
            </button>
          </div>
          {msg && (
            <p role="status" className={`font-bold ${msg.ok ? 'text-mintdeep' : 'text-coraldeep'}`}>{msg.text}</p>
          )}
        </div>

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="paper-card p-4 text-center">
              <p className="text-3xl font-bold text-coraldeep">{entries.length}</p>
              <p className="text-sm text-inksoft">已完成人数</p>
            </div>
            <div className="paper-card p-4 text-center">
              <p className="text-3xl font-bold text-coraldeep">{stats.avgMin}</p>
              <p className="text-sm text-inksoft">平均用时（分钟）</p>
            </div>
            {Object.entries(stats.groups).slice(0, 2).map(([g, n]) => (
              <div key={g} className="paper-card p-4 text-center">
                <p className="text-3xl font-bold text-teal">{n}</p>
                <p className="text-sm text-inksoft">{g}</p>
              </div>
            ))}
          </div>
        )}

        <div className="paper-card p-6">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <p className="font-serif text-xl font-bold text-teal">完成名册（{entries.length}）</p>
            <div className="flex gap-2">
              <button type="button" className="btn-ghost !px-4 !py-2 text-sm" onClick={exportCsv} disabled={!entries.length}>
                <Download className="w-4 h-4" /> 导出 CSV
              </button>
              <button
                type="button"
                className="btn-ghost !px-4 !py-2 text-sm !border-coraldeep/40 !text-coraldeep"
                disabled={!entries.length}
                onClick={() => { if (window.confirm('确定清空本机名册？已导出的 CSV 不受影响。')) save([]); }}
              >
                <Trash2 className="w-4 h-4" /> 清空
              </button>
            </div>
          </div>
          {entries.length === 0 ? (
            <p className="text-inksoft">还没有录入任何凭证。把学员发来的验证码粘贴到上面即可。</p>
          ) : (
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="text-left text-inksoft border-b-2 border-[#E2D8BE]">
                    <th className="py-2 pr-3 font-bold">姓名</th>
                    <th className="py-2 pr-3 font-bold">组别</th>
                    <th className="py-2 pr-3 font-bold">认识AI</th>
                    <th className="py-2 pr-3 font-bold">红线</th>
                    <th className="py-2 pr-3 font-bold">排序</th>
                    <th className="py-2 pr-3 font-bold">找问题</th>
                    <th className="py-2 pr-3 font-bold">用时</th>
                    <th className="py-2 pr-3 font-bold">选题</th>
                    <th className="py-2 font-bold" />
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e, i) => (
                    <tr key={`${e.e}-${i}`} className="border-b border-[#EFE7D2]">
                      <td className="py-2.5 pr-3 font-bold text-teal">{e.n}</td>
                      <td className="py-2.5 pr-3">{e.g}</td>
                      <td className="py-2.5 pr-3">{e.s1}</td>
                      <td className="py-2.5 pr-3">{e.s2}</td>
                      <td className="py-2.5 pr-3">{e.s3}</td>
                      <td className="py-2.5 pr-3">{e.s4}</td>
                      <td className="py-2.5 pr-3">{e.min}′</td>
                      <td className="py-2.5 pr-3 max-w-[180px] truncate" title={e.tb}>{e.tb}</td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          aria-label={`删除 ${e.n}`}
                          className="text-coraldeep hover:bg-coraldeep/10 rounded-lg p-2 cursor-pointer transition-colors"
                          onClick={() => save(entries.filter((_, j) => j !== i))}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-sm text-inksoft leading-relaxed">
          说明：验证码内含完成时间、各项成绩与任务书摘要，并带防抄写错误的校验位。
          学员也可出示凭证图片上的二维码，用任意扫码工具读出同一串验证码后粘贴核验。
        </p>
        <p className="text-sm">
          <a href="#/" className="text-teal font-bold underline underline-offset-4">返回学习页面</a>
        </p>
      </div>
    </main>
  );
}
