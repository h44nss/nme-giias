import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  SlidersHorizontal,
  StickyNote,
  Eye,
  FileText,
  LayoutGrid,
  Trash2,
  X,
  AlertCircle,
  Loader2,
  Tag as TagIcon,
  Share2,
  Check,
  ArrowLeft,
  Calendar,
  Clock,
  MessageSquareReply,
  Link2,
  ClipboardList,
  Users,
} from 'lucide-react';
import {
  fetchNotes,
  createNote,
  updateNote,
  deleteNote,
  fetchNoteById,
} from '@/lib/api';
import {
  CATEGORIES,
  CATEGORY_META,
  PRIORITY_META,
  STATUS_META,
  type Category,
  type Note,
  type NoteInput,
  type NoteItem,
  type Priority,
  type Status,
} from '@/lib/types';
import RekapanView from '@/components/RekapanView';
import TeamNotesView from '@/components/TeamNotesView';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  SlidersHorizontal,
  StickyNote,
  Eye,
  FileText,
};

type FilterCategory = Category | 'all';

type View = 'notes' | 'rekapan' | 'team_notes';

export default function App() {
  const [view, setView] = useState<View>(() => {
    const hash = window.location.hash;
    if (hash === '#rekapan') return 'rekapan';
    if (hash === '#team_notes') return 'team_notes';
    return 'notes';
  });
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all');
  const [editing, setEditing] = useState<Note | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [shareNoteId, setShareNoteId] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<Note | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#share=')) {
        setShareNoteId(hash.replace('#share=', ''));
        return;
      } else {
        setShareNoteId(null);
      }
      
      if (hash === '#rekapan') setView('rekapan');
      else if (hash === '#team_notes') setView('team_notes');
      else setView('notes');
    };
    
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (view === 'notes' && !shareNoteId) {
      loadNotes();
    }
  }, [view, shareNoteId]);

  async function loadNotes() {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchNotes();
      setNotes(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat catatan');
    } finally {
      setLoading(false);
    }
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: notes.length };
    for (const cat of CATEGORIES) {
      c[cat] = notes.filter((n) => n.category === cat).length;
    }
    return c;
  }, [notes]);

  const filtered = useMemo(() => {
    return notes.filter((n) => {
      if (activeCategory !== 'all' && n.category !== activeCategory) return false;
      if (statusFilter !== 'all' && n.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const inTags = n.tags.some((t) => t.toLowerCase().includes(q));
        if (!n.title.toLowerCase().includes(q) && !n.content.toLowerCase().includes(q) && !inTags)
          return false;
      }
      return true;
    });
  }, [notes, activeCategory, statusFilter, search]);

  const repliesMap = useMemo(() => {
    const map: Record<string, Note[]> = {};
    for (const n of notes) {
      if (n.parent_id) {
        (map[n.parent_id] ??= []).push(n);
      }
    }
    return map;
  }, [notes]);

  const noteById = useMemo(() => {
    const map: Record<string, Note> = {};
    for (const n of notes) map[n.id] = n;
    return map;
  }, [notes]);

  function openNew() {
    setEditing(null);
    setReplyTo(null);
    setShowEditor(true);
  }

  function openEdit(note: Note) {
    setEditing(note);
    setReplyTo(null);
    setShowEditor(true);
  }

  async function handleSave(input: NoteInput) {
    if (editing) {
      const updated = await updateNote(editing.id, input);
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    } else {
      const created = await createNote(input);
      setNotes((prev) => [created, ...prev]);
    }
    setShowEditor(false);
    setEditing(null);
    setReplyTo(null);
  }

  async function handleDelete(id: string) {
    await deleteNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }

  async function handleToggleItem(note: Note, itemId: string) {
    const items = note.items ?? [];
    const updatedItems = items.map((i) =>
      i.id === itemId ? { ...i, done: !i.done } : i
    );
    setNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...n, items: updatedItems } : n))
    );
    try {
      await updateNote(note.id, { items: updatedItems });
    } catch (e) {
      setNotes((prev) => prev.map((n) => (n.id === note.id ? note : n)));
    }
  }

  async function handleQuickStatus(note: Note, status: Status) {
    try {
      const updated = await updateNote(note.id, { status });
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengubah status');
    }
  }

  function handleReply(parentNote: Note) {
    setReplyTo(parentNote);
    setEditing(null);
    setShowEditor(true);
  }

  if (view === 'rekapan') {
    return <RekapanView onBack={() => window.location.hash = '#notes'} />;
  }

  if (view === 'team_notes') {
    return <TeamNotesView onViewChange={(v) => window.location.hash = '#' + v} />;
  }

  // Share view (read-only public view for a single note)
  if (shareNoteId) {
    return (
      <ShareView noteId={shareNoteId} onBack={() => window.location.hash = '#notes'} />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header onNew={openNew} view={view} onViewChange={(v) => window.location.hash = '#' + v} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
          {/* Sidebar */}
          <aside className="space-y-2">
            <Sidebar
              active={activeCategory}
              counts={counts}
              onSelect={setActiveCategory}
            />
          </aside>

          {/* Main */}
          <main className="space-y-5">
            <Toolbar
              search={search}
              onSearch={setSearch}
              statusFilter={statusFilter}
              onStatusFilter={setStatusFilter}
              resultCount={filtered.length}
              onNew={openNew}
            />

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="flex-1 text-sm">{error}</div>
                <button
                  onClick={() => setError(null)}
                  className="text-rose-400 hover:text-rose-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-20 text-slate-400">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState onNew={openNew} hasNotes={notes.length > 0} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    replies={repliesMap[note.id] ?? []}
                    parentNote={note.parent_id ? (noteById[note.parent_id] ?? null) : null}
                    onEdit={() => openEdit(note)}
                    onDelete={() => handleDelete(note.id)}
                    onStatusChange={(s) => handleQuickStatus(note, s)}
                    onShare={() => setShareNoteId(note.id)}
                    onReply={() => handleReply(note)}
                    onToggleItem={(itemId) => handleToggleItem(note, itemId)}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {showEditor && (
        <EditorModal
          note={editing}
          replyTo={replyTo}
          defaultCategory={activeCategory === 'all' ? 'notes' : activeCategory}
          onClose={() => {
            setShowEditor(false);
            setEditing(null);
            setReplyTo(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function Header({ onNew, view, onViewChange }: { onNew: () => void; view: View; onViewChange: (v: View) => void }) {
  const Icon = view === 'notes' ? LayoutGrid : view === 'team_notes' ? Users : ClipboardList;
  const title = view === 'notes' ? 'Catatan' : view === 'team_notes' ? 'Team Notes' : 'Rekapan';
  const desc = view === 'notes'
    ? 'Sistem manajemen catatan'
    : view === 'team_notes'
    ? 'Catatan kolaborasi tim'
    : 'Catatan fitur yang sudah dikerjakan';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-2 sm:h-16">
          {/* Left: logo + title */}
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight tracking-tight sm:text-lg">
                {title}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                {desc}
              </p>
            </div>
          </div>

          {/* Right: tab switcher + new button */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
              <button
                onClick={() => onViewChange('notes')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition sm:px-3 ${
                  view === 'notes' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Catatan
              </button>
              <button
                onClick={() => onViewChange('team_notes')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition sm:px-3 ${
                  view === 'team_notes' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Team
              </button>
              <button
                onClick={() => onViewChange('rekapan')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition sm:px-3 ${
                  view === 'rekapan' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                Rekapan
              </button>
            </div>
            <button
              onClick={onNew}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Catatan Baru</span>
              <span className="sm:hidden">Baru</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function Sidebar({
  active,
  counts,
  onSelect,
}: {
  active: FilterCategory;
  counts: Record<string, number>;
  onSelect: (c: FilterCategory) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Kategori
      </p>
      <button
        onClick={() => onSelect('all')}
        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
          active === 'all'
            ? 'bg-slate-900 text-white'
            : 'text-slate-600 hover:bg-slate-100'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <LayoutGrid className="h-4 w-4" />
          Semua
        </span>
        <span
          className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${
            active === 'all' ? 'bg-white/20' : 'bg-slate-100 text-slate-500'
          }`}
        >
          {counts.all ?? 0}
        </span>
      </button>

      <div className="my-2 h-px bg-slate-100" />

      <div className="space-y-1">
        {CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          const Icon = ICONS[meta.icon];
          const isActive = active === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelect(cat)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                isActive ? `${meta.bgColor} ${meta.color} font-medium` : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {meta.label}
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${
                  isActive ? 'bg-white/70' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {counts[cat] ?? 0}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Toolbar({
  search,
  onSearch,
  statusFilter,
  onStatusFilter,
  resultCount,
  onNew,
}: {
  search: string;
  onSearch: (v: string) => void;
  statusFilter: Status | 'all';
  onStatusFilter: (s: Status | 'all') => void;
  resultCount: number;
  onNew: () => void;
}) {
  const statusOptions: (Status | 'all')[] = ['all', 'open', 'in_progress', 'done'];
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Cari judul, isi, atau tag…"
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
          {statusOptions.map((s) => (
            <button
              key={s}
              onClick={() => onStatusFilter(s)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                statusFilter === s
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {s === 'all' ? 'Semua Status' : STATUS_META[s as Status].label}
            </button>
          ))}
        </div>
        <span className="hidden text-xs text-slate-400 sm:inline">{resultCount} catatan</span>
        <button
          onClick={onNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 lg:hidden"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function NoteCard({
  note,
  replies,
  parentNote,
  onEdit,
  onDelete,
  onStatusChange,
  onShare,
  onReply,
  onToggleItem,
}: {
  note: Note;
  replies: Note[];
  parentNote: Note | null;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (s: Status) => void;
  onShare: () => void;
  onReply: () => void;
  onToggleItem: (itemId: string) => void;
}) {
  const meta = CATEGORY_META[note.category];
  const Icon = ICONS[meta.icon];
  const status = STATUS_META[note.status];
  const priority = PRIORITY_META[note.priority];
  const items = note.items ?? [];
  const doneCount = items.filter((i) => i.done).length;
  const progress = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  return (
    <div
      onClick={onEdit}
      className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${meta.bgColor} ${meta.color}`}
          >
            <Icon className="h-3 w-3" />
            {meta.label}
          </span>
          {parentNote && (
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Link2 className="h-3 w-3" />
              {parentNote.title}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
          {note.category === 'adjust' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReply();
              }}
              className="text-slate-300 hover:text-slate-600"
              aria-label="Reply"
              title="Reply ke Review"
            >
              <MessageSquareReply className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShare();
            }}
            className="text-slate-300 hover:text-slate-600"
            aria-label="Bagikan"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="text-slate-300 hover:text-rose-500"
            aria-label="Hapus"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <h3 className="mt-3 font-semibold leading-snug text-slate-900 line-clamp-2">
        {note.title}
      </h3>
      {note.content && (
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500 line-clamp-3">
          {note.content}
        </p>
      )}

      {items.length > 0 && (
        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium">{doneCount}/{items.length} selesai</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-amber-400 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 space-y-1">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center gap-2 text-xs">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleItem(item.id);
                  }}
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded border transition ${
                    item.done
                      ? 'border-amber-400 bg-amber-400 text-white'
                      : 'border-slate-300 hover:border-amber-400'
                  }`}
                >
                  {item.done && <Check className="h-2.5 w-2.5" />}
                </button>
                <span className={item.done ? 'text-slate-400 line-through' : 'text-slate-600'}>
                  {item.text}
                </span>
              </div>
            ))}
            {items.length > 3 && (
              <p className="text-xs text-slate-400">+{items.length - 3} lainnya</p>
            )}
          </div>
        </div>
      )}

      {note.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {note.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600"
            >
              <TagIcon className="h-2.5 w-2.5" />
              {tag}
            </span>
          ))}
          {note.tags.length > 4 && (
            <span className="text-xs text-slate-400">+{note.tags.length - 4}</span>
          )}
        </div>
      )}

      {replies.length > 0 && (
        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <MessageSquareReply className="h-3 w-3" />
          {replies.length} review
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStatusChange(note.status);
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${status.color}`}
            title="Klik untuk ganti status"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
            {status.label}
          </button>
          <span className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${priority.color}`}>
            {priority.label}
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Calendar className="h-3 w-3" />
          {formatDate(note.updated_at)}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-1 text-xs text-slate-300">
        <Clock className="h-3 w-3" />
        Dibuat {formatDate(note.created_at)}
      </div>
    </div>
  );
}

function EmptyState({ onNew, hasNotes }: { onNew: () => void; hasNotes: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <StickyNote className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-700">
        {hasNotes ? 'Tidak ada catatan yang cocok' : 'Belum ada catatan'}
      </h3>
      <p className="mt-1 max-w-xs text-sm text-slate-500">
        {hasNotes
          ? 'Coba ubah pencarian atau filter Anda.'
          : 'Mulai dengan membuat catatan pertama Anda.'}
      </p>
      {!hasNotes && (
        <button
          onClick={onNew}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Buat Catatan
        </button>
      )}
    </div>
  );
}

function EditorModal({
  note,
  replyTo,
  defaultCategory,
  onClose,
  onSave,
}: {
  note: Note | null;
  replyTo: Note | null;
  defaultCategory: Category;
  onClose: () => void;
  onSave: (input: NoteInput) => Promise<void>;
}) {
  const [title, setTitle] = useState(note?.title ?? (replyTo ? `Re: ${replyTo.title}` : ''));
  const [content, setContent] = useState(note?.content ?? '');
  const [category, setCategory] = useState<Category>(note?.category ?? (replyTo ? 'review' : defaultCategory));
  const [status, setStatus] = useState<Status>(note?.status ?? 'open');
  const [priority, setPriority] = useState<Priority>(note?.priority ?? 'medium');
  const [tagsInput, setTagsInput] = useState(note?.tags.join(', ') ?? '');
  const [items, setItems] = useState<NoteItem[]>(note?.items ?? []);
  const [newItemText, setNewItemText] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function addItem() {
    const text = newItemText.trim();
    if (!text) return;
    setItems((prev) => [...prev, { id: crypto.randomUUID(), text, done: false }]);
    setNewItemText('');
  }

  function toggleItem(id: string) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function updateItemText(id: string, text: string) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, text } : i)));
  }

  async function submit() {
    if (!title.trim()) {
      setErr('Judul wajib diisi');
      return;
    }
    try {
      setSaving(true);
      setErr(null);
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await onSave({
        title: title.trim(),
        content: content.trim(),
        category,
        status,
        priority,
        tags,
        items: category === 'adjust' ? items : null,
        parent_id: replyTo ? replyTo.id : (note?.parent_id ?? null),
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  }

  const isReply = !!replyTo;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold">
              {isReply ? 'Reply ke Review' : note ? 'Edit Catatan' : 'Catatan Baru'}
            </h2>
            {isReply && (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                <Link2 className="h-3 w-3" />
                Membalas: {replyTo.title}
              </p>
            )}
            {note && (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                <Calendar className="h-3 w-3" />
                Dibuat {formatFullDate(note.created_at)}
              </p>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Judul</label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul catatan…"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Kategori</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const CatIcon = ICONS[meta.icon];
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    disabled={isReply}
                    className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-xs font-medium transition ${
                      isActive
                        ? `${meta.borderColor} ${meta.bgColor} ${meta.color}`
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    } ${isReply ? 'cursor-not-allowed opacity-50' : ''}`}
                  >
                    <CatIcon className="h-4 w-4" />
                    {meta.label}
                  </button>
                );
              })}
            </div>
            {isReply && (
              <p className="mt-1.5 text-xs text-slate-400">
                Reply selalu masuk ke kategori Review.
              </p>
            )}
          </div>

          {category === 'adjust' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Checklist</label>
              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <button
                      onClick={() => toggleItem(item.id)}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                        item.done
                          ? 'border-amber-400 bg-amber-400 text-white'
                          : 'border-slate-300 hover:border-amber-400'
                      }`}
                    >
                      {item.done && <Check className="h-3 w-3" />}
                    </button>
                    <input
                      value={item.text}
                      onChange={(e) => updateItemText(item.id, e.target.value)}
                      className={`flex-1 rounded-md border border-slate-200 px-2 py-1.5 text-sm outline-none transition focus:border-slate-400 ${
                        item.done ? 'text-slate-400 line-through' : 'text-slate-700'
                      }`}
                    />
                    <button
                      onClick={() => removeItem(item.id)}
                      className="shrink-0 text-slate-300 hover:text-rose-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 shrink-0" />
                  <input
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addItem();
                      }
                    }}
                    placeholder="Tambah item…"
                    className="flex-1 rounded-md border border-slate-200 px-2 py-1.5 text-sm outline-none transition focus:border-slate-400"
                  />
                  <button
                    onClick={addItem}
                    className="shrink-0 rounded-md bg-slate-100 px-2 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Isi Catatan</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis catatan Anda di sini…"
              rows={6}
              className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm leading-relaxed outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Status</label>
              <div className="flex gap-1 rounded-lg border border-slate-200 p-1">
                {(['open', 'in_progress', 'done'] as Status[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                      status === s
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {STATUS_META[s].label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Prioritas</label>
              <div className="flex gap-1 rounded-lg border border-slate-200 p-1">
                {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPriority(p)}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                      priority === p
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {PRIORITY_META[p].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">
              Tag (pisahkan dengan koma)
            </label>
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="mis. urgent, kuartal-1, desain"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          {err && (
            <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
              <AlertCircle className="h-4 w-4" />
              {err}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            onClick={submit}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {note ? 'Simpan' : 'Buat'}
          </button>
        </div>
      </div>
    </div>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'baru saja';
  if (mins < 60) return `${mins}m lalu`;
  if (hrs < 24) return `${hrs}j lalu`;
  if (days < 7) return `${days}h lalu`;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatFullDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ShareView({ noteId, onBack }: { noteId: string; onBack: () => void }) {
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchNoteById(noteId)
      .then((data) => {
        if (!data) setError('Catatan tidak ditemukan');
        setNote(data);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Gagal memuat catatan'))
      .finally(() => setLoading(false));
  }, [noteId]);

  const shareUrl = `${window.location.origin}${window.location.pathname}#share=${noteId}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-7 w-7 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <AlertCircle className="h-10 w-10 text-slate-300" />
        <p className="mt-3 text-base font-semibold text-slate-700">
          {error ?? 'Catatan tidak ditemukan'}
        </p>
        <button
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
      </div>
    );
  }

  const meta = CATEGORY_META[note.category];
  const Icon = ICONS[meta.icon];
  const status = STATUS_META[note.status];
  const priority = PRIORITY_META[note.priority];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </button>
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {copied ? 'Tersalin!' : 'Salin Link'}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${meta.bgColor} ${meta.color}`}
            >
              <Icon className="h-3.5 w-3.5" />
              {meta.label}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${status.color}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
            <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${priority.color}`}>
              {priority.label}
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-bold leading-tight tracking-tight text-slate-900">
            {note.title}
          </h1>

          <div className="mt-3 flex flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Dibuat {formatFullDate(note.created_at)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Diperbarui {formatFullDate(note.updated_at)}
            </span>
          </div>

          {note.content && (
            <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 sm:text-base">
              {note.content}
            </div>
          )}

          {note.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
              {note.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                >
                  <TagIcon className="h-2.5 w-2.5" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
          <Share2 className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            readOnly
            value={shareUrl}
            onClick={(e) => e.currentTarget.select()}
            className="flex-1 bg-transparent text-xs text-slate-500 outline-none"
          />
          <button
            onClick={copyLink}
            className="shrink-0 rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200"
          >
            {copied ? 'Tersalin' : 'Salin'}
          </button>
        </div>
      </div>
    </div>
  );
}
