import type { CertPayload } from './types';

// 轻量校验：djb2 哈希两遍取 hex，防手误、防随意编造（非密码学签名，防君子不防高手）
function hash(str: string): string {
  let h1 = 5381;
  let h2 = 52711;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = ((h1 << 5) + h1 + c) >>> 0;
    h2 = ((h2 << 5) + h2 + c + i) >>> 0;
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 10);
}

function b64encode(str: string): string {
  return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64decode(str: string): string {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  return decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad)));
}

export function encodeCert(payload: CertPayload): string {
  const body = b64encode(JSON.stringify(payload));
  return `KQC1.${body}.${hash(body)}`;
}

export function decodeCert(code: string): { ok: boolean; payload?: CertPayload; error?: string } {
  const clean = code.trim().replace(/\s+/g, '');
  const parts = clean.split('.');
  if (parts.length !== 3 || parts[0] !== 'KQC1') {
    return { ok: false, error: '格式不对：验证码应以 KQC1. 开头，共三段' };
  }
  if (hash(parts[1]) !== parts[2]) {
    return { ok: false, error: '校验未通过：验证码可能被改动过，或复制不完整' };
  }
  try {
    const payload = JSON.parse(b64decode(parts[1])) as CertPayload;
    if (payload.v !== 1 || !payload.n) return { ok: false, error: '内容不完整' };
    return { ok: true, payload };
  } catch {
    return { ok: false, error: '内容解析失败：验证码不完整' };
  }
}

export function fmtMinutes(sec: number): number {
  return Math.max(1, Math.round(sec / 60));
}

export function fmtDateTime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
