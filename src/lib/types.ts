export type Category = 'adjust' | 'notes' | 'review' | 'report';
export type Status = 'open' | 'in_progress' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface NoteItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: Category;
  status: Status;
  priority: Priority;
  tags: string[];
  items: NoteItem[] | null;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteInput {
  title: string;
  content: string;
  category: Category;
  status: Status;
  priority: Priority;
  tags: string[];
  items?: NoteItem[] | null;
  parent_id?: string | null;
}

export const CATEGORIES: Category[] = ['adjust', 'notes', 'review', 'report'];

export const CATEGORY_META: Record<
  Category,
  { label: string; color: string; bgColor: string; borderColor: string; icon: string; description: string }
> = {
  adjust: {
    label: 'Adjust',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    icon: 'SlidersHorizontal',
    description: 'Perubahan, penyesuaian & peningkatan',
  },
  notes: {
    label: 'Notes',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    icon: 'StickyNote',
    description: 'Catatan umum',
  },
  review: {
    label: 'Review',
    color: 'text-violet-700',
    bgColor: 'bg-violet-50',
    borderColor: 'border-violet-200',
    icon: 'Eye',
    description: 'Tinjauan & evaluasi',
  },
  report: {
    label: 'Report',
    color: 'text-rose-700',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    icon: 'FileText',
    description: 'Laporan & dokumen',
  },
};

export const STATUS_META: Record<Status, { label: string; color: string; dot: string }> = {
  open: { label: 'Open', color: 'text-gray-600 bg-gray-100', dot: 'bg-gray-400' },
  in_progress: { label: 'In Progress', color: 'text-blue-600 bg-blue-50', dot: 'bg-blue-500' },
  done: { label: 'Done', color: 'text-emerald-600 bg-emerald-50', dot: 'bg-emerald-500' },
};

export const PRIORITY_META: Record<Priority, { label: string; color: string }> = {
  low: { label: 'Low', color: 'text-gray-600 bg-gray-100' },
  medium: { label: 'Medium', color: 'text-amber-600 bg-amber-50' },
  high: { label: 'High', color: 'text-rose-600 bg-rose-50' },
};

// ─── Feature Logs (Rekapan) ──────────────────────────────────────

export type FeatureCategory = 'new_feature' | 'enhancement' | 'adjust' | 'bugfix';
export type FeatureStatus = 'planned' | 'in_progress' | 'done' | 'on_hold';

export interface FeatureLog {
  id: string;
  no: number;
  feature_name: string;
  description: string | null;
  module: string | null;
  category: FeatureCategory;
  status: FeatureStatus;
  screenshot_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface FeatureLogInput {
  feature_name: string;
  description?: string | null;
  module?: string | null;
  category: FeatureCategory;
  status: FeatureStatus;
  screenshot_url?: string | null;
  notes?: string | null;
}

export const FEATURE_CATEGORIES: FeatureCategory[] = ['new_feature', 'enhancement', 'adjust', 'bugfix'];

export const FEATURE_CATEGORY_META: Record<
  FeatureCategory,
  { label: string; color: string; bgColor: string; dot: string }
> = {
  new_feature: {
    label: 'Fitur Baru',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    dot: 'bg-blue-500',
  },
  enhancement: {
    label: 'Enhancement',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50',
    dot: 'bg-amber-500',
  },
  adjust: {
    label: 'Adjust',
    color: 'text-violet-700',
    bgColor: 'bg-violet-50',
    dot: 'bg-violet-500',
  },
  bugfix: {
    label: 'Bug Fix',
    color: 'text-rose-700',
    bgColor: 'bg-rose-50',
    dot: 'bg-rose-500',
  },
};

export const FEATURE_STATUSES: FeatureStatus[] = ['planned', 'in_progress', 'done', 'on_hold'];

export const FEATURE_STATUS_META: Record<
  FeatureStatus,
  { label: string; color: string; dot: string }
> = {
  planned: {
    label: 'Planned',
    color: 'text-gray-600 bg-gray-100',
    dot: 'bg-gray-400',
  },
  in_progress: {
    label: 'In Progress',
    color: 'text-blue-600 bg-blue-50',
    dot: 'bg-blue-500',
  },
  done: {
    label: 'Done',
    color: 'text-emerald-600 bg-emerald-50',
    dot: 'bg-emerald-500',
  },
  on_hold: {
    label: 'On Hold',
    color: 'text-amber-600 bg-amber-50',
    dot: 'bg-amber-500',
  },
};

// ─── Team Notes ───────────────────────────────────────────────────

export interface TeamNoteItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TeamNote {
  id: string;
  title: string;
  content: string;
  category: Category;
  status: Status;
  priority: Priority;
  tags: string[];
  items: TeamNoteItem[] | null;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeamNoteInput {
  title: string;
  content: string;
  category: Category;
  status: Status;
  priority: Priority;
  tags: string[];
  items?: TeamNoteItem[] | null;
  parent_id?: string | null;
}
