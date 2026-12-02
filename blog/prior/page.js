(() => {
  const button = document.getElementById("copy");
  const citation = document.getElementById("bibtex");
  const status = document.getElementById("copy-status");
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      status.textContent = "Citation copied.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(citation);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Citation selected. Use your device’s copy command.";
    }
  });
})();

(() => {
  if (location.origin !== "https://kaotty.github.io" ||
      !["/blog/prior/", "/blog/prior/index.html", "/blog/prior"].includes(location.pathname) ||
      navigator.globalPrivacyControl === true || navigator.doNotTrack === "1") return;

  function countWhenVisible() {
    if (document.visibilityState !== "visible" || document.prerendering) return;
    document.removeEventListener("visibilitychange", countWhenVisible);
    document.removeEventListener("prerenderingchange", countWhenVisible);
    fetch("https://prior-visit-counter.kaiwen-hu.chatgpt.site/visit", {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true
    }).catch(() => {});
  }

  document.addEventListener("visibilitychange", countWhenVisible);
  document.addEventListener("prerenderingchange", countWhenVisible);
  countWhenVisible();
})();
