import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  X,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Upload,
  ArrowLeft,
  Download,
  Calendar,
  Pencil,
  Filter,
  ClipboardList,
  AppWindow,
  StickyNote,
  CheckCircle2,
  Clock,
  PauseCircle,
} from 'lucide-react';
import {
  fetchFeatureLogs,
  createFeatureLog,
  updateFeatureLog,
  deleteFeatureLog,
  uploadScreenshot,
  removeScreenshot,
} from '@/lib/api';
import {
  FEATURE_CATEGORIES,
  FEATURE_CATEGORY_META,
  FEATURE_STATUSES,
  FEATURE_STATUS_META,
  type FeatureCategory,
  type FeatureLog,
  type FeatureLogInput,
  type FeatureStatus,
} from '@/lib/types';

const CATEGORY_ICONS: Record<FeatureCategory, React.ComponentType<{ className?: string }>> = {
  new_feature: AppWindow,
  enhancement: ArrowLeft,
  adjust: StickyNote,
  bugfix: AlertCircle,
};

const STATUS_ICONS: Record<FeatureStatus, React.ComponentType<{ className?: string }>> = {
  planned: Clock,
  in_progress: Loader2,
  done: CheckCircle2,
  on_hold: PauseCircle,
};

export default function RekapanView({ onBack }: { onBack: () => void }) {
  const [logs, setLogs] = useState<FeatureLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FeatureStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<FeatureCategory | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FeatureLog | null>(null);
  const [detailLog, setDetailLog] = useState<FeatureLog | null>(null);

  useEffect(() => {
    loadLogs();
  }, []);

  async function loadLogs() {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchFeatureLogs();
      setLogs(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat rekapan');
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      if (statusFilter !== 'all' && log.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && log.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const inName = log.feature_name.toLowerCase().includes(q);
        const inDesc = log.description?.toLowerCase().includes(q) ?? false;
        const inModule = log.module?.toLowerCase().includes(q) ?? false;
        if (!inName && !inDesc && !inModule) return false;
      }
      return true;
    });
  }, [logs, statusFilter, categoryFilter, search]);

  const stats = useMemo(() => {
    const total = logs.length;
    const byStatus: Record<FeatureStatus, number> = {
      planned: 0,
      in_progress: 0,
      done: 0,
      on_hold: 0,
    };
    for (const log of logs) byStatus[log.status]++;
    return { total, ...byStatus };
  }, [logs]);

  function openNew() {
    setEditing(null);
    setShowForm(true);
  }

  function openEdit(log: FeatureLog) {
    setEditing(log);
    setShowForm(true);
  }

  async function handleSave(input: FeatureLogInput) {
    if (editing) {
      const updated = await updateFeatureLog(editing.id, input);
      setLogs((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    } else {
      const created = await createFeatureLog(input);
      setLogs((prev) => [...prev, created]);
    }
    setShowForm(false);
    setEditing(null);
  }

  async function handleDelete(log: FeatureLog) {
    if (!confirm(`Hapus "${log.feature_name}"?`)) return;
    try {
      await deleteFeatureLog(log.id);
      if (log.screenshot_url) await removeScreenshot(log.screenshot_url);
      setLogs((prev) => prev.filter((l) => l.id !== log.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menghapus');
    }
  }

  async function handleQuickStatus(log: FeatureLog, status: FeatureStatus) {
    try {
      const updated = await updateFeatureLog(log.id, { status });
      setLogs((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengubah status');
    }
  }

  function exportExcel() {
    const escapeHtml = (s: string | null) => {
      if (s == null) return '';
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    };

    const statusColor: Record<FeatureStatus, string> = {
      planned: '#6B7280',
      in_progress: '#2563EB',
      done: '#059669',
      on_hold: '#D97706',
    };

    const categoryColor: Record<FeatureCategory, string> = {
      new_feature: '#2563EB',
      enhancement: '#D97706',
      adjust: '#7C3AED',
      bugfix: '#E11D48',
    };

    const hs = 'background:#1E293B;color:#FFFFFF;font-weight:bold;text-align:left;font-size:11px;font-family:Calibri,sans-serif;';
    const cs = 'border:1px solid #CBD5E1;padding:6px 10px;font-size:11px;font-family:Calibri,sans-serif;';

    const rowsHtml = filtered
      .map((log) => {
        const bg = log.no % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
        return `<tr style="background:${bg};">
          <td style="${cs}text-align:center;color:#94A3B8;">${log.no}</td>
          <td style="${cs}font-weight:600;color:#0F172A;">${escapeHtml(log.feature_name)}</td>
          <td style="${cs}color:#475569;">${escapeHtml(log.module ?? '-')}</td>
          <td style="${cs}color:${categoryColor[log.category]};font-weight:600;">${FEATURE_CATEGORY_META[log.category].label}</td>
          <td style="${cs}color:${statusColor[log.status]};font-weight:600;">${FEATURE_STATUS_META[log.status].label}</td>
          <td style="${cs}color:#475569;">${escapeHtml(log.description ?? '-')}</td>
          <td style="${cs}color:#475569;">${escapeHtml(log.notes ?? '-')}</td>
          <td style="${cs}white-space:nowrap;color:#94A3B8;">${formatFullDate(log.created_at)}</td>
          <td style="${cs}white-space:nowrap;color:#94A3B8;">${formatFullDate(log.updated_at)}</td>
        </tr>`;
      })
      .join('');

    const html =
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="UTF-8"></head><body>' +
      '<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;">' +
      '<thead><tr>' +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">No</th>` +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">Nama Fitur</th>` +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">Modul/Portal</th>` +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">Kategori</th>` +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">Status</th>` +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">Deskripsi</th>` +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">Catatan</th>` +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">Dibuat</th>` +
      `<th style="${hs}border:1px solid #1E293B;padding:8px 10px;">Diperbarui</th>` +
      '</tr></thead><tbody>' +
      rowsHtml +
      '</tbody></table></body></html>';

    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekapan-fitur-${new Date().toISOString().slice(0, 10)}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (detailLog) {
    return (
      <DetailView
        log={detailLog}
        onBack={() => setDetailLog(null)}
        onEdit={() => {
          setDetailLog(null);
          openEdit(detailLog);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between gap-2 sm:h-16">
            <div className="flex min-w-0 items-center gap-2">
              <button
                onClick={onBack}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 active:scale-[0.98] sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                Catatan
              </button>
              <div className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white sm:h-9 sm:w-9 sm:rounded-xl">
                  <ClipboardList className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-sm font-semibold leading-tight tracking-tight sm:text-base lg:text-lg">
                    Rekapan Adjust & Enhancement
                  </h1>
                  <p className="hidden text-xs text-slate-500 sm:block">Catatan fitur yang sudah dikerjakan</p>
                </div>
              </div>
            </div>
            <button
              onClick={openNew}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 active:scale-[0.98] sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FEATURE_STATUSES.map((s) => {
            const meta = FEATURE_STATUS_META[s];
            const Icon = STATUS_ICONS[s];
            const count = stats[s];
            return (
              <div
                key={s}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center gap-2">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${meta.color}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-2xl font-bold leading-none text-slate-900">{count}</p>
                    <p className="mt-1 text-xs text-slate-500">{meta.label}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Toolbar */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama fitur, deskripsi, modul…"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
              <Filter className="ml-1 mr-0.5 h-3.5 w-3.5 text-slate-400" />
              {(['all', ...FEATURE_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCategoryFilter(c)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    categoryFilter === c
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {c === 'all' ? 'Semua' : FEATURE_CATEGORY_META[c].label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
              {(['all', ...FEATURE_STATUSES] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    statusFilter === s
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {s === 'all' ? 'Semua Status' : FEATURE_STATUS_META[s].label}
                </button>
              ))}
            </div>
            <button
              onClick={exportExcel}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Export Excel
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="flex-1 text-sm">{error}</div>
            <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-600">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <ClipboardList className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-700">
              {logs.length > 0 ? 'Tidak ada yang cocok' : 'Belum ada rekapan'}
            </h3>
            <p className="mt-1 max-w-xs text-sm text-slate-500">
              {logs.length > 0
                ? 'Coba ubah pencarian atau filter Anda.'
                : 'Mulai dengan menambahkan fitur pertama.'}
            </p>
            {logs.length === 0 && (
              <button
                onClick={openNew}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Tambah Fitur
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white lg:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="px-4 py-3">No</th>
                    <th className="px-4 py-3">Nama Fitur</th>
                    <th className="px-4 py-3">Modul/Portal</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Ditambahkan</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((log) => {
                    const catMeta = FEATURE_CATEGORY_META[log.category];
                    const stMeta = FEATURE_STATUS_META[log.status];
                    const CatIcon = CATEGORY_ICONS[log.category];
                    return (
                      <tr
                        key={log.id}
                        onClick={() => setDetailLog(log)}
                        className="cursor-pointer transition hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-medium text-slate-400">#{log.no}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {log.screenshot_url && (
                              <img
                                src={log.screenshot_url}
                                alt=""
                                className="h-8 w-8 shrink-0 rounded-md object-cover"
                              />
                            )}
                            <div>
                              <p className="font-medium text-slate-900">{log.feature_name}</p>
                              {log.description && (
                                <p className="mt-0.5 max-w-xs truncate text-xs text-slate-400">
                                  {log.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{log.module ?? '-'}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${catMeta.bgColor} ${catMeta.color}`}
                          >
                            <CatIcon className="h-3 w-3" />
                            {catMeta.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const idx = FEATURE_STATUSES.indexOf(log.status);
                              handleQuickStatus(log, FEATURE_STATUSES[(idx + 1) % FEATURE_STATUSES.length]);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium transition ${stMeta.color}`}
                            title="Klik untuk ganti status"
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${stMeta.dot}`} />
                            {stMeta.label}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          {formatDate(log.created_at)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEdit(log);
                              }}
                              className="text-slate-300 hover:text-slate-600"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(log);
                              }}
                              className="text-slate-300 hover:text-rose-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 lg:hidden">
              {filtered.map((log) => {
                const catMeta = FEATURE_CATEGORY_META[log.category];
                const stMeta = FEATURE_STATUS_META[log.status];
                const CatIcon = CATEGORY_ICONS[log.category];
                return (
                  <div
                    key={log.id}
                    onClick={() => setDetailLog(log)}
                    className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-400">#{log.no}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${catMeta.bgColor} ${catMeta.color}`}
                        >
                          <CatIcon className="h-3 w-3" />
                          {catMeta.label}
                        </span>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${stMeta.color}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${stMeta.dot}`} />
                        {stMeta.label}
                      </span>
                    </div>
                    <h3 className="mt-2 font-semibold leading-snug text-slate-900">{log.feature_name}</h3>
                    {log.description && (
                      <p className="mt-1 text-sm text-slate-500 line-clamp-2">{log.description}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
                      <span>{log.module ?? '-'}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(log.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {showForm && (
        <FeatureFormModal
          log={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

// ─── Form Modal ──────────────────────────────────────────────────

function FeatureFormModal({
  log,
  onClose,
  onSave,
}: {
  log: FeatureLog | null;
  onClose: () => void;
  onSave: (input: FeatureLogInput) => Promise<void>;
}) {
  const [featureName, setFeatureName] = useState(log?.feature_name ?? '');
  const [description, setDescription] = useState(log?.description ?? '');
  const [module, setModule] = useState(log?.module ?? '');
  const [category, setCategory] = useState<FeatureCategory>(log?.category ?? 'enhancement');
  const [status, setStatus] = useState<FeatureStatus>(log?.status ?? 'planned');
  const [notes, setNotes] = useState(log?.notes ?? '');
  const [screenshotUrl, setScreenshotUrl] = useState(log?.screenshot_url ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleUpload(file: File) {
    try {
      setUploading(true);
      setErr(null);
      if (screenshotUrl) await removeScreenshot(screenshotUrl);
      const url = await uploadScreenshot(file);
      setScreenshotUrl(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Gagal upload gambar');
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveScreenshot() {
    if (!screenshotUrl) return;
    try {
      await removeScreenshot(screenshotUrl);
      setScreenshotUrl(null);
    } catch {
      // ignore
    }
  }

  async function submit() {
    if (!featureName.trim()) {
      setErr('Nama fitur wajib diisi');
      return;
    }
    try {
      setSaving(true);
      setErr(null);
      await onSave({
        feature_name: featureName.trim(),
        description: description.trim() || null,
        module: module.trim() || null,
        category,
        status,
        notes: notes.trim() || null,
        screenshot_url: screenshotUrl,
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold">
              {log ? 'Edit Fitur' : 'Tambah Fitur'}
            </h2>
            {log && (
              <p className="mt-0.5 text-xs text-slate-400">#{log.no}</p>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {/* Feature name */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Nama Fitur</label>
            <input
              autoFocus
              value={featureName}
              onChange={(e) => setFeatureName(e.target.value)}
              placeholder="mis. Tambah export PDF di modul laporan"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Deskripsi</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan fitur ini…"
              rows={3}
              className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm leading-relaxed outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          {/* Module */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Modul/Portal</label>
            <input
              value={module}
              onChange={(e) => setModule(e.target.value)}
              placeholder="mis. CRM, Finance, Mobile App"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Kategori</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FEATURE_CATEGORIES.map((cat) => {
                const meta = FEATURE_CATEGORY_META[cat];
                const Icon = CATEGORY_ICONS[cat];
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-xs font-medium transition ${
                      isActive
                        ? `${meta.bgColor} ${meta.color} border-current`
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Status</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FEATURE_STATUSES.map((s) => {
                const meta = FEATURE_STATUS_META[s];
                const Icon = STATUS_ICONS[s];
                const isActive = status === s;
                return (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-xs font-medium transition ${
                      isActive
                        ? `${meta.color} border-current`
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Screenshot */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Screenshot/Foto</label>
            {screenshotUrl ? (
              <div className="relative inline-block">
                <img
                  src={screenshotUrl}
                  alt="Screenshot"
                  className="max-h-48 rounded-lg border border-slate-200 object-contain"
                />
                <button
                  onClick={handleRemoveScreenshot}
                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white shadow-md transition hover:bg-rose-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center transition hover:border-slate-300 hover:bg-slate-100">
                {uploading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                ) : (
                  <>
                    <Upload className="h-6 w-6 text-slate-400" />
                    <p className="mt-2 text-xs text-slate-500">
                      Klik untuk upload gambar
                    </p>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(file);
                  }}
                />
              </label>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Notes (opsional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan tambahan…"
              rows={2}
              className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm leading-relaxed outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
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
            {log ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Detail View ─────────────────────────────────────────────────

function DetailView({
  log,
  onBack,
  onEdit,
}: {
  log: FeatureLog;
  onBack: () => void;
  onEdit: () => void;
}) {
  const catMeta = FEATURE_CATEGORY_META[log.category];
  const stMeta = FEATURE_STATUS_META[log.status];
  const CatIcon = CATEGORY_ICONS[log.category];
  const StIcon = STATUS_ICONS[log.status];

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
              onClick={onEdit}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.98]"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-slate-400">#{log.no}</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${catMeta.bgColor} ${catMeta.color}`}
            >
              <CatIcon className="h-3.5 w-3.5" />
              {catMeta.label}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${stMeta.color}`}
            >
              <StIcon className="h-3.5 w-3.5" />
              {stMeta.label}
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-bold leading-tight tracking-tight text-slate-900">
            {log.feature_name}
          </h1>

          <div className="mt-3 flex flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Ditambahkan {formatFullDate(log.created_at)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Diperbarui {formatFullDate(log.updated_at)}
            </span>
          </div>

          {log.module && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Modul/Portal</p>
              <p className="mt-1 text-sm text-slate-700">{log.module}</p>
            </div>
          )}

          {log.description && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Deskripsi</p>
              <div className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 sm:text-base">
                {log.description}
              </div>
            </div>
          )}

          {log.screenshot_url && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Screenshot</p>
              <img
                src={log.screenshot_url}
                alt="Screenshot"
                className="w-full rounded-xl border border-slate-200"
              />
            </div>
          )}

          {log.notes && (
            <div className="mt-6 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Notes</p>
              <div className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {log.notes}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────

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
