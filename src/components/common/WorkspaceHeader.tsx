import { ViewType } from '../../types';
import { workspaceMenu } from '../../lib/navigation';

interface WorkspaceHeaderProps {
  view: ViewType;
  onNavigate: (view: ViewType) => void;
}

export default function WorkspaceHeader({ view, onNavigate }: WorkspaceHeaderProps) {
  const navigationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const navigation = navigationRef.current;
    if (!navigation) return;
    const keepActiveMenuVisible = () => {
      const active = navigation.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active || navigation.scrollWidth <= navigation.clientWidth) return;
      const menuBounds = navigation.getBoundingClientRect();
      const activeBounds = active.getBoundingClientRect();
      if (activeBounds.left < menuBounds.left || activeBounds.right > menuBounds.right) {
        navigation.scrollLeft += activeBounds.left - menuBounds.left - (navigation.clientWidth - activeBounds.width) / 2;
      }
    };
    keepActiveMenuVisible();
    const observer = new ResizeObserver(keepActiveMenuVisible);
    observer.observe(navigation);
    return () => observer.disconnect();
  }, [view]);

  return (
    <>
      <div className="workspace-topline">
        <button type="button" onClick={() => onNavigate('dashboard')} className="workspace-wordmark" aria-label="MIN IMA 대시보드">MIN IMA</button>
        <span>함께 일하는 공간</span>
      </div>
      <header className="workspace-cover">
        <div>
          <p className="workspace-eyebrow">OUR WORK, WELL ORGANIZED.</p>
          <h1>매일의 업무를 기록하는<br />우리의 작은 워크스페이스.</h1>
          <p className="workspace-cover-description">재고부터 사람까지, 함께 일하는 모든 흐름을 한곳에.</p>
        </div>
        <div className="workspace-cover-note"><span>MIN IMA WORKSPACE</span><p>차곡차곡 쌓이는 오늘의 기록</p></div>
      </header>
      <nav ref={navigationRef} className="workspace-navigation" aria-label="주요 업무 메뉴">
        {workspaceMenu.map(item => {
          const active = view === item.id || (view === 'detail' && item.id === 'inventory');
          return <button key={item.id} type="button" onClick={() => onNavigate(item.id)} aria-current={active ? 'page' : undefined}>{item.label}</button>;
        })}
      </nav>
    </>
  );
}
import { useEffect, useRef } from 'react';
