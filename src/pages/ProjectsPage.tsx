import { ArrowLeft, ArrowRight, ArrowUpRight, ClipboardCheck, Image as ImageIcon } from "lucide-react";
import { featured } from "../lib/data";
import { routeToHash } from "../lib/router";
import type { Lang } from "../lib/types";

interface ProjectsPageProps {
  lang: Lang;
  auditMode: boolean;
}

export function ProjectsPage({ lang, auditMode }: ProjectsPageProps) {
  return (
    <div className="page-enter">
      <header className="page-header">
        <div className="section-kicker">Selected Works</div>
        <h1 className="page-title">
          {lang === "zh" ? "代表项目" : "Selected Projects"}
        </h1>
        <p className="page-desc">
          {lang === "zh"
            ? "几组有代表性的研究与工程工作。未公开发表的论文仅保留概要说明。"
            : "Selected research and engineering work. Unpublished manuscripts are summarized at a high level only."}
        </p>
      </header>

      <div className="projects-list">
        {featured.map((work) => (
          <article key={work.id} className="project-row-card">
            <div className={`project-row-layout ${work.thumbnail || work.thumbnailVideo ? "has-thumb" : ""}`}>
              {(work.thumbnail || work.thumbnailVideo) && (
                <a
                  href={routeToHash({ page: "project", id: work.id })}
                  className="project-thumb-wrap"
                >
                  {work.thumbnailVideo ? (
                    <video
                      src={work.thumbnailVideo}
                      poster={work.thumbnail}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      className="project-thumb"
                    />
                  ) : (
                    <img
                      src={work.thumbnail}
                      alt={work.title[lang]}
                      className="project-thumb"
                      loading="lazy"
                    />
                  )}
                </a>
              )}
              <div className="project-row-main">
                <div className="featured-top">
                  <div className="featured-cat">
                    <span className="featured-index">{work.index}</span>
                    <span>{work.category[lang]}</span>
                  </div>
                  <span className="featured-status">{work.status[lang]}</span>
                </div>

                <a
                  href={routeToHash({ page: "project", id: work.id })}
                  className="project-title-link"
                >
                  <h2 className="featured-title">{work.title[lang]}</h2>
                </a>

                <p className="featured-summary">{work.summary[lang]}</p>

                <div className="featured-metrics">
                  {work.metrics.map((m, idx) => (
                    <span key={idx} className="metric-chip">
                      {m}
                    </span>
                  ))}
                </div>

                <div className="card-footer">
                  <div className="tag-row">
                    {work.tags.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <a
                    href={routeToHash({ page: "project", id: work.id })}
                    className="detail-cta"
                  >
                    <span>{lang === "zh" ? "查看详情" : "Read case study"}</span>
                    <ArrowRight size={14} />
                  </a>
                </div>

                {auditMode && work.todo && (
                  <div className="audit-note">
                    <ClipboardCheck size={14} />
                    <span>{work.todo}</span>
                  </div>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

interface ProjectDetailPageProps {
  id: string;
  lang: Lang;
  auditMode: boolean;
}

export function ProjectDetailPage({ id, lang, auditMode }: ProjectDetailPageProps) {
  const idx = featured.findIndex((w) => w.id === id);
  const work = idx >= 0 ? featured[idx] : featured[0];
  const prev = idx > 0 ? featured[idx - 1] : null;
  const next = idx >= 0 && idx < featured.length - 1 ? featured[idx + 1] : null;

  return (
    <div className="page-enter detail-container">
      <a href={routeToHash({ page: "projects" })} className="back-link">
        <ArrowLeft size={14} />
        <span>{lang === "zh" ? "返回代表作品" : "Back to Projects"}</span>
      </a>

      <header className="detail-header">
        <div className="featured-top">
          <div className="featured-cat">
            <span className="featured-index">{work.index}</span>
            <span>{work.category[lang]}</span>
          </div>
          <span className="featured-status">{work.status[lang]}</span>
        </div>

        <h1 className="detail-title">{work.title[lang]}</h1>
        <p className="detail-lead">{work.summary[lang]}</p>

        <div className="featured-metrics">
          {work.metrics.map((m, i) => (
            <span key={i} className="metric-chip">
              {m}
            </span>
          ))}
        </div>
      </header>

      {auditMode && !work.media?.length && work.todo && (
        <div className="media-slot-placeholder">
          <ImageIcon size={20} />
          <div>
            <div className="media-slot-title">
              {lang === "zh" ? "视觉展示位（待补实拍图 / 架构图 / 动图）" : "Media Slot (Pending Figures / Video / Photos)"}
            </div>
            <div className="media-slot-sub">{work.todo}</div>
          </div>
        </div>
      )}

      <section className="detail-section">
        <h2 className="detail-h2">
          {lang === "zh" ? "主要内容" : "Overview & Details"}
        </h2>
        <ul className="detail-highlights">
          {work.highlights.map((hl, i) => (
            <li key={i}>{hl[lang]}</li>
          ))}
        </ul>
      </section>

      {work.media && work.media.length > 0 && (
        <section className="detail-section">
          <h2 className="detail-h2">
            {lang === "zh" ? "实验演示与关键结果" : "Demos & Key Results"}
          </h2>
          <div className="media-gallery">
            {work.media.map((item, i) => (
              <figure key={i} className="media-figure">
                {item.type === "video" ? (
                  <video
                    src={item.src}
                    controls
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="media-asset"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={item.caption[lang]}
                    loading="lazy"
                    className="media-asset"
                  />
                )}
                <figcaption className="media-caption">
                  {item.caption[lang]}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="detail-footer-meta">
        <div className="tag-row">
          {work.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>

        {work.links.length > 0 && (
          <div className="link-row">
            {work.links.map((lk) => (
              <a
                key={lk.label}
                href={lk.href.startsWith("#") ? "#/papers" : lk.href}
                className="inline-link"
                target={lk.href.startsWith("http") ? "_blank" : undefined}
                rel={lk.href.startsWith("http") ? "noreferrer" : undefined}
              >
                <span>{lk.label}</span>
                <ArrowUpRight size={13} />
              </a>
            ))}
          </div>
        )}
      </section>

      <nav className="pager-nav">
        {prev ? (
          <a href={routeToHash({ page: "project", id: prev.id })} className="pager-link">
            <span className="pager-kicker">
              ← {lang === "zh" ? "上一项" : "Previous"}
            </span>
            <span className="pager-title">{prev.title[lang]}</span>
          </a>
        ) : (
          <div />
        )}
        {next && (
          <a
            href={routeToHash({ page: "project", id: next.id })}
            className="pager-link pager-next"
          >
            <span className="pager-kicker">
              {lang === "zh" ? "下一项" : "Next"} →
            </span>
            <span className="pager-title">{next.title[lang]}</span>
          </a>
        )}
      </nav>
    </div>
  );
}
