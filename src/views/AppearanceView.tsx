import React, { useState } from 'react';
import { DENSITY_VALUES, FONT_PAIRS, THEMES } from '../data/content';
import { useStore } from '../context/StoreContext';
import type { DensityPreset, FontPairId, LookPrefs, SchemeMode } from '../types';

export function AppearanceView() {
  const { look, updateLook, resetLook, notify } = useStore();
  const [codeInput, setCodeInput] = useState('');

  const lookCode = `XO2-${btoa(
    JSON.stringify({
      scheme: look.scheme,
      themeId: look.themeId,
      fontPair: look.fontPair,
      baseSize: look.baseSize,
      density: look.density,
      title: look.title,
    }),
  )}`;

  const copyLookCode = async () => {
    try {
      await navigator.clipboard.writeText(lookCode);
      notify('Look code copied', 'good');
    } catch {
      notify('Select and copy the look code manually', 'neutral');
    }
  };

  const applyLookCode = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = codeInput.trim();
    if (!raw.startsWith('XO2-')) {
      notify('That does not look like an XO2 look code', 'bad');
      return;
    }
    try {
      const parsed = JSON.parse(atob(raw.slice(4))) as Partial<LookPrefs>;
      updateLook({
        ...(parsed.scheme ? { scheme: parsed.scheme } : {}),
        ...(parsed.themeId ? { themeId: parsed.themeId } : {}),
        ...(parsed.fontPair ? { fontPair: parsed.fontPair } : {}),
        ...(typeof parsed.baseSize === 'number' ? { baseSize: Math.min(18, Math.max(12, parsed.baseSize)) } : {}),
        ...(parsed.density ? { density: parsed.density } : {}),
        ...(typeof parsed.title === 'string' && parsed.title.trim() ? { title: parsed.title.trim().slice(0, 20) } : {}),
      });
      setCodeInput('');
      notify('Look applied', 'good');
    } catch {
      notify('Could not read that look code', 'bad');
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <header className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Appearance</h1>
          <p className="text-sm text-muted">
            Your look stays on this device. Every colour derives in OKLCH so text remains legible.
          </p>
        </div>
        <button
          type="button"
          onClick={resetLook}
          className="text-xs font-medium text-muted hover:text-ink cursor-pointer"
        >
          Reset to default
        </button>
      </header>

      {/* Light / Dark */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">Scheme</h2>
        <div className="inline-flex rounded-[var(--radius)] border border-line bg-surface p-1 gap-1">
          {(['light', 'dark', 'system'] as SchemeMode[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={look.scheme === s}
              onClick={() => updateLook({ scheme: s })}
              className={`rounded-[calc(var(--radius)-2px)] px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                look.scheme === s ? 'bg-leaf text-leaf-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {s === 'light' ? 'Light' : s === 'dark' ? 'Dark' : 'Follow device'}
            </button>
          ))}
        </div>
      </section>

      {/* Themes */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">Colour theme</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEMES.map((theme) => {
            const active = look.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateLook({ themeId: theme.id })}
                className={`flex items-start gap-3 rounded-[var(--radius)] border p-3.5 text-left transition-colors cursor-pointer ${
                  active ? 'border-leaf bg-leaf-soft' : 'border-line bg-surface hover:border-leaf'
                }`}
              >
                <span
                  className="mt-0.5 h-5 w-5 shrink-0 rounded-full border border-line"
                  style={{ backgroundColor: theme.swatch }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-ink">{theme.name}</div>
                  <div className="text-xs text-muted">{theme.note}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Typography */}
      <section className="space-y-4 border-t border-line pt-6">
        <h2 className="text-sm font-semibold text-ink">Text</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(Object.entries(FONT_PAIRS) as Array<[FontPairId, { label: string; body: string; head: string }]>).map(
            ([id, pair]) => {
              const active = look.fontPair === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateLook({ fontPair: id })}
                  className={`rounded-[var(--radius)] border p-3.5 text-left transition-colors cursor-pointer ${
                    active ? 'border-leaf bg-leaf-soft' : 'border-line bg-surface hover:border-leaf'
                  }`}
                >
                  <div className="text-sm font-semibold text-ink" style={{ fontFamily: pair.head }}>
                    {pair.label}
                  </div>
                  <div className="mt-0.5 text-xs text-muted" style={{ fontFamily: pair.body }}>
                    One thing at a time. The next thing is enough.
                  </div>
                </button>
              );
            },
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <label className="block space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-muted">Base text size</span>
              <span className="font-mono text-ink tabular-nums">{look.baseSize} px</span>
            </div>
            <input
              type="range"
              min={12}
              max={18}
              step={1}
              value={look.baseSize}
              onChange={(e) => updateLook({ baseSize: Number(e.target.value) })}
              className="w-full accent-[var(--leaf)]"
            />
          </label>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-muted">Spacing</span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.entries(DENSITY_VALUES) as Array<[DensityPreset, { label: string; value: number }]>).map(
                ([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={look.density === key}
                    onClick={() => updateLook({ density: key })}
                    className={`rounded-[var(--radius)] border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      look.density === key
                        ? 'border-leaf bg-leaf text-leaf-ink'
                        : 'border-line bg-surface text-ink hover:border-leaf'
                    }`}
                  >
                    {item.label}
                  </button>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Wordmark & Look code */}
      <section className="space-y-4 border-t border-line pt-6">
        <h2 className="text-sm font-semibold text-ink">Wordmark and look code</h2>
        <label className="block max-w-xs space-y-1">
          <span className="text-xs font-medium text-muted">App name in side bar</span>
          <input
            type="text"
            maxLength={20}
            value={look.title}
            onChange={(e) => updateLook({ title: e.target.value || 'XO' })}
            className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
        </label>

        <div className="space-y-2">
          <div className="text-xs font-medium text-muted">Your look code</div>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={lookCode}
              className="flex-1 rounded-[var(--radius)] border border-line bg-surface px-3 py-2 font-mono text-xs text-muted"
            />
            <button
              type="button"
              onClick={copyLookCode}
              className="rounded-[var(--radius)] border border-line bg-surface px-3.5 py-2 text-xs font-medium text-leaf hover:border-leaf whitespace-nowrap cursor-pointer"
            >
              Copy code
            </button>
          </div>
        </div>

        <form onSubmit={applyLookCode} className="flex gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Paste an XO2-... look code from another device"
            className="flex-1 rounded-[var(--radius)] border border-line bg-surface px-3 py-2 font-mono text-xs text-ink placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={!codeInput.trim()}
            className="rounded-[var(--radius)] bg-leaf px-4 py-2 text-xs font-medium text-leaf-ink disabled:opacity-40 whitespace-nowrap cursor-pointer"
          >
            Apply
          </button>
        </form>
      </section>
    </div>
  );
}
