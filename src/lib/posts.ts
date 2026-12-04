import yaml from "js-yaml";
import { marked } from "marked";

export interface PostItem {
  slug: string;
  title: string;
  titleEn: string;
  date: string;
  category: string;
  categoryEn: string;
  tags: string[];
  tagsEn: string[];
  summary: string;
  summaryEn: string;
  originalUrl?: string;
  readingMinutes: number;
  readingMinutesEn: number;
  html: string;
  htmlEn?: string;
  hasEnglishTranslation: boolean;
  translatedBy?: string;
  rawMarkdown: string;
}

interface Frontmatter {
  slug?: string;
  title?: string;
  title_en?: string;
  date?: string | Date;
  category?: string;
  category_en?: string;
  tags?: string[] | string;
  tags_en?: string[] | string;
  summary?: string;
  summary_en?: string;
  original_url?: string;
  original_lang?: string;
  translated_by?: string;
}

const rawZhModules = import.meta.glob("../../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const rawEnModules = import.meta.glob("../../content/posts-en/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function splitFrontmatter(raw: string): { fm: Frontmatter; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { fm: {}, body: raw.trim() };
  }
  return {
    fm: (yaml.load(match[1]) as Frontmatter) ?? {},
    body: match[2].trim(),
  };
}

function normalizeTags(val?: string[] | string): string[] {
  if (Array.isArray(val)) return val.map(String);
  if (val) return [String(val)];
  return [];
}

const enBySlug = new Map<
  string,
  { fm: Frontmatter; html: string; readingMinutes: number }
>();

for (const [filePath, raw] of Object.entries(rawEnModules)) {
  const { fm, body } = splitFrontmatter(raw);
  const fallbackSlug = filePath.split("/").pop()?.replace(/\.md$/, "") ?? "post";
  const slug = fm.slug ?? fallbackSlug;
  const wordCount = body.split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(2, Math.round(wordCount / 220));
  const html = marked.parse(body, { gfm: true, breaks: false }) as string;
  enBySlug.set(slug, { fm, html, readingMinutes });
}

function parsePost(filePath: string, raw: string): PostItem {
  const { fm, body } = splitFrontmatter(raw);
  const fallbackSlug = filePath.split("/").pop()?.replace(/\.md$/, "") ?? "post";
  const slug = fm.slug ?? fallbackSlug;
  const dateStr =
    fm.date instanceof Date
      ? fm.date.toISOString().slice(0, 10)
      : String(fm.date ?? "").slice(0, 10);

  const tags = normalizeTags(fm.tags);
  const charCount = body.replace(/\s+/g, "").length;
  const readingMinutes = Math.max(2, Math.round(charCount / 420));
  const html = marked.parse(body, { gfm: true, breaks: false }) as string;

  const en = enBySlug.get(slug);
  const tagsEn = en ? normalizeTags(en.fm.tags) : normalizeTags(fm.tags_en);

  return {
    slug,
    title: fm.title ?? fallbackSlug,
    titleEn: en?.fm.title ?? fm.title_en ?? fm.title ?? fallbackSlug,
    date: dateStr,
    category: fm.category ?? "随笔",
    categoryEn: en?.fm.category ?? fm.category_en ?? "Essay",
    tags,
    tagsEn: tagsEn.length > 0 ? tagsEn : tags,
    summary: fm.summary ?? "",
    summaryEn: en?.fm.summary ?? fm.summary_en ?? fm.summary ?? "",
    originalUrl: fm.original_url ?? en?.fm.original_url,
    readingMinutes,
    readingMinutesEn: en?.readingMinutes ?? readingMinutes,
    html,
    htmlEn: en?.html,
    hasEnglishTranslation: Boolean(en),
    translatedBy: en?.fm.translated_by,
    rawMarkdown: body,
  };
}

export const posts: PostItem[] = Object.entries(rawZhModules)
  .map(([filePath, raw]) => parsePost(filePath, raw))
  .sort((a, b) => b.date.localeCompare(a.date));
