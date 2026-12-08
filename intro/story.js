(() => {
  const story = document.querySelector('.hive-story');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = story.querySelector('.hive-stage');
  const beats = [...story.querySelectorAll('.hive-beat')];
  const frames = beats.map(beat => {
    const frame = beat.querySelector('img').cloneNode();
    frame.alt = '';
    frame.loading = 'eager';
    stage.append(frame);
    return frame;
  });
  const clamp = value => Math.max(0, Math.min(1, value));
  let pending = false;

  function paint() {
    pending = false;
    if (motion.matches) return;
    const camera = stage.offsetHeight / 2;
    frames[0].style.opacity = 1;
    for (let i = 1; i < frames.length; i++) {
      const boundary = beats[i].getBoundingClientRect().top;
      const fade = clamp((camera - boundary) / (stage.offsetHeight * .58) + .5);
      frames[i].style.opacity = fade * fade * (3 - 2 * fade);
    }
  }

  function schedulePaint() {
    if (pending || motion.matches) return;
    pending = true;
    requestAnimationFrame(paint);
  }

  function syncMotion() {
    story.classList.toggle('is-playing', !motion.matches);
    paint();
  }

  motion.addEventListener('change', syncMotion);
  addEventListener('scroll', schedulePaint, {passive: true});
  addEventListener('resize', schedulePaint);
  addEventListener('pageshow', schedulePaint);
  syncMotion();
})();
