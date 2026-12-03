import React, { useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { PlanCardModal } from './components/PlanCardModal';
import { Shell } from './components/Shell';
import { StoreProvider, useStore } from './context/StoreContext';
import type { NavKey } from './types';
import { AppearanceView } from './views/AppearanceView';
import { BillsView } from './views/BillsView';
import { CheckinView } from './views/CheckinView';
import { DiaryView } from './views/DiaryView';
import { DutiesView } from './views/DutiesView';
import { NotesView } from './views/NotesView';
import { PlanView } from './views/PlanView';
import { RoutineView } from './views/RoutineView';
import { SettingsView } from './views/SettingsView';
import { TasksView } from './views/TasksView';
import { TodayView } from './views/TodayView';

const VALID_NAV: Set<NavKey> = new Set([
  'today',
  'tasks',
  'diary',
  'routine',
  'bills',
  'checkin',
  'plan',
  'notes',
  'obligations',
  'appearance',
  'settings',
]);

function parseHash(): { nav: NavKey; sub?: string } {
  const cleaned = window.location.hash.replace(/^#\/?/, '');
  const [first, second] = cleaned.split('/');
  const nav = VALID_NAV.has(first as NavKey) ? (first as NavKey) : 'today';
  return { nav, sub: second };
}

function XOApp() {
  const { resolvedScheme, updateLook } = useStore();
  const [route, setRoute] = useState<{ nav: NavKey; sub?: string }>(parseHash);
  const [planCardOpen, setPlanCardOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const navigate = useCallback((nav: NavKey, sub?: string) => {
    const hash = sub ? `#/${nav}/${sub}` : `#/${nav}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRoute({ nav, sub });
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === '/') {
          e.preventDefault();
          setPaletteOpen(true);
        } else if (e.key === 't') {
          e.preventDefault();
          updateLook({ scheme: resolvedScheme === 'dark' ? 'light' : 'dark' });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [resolvedScheme, updateLook]);

  const toggleScheme = useCallback(() => {
    updateLook({ scheme: resolvedScheme === 'dark' ? 'light' : 'dark' });
  }, [resolvedScheme, updateLook]);

  return (
    <>
      <Shell
        active={route.nav}
        onNavigate={navigate}
        onOpenPlanCard={() => setPlanCardOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
      >
        {route.nav === 'today' && <TodayView onNavigate={navigate} />}
        {route.nav === 'tasks' && <TasksView />}
        {route.nav === 'diary' && <DiaryView />}
        {route.nav === 'routine' && <RoutineView />}
        {route.nav === 'bills' && <BillsView />}
        {route.nav === 'checkin' && (
          <CheckinView
            initialSub={route.sub}
            onNavigate={navigate}
            onOpenPlanCard={() => setPlanCardOpen(true)}
          />
        )}
        {route.nav === 'plan' && <PlanView onOpenPlanCard={() => setPlanCardOpen(true)} />}
        {route.nav === 'notes' && <NotesView />}
        {route.nav === 'obligations' && <DutiesView />}
        {route.nav === 'appearance' && <AppearanceView />}
        {route.nav === 'settings' && <SettingsView />}
      </Shell>

      <PlanCardModal
        open={planCardOpen}
        onClose={() => setPlanCardOpen(false)}
        onNavigate={navigate}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
        onOpenPlanCard={() => setPlanCardOpen(true)}
        onToggleScheme={toggleScheme}
      />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <XOApp />
    </StoreProvider>
  );
}
