// Plays each clip like a GIF while it is on screen. A click, Space or Enter pauses and resumes it.
// Without this script, or with reduced motion, the normal player controls stay.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const stopped = new WeakSet();
  const seen = new IntersectionObserver(entries => entries.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) v.pause();
    else if (!stopped.has(v)) v.play().catch(() => {});
  }), { threshold: .4 });
  document.querySelectorAll('video.clip').forEach(v => {
    const toggle = () => {
      if (v.paused) { stopped.delete(v); v.play().catch(() => {}); }
      else { stopped.add(v); v.pause(); }
    };
    v.controls = false;
    v.disablePictureInPicture = true;
    v.tabIndex = 0;
    v.title = 'Click to pause or play';
    v.addEventListener('click', toggle);
    v.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
    });
    seen.observe(v);
  });
}
