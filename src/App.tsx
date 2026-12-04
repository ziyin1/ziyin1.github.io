import { useEffect, useMemo, useState } from "react";
import { ClipboardCheck, Moon, Sun } from "lucide-react";
import { featured, honors, meta, stack, timeline } from "./lib/data";
import { routeToHash, useRoute, type Route } from "./lib/router";
import type { Lang } from "./lib/types";
import HomePage from "./pages/HomePage";
import { ProjectDetailPage, ProjectsPage } from "./pages/ProjectsPage";
import StackPage from "./pages/StackPage";
import { EssayPage, WritingPage } from "./pages/WritingPage";
import PapersPage from "./pages/PapersPage";
import AboutPage from "./pages/AboutPage";

const NAV_ITEMS: { key: Route["page"]; route: Route; label: { zh: string; en: string } }[] = [
  { key: "home", route: { page: "home" }, label: { zh: "首页", en: "about" } },
  { key: "projects", route: { page: "projects" }, label: { zh: "项目", en: "projects" } },
  { key: "stack", route: { page: "stack" }, label: { zh: "技术脉络", en: "archive" } },
  { key: "writing", route: { page: "writing" }, label: { zh: "文章", en: "writing" } },
  { key: "papers", route: { page: "papers" }, label: { zh: "论文", en: "publications" } },
  { key: "about", route: { page: "about" }, label: { zh: "经历", en: "cv" } },
];

function isNavActive(itemKey: Route["page"], current: Route): boolean {
  if (itemKey === "projects") return current.page === "projects" || current.page === "project";
  if (itemKey === "writing") return current.page === "writing" || current.page === "essay";
  return current.page === itemKey;
}

const LANG_STORAGE_KEY = "yinzi-site-lang";

function getInitialLang(): Lang {
  if (typeof window === "undefined") return "zh";
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get("lang");
  if (queryLang === "en" || queryLang === "zh") return queryLang;
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "en" || saved === "zh") return saved;
  } catch {
    // ignore storage errors
  }
  return "zh";
}

export default function App() {
  const route = useRoute();
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [auditMode, setAuditMode] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = lang === "zh" ? "殷子 · Zi Yin" : "Zi Yin";
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    const url = new URL(window.location.href);
    if (lang === "en") {
      url.searchParams.set("lang", "en");
    } else if (url.searchParams.has("lang")) {
      url.searchParams.delete("lang");
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [lang]);

  const todoCount = useMemo(() => {
    let count = 0;
    featured.forEach((f) => f.todo && count++);
    stack.forEach((layer) => layer.items.forEach((item) => item.todo && count++));
    timeline.forEach((item) => item.todo && count++);
    honors.awards.forEach((a) => a.todo && count++);
    return count;
  }, []);

  const renderPage = () => {
    switch (route.page) {
      case "home":
        return <HomePage lang={lang} />;
      case "projects":
        return <ProjectsPage lang={lang} auditMode={auditMode} />;
      case "project":
        return <ProjectDetailPage id={route.id} lang={lang} auditMode={auditMode} />;
      case "stack":
        return <StackPage lang={lang} auditMode={auditMode} />;
      case "writing":
        return <WritingPage lang={lang} auditMode={auditMode} />;
      case "essay":
        return <EssayPage slug={route.slug} lang={lang} onSwitchLang={setLang} />;
      case "papers":
        return <PapersPage lang={lang} />;
      case "about":
        return <AboutPage lang={lang} auditMode={auditMode} />;
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a href={routeToHash({ page: "home" })} className="brand">
            <strong>{meta.name[lang]}</strong>
            <span className="brand-alt">
              {lang === "zh" ? meta.name.en : meta.name.zh}
            </span>
          </a>

          <div className="header-right">
            <nav className="nav-links" aria-label="Primary">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.key}
                  href={routeToHash(item.route)}
                  className={isNavActive(item.key, route) ? "active" : ""}
                >
                  {item.label[lang]}
                </a>
              ))}
            </nav>

            <div className="header-controls">
              <button
                type="button"
                className={`icon-btn ${auditMode ? "active" : ""}`}
                onClick={() => setAuditMode((v) => !v)}
                title={
                  lang === "zh"
                    ? `盘点模式：显示 ${todoCount} 处待补素材提示`
                    : `Audit mode: show ${todoCount} pending notes`
                }
              >
                <ClipboardCheck size={15} />
                <span className="icon-btn-text">{todoCount}</span>
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setLang((l) => (l === "zh" ? "en" : "zh"))}
                title="Switch language"
              >
                <span className="icon-btn-text">{lang === "zh" ? "EN" : "中"}</span>
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setTheme((th) => (th === "light" ? "dark" : "light"))}
                aria-label="Toggle theme"
              >
                {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
              </button>
            </div>
          </div>
        </div>

        <nav className="mobile-nav" aria-label="Mobile">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.key}
              href={routeToHash(item.route)}
              className={isNavActive(item.key, route) ? "active" : ""}
            >
              {item.label[lang]}
            </a>
          ))}
        </nav>
      </header>

      <main className="container main-content">{renderPage()}</main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>
            © {new Date().getFullYear()}{" "}
            {lang === "zh" ? `${meta.name.en} (${meta.name.zh}).` : `${meta.name.en}.`}
          </span>
          <span>yinzi.me</span>
        </div>
      </footer>
    </div>
  );
}
