(() => {
  const menu = document.getElementById("menu-switch");
  const nav = document.getElementById("main-nav");
  const navFrame = menu.closest(".nav-frame");
  navFrame.classList.add("has-menu");
  const setMenu = (open) => {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "收起导航" : "展开导航");
    menu.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
    nav.classList.toggle("is-open", open);
  };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !nav.classList.contains("is-open")) return;
    setMenu(false);
    menu.focus();
  });
  document.addEventListener("click", (event) => {
    if (!event.composedPath().includes(navFrame)) setMenu(false);
  });
  matchMedia("(max-width: 610px)").addEventListener("change", () => setMenu(false));

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  const surfaces = document.querySelectorAll(".stat, .panel, [data-surface]");
  for (const surface of surfaces) {
    surface.classList.add("lit-surface");
    let tick = 0;
    let point;
    surface.addEventListener("pointermove", (event) => {
      if (motion.matches || !pointer.matches || event.pointerType !== "mouse") return;
      point = [event.clientX, event.clientY];
      if (tick) return;
      tick = requestAnimationFrame(() => {
        tick = 0;
        const { left, top } = surface.getBoundingClientRect();
        surface.style.setProperty("--glint-x", `${point[0] - left}px`);
        surface.style.setProperty("--glint-y", `${point[1] - top}px`);
        surface.classList.add("has-glint");
      });
    });
    surface.addEventListener("pointerleave", () => {
      cancelAnimationFrame(tick);
      tick = 0;
      surface.classList.remove("has-glint");
    });
  }
  const hero = document.querySelector(".hero-art");
  const curve = hero?.querySelector(".hero-main-curve");
  const dot = hero?.querySelector(".hero-trace-dot");
  if (curve && dot && !motion.matches && !document.hidden) {
    const distance = curve.getTotalLength();
    let frame = 0;
    let start;
    const stop = () => {
      cancelAnimationFrame(frame);
      hero.classList.remove("is-tracing");
      curve.style.removeProperty("stroke-dasharray");
      curve.style.removeProperty("stroke-dashoffset");
      dot.style.removeProperty("--trace-opacity");
      motion.removeEventListener("change", respectMotion);
      document.removeEventListener("visibilitychange", respectVisibility);
    };
    const respectMotion = () => { if (motion.matches) stop(); };
    const respectVisibility = () => { if (document.hidden) stop(); };
    const trace = (now) => {
      start ??= now;
      const elapsed = Math.min(1, (now - start) / 1420);
      const progress = (1 - Math.cos(Math.PI * elapsed)) / 2;
      const point = curve.getPointAtLength(distance * progress);
      curve.style.strokeDashoffset = String(1 - progress);
      dot.setAttribute("cx", point.x);
      dot.setAttribute("cy", point.y);
      dot.style.setProperty("--trace-opacity", Math.min(1, elapsed * 10, (1 - elapsed) * 7));
      if (elapsed < 1) frame = requestAnimationFrame(trace);
      else stop();
    };
    curve.style.strokeDasharray = "1 1";
    curve.style.strokeDashoffset = "1";
    hero.classList.add("is-tracing");
    motion.addEventListener("change", respectMotion);
    document.addEventListener("visibilitychange", respectVisibility);
    frame = requestAnimationFrame(trace);
  }

  if (!motion.matches && "IntersectionObserver" in window && "animate" in Element.prototype) {
    const active = new Set();
    const reveal = (element, index = 0) => {
      if (element.contains(document.activeElement)) return;
      const animation = element.animate(
        [{ opacity: .6, translate: "0 16px" }, { opacity: 1, translate: "0 0" }],
        { duration: 460, delay: index * 65, easing: "cubic-bezier(.2,.7,.24,1)", fill: "backwards" }
      );
      active.add(animation);
      animation.finished.then(() => active.delete(animation), () => active.delete(animation));
    };
    document.addEventListener("focusin", ({ target }) => {
      for (const animation of active) {
        if (animation.effect.target.contains(target)) animation.cancel();
      }
    });
    const enter = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        enter.unobserve(target);
        if (motion.matches) continue;
        if (target.classList.contains("overview")) {
          target.querySelectorAll(".section-heading, .stat").forEach(reveal);
        } else if (target.classList.contains("buff-grid")) {
          target.querySelectorAll(".panel").forEach(reveal);
        } else {
          reveal(target);
        }
      }
    }, { threshold: .13 });
    document.querySelectorAll(".overview, .replay-bar, .buff-grid, .dps-panel, .skill-panel, .download-grid, .release-stack").forEach((part) => enter.observe(part));
    motion.addEventListener("change", () => {
      if (motion.matches) for (const animation of active) animation.cancel();
    });
  }
})();
