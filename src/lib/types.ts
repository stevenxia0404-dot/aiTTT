export interface TrackEvent {
  t: string; // ISO 时间
  station: number;
  type: 'enter' | 'leave' | 'answer' | 'action';
  data?: Record<string, unknown>;
}

export interface TaskBook {
  topic: string;
  audience: string;
  objective: string;
  materials: string;
}

export interface StationResults {
  s1?: { correct: number; total: number; wrongFirst: number };
  s2?: { firstTryCorrect: number; total: number; totalAttempts: number };
  s3?: { orderCorrect: boolean; attempts: number };
  s4?: { found: number; total: number; hintsUsed: number; falseFlags: number };
  checklist?: string[];
  taskbook?: TaskBook;
}

export interface LearnerState {
  version: 1;
  name: string;
  empId: string;
  group: string;
  startedAt: string;
  furthest: number; // 解锁到的最远站点
  completed: number[];
  events: TrackEvent[];
  results: StationResults;
  completedAt?: string;
  certCode?: string;
}

export interface CertPayload {
  v: 1;
  n: string; // 姓名
  e: string; // 工号
  g: string; // 组别
  s1: string; // 如 "7/8"
  s2: string; // 如 "3/4"
  s3: string; // "通过" / "—"
  s4: string; // 如 "3/3"
  tb: string; // 选题
  min: number; // 用时（分钟）
  done: string; // 完成时间 "YYYY-MM-DD HH:mm"
}
