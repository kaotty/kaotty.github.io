(() => {
  const scene = document.querySelector("[data-scene]");
  if (!scene) return;

  const panels = [...scene.querySelectorAll("[data-shot]")];
  const control = scene.querySelector(".prior-scene__control");
  const button = control.querySelector("button");
  const buttonLabel = button.querySelector("[data-scene-button-label]");
  const counter = control.querySelector(".prior-scene__counter");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const highAt = 4100;
  const filteredAt = 9000;
  const finish = 14300;
  let elapsed = motion.matches ? finish : 0;
  let frame = null;
  let previousTime = null;
  let inView = false;
  let pausedByReader = false;
  let active = -1;

  function render() {
    const phase = elapsed >= finish ? 3 : elapsed >= filteredAt ? 2 : elapsed >= highAt ? 1 : 0;
    if (phase !== active) {
      active = phase;
      panels.forEach((panel, index) => { panel.hidden = index !== phase; });
      scene.dataset.phase = String(phase);
      counter.textContent = (phase + 1) + " / " + panels.length;
    }
    scene.style.setProperty("--scene-progress", String(elapsed / finish));
  }

  function syncButton() {
    const playing = frame !== null;
    scene.dataset.playing = String(playing);
    const label = elapsed >= finish ? "Replay" : playing ? "Pause" : elapsed > 0 ? "Resume" : "Play";
    buttonLabel.textContent = label;
    button.setAttribute("aria-label", label + " animation");
  }

  function tick(now) {
    if (previousTime !== null) elapsed = Math.min(finish, elapsed + now - previousTime);
    previousTime = now;
    render();
    if (elapsed < finish) {
      frame = requestAnimationFrame(tick);
    } else {
      frame = null;
      previousTime = null;
      syncButton();
    }
  }

  function syncPlayback() {
    const shouldPlay = !pausedByReader && inView && !document.hidden && elapsed < finish;
    if (shouldPlay && frame === null) {
      frame = requestAnimationFrame(tick);
    } else if (!shouldPlay && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
      previousTime = null;
    }
    syncButton();
  }

  button.addEventListener("click", () => {
    if (elapsed >= finish) {
      elapsed = 0;
      render();
    }
    pausedByReader = frame !== null;
    syncPlayback();
  });
  document.addEventListener("visibilitychange", syncPlayback);
  motion.addEventListener("change", event => {
    if (event.matches) {
      elapsed = finish;
      render();
      syncPlayback();
    }
  });

  render();
  syncButton();
  scene.dataset.animated = "";
  control.hidden = false;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncPlayback();
    }, { threshold: 0.2 });
    observer.observe(scene);
  } else {
    inView = true;
    syncPlayback();
  }
})();
