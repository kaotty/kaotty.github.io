(() => {
  const plots = {
    initiation: {
      image: "rl_init_rate.png",
      alt: "Tool initiation against RL training steps. Low stays high, Medium falls, and High drops close to zero.",
      description: "Tool initiation measures how often a rollout makes at least one call. The model trained on the deepest demonstrations largely stops reaching for either tool."
    },
    accuracy: {
      image: "rl_training_acc.png",
      alt: "Training accuracy against RL steps. All three groups end with similar training accuracy despite differing tool-use patterns.",
      description: "These curves count correct final answers in the training rollouts. By this measure alone, you would see little difference between the three ways of using tools."
    },
    depth: {
      image: "rl_mean_tool_call.png",
      alt: "Mean number of calls among tool-using training rollouts. High makes the most calls when it does start, and Low makes the fewest.",
      description: "Depth counts calls only among rollouts that use a tool at least once. High rarely starts a tool interaction late in training, yet those few interactions can still be deep."
    }
  };
  const navigation = document.querySelector(".plot-nav");
  const buttons = [...navigation.querySelectorAll("button")];
  navigation.hidden = false;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const plot = plots[button.dataset.plot];
      const url = "./assets/" + plot.image;
      const image = document.getElementById("plot-image");
      image.src = url;
      image.alt = plot.alt;
      document.getElementById("plot-link").href = url;
      document.getElementById("plot-description").textContent = plot.description;
      buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    });
  }

  const copyButton = document.getElementById("copy-citation");
  const citation = document.getElementById("bibtex");
  const status = document.getElementById("copy-status");
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      status.textContent = "Citation copied.";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(citation);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Citation selected. Use your device’s copy command.";
    }
  });

  const links = [...document.querySelectorAll(".rail nav a")];
  const chapters = links.map(link => document.querySelector(link.hash));
  let pending = false;
  const markChapter = () => {
    const leadingEdge = Math.min(window.innerHeight * .28, 200);
    let index = 0;
    chapters.forEach((chapter, i) => {
      if (chapter.getBoundingClientRect().top <= leadingEdge) index = i;
    });
    if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight) index = chapters.length - 1;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    pending = false;
  };
  const scheduleMark = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(markChapter);
  };
  window.addEventListener("scroll", scheduleMark, { passive: true });
  window.addEventListener("resize", scheduleMark);
  markChapter();
})();
