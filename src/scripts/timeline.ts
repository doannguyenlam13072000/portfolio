import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Point = { x: number; y: number };

const WIDE_QUERY = "(min-width: 1320px)";

function lengthAt(path: SVGPathElement, y: number, total: number) {
  let low = 0;
  let high = total;
  for (let step = 0; step < 14; step += 1) {
    const mid = (low + high) / 2;
    if (path.getPointAtLength(mid).y < y) low = mid;
    else high = mid;
  }
  return (low + high) / 2 / total;
}

function curveThrough(points: Point[]) {
  if (!points.length) return "";
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const from = points[index];
    const to = points[index + 1];
    const midY = (from.y + to.y) / 2;
    d += ` C ${from.x.toFixed(1)} ${midY.toFixed(1)}, ${to.x.toFixed(1)} ${midY.toFixed(1)}, ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
  }
  return d;
}

export function initTimeline(reduced: boolean) {
  const track = document.querySelector<HTMLElement>("[data-track]");
  const svg = track?.querySelector<SVGSVGElement>("[data-curve]");
  const base = track?.querySelector<SVGPathElement>("[data-curve-base]");
  const draw = track?.querySelector<SVGPathElement>("[data-curve-draw]");
  const articles = [...document.querySelectorAll<HTMLElement>("[data-experience]")];
  const panel = {
    index: document.querySelector<HTMLElement>("[data-panel-index]"),
    title: document.querySelector<HTMLElement>("[data-panel-title]"),
    role: document.querySelector<HTMLElement>("[data-panel-role]"),
    period: document.querySelector<HTMLElement>("[data-panel-period]"),
  };

  if (!track || !svg || !base || !draw || !articles.length) return () => {};

  const previous = (window as Window & { __portfolioTimeline?: { revert: () => void } }).__portfolioTimeline;
  previous?.revert();

  let length = 1;
  let ratios: number[] = [];
  let activeIndex = -1;
  let trigger: ScrollTrigger | null = null;

  const setActive = (index: number) => {
    if (index === activeIndex || !articles[index]) return;
    activeIndex = index;
    articles.forEach((article, itemIndex) => {
      const on = itemIndex === index;
      article.classList.toggle("is-active", on);
      article.querySelectorAll("button").forEach((button) => {
        if (on) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    });
    const article = articles[index];
    if (panel.index) panel.index.textContent = String(index + 1).padStart(2, "0");
    if (panel.title) panel.title.textContent = article.querySelector(".exp-title")?.textContent?.trim() ?? "";
    if (panel.role) panel.role.textContent = article.dataset.role ?? "";
    if (panel.period) panel.period.textContent = article.dataset.period ?? "";
  };

  const layout = () => {
    const width = track.clientWidth;
    const height = Math.max(track.scrollHeight, 1);
    const wide = window.matchMedia(WIDE_QUERY).matches;
    const trackRect = track.getBoundingClientRect();
    const points: Point[] = [];

    articles.forEach((article, index) => {
      const head = article.querySelector<HTMLElement>(".exp-head");
      const node = article.querySelector<HTMLElement>(".exp-node");
      if (!head || !node) return;
      const headRect = head.getBoundingClientRect();
      const y = headRect.top - trackRect.top + 18;
      const amp = wide ? 0 : Math.min(8, width * 0.02);
      const x = wide
        ? width * (index % 2 === 0 ? 0.46 : 0.54)
        : 26 + Math.sin(index * 1.15) * amp;
      points.push({ x, y });
      const articleRect = article.getBoundingClientRect();
      node.style.left = `${x - (articleRect.left - trackRect.left) - 6}px`;
      node.style.top = `${y - (articleRect.top - trackRect.top) - 6}px`;
    });

    if (points.length < 2) return;
    const pathPoints = [
      { x: points[0].x, y: Math.max(0, points[0].y - 36) },
      ...points,
      { x: points[points.length - 1].x, y: Math.min(height, points[points.length - 1].y + 48) },
    ];
    const d = curveThrough(pathPoints);
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    base.setAttribute("d", d);
    draw.setAttribute("d", d);
    length = Math.max(draw.getTotalLength(), 1);
    ratios = points.map((point) => lengthAt(draw, point.y, length));
    draw.style.strokeDasharray = `${length}`;
    draw.style.strokeDashoffset = reduced ? "0" : `${length}`;
    track.classList.add("has-curve");
    if (reduced) {
      articles.forEach((article) => article.classList.add("is-reached"));
    }
  };

  const applyProgress = (progress: number) => {
    if (!reduced) draw.style.strokeDashoffset = `${length * (1 - progress)}`;
    let current = 0;
    ratios.forEach((ratio, index) => {
      const reached = progress + 0.04 >= ratio;
      articles[index]?.classList.toggle("is-reached", reached || reduced);
      if (reached) current = index;
    });
    setActive(current);
  };

  const onClick = (article: HTMLElement) => {
    const index = articles.indexOf(article);
    if (index >= 0) setActive(index);
    const top = article.getBoundingClientRect().top;
    const inView = top > 80 && top < window.innerHeight * 0.55;
    if (!inView) {
      article.scrollIntoView({
        block: "center",
        behavior: reduced ? "auto" : "smooth",
      });
    }
  };

  const cleanups: Array<() => void> = [];
  articles.forEach((article) => {
    article.querySelectorAll("button").forEach((button) => {
      const handler = () => onClick(article);
      button.addEventListener("click", handler);
      cleanups.push(() => button.removeEventListener("click", handler));
    });
  });

  const onHash = () => {
    const id = window.location.hash.slice(1);
    const target = articles.find((article) => article.id === id);
    if (!target) return;
    setActive(articles.indexOf(target));
  };

  window.addEventListener("hashchange", onHash);

  const context = gsap.context(() => {
    layout();
    trigger = ScrollTrigger.create({
      trigger: track,
      start: "top 68%",
      end: "bottom 60%",
      onUpdate: (self) => applyProgress(self.progress),
    });
    applyProgress(trigger.progress);
  }, track);

  let alive = true;
  document.fonts?.ready.then(() => {
    if (!alive) return;
    layout();
    ScrollTrigger.refresh();
    if (trigger) applyProgress(trigger.progress);
  });

  let frame = 0;
  const observer = new ResizeObserver(() => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => {
      layout();
      ScrollTrigger.refresh();
      if (trigger) applyProgress(trigger.progress);
    });
  });
  observer.observe(track);

  const revert = () => {
    alive = false;
    cleanups.forEach((cleanup) => cleanup());
    observer.disconnect();
    window.removeEventListener("hashchange", onHash);
    context.revert();
  };

  (window as Window & { __portfolioTimeline?: { revert: () => void } }).__portfolioTimeline = { revert };
  return revert;
}
