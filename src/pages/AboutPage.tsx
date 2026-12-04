import { ClipboardCheck } from "lucide-react";
import { honors, timeline } from "../lib/data";
import type { Lang } from "../lib/types";

interface AboutPageProps {
  lang: Lang;
  auditMode: boolean;
}

export default function AboutPage({ lang, auditMode }: AboutPageProps) {
  return (
    <div className="page-enter">
      <header className="page-header">
        <div className="section-kicker">About & Trajectory</div>
        <h1 className="page-title">
          {lang === "zh" ? "经历与奖项" : "Background & CV"}
        </h1>
        <p className="page-desc">
          {lang === "zh"
            ? "教育背景、工业界实习、主要荣誉与社团经历。"
            : "Education, industry internships, awards, and student organizations."}
        </p>
      </header>

      <section className="about-block">
        <h2 className="sub-heading">
          {lang === "zh" ? "教育与工业界实习" : "Education & Industry Internships"}
        </h2>
        <div className="timeline-list">
          {timeline.map((item) => (
            <div key={item.id} className="timeline-row">
              <div className="timeline-left">
                <span className="timeline-period">{item.period}</span>
                <span className={`timeline-type ${item.type}`}>
                  {item.type === "industry"
                    ? lang === "zh"
                      ? "工业实习"
                      : "Industry"
                    : lang === "zh"
                      ? "学术教育"
                      : "Academic"}
                </span>
              </div>

              <div>
                <h3 className="timeline-org">{item.org[lang]}</h3>
                <div className="timeline-role">
                  {item.role[lang]} · {item.location[lang]}
                </div>
                <p className="timeline-summary">{item.summary[lang]}</p>

                {auditMode && item.todo && (
                  <div className="audit-note">
                    <ClipboardCheck size={14} />
                    <span>{item.todo}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="about-block">
        <h2 className="sub-heading">
          {lang === "zh" ? "奖项与组织经历" : "Awards & Service"}
        </h2>
        <div className="honors-grid">
          <div className="honors-panel">
            <h3>{lang === "zh" ? "奖项与荣誉" : "Awards"}</h3>
            <div className="award-list">
              {honors.awards.map((a, idx) => (
                <div key={idx}>
                  <div className="award-row">
                    <span className="award-year">{a.year}</span>
                    <span>{a.title[lang]}</span>
                  </div>
                  {auditMode && a.todo && (
                    <div className="audit-note">
                      <ClipboardCheck size={14} />
                      <span>{a.todo}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="honors-panel">
            <h3>{lang === "zh" ? "社团与实验空间" : "Student Labs"}</h3>
            {honors.founding.map((f, idx) => (
              <div key={idx} className="founding-item">
                <div className="award-year">{f.period}</div>
                <div className="founding-title">{f.title[lang]}</div>
                <p className="founding-detail">{f.detail[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
