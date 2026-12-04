import metaRaw from "../../content/meta.yaml";
import featuredRaw from "../../content/featured.yaml";
import stackRaw from "../../content/stack.yaml";
import timelineRaw from "../../content/timeline.yaml";
import notesRaw from "../../content/notes.yaml";
import publicationsRaw from "../../content/publications.yaml";
import honorsRaw from "../../content/honors.yaml";

import type {
  FeaturedWork,
  HonorsContent,
  MetaContent,
  PublicationItem,
  ResearchNote,
  StackLayer,
  TimelineItem,
} from "./types";

export const meta = metaRaw as MetaContent;
export const featured = featuredRaw as FeaturedWork[];
export const stack = stackRaw as StackLayer[];
export const timeline = timelineRaw as TimelineItem[];
export const notes = notesRaw as ResearchNote[];
export const publications = publicationsRaw as PublicationItem[];
export const honors = honorsRaw as HonorsContent;
