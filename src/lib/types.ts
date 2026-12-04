export type Lang = "zh" | "en";

export interface LocalizedText {
  zh: string;
  en: string;
}

export interface LinkItem {
  id?: string;
  label: string | LocalizedText;
  value?: string;
  href: string;
}

export interface MetaContent {
  name: LocalizedText;
  tagline: LocalizedText;
  subtitle: LocalizedText;
  status: LocalizedText;
  bio: {
    zh: string[];
    en: string[];
  };
  metrics: {
    value: string;
    label: LocalizedText;
    detail: LocalizedText;
  }[];
  avatar: string;
  links: {
    id: string;
    label: LocalizedText;
    value: string;
    href: string;
  }[];
}

export interface MediaItem {
  type: "image" | "video";
  src: string;
  caption: LocalizedText;
}

export interface FeaturedWork {
  id: string;
  index: string;
  category: LocalizedText;
  title: LocalizedText;
  status: LocalizedText;
  summary: LocalizedText;
  highlights: LocalizedText[];
  metrics: string[];
  tags: string[];
  links: { label: string; href: string }[];
  thumbnail?: string;
  thumbnailVideo?: string;
  media?: MediaItem[];
  todo?: string;
}

export interface StackItem {
  id: string;
  title: LocalizedText;
  period: string;
  summary: LocalizedText;
  tags: string[];
  links?: { label: string; href: string }[];
  todo?: string;
}

export interface StackLayer {
  id: string;
  code: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  items: StackItem[];
}

export interface TimelineItem {
  id: string;
  type: "education" | "industry";
  period: string;
  org: LocalizedText;
  role: LocalizedText;
  location: LocalizedText;
  summary: LocalizedText;
  todo?: string;
}

export interface ResearchNote {
  id: string;
  tag: LocalizedText;
  title: LocalizedText;
  body: LocalizedText;
}

export interface PublicationItem {
  id: string;
  status: "published" | "preprint";
  lead?: boolean;
  year: number;
  title: string;
  authors: string;
  venue: string;
  role?: string;
  highlight: LocalizedText;
  links: { label: string; href: string }[];
}

export interface HonorsContent {
  awards: {
    year: string;
    title: LocalizedText;
    todo?: string;
  }[];
  founding: {
    period: string;
    title: LocalizedText;
    detail: LocalizedText;
  }[];
}
