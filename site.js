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
  if (!motion.matches && "IntersectionObserver" in window) {
    const enter = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        enter.unobserve(target);
        if (!motion.matches) target.animate(
          [{ opacity: .68, translate: "0 12px" }, { opacity: 1, translate: "0 0" }],
          { duration: 440, easing: "cubic-bezier(.2,.7,.24,1)" }
        );
      }
    }, { threshold: .17 });
    document.querySelectorAll(".overview, .buff-grid, .dps-panel, .skill-panel, .download-grid, .release-stack").forEach((part) => enter.observe(part));
  }
})();
