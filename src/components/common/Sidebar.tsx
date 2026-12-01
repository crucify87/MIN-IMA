import { useState } from 'react';
import { LogOut, MessageSquarePlus } from 'lucide-react';
import { ViewType } from '../../types';
import { workspaceMenu } from '../../lib/navigation';
import { FeedbackModal } from './FeedbackModal';

interface SidebarProps {
  view: ViewType;
  setView: (view: ViewType) => void;
  user: { displayName?: string; email?: string; photoURL?: string; role?: string };
  onLogout: () => void;
  counts: { inventory: number; logistics: number; production: number };
}

const roleNames: Record<string, string> = { super_admin: '최고관리자', admin: '관리자', staff: '일반 사용자', user: '일반 사용자' };

export default function Sidebar({ view, setView, user, onLogout, counts }: SidebarProps) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  return (
    <aside className="workspace-sidebar" aria-label="프로필과 업무 보관함">
      <div className="workspace-profile">
        <div className="workspace-avatar">
          {user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span aria-hidden="true">mi.</span>}
        </div>
        <div className="workspace-profile-info">
          <h2>{user.displayName || 'MIN IMA'}</h2>
          <p>일하는 방식을 정리하고<br />더 나은 내일을 준비합니다.</p>
          <span className="workspace-role">{roleNames[user.role || 'staff'] || '사용자'}</span>
        </div>
      </div>
      <section className="workspace-archive">
        <h3>업무 보관함</h3>
        {workspaceMenu.filter(item => ['inventory', 'logistics', 'production', 'workforce'].includes(item.id)).map(item => {
          const active = view === item.id || (view === 'detail' && item.id === 'inventory');
          const count = counts[item.id as keyof typeof counts];
          return (
            <button key={item.id} type="button" onClick={() => setView(item.id)} aria-current={active ? 'page' : undefined}>
              <span><item.icon size={15} aria-hidden="true" />{item.id === 'production' ? '최근 생산 기록' : item.label}</span>
              {count !== undefined && <span className="tabular-nums">{count.toLocaleString()}</span>}
            </button>
          );
        })}
      </section>
      <section className="workspace-sidebar-actions" aria-label="사용자 메뉴">
        <button type="button" onClick={() => setFeedbackOpen(true)}><MessageSquarePlus size={15} aria-hidden="true" />개선사항 건의</button>
        <button type="button" onClick={onLogout}><LogOut size={15} aria-hidden="true" />로그아웃</button>
        <p>MIN IMA · 함께 일하는 공간</p>
      </section>
      <FeedbackModal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </aside>
  );
}
