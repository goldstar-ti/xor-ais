import React, { useRef, useState } from 'react';
import { WEEKDAYS } from '../data/content';
import { useStore } from '../context/StoreContext';

export function SettingsView() {
  const {
    state,
    updateSettings,
    loadDemoData,
    clearDemoData,
    importStateJson,
    resetAllData,
    notify,
  } = useStore();
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup downloaded', 'good');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importStateJson(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <header className="border-b border-line pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Settings</h1>
        <p className="text-sm text-muted">Your name, check-in times, privacy options, and your own data.</p>
      </header>

      {/* Profile & times */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Profile and check-in times</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Name shown in greeting</span>
            <input
              type="text"
              value={state.settings.name}
              onChange={(e) => updateSettings({ name: e.target.value })}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Timezone</span>
            <input
              type="text"
              value={state.settings.tz}
              onChange={(e) => updateSettings({ tz: e.target.value })}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Morning check-in</span>
            <input
              type="time"
              value={state.settings.morningAt}
              onChange={(e) => updateSettings({ morningAt: e.target.value })}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Evening check-in</span>
            <input
              type="time"
              value={state.settings.eveningAt}
              onChange={(e) => updateSettings({ eveningAt: e.target.value })}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Weekly review day</span>
            <select
              value={state.settings.weeklyDay}
              onChange={(e) => updateSettings({ weeklyDay: Number(e.target.value) })}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            >
              {WEEKDAYS.map((day, idx) => (
                <option key={day} value={idx}>{day}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Weekly review time</span>
            <input
              type="time"
              value={state.settings.weeklyAt}
              onChange={(e) => updateSettings({ weeklyAt: e.target.value })}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
            />
          </label>
        </div>
      </section>

      {/* Check-in & Plan options */}
      <section className="space-y-3 border-t border-line pt-6">
        <h2 className="text-base font-semibold text-ink">Check-ins and plan</h2>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={state.settings.logSigns}
            onChange={(e) => updateSettings({ logSigns: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[var(--leaf)]"
          />
          <div>
            <div className="text-sm font-medium text-ink">Ask the early warning signs question in evening check-ins</div>
            <div className="text-xs text-muted">
              If you have a matter before a court, ask your lawyer what is safe to record before using this question.
            </div>
          </div>
        </label>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={state.settings.showGuard}
            onChange={(e) => updateSettings({ showGuard: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[var(--leaf)]"
          />
          <div>
            <div className="text-sm font-medium text-ink">Show the privacy reminder on My plan</div>
            <div className="text-xs text-muted">
              Reminds you to write about needs, feelings and decisions rather than details of offending behaviour.
            </div>
          </div>
        </label>
      </section>

      {/* Data */}
      <section className="space-y-4 border-t border-line pt-6">
        <div>
          <h2 className="text-base font-semibold text-ink">Your data</h2>
          <p className="text-xs text-muted">
            In this React prototype, entries are kept in this browser&rsquo;s local storage. Backups hold your entries
            in readable JSON, so store them somewhere private.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadBackup}
            className="rounded-[var(--radius)] border border-line bg-surface px-4 py-2 text-xs font-medium text-leaf hover:border-leaf cursor-pointer"
          >
            Download everything
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-[var(--radius)] border border-line bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-leaf cursor-pointer"
          >
            Import backup JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          <button
            type="button"
            onClick={loadDemoData}
            className="rounded-[var(--radius)] border border-line bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-leaf cursor-pointer"
          >
            Load sample week
          </button>
          <button
            type="button"
            onClick={clearDemoData}
            className="rounded-[var(--radius)] border border-line bg-surface px-4 py-2 text-xs font-medium text-muted hover:text-ink cursor-pointer"
          >
            Remove sample entries
          </button>
        </div>

        <div className="pt-2">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-xs font-medium text-danger hover:underline cursor-pointer"
            >
              Clear every entry on this device
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius)] border border-danger/40 bg-surface p-3.5 text-xs">
              <span className="text-ink">Clear all tasks, appointments, check-ins, notes and plan answers?</span>
              <button
                type="button"
                onClick={() => {
                  resetAllData();
                  setConfirmClear(false);
                }}
                className="rounded bg-danger px-3 py-1.5 font-medium text-white cursor-pointer"
              >
                Yes, clear all
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded border border-line px-3 py-1.5 text-ink cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
