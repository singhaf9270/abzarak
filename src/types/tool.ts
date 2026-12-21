export type CategoryId =
  | 'text' | 'dev' | 'image' | 'pdf' | 'math'
  | 'datetime' | 'design' | 'convert' | 'study' | 'security';

export type ToolStatus = 'active' | 'disabled' | 'draft' | 'experimental';
export type ThemeMode = 'light' | 'dark' | 'system';

export type FieldType =
  | 'text' | 'textarea' | 'number' | 'select' | 'checkbox'
  | 'color' | 'range' | 'date' | 'file' | 'files';

export interface SelectOption { value: string; label: string; }

export interface ToolField {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  defaultValue?: string | number | boolean;
  required?: boolean;
  rows?: number;
  min?: number;
  max?: number;
  step?: number;
  accept?: string;
  options?: SelectOption[];
  helpText?: string;
  dir?: 'rtl' | 'ltr' | 'auto';
}

export interface StatItem { label: string; value: string | number; accent?: boolean; }
export interface TableOutput { headers: string[]; rows: (string | number)[][]; }
export interface DiffLine { type: 'same' | 'added' | 'removed'; text: string; lineNumber?: number; }
export interface DownloadableFile { blob: Blob; filename: string; label?: string; }

export interface ToolResult {
  kind: 'text' | 'code' | 'stats' | 'table' | 'diff' | 'image' | 'download' | 'palette' | 'composite';
  text?: string;
  codeLanguage?: string;
  stats?: StatItem[];
  table?: TableOutput;
  diff?: DiffLine[];
  imageUrl?: string;
  imageAlt?: string;
  colors?: { hex: string; rgb: string; label?: string }[];
  downloads?: DownloadableFile[];
  note?: string;
  copyText?: string;
}

export interface StorageAdapter {
  get<T>(key: string, fallback: T): Promise<T>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clearAll(): Promise<void>;
}

export interface ToolExecutionContext {
  signal: AbortSignal;
  onProgress: (percent: number, message?: string) => void;
  registerObjectUrl: (url: string) => string;
  storage: StorageAdapter;
}

export interface ToolMeta {
  id: string;
  faName: string;
  enName: string;
  description: string;
  category: CategoryId;
  icon: string;
  keywords: string[];
  status: ToolStatus;
  offlineSupported: boolean;
  requiresInternet?: boolean;
  heavyProcessing: boolean;
  popular?: boolean;
  recommended?: boolean;
  guide: string;
  limitations?: string;
  relatedIds?: string[];
}

export interface ToolImplementation {
  id: string;
  inputs?: ToolField[];
  executeLabel?: string;
  validate?: (values: Record<string, unknown>) => string | null;
  execute?: (values: Record<string, unknown>, ctx: ToolExecutionContext) => Promise<ToolResult> | ToolResult;
  mount?: (container: HTMLElement, ctx: ToolExecutionContext) => (() => void) | void;
}

export type FullTool = ToolMeta & ToolImplementation;

export interface CategoryMeta {
  id: CategoryId;
  faName: string;
  enName: string;
  description: string;
  icon: string;
  accent: string;
}

export interface UserPreferences {
  theme: ThemeMode;
  favorites: string[];
  recent: string[];
  sortBy: 'popular' | 'alpha' | 'category';
}
