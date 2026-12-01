import { BookOpen, Factory, LayoutDashboard, Package, Settings, Truck, Users } from 'lucide-react';

export const workspaceMenu = [
  { id: 'dashboard', icon: LayoutDashboard, label: '대시보드' },
  { id: 'inventory', icon: Package, label: '재고' },
  { id: 'logistics', icon: Truck, label: '물류' },
  { id: 'production', icon: Factory, label: '생산' },
  { id: 'workforce', icon: Users, label: '인원관리' },
  { id: 'catalog', icon: BookOpen, label: '카탈로그' },
  { id: 'settings', icon: Settings, label: '설정' },
] as const;
