import { useMemo, useState } from "react";
import { ArrowUpRight, ClipboardCheck, Search } from "lucide-react";
import { stack } from "../lib/data";
import type { Lang } from "../lib/types";

interface StackPageProps {
  lang: Lang;
  auditMode: boolean;
}

export default function StackPage({ lang, auditMode }: StackPageProps) {
  const [activeLayer, setActiveLayer] = useState<string>(stack[0]?.id ?? "all");
  const [query, setQuery] = useState<string>("");

  const visibleLayers = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base =
      q || activeLayer === "all"
        ? stack
        : stack.filter((layer) => layer.id === activeLayer);

    return base
      .map((layer) => ({
        ...layer,
        items: layer.items.filter((item) => {
          if (!q) return true;
          const haystack = [
            item.title.zh,
            item.title.en,
            item.summary.zh,
            item.summary.en,
            item.period,
            ...item.tags,
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(q);
        }),
      }))
      .filter((layer) => layer.items.length > 0);
  }, [activeLayer, query]);

  return (
    <div className="page-enter">
      <header className="page-header">
        <div className="section-kicker">From Silicon to Mind</div>
        <h1 className="page-title">
          {lang === "zh" ? "技术与项目脉络" : "Projects & Technical Archive"}
        </h1>
        <p className="page-desc">
          {lang === "zh"
            ? "按硬件、机器人、计算系统、仿真、大模型与认知科学六个方向整理的历史项目与实践记录。"
            : "A structured archive of engineering and research work across hardware, robotics, systems, simulation, LLMs, and cognitive science."}
        </p>
      </header>

      <div className="stack-layout">
        <aside className="stack-sidebar">
          <div className="search-box">
            <Search size={14} />
            <input
              type="search"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === "zh" ? "全局搜索项目或技术..." : "Search across all layers..."
              }
            />
          </div>

          <div className="layer-nav">
            {stack.map((layer) => (
              <button
                key={layer.id}
                type="button"
                className={`layer-nav-btn ${
                  !query && activeLayer === layer.id ? "active" : ""
                }`}
                onClick={() => {
                  setQuery("");
                  setActiveLayer(layer.id);
                }}
              >
                <span className="layer-nav-code">{layer.code}</span>
                <span className="layer-nav-name">{layer.name[lang]}</span>
                <span className="layer-nav-count">{layer.items.length}</span>
              </button>
            ))}

            <button
              type="button"
              className={`layer-nav-btn ${
                !query && activeLayer === "all" ? "active" : ""
              }`}
              onClick={() => {
                setQuery("");
                setActiveLayer("all");
              }}
            >
              <span className="layer-nav-code">ALL</span>
              <span className="layer-nav-name">
                {lang === "zh" ? "展开全部六层" : "Show all layers"}
              </span>
              <span className="layer-nav-count">
                {stack.reduce((acc, l) => acc + l.items.length, 0)}
              </span>
            </button>
          </div>
        </aside>

        <div className="stack-content">
          {visibleLayers.length === 0 ? (
            <div className="empty-state">
              {lang === "zh"
                ? "没有找到匹配的项目。"
                : "No matching items found."}
            </div>
          ) : (
            visibleLayers.map((layer) => (
              <section key={layer.id} className="stack-layer-panel">
                <div className="stack-layer-head">
                  <span className="stack-layer-code">{layer.code}</span>
                  <h2 className="stack-layer-name">{layer.name[lang]}</h2>
                </div>
                <p className="stack-layer-sub">{layer.subtitle[lang]}</p>

                <div className="stack-single-list">
                  {layer.items.map((item) => (
                    <article key={item.id} className="stack-item-card">
                      <div className="stack-item-top">
                        <h3 className="stack-item-title">{item.title[lang]}</h3>
                        <span className="stack-item-period">{item.period}</span>
                      </div>

                      <p className="stack-item-summary">{item.summary[lang]}</p>

                      <div className="card-footer compact">
                        <div className="tag-row">
                          {item.tags.map((tag) => (
                            <span key={tag} className="tag">
                              {tag}
                            </span>
                          ))}
                        </div>

                        {item.links && item.links.length > 0 && (
                          <div className="link-row">
                            {item.links.map((lk) => (
                              <a
                                key={lk.label}
                                href={lk.href}
                                className="inline-link"
                                target="_blank"
                                rel="noreferrer"
                              >
                                <span>{lk.label}</span>
                                <ArrowUpRight size={13} />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      {auditMode && item.todo && (
                        <div className="audit-note">
                          <ClipboardCheck size={14} />
                          <span>{item.todo}</span>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
