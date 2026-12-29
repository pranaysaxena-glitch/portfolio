(() => {
  const root = document.documentElement;
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const depthLayers = Array.from(document.querySelectorAll(".depth-layer"));
  const particles = Array.from(document.querySelectorAll(".particle"));
  const reactiveTypes = Array.from(document.querySelectorAll("[data-reactive-type]"));
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const techConstellation = document.querySelector(".tech-constellation");
  const techReadout = document.querySelector("#tech-readout");
  const architecture = document.querySelector(".environment__architecture");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const supportsScrollTimeline = CSS.supports("animation-timeline: view()");
  let motionEnabled = !reducedMotion.matches;
  let pointerEnabled = motionEnabled && finePointer.matches;

  if (supportsScrollTimeline) {
    root.classList.add("scroll-driven");
  } else {
    root.classList.add("fallback-scroll-scenes");
  }

  let frameId = 0;
  let pointerX = 0;
  let pointerY = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerClientX = -1000;
  let pointerClientY = -1000;
  let targetClientX = -1000;
  let targetClientY = -1000;
  let scrollProgress = 0;
  let targetScrollProgress = 0;
  let destroyed = false;

  function getScrollProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    return scrollable > 0 ? window.scrollY / scrollable : 0;
  }

  function scheduleFrame() {
    if (!frameId && !destroyed) {
      frameId = window.requestAnimationFrame(renderFrame);
    }
  }

  function updateReactiveTypes() {
    if (!pointerEnabled || pointerClientX < 0) {
      reactiveTypes.forEach((element) => {
        element.style.setProperty("--type-rotate-x", "0deg");
        element.style.setProperty("--type-rotate-y", "0deg");
        element.style.setProperty("--type-shift-x", "0px");
        element.style.setProperty("--type-shift-y", "0px");
        element.style.setProperty("--type-depth", "0px");
      });
      return;
    }

    reactiveTypes.forEach((element) => {
      const bounds = element.getBoundingClientRect();
      const centerX = bounds.left + bounds.width / 2;
      const centerY = bounds.top + bounds.height / 2;
      const dx = pointerClientX - centerX;
      const dy = pointerClientY - centerY;
      const distance = Math.hypot(dx, dy);
      const influence = Math.max(0, 1 - distance / 430);
      const horizontal = Math.max(-1, Math.min(1, dx / Math.max(bounds.width, 1)));
      const vertical = Math.max(-1, Math.min(1, dy / Math.max(bounds.height, 1)));

      element.style.setProperty("--type-rotate-x", `${(-vertical * influence * 1.4).toFixed(2)}deg`);
      element.style.setProperty("--type-rotate-y", `${(horizontal * influence * 1.8).toFixed(2)}deg`);
      element.style.setProperty("--type-shift-x", `${(horizontal * influence * 3).toFixed(2)}px`);
      element.style.setProperty("--type-shift-y", `${(vertical * influence * 2).toFixed(2)}px`);
      element.style.setProperty("--type-depth", `${(influence * 9).toFixed(2)}px`);
    });
  }

  function renderFrame() {
    frameId = 0;
    const easing = 0.075;
    pointerX += (targetPointerX - pointerX) * easing;
    pointerY += (targetPointerY - pointerY) * easing;
    pointerClientX += (targetClientX - pointerClientX) * easing;
    pointerClientY += (targetClientY - pointerClientY) * easing;
    scrollProgress += (targetScrollProgress - scrollProgress) * 0.12;

    root.style.setProperty("--journey-progress", scrollProgress.toFixed(4));

    if (motionEnabled) {
      depthLayers.forEach((layer) => {
        const depth = Number(layer.dataset.depth) || 0;
        layer.style.setProperty("--drift-x", `${(pointerX * depth * 20).toFixed(2)}px`);
        layer.style.setProperty("--drift-y", `${(pointerY * depth * 12 - scrollProgress * depth * 17).toFixed(2)}px`);
      });

      if (architecture) {
        architecture.style.setProperty("--camera-x", `${(pointerY * -2.3 + scrollProgress * 2.4 - 1.2).toFixed(2)}deg`);
        architecture.style.setProperty("--camera-y", `${(pointerX * 3.6 + scrollProgress * 2.2 - 1.1).toFixed(2)}deg`);
      }

      particles.forEach((particle) => {
        const depth = Number(particle.dataset.depth) || 0;
        particle.style.transform = `translate3d(${(pointerX * depth * 23).toFixed(2)}px, ${(pointerY * depth * 17).toFixed(2)}px, 0)`;
        particle.style.opacity = `${(0.34 + Math.abs(pointerX + pointerY) * depth * 0.16).toFixed(2)}`;
      });

      updateReactiveTypes();
    }

    const pointerSettled = Math.abs(targetPointerX - pointerX) < 0.002
      && Math.abs(targetPointerY - pointerY) < 0.002
      && Math.abs(targetClientX - pointerClientX) < 0.4
      && Math.abs(targetClientY - pointerClientY) < 0.4;
    const scrollSettled = Math.abs(targetScrollProgress - scrollProgress) < 0.001;

    if (!pointerSettled || !scrollSettled) {
      scheduleFrame();
    }
  }

  function handlePointerMove(event) {
    if (!pointerEnabled || (event.pointerType !== "mouse" && event.pointerType !== "pen")) {
      return;
    }

    targetPointerX = (event.clientX / window.innerWidth) * 2 - 1;
    targetPointerY = (event.clientY / window.innerHeight) * 2 - 1;
    targetClientX = event.clientX;
    targetClientY = event.clientY;
    scheduleFrame();
  }

  function handlePointerLeave(event) {
    if (event.relatedTarget) {
      return;
    }

    targetPointerX = 0;
    targetPointerY = 0;
    targetClientX = -1000;
    targetClientY = -1000;
    scheduleFrame();
  }

  function handleScroll() {
    targetScrollProgress = getScrollProgress();
    scheduleFrame();
  }

  function handleResize() {
    targetScrollProgress = getScrollProgress();
    scheduleFrame();
  }

  function updateMotionPreferences() {
    motionEnabled = !reducedMotion.matches;
    pointerEnabled = motionEnabled && finePointer.matches;
    if (!pointerEnabled) {
      targetPointerX = 0;
      targetPointerY = 0;
      targetClientX = -1000;
      targetClientY = -1000;
    }
    scheduleFrame();
  }

  function updateActiveScene(entries) {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const sceneId = entry.target.dataset.scene;
      navLinks.forEach((link) => {
        if (link.dataset.nav === sceneId) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      if (!supportsScrollTimeline) {
        entry.target.classList.add("is-active");
      }
    });
  }

  function describeTech(event) {
    const marker = event.target.closest(".tech-node");
    if (!marker || !techConstellation.contains(marker)) {
      return;
    }

    if (event.type === "click") {
      const wasSelected = marker.getAttribute("aria-pressed") === "true";
      techConstellation.querySelectorAll(".tech-node[aria-pressed='true']").forEach((selected) => {
        selected.setAttribute("aria-pressed", "false");
      });
      marker.setAttribute("aria-pressed", String(!wasSelected));
      techReadout.textContent = wasSelected
        ? "SELECT A MARKER TO INSPECT ITS PLACE IN THE SYSTEM."
        : marker.dataset.detail;
      return;
    }

    techReadout.textContent = marker.dataset.detail;
  }

  function resetTechReadout(event) {
    if (event.relatedTarget && techConstellation.contains(event.relatedTarget)) {
      return;
    }

    const selected = techConstellation.querySelector(".tech-node[aria-pressed='true']");
    techReadout.textContent = selected
      ? selected.dataset.detail
      : "SELECT A MARKER TO INSPECT ITS PLACE IN THE SYSTEM.";
  }

  const sceneObserver = new IntersectionObserver(updateActiveScene, {
    rootMargin: "-34% 0px -48% 0px",
    threshold: 0
  });

  scenes.forEach((scene) => sceneObserver.observe(scene));
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.addEventListener("pointerout", handlePointerLeave, { passive: true });
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleResize, { passive: true });
  reducedMotion.addEventListener("change", updateMotionPreferences);
  finePointer.addEventListener("change", updateMotionPreferences);

  if (techConstellation && techReadout) {
    techConstellation.addEventListener("pointerover", describeTech);
    techConstellation.addEventListener("focusin", describeTech);
    techConstellation.addEventListener("click", describeTech);
    techConstellation.addEventListener("pointerleave", resetTechReadout);
    techConstellation.addEventListener("focusout", resetTechReadout);
  }

  targetScrollProgress = getScrollProgress();
  scheduleFrame();

  window.addEventListener("pagehide", () => {
    destroyed = true;
    if (frameId) {
      window.cancelAnimationFrame(frameId);
    }
    sceneObserver.disconnect();
    window.removeEventListener("pointermove", handlePointerMove);
    document.removeEventListener("pointerout", handlePointerLeave);
    window.removeEventListener("scroll", handleScroll);
    window.removeEventListener("resize", handleResize);
    reducedMotion.removeEventListener("change", updateMotionPreferences);
    finePointer.removeEventListener("change", updateMotionPreferences);
    if (techConstellation) {
      techConstellation.removeEventListener("pointerover", describeTech);
      techConstellation.removeEventListener("focusin", describeTech);
      techConstellation.removeEventListener("click", describeTech);
      techConstellation.removeEventListener("pointerleave", resetTechReadout);
      techConstellation.removeEventListener("focusout", resetTechReadout);
    }
  }, { once: true });
})();
