import { featured, meta } from "../lib/data";
import { posts } from "../lib/posts";
import { routeToHash } from "../lib/router";
import type { Lang } from "../lib/types";

interface HomePageProps {
  lang: Lang;
}

export default function HomePage({ lang }: HomePageProps) {
  return (
    <div className="page-enter">
      {/* Classic al-folio Post Header */}
      <header className="af-hero-header">
        <h1 className="af-name">
          <strong>{meta.name[lang]}</strong>
          <span className="af-name-light">
            {" "}
            {lang === "zh" ? meta.name.en : meta.name.zh}
          </span>
        </h1>
        <p className="af-desc">{meta.subtitle[lang]}</p>
      </header>

      {/* al-folio Float-Right Portrait + Clean Prose */}
      <section className="af-about clearfix">
        <figure className="af-profile">
          <img src={meta.avatar} alt={meta.name.en} />
          <figcaption>{meta.status[lang]}</figcaption>
        </figure>

        <p className="af-tagline">{meta.tagline[lang]}</p>

        {meta.bio[lang].map((para, i) => (
          <p key={i} className="af-bio-p">
            {para}
          </p>
        ))}

        <p className="af-contact-line">
          {meta.links.map((link, idx) => (
            <span key={link.id}>
              {idx > 0 && <span className="af-sep"> · </span>}
              <a
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noreferrer" : undefined}
              >
                {link.label[lang]}
              </a>
            </span>
          ))}
        </p>
      </section>

      {/* Clean Flat Selected Works */}
      <section className="af-section">
        <div className="af-section-head">
          <h2>{lang === "zh" ? "代表作品" : "selected works"}</h2>
          <a href={routeToHash({ page: "projects" })} className="af-all-link">
            {lang === "zh" ? "全部 →" : "all →"}
          </a>
        </div>

        <ul className="af-list">
          {featured.map((work) => (
            <li key={work.id} className="af-list-item">
              <div className="af-item-main">
                <a
                  href={routeToHash({ page: "project", id: work.id })}
                  className="af-item-title"
                >
                  {work.title[lang]}
                </a>
                <span className="af-item-meta">{work.status[lang]}</span>
                <p className="af-item-summary">{work.summary[lang]}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Clean Flat Writing Table */}
      <section className="af-section">
        <div className="af-section-head">
          <h2>{lang === "zh" ? "近期文章" : "latest posts"}</h2>
          <a href={routeToHash({ page: "writing" })} className="af-all-link">
            {lang === "zh" ? "全部 →" : "all →"}
          </a>
        </div>

        <table className="af-news-table">
          <tbody>
            {posts.map((post) => (
              <tr key={post.slug}>
                <th scope="row">{post.date}</th>
                <td>
                  <a href={routeToHash({ page: "essay", slug: post.slug })}>
                    {lang === "zh" ? post.title : post.titleEn}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
