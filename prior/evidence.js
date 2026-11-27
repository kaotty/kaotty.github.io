(() => {
  const audit = document.querySelector('[data-prior-behavior]');
  if (!audit) return;

  const controls = audit.querySelector('.prior-switch');
  const buttons = Array.from(controls.querySelectorAll('button'));
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  if (panels.some(panel => !panel)) return;

  function show(index) {
    buttons.forEach((button, position) => {
      const selected = position === index;
      button.setAttribute('aria-pressed', String(selected));
      panels[position].hidden = !selected;
    });
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => show(index)));
  show(0);
  controls.hidden = false;
})();
