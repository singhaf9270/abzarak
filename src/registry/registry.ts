import type { CategoryId, FullTool, ToolImplementation, ToolMeta } from '../types/tool';
import { TOOL_CATALOG } from './catalog';
import { AbzarakError } from '../errors/errorHandler';

type CategoryLoader = () => Promise<Record<string, ToolImplementation>>;

const CATEGORY_LOADERS: Record<CategoryId, CategoryLoader> = {
  text: () => import('../tools/text/index').then((m) => m.TEXT_TOOLS),
  dev: () => import('../tools/dev/index').then((m) => m.DEV_TOOLS),
  image: () => import('../tools/image/index').then((m) => m.IMAGE_TOOLS),
  pdf: () => import('../tools/pdf/index').then((m) => m.PDF_TOOLS),
  math: () => import('../tools/math/index').then((m) => m.MATH_TOOLS),
  datetime: () => import('../tools/datetime/index').then((m) => m.DATETIME_TOOLS),
  design: () => import('../tools/design/index').then((m) => m.DESIGN_TOOLS),
  convert: () => import('../tools/convert/index').then((m) => m.CONVERT_TOOLS),
  study: () => import('../tools/study/index').then((m) => m.STUDY_TOOLS),
  security: () => import('../tools/security/index').then((m) => m.SECURITY_TOOLS),
};

export class ToolRegistry {
  private metas = new Map<string, ToolMeta>();
  private loadedImpls = new Map<string, ToolImplementation>();
  private loadedCategories = new Set<CategoryId>();

  constructor(initialCatalog: ToolMeta[] = TOOL_CATALOG) {
    for (const meta of initialCatalog) this.registerMeta(meta);
  }

  registerMeta(meta: ToolMeta): void {
    if (!meta.id || !meta.faName || !meta.enName || !meta.category) {
      throw new AbzarakError('VALIDATION_ERROR', `مشخصات ابزار نامعتبر است: ${meta.id}`);
    }
    if (meta.requiresInternet && meta.offlineSupported) {
      throw new AbzarakError('VALIDATION_ERROR', `ابزار نیازمند اینترنت (${meta.id}) نمی‌تواند آفلاین ثبت شود.`);
    }
    this.metas.set(meta.id, meta);
  }

  registerTool(tool: FullTool): void {
    const { inputs, executeLabel, validate, execute, mount, ...meta } = tool;
    this.registerMeta(meta);
    this.loadedImpls.set(tool.id, { id: tool.id, inputs, executeLabel, validate, execute, mount });
  }

  getActiveTools(): ToolMeta[] {
    return Array.from(this.metas.values()).filter((t) => t.status === 'active');
  }

  getAllRegisteredTools(): ToolMeta[] { return Array.from(this.metas.values()); }
  getActiveCount(): number { return this.getActiveTools().length; }

  getById(id: string): ToolMeta | undefined {
    const meta = this.metas.get(id);
    return meta && meta.status === 'active' ? meta : undefined;
  }

  getByCategory(category: CategoryId): ToolMeta[] {
    return this.getActiveTools().filter((t) => t.category === category);
  }

  getPopular(limit = 12): ToolMeta[] {
    return this.getActiveTools().filter((t) => t.popular).slice(0, limit);
  }

  getRecommended(limit = 8): ToolMeta[] {
    return this.getActiveTools().filter((t) => t.recommended).slice(0, limit);
  }

  getRelated(tool: ToolMeta, limit = 4): ToolMeta[] {
    const result: ToolMeta[] = [];
    if (tool.relatedIds) {
      for (const rid of tool.relatedIds) {
        const found = this.getById(rid);
        if (found && found.id !== tool.id) result.push(found);
      }
    }
    if (result.length < limit) {
      for (const c of this.getByCategory(tool.category)) {
        if (c.id !== tool.id && !result.some((r) => r.id === c.id)) {
          result.push(c);
          if (result.length >= limit) break;
        }
      }
    }
    return result.slice(0, limit);
  }

  async loadTool(id: string): Promise<FullTool> {
    const meta = this.getById(id);
    if (!meta) throw new AbzarakError('TOOL_NOT_FOUND', 'ابزار مورد نظر یافت نشد یا فعال نیست.');

    let impl = this.loadedImpls.get(id);
    if (!impl && !this.loadedCategories.has(meta.category)) {
      const map = await CATEGORY_LOADERS[meta.category]();
      for (const [k, v] of Object.entries(map)) this.loadedImpls.set(k, v);
      this.loadedCategories.add(meta.category);
      impl = this.loadedImpls.get(id);
    }
    if (!impl) throw new AbzarakError('TOOL_NOT_FOUND', `ماژول اجرایی ابزار «${meta.faName}» بارگذاری نشد.`);
    return { ...meta, ...impl };
  }
}
