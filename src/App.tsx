import { useEffect, useState } from 'react';
import { StoreProvider, useStore } from '@/lib/store';

import { ProgressRail, StationShell } from '@/components/journey';
import DevFrame from '@/components/DevFrame';
import Inspector from '@/components/Inspector';
import Station0 from '@/sections/Station0';
import Station1 from '@/sections/Station1';
import Station2 from '@/sections/Station2';
import Station3 from '@/sections/Station3';
import Station4 from '@/sections/Station4';
import Station5 from '@/sections/Station5';
import VerifyPage from '@/sections/VerifyPage';

const STATION_TITLES: Array<{ kicker: string; title: string }> = [
  { kicker: '启程', title: '出发前的三件事' },
  { kicker: '认识 AI 助手', title: '谁做什么：你和 AI 的分工' },
  { kicker: '信息红线', title: '这些材料，能发给 AI 吗？' },
  { kicker: '课是怎么长出来的', title: '小王的三天' },
  { kicker: '第一次和 AI 对话', title: '来，亲手试一试' },
  { kicker: '领任务 · 结业', title: '带上任务书，领走你的凭证' },
];

function Journey() {
  const { state, goto } = useStore();
  // 当前浏览站点，默认 = 解锁到的最远站点（断点续学）
  const [view, setView] = useState<number>(() => state?.furthest ?? 0);
  const [dir, setDir] = useState<'right' | 'left'>('right');

  const goTo = (next: number) => {
    setDir(next >= view ? 'right' : 'left');
    setView(next);
    goto(next);
    document.getElementById('station-scroll')?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const stationProps = { onNext: () => goTo(Math.min(view + 1, 5)) };

  return (
    <div className="app-shell bg-paper flex flex-col">
      {/* 顶栏：标题 + 进度，常驻不随内容滚动 */}
      <header className="app-header shrink-0 bg-cream/85 backdrop-blur-xl border-b border-[#E2D8BE]">
        <div className="max-w-2xl mx-auto px-4 pt-2 pb-1.5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-serif font-bold text-teal text-sm sm:text-base truncate">
              启航 · AI 课件开发前置课程
            </p>
            {state && (
              <p className="text-xs sm:text-sm text-inksoft font-bold shrink-0">
                {state.name} · {state.group}
              </p>
            )}
          </div>
          <ProgressRail current={view} onSelect={goTo} />
        </div>
      </header>

      {/* 内容区：固定视口内滚动；顶栏与底栏不随内容滚动 */}
      <div id="station-scroll" className="app-scroll flex-1 min-h-0">
        <div key={view} className={dir === 'right' ? 'animate-slide-in-right' : 'animate-slide-in-left'}>
          <StationShell station={view} kicker={STATION_TITLES[view].kicker} title={STATION_TITLES[view].title}>
            {view === 0 && <Station0 {...stationProps} />}
            {view === 1 && <Station1 {...stationProps} />}
            {view === 2 && <Station2 {...stationProps} />}
            {view === 3 && <Station3 {...stationProps} />}
            {view === 4 && <Station4 {...stationProps} />}
            {view === 5 && <Station5 />}
          </StationShell>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // 设备画布：dev 专用，生产构建零痕迹
  if (import.meta.env.DEV && route.startsWith('#/dev-frame')) {
    return <DevFrame />;
  }

  return (
    <StoreProvider>
      {route.startsWith('#/verify') ? <VerifyPage /> : (
        <>
          <Journey />
          {import.meta.env.DEV && <Inspector />}
        </>
      )}
    </StoreProvider>
  );
}
