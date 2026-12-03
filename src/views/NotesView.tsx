import React, { useMemo, useState } from 'react';
import { Eye, PenLine, Pin, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDay, renderMarkdownHtml } from '../utils/dates';

export function NotesView() {
  const { state, saveNote, deleteNote, notify } = useStore();

  const [selectedId, setSelectedId] = useState<string | null>(state.notes[0]?.id || null);
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState('');
  const [preview, setPreview] = useState(false);

  const folders = useMemo(() => {
    const set = new Set<string>();
    for (const n of state.notes) {
      if (n.folder.trim()) set.add(n.folder.trim());
    }
    return [...set].sort();
  }, [state.notes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.notes]
      .filter((n) => {
        if (folderFilter && n.folder.trim() !== folderFilter) return false;
        if (q && !`${n.title} ${n.body} ${n.folder}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [state.notes, search, folderFilter]);

  const current = state.notes.find((n) => n.id === selectedId) || filtered[0] || null;

  const createNote = () => {
    const created = saveNote({
      title: '',
      folder: folderFilter || '',
      body: '',
      pinned: false,
    });
    setSelectedId(created.id);
    setPreview(false);
    notify('Note created', 'good');
  };

  const updateCurrent = (patch: Partial<{ title: string; folder: string; body: string; pinned: boolean }>) => {
    if (!current) return;
    saveNote({
      id: current.id,
      title: patch.title ?? current.title,
      folder: patch.folder ?? current.folder,
      body: patch.body ?? current.body,
      pinned: patch.pinned ?? current.pinned,
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Notes</h1>
          <p className="text-sm text-muted">Plain Markdown notes, saved automatically as you type.</p>
        </div>
        <button
          type="button"
          onClick={createNote}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-leaf px-3.5 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New note</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar list */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex gap-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              aria-label="Search notes"
              className="flex-1 rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-muted"
            />
            {folders.length > 0 && (
              <select
                value={folderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                aria-label="Filter by folder"
                className="rounded-[var(--radius)] border border-line bg-surface px-2.5 py-2 text-xs text-ink"
              >
                <option value="">All folders</option>
                {folders.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            )}
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-muted py-4">No notes yet.</p>
          ) : (
            <ul className="divide-y divide-line rounded-[var(--radius)] border border-line bg-surface overflow-hidden">
              {filtered.map((note) => {
                const isSelected = current?.id === note.id;
                return (
                  <li key={note.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(note.id)}
                      className={`w-full px-4 py-3 text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-leaf-soft' : 'hover:bg-paper/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ink truncate">
                          {note.title.trim() || 'Untitled note'}
                        </span>
                        {note.pinned && <Pin className="h-3.5 w-3.5 text-leaf shrink-0" aria-label="Pinned" />}
                      </div>
                      <div className="mt-0.5 text-xs text-muted truncate tabular-nums">
                        {note.folder ? `${note.folder} · ` : ''}
                        {formatDay(note.updatedAt.slice(0, 10))}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Editor / Preview */}
        <div className="lg:col-span-8">
          {!current ? (
            <div className="rounded-[var(--radius)] border border-line bg-surface p-8 text-center space-y-3">
              <p className="text-sm text-muted">Select a note or start a new one.</p>
              <button
                type="button"
                onClick={createNote}
                className="rounded-[var(--radius)] bg-leaf px-4 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 cursor-pointer"
              >
                New note
              </button>
            </div>
          ) : (
            <div className="rounded-[var(--radius)] border border-line bg-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <input
                  type="text"
                  value={current.title}
                  onChange={(e) => updateCurrent({ title: e.target.value })}
                  placeholder="Untitled note"
                  aria-label="Note title"
                  className="flex-1 min-w-44 bg-transparent font-display text-lg font-semibold text-ink placeholder:text-muted focus:outline-none"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreview((v) => !v)}
                    aria-pressed={preview}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-line bg-paper px-2.5 py-1.5 text-xs font-medium text-ink hover:border-leaf cursor-pointer"
                  >
                    {preview ? <PenLine className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{preview ? 'Edit' : 'Preview'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCurrent({ pinned: !current.pinned })}
                    aria-pressed={current.pinned}
                    title={current.pinned ? 'Unpin note' : 'Pin note'}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius)] border transition-colors cursor-pointer ${
                      current.pinned
                        ? 'border-leaf bg-leaf-soft text-leaf'
                        : 'border-line bg-paper text-muted hover:text-ink'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteNote(current.id);
                      setSelectedId(null);
                      notify('Note deleted');
                    }}
                    aria-label="Delete note"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius)] border border-line bg-paper text-muted hover:text-danger cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="note-folder" className="text-muted">Folder:</label>
                <input
                  id="note-folder"
                  type="text"
                  value={current.folder}
                  onChange={(e) => updateCurrent({ folder: e.target.value })}
                  placeholder="Optional folder name"
                  className="w-48 rounded-[var(--radius)] border border-line bg-paper px-2.5 py-1 text-xs text-ink placeholder:text-muted"
                />
              </div>

              {preview ? (
                <div
                  className="xo-md min-h-64 text-sm text-ink leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: renderMarkdownHtml(current.body) }}
                />
              ) : (
                <textarea
                  rows={14}
                  value={current.body}
                  onChange={(e) => updateCurrent({ body: e.target.value })}
                  placeholder="Write in Markdown..."
                  aria-label="Note body"
                  className="w-full rounded-[var(--radius)] border border-line bg-paper p-3.5 font-mono text-sm text-ink leading-relaxed placeholder:text-muted"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
