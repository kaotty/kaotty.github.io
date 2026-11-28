(() => {
  const scene = document.querySelector("[data-scene]");
  if (!scene) return;
  const cards = [...scene.querySelectorAll(".trace-card")];
  const toolbar = scene.querySelector(".trace-toolbar");
  const progress = scene.querySelector(".trace-progress");
  const choices = [...toolbar.querySelectorAll("[data-pick]")];
  const play = toolbar.querySelector("[data-play]");
  const playText = play.querySelector("[data-play-label]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const each = 10000;
  const duration = each * cards.length;
  let elapsed = 0;
  let previous = null;
  let frame = null;
  let visible = false;
  let paused = false;
  let current = "";

  function paint() {
    const next = cards[Math.min(cards.length - 1, Math.floor(elapsed / each))].dataset.model;
    if (current !== next) {
      current = next;
      scene.dataset.active = next;
      cards.forEach(card => { card.hidden = card.dataset.model !== next; });
      choices.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.pick === next)));
    }
    scene.style.setProperty("--progress", String(elapsed / duration));
  }

  function frameTick(now) {
    if (previous !== null) elapsed = Math.min(duration, elapsed + now - previous);
    previous = now;
    paint();
    if (elapsed < duration) frame = requestAnimationFrame(frameTick);
    else sync();
  }

  function sync() {
    const running = !motion.matches && visible && !paused && !document.hidden && elapsed < duration;
    if (running && frame === null) frame = requestAnimationFrame(frameTick);
    if (!running && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
      previous = null;
    }
    scene.dataset.playing = String(running);
    const label = elapsed >= duration ? "Replay" : running ? "Pause" : elapsed > 0 ? "Resume" : "Play";
    playText.textContent = label;
    play.setAttribute("aria-label", label + " animation");
  }

  function setMotion() {
    toolbar.hidden = motion.matches;
    progress.hidden = motion.matches;
    scene.toggleAttribute("data-enhanced", !motion.matches);
    elapsed = 0;
    paused = false;
    current = "";
    if (motion.matches) {
      delete scene.dataset.active;
      cards.forEach(card => { card.hidden = false; });
    } else paint();
    sync();
  }

  choices.forEach((button, index) => {
    button.addEventListener("click", () => {
      elapsed = index * each;
      paused = true;
      paint();
      sync();
    });
  });
  play.addEventListener("click", () => {
    if (elapsed >= duration) { elapsed = 0; paint(); }
    paused = frame !== null;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", setMotion);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .14;
      sync();
    }, { threshold: [0, .14] });
    observer.observe(scene.querySelector(".trace-panels"));
  } else visible = true;
  setMotion();
})();
