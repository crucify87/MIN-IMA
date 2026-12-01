/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { loginWithGoogle, logout } from './lib/firebase';
import { ViewType } from './types';

// Hooks
import { useAuth } from './hooks/useAuth';
import { useAppData } from './hooks/useAppData';

// Components
import Sidebar from './components/common/Sidebar';
import WorkspaceHeader from './components/common/WorkspaceHeader';

// Sections
const DashboardContent = lazy(() => import('./components/sections/DashboardContent'));
const InventoryContent = lazy(() => import('./components/sections/InventoryContent'));
const ItemDetailContent = lazy(() => import('./components/sections/ItemDetailContent'));
const LogisticsContent = lazy(() => import('./components/sections/LogisticsContent'));
const ProductionContent = lazy(() => import('./components/sections/ProductionContent'));
const SettingsContent = lazy(() => import('./components/sections/SettingsContent'));
const CatalogContent = lazy(() => import('./components/sections/CatalogContent'));
const WorkforceContent = lazy(() => import('./components/sections/WorkforceContent'));

// --- Main App Component ---

const ROUTES: Record<string, ViewType> = {
  '/': 'dashboard',
  '/dashboard': 'dashboard',
  '/inventory': 'inventory',
  '/logistics': 'logistics',
  '/production': 'production',
  '/workforce': 'workforce',
  '/catalog': 'catalog',
  '/settings': 'settings',
};

const VIEW_PATHS: Partial<Record<ViewType, string>> = {
  dashboard: '/dashboard',
  inventory: '/inventory',
  logistics: '/logistics',
  production: '/production',
  workforce: '/workforce',
  catalog: '/catalog',
  settings: '/settings',
};

