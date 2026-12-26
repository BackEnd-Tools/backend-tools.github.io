// Plays a pretend level load in the drawing on the Loading Screen page.
(() => {
  const demo = document.querySelector('.demo');
  if (!demo) return;
  const screen = demo.querySelector('.demo-screen');
  const bar = demo.querySelector('.demo-bar i');
  const percent = demo.querySelector('.demo-percent');
  const tip = demo.querySelector('.demo-tip');
  const backgrounds = [...demo.querySelectorAll('.demo-screen img')];
  const button = demo.querySelector('button');
  const isOn = (name) => demo.querySelector(`[name="${name}"]`).checked;
  const tips = [tip.textContent, 'Tip: Hold the jump key to climb.', 'Tip: Merchants pay more at night.'];
  let shown = 0;
  let run = 0;

  const setProgress = (value) => {
    bar.style.width = `${value}%`;
    percent.textContent = `${Math.round(value)}%`;
  };

  button.hidden = false;
  button.addEventListener('click', () => {
    const current = ++run;
    shown += 1;
    const background = isOn('background') ? shown % backgrounds.length : 0;
    backgrounds.forEach((image, index) => image.classList.toggle('on', index === background));
    tip.textContent = tips[shown % tips.length];
    setProgress(0);
    screen.style.transition = 'none';
    screen.style.opacity = 1;

    const start = performance.now();
    const step = (now) => {
      if (current !== run) return;
      const time = Math.min((now - start) / 2600, 1);
      setProgress(100 * time * time * (3 - 2 * time));
      if (time < 1) return requestAnimationFrame(step);
      const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      screen.style.transition = isOn('fade') && !isCalm ? 'opacity 1.2s' : 'none';
      screen.style.opacity = 0;
    };
    requestAnimationFrame(step);
  });
})();
