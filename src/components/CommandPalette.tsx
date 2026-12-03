import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { NavKey } from '../types';

interface CommandItem {
  id: string;
  label: string;
  group: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (nav: NavKey) => void;
  onOpenPlanCard: () => void;
  onToggleScheme: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenPlanCard,
  onToggleScheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const go = (nav: NavKey, label: string) => ({
      id: `nav-${nav}`,
      label,
      group: 'Go to screen',
      run: () => {
        onNavigate(nav);
        onClose();
      },
    });
    return [
      go('today', 'Today'),
      go('tasks', 'Tasks'),
      go('diary', 'Diary'),
      go('routine', 'Routine'),
      go('bills', 'Expenses'),
      go('checkin', 'Check-ins'),
      go('plan', 'My plan'),
      go('notes', 'Notes'),
      go('obligations', 'Duties'),
      go('appearance', 'Appearance'),
      go('settings', 'Settings'),
      {
        id: 'act-plan-card',
        label: 'Open my plan card',
        group: 'Actions',
        run: () => {
          onClose();
          onOpenPlanCard();
        },
      },
      {
        id: 'act-scheme',
        label: 'Switch light and dark scheme',
        group: 'Actions',
        run: () => {
          onToggleScheme();
          onClose();
        },
      },
    ];
  }, [onNavigate, onClose, onOpenPlanCard, onToggleScheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      filtered[activeIdx].run();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[var(--radius)] border border-line bg-paper text-ink shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a screen or action..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close palette"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius)] text-muted hover:bg-surface hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-muted">No matching commands.</li>
          ) : (
            filtered.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={item.run}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                    idx === activeIdx ? 'bg-leaf-soft text-ink font-medium' : 'text-ink hover:bg-surface'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-muted">{item.group}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
