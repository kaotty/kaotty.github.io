(() => {
  function initializeTrace(figure) {
    const navigation = figure.querySelector("[data-prior-trace-nav]");
    if (!navigation || !navigation.hidden) return;

    const tabs = Array.from(navigation.querySelectorAll("button[data-step]"));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
    if (panels.some(panel => !panel)) return;

    function select(index) {
      figure.dataset.active = tabs[index].dataset.step;
      tabs.forEach((tab, position) => {
        const active = position === index;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[position].hidden = !active;
      });
    }

    navigation.setAttribute("role", "tablist");
    tabs.forEach((tab, index) => {
      const panel = panels[index];
      tab.setAttribute("role", "tab");
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.tabIndex = 0;
      tab.addEventListener("click", () => select(index));
      tab.addEventListener("keydown", event => {
        const last = tabs.length - 1;
        const destination = {
          ArrowRight: index === last ? 0 : index + 1,
          ArrowLeft: index === 0 ? last : index - 1,
          Home: 0,
          End: last
        }[event.key];
        if (destination === undefined) return;
        event.preventDefault();
        select(destination);
        tabs[destination].focus();
      });
    });
    select(0);
    navigation.hidden = false;
  }

  function load() {
    document.querySelectorAll("[data-prior-trace]").forEach(initializeTrace);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load, { once: true });
  else load();
})();
