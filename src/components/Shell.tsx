import React, { useState } from 'react';
import {
  Calendar,
  CheckSquare,
  FileText,
  HeartPulse,
  LifeBuoy,
  Map,
  Menu,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  RefreshCw,
  Scale,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { NavKey } from '../types';

export interface NavItemDef {
  key: NavKey;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemDef[] = [
  { key: 'today', label: 'Today', sub: 'What is on', icon: Sun },
  { key: 'tasks', label: 'Tasks', sub: 'To-do, and Today\u2019s three', icon: CheckSquare },
  { key: 'diary', label: 'Diary', sub: 'Appointments and buffer times', icon: Calendar },
  { key: 'routine', label: 'Routine', sub: 'What you do each day', icon: RefreshCw },
  { key: 'bills', label: 'Expenses', sub: 'What is due, and when', icon: Receipt },
  { key: 'checkin', label: 'Check-ins', sub: 'Morning, Evening and Weekly', icon: HeartPulse },
  { key: 'plan', label: 'My plan', sub: 'My Relapse Prevention Plan', icon: Map },
  { key: 'notes', label: 'Notes', sub: 'Markdown notes', icon: FileText },
  { key: 'obligations', label: 'Duties', sub: 'Court dates, conditions and records', icon: Scale },
  { key: 'appearance', label: 'Appearance', sub: 'Colours, fonts and spacing', icon: Palette },
  { key: 'settings', label: 'Settings', sub: 'Times, profile and data', icon: Settings },
];

const MOBILE_PRIMARY: NavKey[] = ['today', 'tasks', 'diary', 'checkin'];

interface ShellProps {
  active: NavKey;
  onNavigate: (nav: NavKey) => void;
  onOpenPlanCard: () => void;
  onOpenPalette: () => void;
  children: React.ReactNode;
}

export function Shell({
  active,
  onNavigate,
  onOpenPlanCard,
  onOpenPalette,
  children,
}: ShellProps) {
  const { look, resolvedScheme, updateLook, toasts } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeItem = NAV_ITEMS.find((n) => n.key === active) || NAV_ITEMS[0];
  const collapsed = look.sideCollapsed;

  const toggleScheme = () => {
    updateLook({ scheme: resolvedScheme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <div className="min-h-dvh bg-paper text-ink flex flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex md:flex-col md:shrink-0 border-r border-line bg-paper sticky top-0 h-dvh transition-[width] duration-150 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div className="flex h-14 items-center justify-between px-4 border-b border-line">
          <button
            type="button"
            onClick={() => onNavigate('today')}
            className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            {collapsed ? look.title.slice(0, 2) : look.title}
          </button>
          {!collapsed && (
            <button
              type="button"
              onClick={onOpenPalette}
              title="Open command palette (Ctrl+K)"
              aria-label="Open command palette"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius)] text-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav aria-label="Sections" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isCurrent = active === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                title={collapsed ? item.label : undefined}
                aria-current={isCurrent ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-[var(--radius)] px-3 py-2 text-sm transition-colors whitespace-nowrap cursor-pointer ${
                  isCurrent
                    ? 'bg-leaf-soft text-leaf font-semibold'
                    : 'text-ink hover:bg-surface font-normal'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-line p-2.5 flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={() => updateLook({ sideCollapsed: !collapsed })}
            title={collapsed ? 'Expand side bar' : 'Collapse side bar'}
            aria-label={collapsed ? 'Expand side bar' : 'Collapse side bar'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius)] text-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>

          {!collapsed && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleScheme}
                title={resolvedScheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label={resolvedScheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius)] text-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
              >
                {resolvedScheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onOpenPlanCard}
                title="My plan card"
                aria-label="Open my plan card"
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius)] border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:border-leaf hover:text-leaf transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LifeBuoy className="h-3.5 w-3.5 text-leaf" />
                <span>Plan card</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main workspace column */}
      <div className="flex-1 min-w-0 flex flex-col pb-16 md:pb-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-line bg-paper/95 backdrop-blur-xs px-4 md:px-8">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('today')}
              className="md:hidden font-display text-base font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
            >
              {look.title}
            </button>
            <span className="md:hidden text-muted" aria-hidden="true">/</span>
            <span className="text-sm font-medium text-ink truncate">{activeItem.label}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPalette}
              className="hidden sm:inline-flex items-center gap-2 rounded-[var(--radius)] border border-line bg-surface px-3 py-1.5 text-xs text-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Jump</span>
              <kbd className="font-mono text-[11px] text-faint">Ctrl+K</kbd>
            </button>
            <button
              type="button"
              onClick={toggleScheme}
              aria-label={resolvedScheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius)] text-muted hover:bg-surface hover:text-ink cursor-pointer"
            >
              {resolvedScheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenPlanCard}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius)] bg-leaf px-3.5 text-xs font-medium text-leaf-ink hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LifeBuoy className="h-3.5 w-3.5" />
              <span>Plan card</span>
            </button>
          </div>
        </header>

        {/* Active screen content */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>

      {/* Mobile bottom bar */}
      <nav
        aria-label="Primary sections"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 border-t border-line bg-surface/95 backdrop-blur-xs"
      >
        {MOBILE_PRIMARY.map((key) => {
          const item = NAV_ITEMS.find((n) => n.key === key)!;
          const Icon = item.icon;
          const isCurrent = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate(key);
              }}
              aria-current={isCurrent ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] min-h-[54px] cursor-pointer ${
                isCurrent ? 'text-leaf font-semibold' : 'text-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] min-h-[54px] cursor-pointer ${
            mobileMenuOpen || !MOBILE_PRIMARY.includes(active) ? 'text-leaf font-semibold' : 'text-muted'
          }`}
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More sheet */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40 flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full max-h-[75dvh] overflow-y-auto rounded-t-[var(--radius)] border-t border-line bg-paper p-4 pb-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h2 className="text-base font-semibold">All sections</h2>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close sections menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius)] text-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="divide-y divide-line mt-1">
              {NAV_ITEMS.filter((n) => !MOBILE_PRIMARY.includes(n.key)).map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(item.key);
                      }}
                      className="flex w-full items-center gap-3 py-3 text-left cursor-pointer"
                    >
                      <Icon className="h-4 w-4 text-leaf shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-ink">{item.label}</div>
                        <div className="text-xs text-muted truncate">{item.sub}</div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Toast stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`rounded-[var(--radius)] border px-4 py-2.5 text-sm shadow-md ${
                t.tone === 'bad'
                  ? 'border-danger/40 bg-surface text-danger'
                  : t.tone === 'good'
                    ? 'border-leaf/40 bg-leaf-soft text-ink'
                    : 'border-line bg-surface text-ink'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
