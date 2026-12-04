import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { publications } from "../lib/data";
import type { Lang, PublicationItem } from "../lib/types";

interface PapersPageProps {
  lang: Lang;
}

type PubFilter = "all" | "lead" | "published" | "preprint";

function renderAuthors(authors: string) {
  const parts = authors.split(/(Zi Yin)/g);
  return parts.map((part, idx) =>
    part === "Zi Yin" ? <strong key={idx}>{part}</strong> : <span key={idx}>{part}</span>
  );
}

function PubRow({ pub, lang }: { pub: PublicationItem; lang: Lang }) {
  return (
    <article className="pub-row">
      <div className="pub-meta">
        <span className="pub-venue">{pub.venue}</span>
        <span className="pub-badge">
          {pub.status === "published"
            ? lang === "zh"
              ? "已发表"
              : "Published"
            : lang === "zh"
              ? "预印本 / 在投 / 整理中"
              : "Preprint / Review / In Prep"}
        </span>
        {pub.role && <span className="pub-role">{pub.role}</span>}
      </div>
      <h3 className="pub-title">{pub.title}</h3>
      <div className="pub-authors">{renderAuthors(pub.authors)}</div>
      <div className="pub-highlight">{pub.highlight[lang]}</div>
      {pub.links.length > 0 && (
        <div className="link-row">
          {pub.links.map((lk) => {
            const isExternal = lk.href.startsWith("http");
            return (
              <a
                key={lk.label}
                href={lk.href}
                className="inline-link"
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noreferrer" : undefined}
              >
                <span>{lk.label}</span>
                <ArrowUpRight size={13} />
              </a>
            );
          })}
        </div>
      )}
    </article>
  );
}

export default function PapersPage({ lang }: PapersPageProps) {
  const [pubFilter, setPubFilter] = useState<PubFilter>("all");

  const leadCount = useMemo(
    () => publications.filter((p) => p.lead).length,
    []
  );
  const publishedCount = useMemo(
    () => publications.filter((p) => p.status === "published").length,
    []
  );
  const preprintCount = useMemo(
    () => publications.filter((p) => p.status === "preprint").length,
    []
  );

  const filteredPubs = useMemo(() => {
    switch (pubFilter) {
      case "lead":
        return publications.filter((p) => p.lead);
      case "published":
        return publications.filter((p) => p.status === "published");
      case "preprint":
        return publications.filter((p) => p.status === "preprint");
      default:
        return publications;
    }
  }, [pubFilter]);

  const leadPubs = useMemo(
    () => publications.filter((p) => p.lead),
    []
  );
  const collabPubs = useMemo(
    () => publications.filter((p) => !p.lead),
    []
  );

  return (
    <div className="page-enter">
      <header className="page-header page-header-split">
        <div>
          <div className="section-kicker">Publications & Preprints</div>
          <h1 className="page-title">
            {lang === "zh" ? "论文与研究成果" : "Publications & Research"}
          </h1>
          <p className="page-desc">
            {lang === "zh"
              ? "区分本人主导 / 第一作者工作（含博士学位论文核心）与跨学科合作论文。"
              : "Organized into lead / first-author work (including doctoral dissertation core) and collaborative publications."}
          </p>
        </div>

        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${pubFilter === "all" ? "active" : ""}`}
            onClick={() => setPubFilter("all")}
          >
            {lang === "zh" ? "分组全部" : "Grouped All"} ({publications.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${pubFilter === "lead" ? "active" : ""}`}
            onClick={() => setPubFilter("lead")}
          >
            {lang === "zh" ? "一作 / 主导" : "First / Lead"} ({leadCount})
          </button>
          <button
            type="button"
            className={`filter-pill ${pubFilter === "published" ? "active" : ""}`}
            onClick={() => setPubFilter("published")}
          >
            {lang === "zh" ? "已发表" : "Published"} ({publishedCount})
          </button>
          <button
            type="button"
            className={`filter-pill ${pubFilter === "preprint" ? "active" : ""}`}
            onClick={() => setPubFilter("preprint")}
          >
            {lang === "zh" ? "预印本 / 在投" : "Preprints"} ({preprintCount})
          </button>
        </div>
      </header>

      {pubFilter === "all" ? (
        <>
          <section className="about-block">
            <h2 className="sub-heading">
              {lang === "zh"
                ? "主导与第一作者工作（含博士论文核心）"
                : "Lead & First-Author Work (Incl. Ph.D. Dissertation)"}
            </h2>
            <div className="pub-list">
              {leadPubs.map((pub) => (
                <PubRow key={pub.id} pub={pub} lang={lang} />
              ))}
            </div>
          </section>

          <section className="about-block">
            <h2 className="sub-heading">
              {lang === "zh" ? "跨学科合作论文" : "Collaborative Publications"}
            </h2>
            <div className="pub-list">
              {collabPubs.map((pub) => (
                <PubRow key={pub.id} pub={pub} lang={lang} />
              ))}
            </div>
          </section>
        </>
      ) : (
        <div className="pub-list">
          {filteredPubs.map((pub) => (
            <PubRow key={pub.id} pub={pub} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
