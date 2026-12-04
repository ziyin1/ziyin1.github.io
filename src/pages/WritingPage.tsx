import { ArrowLeft, ArrowUpRight, ClipboardCheck, FileText, Languages } from "lucide-react";
import { notes } from "../lib/data";
import { posts } from "../lib/posts";
import { routeToHash } from "../lib/router";
import type { Lang } from "../lib/types";

interface WritingPageProps {
  lang: Lang;
  auditMode: boolean;
}

export function WritingPage({ lang, auditMode }: WritingPageProps) {
  return (
    <div className="page-enter">
      <header className="page-header">
        <div className="section-kicker">Writing & Research Taste</div>
        <h1 className="page-title">
          {lang === "zh" ? "文章与思考" : "Writing & Notes"}
        </h1>
        <p className="page-desc">
          {lang === "zh"
            ? "收录长文随笔（保留原始发布日期与当时视角）以及持续追问的几个核心研究问题。"
            : "Long-form essays (originally written in Chinese; English versions are LLM-translated) alongside core research notes."}
        </p>
      </header>

      <section className="writing-block">
        <h2 className="sub-heading">
          {lang === "zh" ? "长文随笔" : "Essays"}
        </h2>

        <div className="essays-list">
          {posts.map((post) => {
            const displayTags = lang === "zh" ? post.tags : post.tagsEn;
            const displayMinutes =
              lang === "zh" ? post.readingMinutes : post.readingMinutesEn;
            return (
              <a
                key={post.slug}
                href={routeToHash({ page: "essay", slug: post.slug })}
                className="essay-card"
              >
                <div className="essay-date-col">
                  <span className="essay-date">{post.date}</span>
                  <span className="essay-readtime">
                    {displayMinutes} {lang === "zh" ? "分钟阅读" : "min read"}
                  </span>
                </div>

                <div>
                  <h3 className="essay-title">
                    {lang === "zh" ? post.title : post.titleEn}
                  </h3>
                  <p className="essay-summary">
                    {lang === "zh" ? post.summary : post.summaryEn}
                  </p>
                  <div className="tag-row">
                    {displayTags.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                    {lang === "en" && post.hasEnglishTranslation && (
                      <span className="tag tag-subtle">LLM-translated from Chinese</span>
                    )}
                  </div>
                </div>

                <span className="essay-cta">
                  <FileText size={14} />
                  <span>{lang === "zh" ? "阅读全文" : "Read"}</span>
                </span>
              </a>
            );
          })}

          {auditMode && (
            <div className="audit-note">
              <ClipboardCheck size={14} />
              <span>
                {lang === "zh"
                  ? "待写新文章（往 content/posts/ 放 .md 自动上线）：①《在心理系做 AI 和机器人是一种什么体验》（从零造土壤的真诚分享） ②《用心理学视角做编程助手：隐式反馈、External Memory 与代码 RM 评估》"
                  : "Planned essays (drop .md into content/posts/ and content/posts-en/): (1) Doing AI & robotics inside a psychology department; (2) Psychological perspectives on coding assistants."}
              </span>
            </div>
          )}
        </div>
      </section>

      <section className="writing-block">
        <h2 className="sub-heading">
          {lang === "zh" ? "研究笔记" : "Research Notes"}
        </h2>

        <div className="notes-grid">
          {notes.map((note) => (
            <article key={note.id} className="note-card">
              <span className="note-tag">{note.tag[lang]}</span>
              <h3 className="note-title">{note.title[lang]}</h3>
              <p className="note-body">{note.body[lang]}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

interface EssayPageProps {
  slug: string;
  lang: Lang;
  onSwitchLang?: (next: Lang) => void;
}

export function EssayPage({ slug, lang, onSwitchLang }: EssayPageProps) {
  const idx = posts.findIndex((p) => p.slug === slug);
  const post = idx >= 0 ? posts[idx] : posts[0];
  const prev = idx > 0 ? posts[idx - 1] : null;
  const next = idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null;

  if (!post) {
    return (
      <div className="empty-state">
        {lang === "zh" ? "未找到该文章。" : "Essay not found."}
      </div>
    );
  }

  const displayTitle = lang === "zh" ? post.title : post.titleEn;
  const displayCategory = lang === "zh" ? post.category : post.categoryEn;
  const displayMinutes =
    lang === "zh" ? post.readingMinutes : post.readingMinutesEn;
  const displayHtml =
    lang === "en" && post.htmlEn ? post.htmlEn : post.html;

  return (
    <article className="page-enter essay-page-wrap">
      <a href={routeToHash({ page: "writing" })} className="back-link">
        <ArrowLeft size={14} />
        <span>{lang === "zh" ? "返回文章列表" : "Back to Writing"}</span>
      </a>

      <header className="essay-page-head">
        <div className="reader-meta-bar">
          <span>{post.date}</span>
          <span>·</span>
          <span>{displayCategory}</span>
          <span>·</span>
          <span>
            {displayMinutes} {lang === "zh" ? "分钟阅读" : "min read"}
          </span>
        </div>

        <h1 className="essay-page-title">{displayTitle}</h1>

        {lang === "en" && post.hasEnglishTranslation ? (
          <div className="reader-origin-note">
            <span className="origin-note-text">
              <Languages size={14} />
              <span>
                Originally written in Chinese on {post.date}. This English version
                was machine-translated by an LLM.
              </span>
            </span>
            <span className="origin-note-actions">
              {onSwitchLang && (
                <button
                  type="button"
                  className="inline-link inline-action-btn"
                  onClick={() => onSwitchLang("zh")}
                >
                  <span>Read Chinese Original</span>
                </button>
              )}
              {post.originalUrl && (
                <a
                  href={post.originalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-link"
                >
                  <span>Original Blog</span>
                  <ArrowUpRight size={13} />
                </a>
              )}
            </span>
          </div>
        ) : (
          post.originalUrl && (
            <div className="reader-origin-note">
              <span>
                {lang === "zh"
                  ? `原文写于 ${post.date}（保留当时发布日期与观点）`
                  : `Originally written in Chinese on ${post.date} (English translation not yet available)`}
              </span>
              <a
                href={post.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-link"
              >
                <span>{lang === "zh" ? "原始博客" : "Original Blog"}</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          )
        )}
      </header>

      <div
        className="prose"
        dangerouslySetInnerHTML={{ __html: displayHtml }}
      />

      <nav className="pager-nav">
        {prev ? (
          <a href={routeToHash({ page: "essay", slug: prev.slug })} className="pager-link">
            <span className="pager-kicker">
              ← {lang === "zh" ? "较新一篇" : "Newer"}
            </span>
            <span className="pager-title">
              {lang === "zh" ? prev.title : prev.titleEn}
            </span>
          </a>
        ) : (
          <div />
        )}
        {next && (
          <a
            href={routeToHash({ page: "essay", slug: next.slug })}
            className="pager-link pager-next"
          >
            <span className="pager-kicker">
              {lang === "zh" ? "更早一篇" : "Older"} →
            </span>
            <span className="pager-title">
              {lang === "zh" ? next.title : next.titleEn}
            </span>
          </a>
        )}
      </nav>
    </article>
  );
}
