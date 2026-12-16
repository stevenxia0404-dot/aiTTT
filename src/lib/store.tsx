import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { LearnerState, StationResults, TrackEvent } from './types';
import { encodeCert, fmtDateTime, fmtMinutes } from './cert';

const KEY = 'qihang_precourse_v1';

interface Store {
  state: LearnerState | null;
  login: (name: string, empId: string, group: string) => void;
  track: (station: number, type: TrackEvent['type'], data?: Record<string, unknown>) => void;
  saveResult: (patch: Partial<StationResults>, completedStation?: number) => void;
  goto: (station: number) => void;
  finish: () => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

function load(): LearnerState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as LearnerState;
    return s.version === 1 ? s : null;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LearnerState | null>(load);
  const ref = useRef<LearnerState | null>(state);
  const currentRef = useRef<number>(0);

  // 同步提交：ref 立即更新（保证同一事件里连续调用也能读到最新值），再写入 localStorage
  const commit = useCallback((s: LearnerState | null) => {
    ref.current = s;
    setState(s);
    try {
      if (s) localStorage.setItem(KEY, JSON.stringify(s));
      else localStorage.removeItem(KEY);
    } catch { /* 隐私模式下静默降级：页面内仍可学，但不留痕 */ }
  }, []);

  const login = useCallback((name: string, empId: string, group: string) => {
    const s: LearnerState = {
      version: 1,
      name, empId, group,
      startedAt: new Date().toISOString(),
      furthest: 0,
      completed: [],
      events: [{ t: new Date().toISOString(), station: 0, type: 'enter', data: { name, empId, group } }],
      results: {},
    };
    currentRef.current = 0;
    commit(s);
  }, [commit]);

  const track = useCallback((station: number, type: TrackEvent['type'], data?: Record<string, unknown>) => {
    const s = ref.current;
    if (!s) return;
    commit({ ...s, events: [...s.events, { t: new Date().toISOString(), station, type, data }] });
  }, [commit]);

  const goto = useCallback((station: number) => {
    const s = ref.current;
    if (!s) return;
    if (station === currentRef.current) return;
    const evs = [...s.events];
    evs.push({ t: new Date().toISOString(), station: currentRef.current, type: 'leave' });
    evs.push({ t: new Date().toISOString(), station, type: 'enter' });
    currentRef.current = station;
    commit({ ...s, events: evs });
  }, [commit]);

  const saveResult = useCallback((patch: Partial<StationResults>, completedStation?: number) => {
    const s = ref.current;
    if (!s) return;
    const completed = completedStation !== undefined && !s.completed.includes(completedStation)
      ? [...s.completed, completedStation]
      : s.completed;
    const furthest = completedStation !== undefined
      ? Math.max(s.furthest, Math.min(completedStation + 1, 5))
      : s.furthest;
    commit({ ...s, results: { ...s.results, ...patch }, completed, furthest });
  }, [commit]);

  const finish = useCallback(() => {
    const s = ref.current;
    if (!s || s.certCode) return;
    const done = new Date();
    const min = fmtMinutes((done.getTime() - new Date(s.startedAt).getTime()) / 1000);
    const payload = {
      v: 1 as const,
      n: s.name,
      e: s.empId,
      g: s.group,
      s1: s.results.s1 ? `${s.results.s1.correct}/${s.results.s1.total}` : '—',
      s2: s.results.s2 ? `${s.results.s2.firstTryCorrect}/${s.results.s2.total}` : '—',
      s3: s.results.s3?.orderCorrect ? '通过' : '—',
      s4: s.results.s4 ? `${s.results.s4.found}/${s.results.s4.total}` : '—',
      tb: s.results.taskbook?.topic ?? '—',
      min,
      done: fmtDateTime(done),
    };
    const certCode = encodeCert(payload);
    const evs = [...s.events, { t: done.toISOString(), station: 5, type: 'action' as const, data: { finished: true } }];
    commit({ ...s, completedAt: done.toISOString(), certCode, events: evs });
  }, [commit]);

  const reset = useCallback(() => {
    currentRef.current = 0;
    commit(null);
  }, [commit]);

  // 页面隐藏/关闭时补一条 leave
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState !== 'hidden') return;
      const s = ref.current;
      if (!s) return;
      const ev: TrackEvent = { t: new Date().toISOString(), station: currentRef.current, type: 'leave', data: { hidden: true } };
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...s, events: [...s.events, ev] }));
      } catch { /* ignore */ }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  return <Ctx.Provider value={{ state, login, track, saveResult, goto, finish, reset }}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}