function getViewFromPath(pathname: string): ViewType {
  return ROUTES[pathname] || 'dashboard';
}

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>(() => getViewFromPath(window.location.pathname));
  const [selectedItem, setSelectedItem] = useState<any>(null);
  
  const { 
    user, 
    userData, 
    loading, 
    isSuperAdmin, 
    permissions 
  } = useAuth();

  const {
    inventory,
    production,
    logistics,
    partners,
    allUsers,
    settings
  } = useAppData(user, isSuperAdmin);

  // Dynamic Favicon & Title Update
  React.useEffect(() => {
    {
      const logoUrl = settings?.logoUrl || "/blank-logo.svg";
      const link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
      if (link) {
        link.href = logoUrl;
      } else {
        const newLink = document.createElement('link');
        newLink.rel = 'icon';
        newLink.href = logoUrl;
        document.head.appendChild(newLink);
      }
      
      const appleLink: HTMLLinkElement | null = document.querySelector("link[rel='apple-touch-icon']");
      if (appleLink) {
        appleLink.href = logoUrl;
      }
    }
  }, [settings?.logoUrl]);

  React.useEffect(() => {
    const handlePopState = () => {
      setSelectedItem(null);
      setCurrentView(getViewFromPath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleLogin = async () => {
    try { await loginWithGoogle(); } catch (error) { console.error("Login failed:", error); }
  };

  const handleLogout = async () => {
    try { await logout(); } catch (error) { console.error("Logout failed:", error); }
  };

  const handleNavigate = (view: ViewType, item?: any) => {
    setSelectedItem(item || null);
    setCurrentView(view);
    const nextPath = VIEW_PATHS[view];
    if (nextPath && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    const appLogo = settings?.logoUrl || "/blank-logo.svg";
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          className="max-w-md w-full bg-white p-12 rounded-[40px] shadow-2xl border border-slate-100 text-center space-y-10"
        >
          <div className="space-y-6">
            <div 
              onClick={() => window.location.reload()}
              className="w-24 h-24 mx-auto bg-slate-50 rounded-3xl p-4 flex items-center justify-center shadow-inner cursor-pointer hover:opacity-80 transition-opacity active:scale-95"
            >
              <img src={appLogo} className="w-full h-full object-contain" alt="Logo" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-[#0f172a] tracking-tight">{settings?.appName || "재고 관리 시스템"}</h1>
              <p className="text-slate-500 font-bold text-sm tracking-[0.2em]">MIN IMA INVENTORY MANAGEMENT</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2 text-center">
              <p className="text-xl font-black text-[#0f172a]">관리자 시스템 로그인이</p>
              <p className="text-xl font-black text-[#0f172a]">필요합니다.</p>
            </div>

            <button 
              onClick={handleLogin} 
              className="w-full h-16 bg-[#0f172a] text-white rounded-2xl flex items-center justify-center gap-3 font-black text-lg hover:bg-slate-800 transition-all active:scale-[0.98] shadow-xl shadow-slate-900/10"
            >
              <img src="https://www.google.com/favicon.ico" className="w-6 h-6 grayscale brightness-200" alt="Google" />
              구글 계정으로 로그인
            </button>
          </div>

          <p className="text-[11px] font-bold text-slate-400">
            승인된 사용자만 접근 가능합니다.
          </p>
        </motion.div>
      </div>
    );
  }

  const { canEditItems, canViewPrices, canEditPrices, canManageUsers } = permissions;

  return (
    <div className="workspace-app">
      <div className="workspace-page">
        <WorkspaceHeader view={currentView} onNavigate={handleNavigate} />
        <div className="workspace-layout">
        <Sidebar 
          view={currentView} 
          setView={(v) => handleNavigate(v)} 
          user={{...user, ...userData}} 
          onLogout={handleLogout} 
          counts={{ inventory: inventory.length, logistics: logistics.length, production: production.length }}
        />

      {/* Main Content Area */}
      <div className="workspace-body">
        {/* Content Body */}
        <main className="workspace-content">
          <div className="w-full">
            <AnimatePresence mode="wait">
              <motion.div 
                key={currentView} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }} 
                transition={{ duration: 0.2 }}
              >
                <Suspense fallback={<div role="status" className="py-12 text-center text-sm text-outline">화면을 불러오는 중입니다.</div>}>
                {currentView === 'dashboard' && (
                  <DashboardContent 
                    inventory={inventory} 
                    production={production} 
                    logistics={logistics} 
                    partners={partners} 
                    onNavigate={handleNavigate} 
                    canEditItems={canEditItems}
                  />
                )}
                {currentView === 'inventory' && (
                  <InventoryContent 
                    inventory={inventory} 
                    logistics={logistics}
                    production={production}
                    partners={partners}
                    onNavigate={handleNavigate} 
                    canEditItems={canEditItems} 
                    initialCategory={typeof selectedItem === 'string' ? selectedItem : null}
                  />
                )}
                {currentView === 'detail' && selectedItem && (() => {
                  const freshItem = inventory.find((i: any) => i.id === selectedItem.id) || selectedItem;
                  return (
                    <ItemDetailContent 
                      item={freshItem} 
                      logistics={logistics} 
                      production={production}
                      inventory={inventory}
                      onNavigate={handleNavigate} 
                      canEditItems={canEditItems} 
                      canViewPrices={canViewPrices} 
                      canEditPrices={canEditPrices} 
                    />
                  );
                })()}
                {currentView === 'logistics' && (
                  <LogisticsContent 
                    logistics={logistics} 
                    inventory={inventory} 
                    partners={partners} 
                    onNavigate={handleNavigate} 
                    canEditItems={canEditItems} 
                  />
                )}
                {currentView === 'production' && (
                  <ProductionContent 
                    production={production} 
                    inventory={inventory} 
                    onNavigate={handleNavigate} 
                    canEditItems={canEditItems} 
                  />
                )}
                {currentView === 'settings' && (
                  <SettingsContent 
                    inventory={inventory} 
                    logistics={logistics}
                    partners={partners} 
                    allUsers={allUsers} 
                    user={user} 
                    userData={userData}
                    isSuperAdmin={isSuperAdmin}
                    canEditPrices={canEditPrices} 
                    canEditItems={canEditItems} 
                    canManageUsers={canManageUsers} 
                    onNavigate={handleNavigate} 
                    settings={settings}
                  />
                )}
                {currentView === 'workforce' && (
                  <WorkforceContent canManage={canEditItems} />
                )}
                {currentView === 'catalog' && (
                  <CatalogContent canEditItems={canEditItems} />
                )}
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

      </div>
        </div>
        <footer className="workspace-footer">MIN IMA · 함께 일하는 공간</footer>
      </div>
    </div>
  );
}
