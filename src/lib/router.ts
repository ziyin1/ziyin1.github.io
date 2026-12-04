import { useEffect, useState } from "react";

export type Route =
  | { page: "home" }
  | { page: "projects" }
  | { page: "project"; id: string }
  | { page: "stack" }
  | { page: "writing" }
  | { page: "essay"; slug: string }
  | { page: "papers" }
  | { page: "about" };

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "").trim();
  if (!clean) return { page: "home" };

  const parts = clean.split("/").filter(Boolean).map(decodeURIComponent);
  const [head, second] = parts;

  switch (head) {
    case "projects":
      return second ? { page: "project", id: second } : { page: "projects" };
    case "stack":
      return { page: "stack" };
    case "writing":
    case "post":
      return second ? { page: "essay", slug: second } : { page: "writing" };
    case "papers":
    case "publications":
      return { page: "papers" };
    case "about":
      return { page: "about" };
    default:
      return { page: "home" };
  }
}

export function routeToHash(route: Route): string {
  switch (route.page) {
    case "home":
      return "#/";
    case "projects":
      return "#/projects";
    case "project":
      return `#/projects/${encodeURIComponent(route.id)}`;
    case "stack":
      return "#/stack";
    case "writing":
      return "#/writing";
    case "essay":
      return `#/writing/${encodeURIComponent(route.slug)}`;
    case "papers":
      return "#/papers";
    case "about":
      return "#/about";
  }
}

export function navigate(route: Route) {
  const next = routeToHash(route);
  if (window.location.hash !== next) {
    window.location.hash = next;
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return route;
}
