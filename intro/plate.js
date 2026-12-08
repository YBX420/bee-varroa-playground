/* The specimen positions share one coordinate system so a mite stays on its host
   while the reader scrolls in either direction. The wheel runs independently. */
function mountLifePlate(steps) {
  const section = document.getElementById('lifeIntro');
  const art = section.querySelector('.plate-art');
  const get = id => section.querySelector('#' + id);
  const zh = document.documentElement.lang.startsWith('zh');
  const words = zh ? {
    egg: ['蜂卵', '卵期 · 3 天'], larva: ['幼虫', '幼虫期 · 6 天'],
    capped: ['封盖巢房', '局部剖视 · 约 12 天'], emerge: ['新蜂出房', '约第 21 天'],
    hive: ['巢内工作', '成蜂期'], flower: ['外出采集', '成蜂期'], end: ['生命终点', '带螨的蜂寿命更短'],
    winter: ['空巢房', '模型中的越冬期']
  } : {
    egg: ['Egg', 'Brood cell · 3 days'], larva: ['Larva', 'Brood cell · 6 days'],
    capped: ['Capped brood', 'Cutaway · about 12 days'], emerge: ['Emerging worker', 'Around day 21'],
    hive: ['Hive work', 'Adult life'], flower: ['Foraging', 'Adult life'], end: ['End of adult life', 'Mites shorten the bee’s life'],
    winter: ['Empty cell', 'Broodless winter in the model']
  };

  art.innerHTML = `
    <defs>
      <clipPath id="lensClip"><circle cx="540" cy="110" r="88"/></clipPath>
      <clipPath id="cellClip"><path d="M490 111L512 63Q540 59 567 63L590 110L565 155Q540 161 515 155Z"/></clipPath>
      <linearGradient id="ivory" x2=".8" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#fffdf0"/><stop offset=".54" stop-color="#f4e9c5"/><stop offset="1" stop-color="#bd985e"/>
      </linearGradient>
      <linearGradient id="waxLid" x2=".5" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#f4cf82"/><stop offset="1" stop-color="#bb843b"/>
      </linearGradient>
      <pattern id="waxGrain" width="8" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 5l3-2m2-2 2-1" fill="none" stroke="#855623" stroke-width=".6" opacity=".55"/>
        <circle cx="6" cy="5" r=".65" fill="#805327"/>
      </pattern>
      <g id="varroa">
        <path d="M-4-3l-3-4-2 0m7 4-1-5 2-1m3 6 2-5 2 0m-1 6 4-3 2 0M-5 1l-4 3-1 2m7-4-1 5 1 1m5-6 2 5 1 0m0-6 5 3 1 1" fill="none" stroke="#6d3425" stroke-width="1.25" stroke-linecap="round"/>
        <ellipse rx="7.7" ry="5.6" fill="#fff0d1"/>
        <ellipse rx="7" ry="4.9" fill="#ae4a2b" stroke="#512f24" stroke-width="1.2"/>
        <path d="M-5-1Q-2-4 3-3" fill="none" stroke="#f8bd87" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    </defs>
    <image href="intro/worker.webp" x="28" y="6" width="311" height="207"/>
    <g id="lens">
      <circle cx="540" cy="110" r="94" fill="none" stroke="#b0aa8c" stroke-width=".8"/>
      <g clip-path="url(#lensClip)">
        <circle cx="540" cy="110" r="88" fill="#f2efdf"/>
        <image id="honeycomb" href="intro/comb.webp" x="381" y="-49" width="318" height="318"/>
        <g id="broodEgg" transform="rotate(16 539 110)">
          <path d="M538 88C547 86 547 99 545 113S541 133 537 132Q532 130 534 112T538 88Z" fill="url(#ivory)" stroke="#96703a" stroke-width="1.2"/>
          <path d="M538 115Q538 101 541 93" fill="none" stroke="#fffbed" stroke-width="2"/>
        </g>
        <g id="broodLarva">
          <path d="M554 91C533 77 511 92 512 113C512 137 541 146 557 129C567 118 565 107 558 103" fill="none" stroke="#84613c" stroke-width="17" stroke-linecap="round"/>
          <path d="M554 91C533 77 511 92 512 113C512 137 541 146 557 129C567 118 565 107 558 103" fill="none" stroke="url(#ivory)" stroke-width="15" stroke-linecap="round"/>
          <path d="M537 81q3 7 1 14m-16-10q6 4 8 11m-20 0q7 2 11 8m-17 6q7-1 15 3m-12 12q7-4 13-4m0 17q5-6 5-12m9 15q3-8 0-13m17 8q-1-7-5-11m17-2q-6-1-10-6" fill="none" stroke="#a38358" stroke-width="1.4" opacity=".77"/>
        </g>
        <g id="pupa" transform="rotate(-28 540 112)" fill="url(#ivory)" stroke="#816444" stroke-width="1.3">
          <path d="M530 93Q518 107 526 131Q531 146 540 149Q551 146 554 126C556 109 550 99 548 96Z"/>
          <path d="M525 118q13 8 29 1m-28 7q12 7 26 0m-23 8q11 5 21-1m-16 8q8 2 13-1" fill="none"/>
          <path d="M528 93q-10 11-8 31 6-7 11-22m17-10q12 11 11 32-7-6-13-22"/>
          <ellipse cx="538" cy="95" rx="14" ry="16"/><path d="M529 80q-1-8 7-11 14-4 17 8 1 11-11 14-10 0-13-11Z"/>
          <ellipse cx="544" cy="78" rx="3.7" ry="5.4" fill="#976d67"/>
        </g>
        <g id="miteEggs" fill="#fff4cf" stroke="#9a6c49" stroke-width=".8">
          <ellipse cx="563" cy="123" rx="2.5" ry="3.6"/><ellipse cx="568" cy="118" rx="2.2" ry="3"/>
        </g>
        <g id="newWorker" clip-path="url(#cellClip)">
          <image id="newImage" href="intro/worker.webp" width="109" height="73"/>
        </g>
        <!-- A section through the cap keeps the enclosed brood visible. -->
        <g id="lid" clip-path="url(#cellClip)">
          <path d="M485 54H596V80Q536 69 484 124Z" fill="url(#waxLid)" stroke="#a5733c" stroke-width="2"/>
          <path d="M485 54H596V80Q536 69 484 124Z" fill="url(#waxGrain)"/>
          <path d="M484 124Q536 69 596 80" fill="none" stroke="#ffdf94" stroke-width="4"/>
        </g>
        <g id="flower" transform="translate(540 109)">
          <path d="M-22 89Q-9 37 3 5M-15 60Q-40 46-41 29Q-20 34-15 53M-9 45Q6 24 24 24Q19 40-9 45" fill="#a1a885" stroke="#4d6551" stroke-width="1.6"/>
          <g fill="#fbf3d8" stroke="#a58d63" stroke-width="1.2">${Array.from({length:12},(_,i)=>'<ellipse cx="0" cy="-24" rx="7" ry="21" transform="rotate('+i*30+')"/>').join('')}</g>
          <circle r="15" fill="#d5a951" stroke="#83612d"/><circle r="14" fill="url(#waxGrain)"/>
        </g>
        <image id="fieldBee" href="intro/worker.webp" width="55" height="37"/>
      </g>
      <circle cx="540" cy="110" r="88.5" fill="none" stroke="#776b46" stroke-width="1.5"/>
    </g>
    <path id="miteTrail" d="M128 133C255 201 384 43 558 101" fill="none" stroke="#a25437" stroke-width="1.7" stroke-dasharray="2 6" stroke-linecap="round"/>
    <use id="mother" href="#varroa"/>
    <use id="daughter" href="#varroa"/>
    <use id="rider" href="#varroa" transform="translate(103 143) rotate(-25)"/>
    <g id="doseMark" fill="none" stroke="#386c68" stroke-width="2.4">
      <circle id="doseRing" cx="104" cy="143" r="16"/>
      <path d="m98 138 10 10m0-10-10 10" stroke-linecap="round"/>
    </g>`;
  section.querySelector('.plate-key svg').innerHTML = '<use href="#varroa"/>';
  const nodes = Object.fromEntries([...art.querySelectorAll('[id]')].map(node => [node.id, node]));
  const trailLength = nodes.miteTrail.getTotalLength();
  const clamp = x => Math.max(0, Math.min(1, x));
  const between = (u, start, end) => clamp((u - start) / (end - start));
  function fade(name, opacity) { nodes[name].style.opacity = opacity; }
  function move(name, x, y, size = 1) {
    nodes[name].setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + size + ')');
  }
  function walk(name, t, size) {
    const point = nodes.miteTrail.getPointAtLength(clamp(t) * trailLength);
    move(name, point.x, point.y, size);
  }

  function draw(i, u) {
    const laying = i === 0, entering = i === 1, capped = i === 2 || i === 3 || i === 7;
    const emerging = i === 4, foraging = i === 5, winter = i === 6;
    const larva = laying ? between(u, .32, .64) : 1;
    const seal = i === 2 ? between(u, 0, .40) : 1;
    const exit = emerging ? between(u, .28, .9) : 0;
    const dose = i === 3 || winter || i === 7;
    const doseHit = dose ? (i === 7 ? .7 : between(u, .14, .7)) : 0;
    const inField = foraging ? between(u, .14, .36) : 0;
    fade('broodEgg', laying ? 1 - larva : 0);
    fade('broodLarva', laying ? larva : entering ? 1 : i === 2 ? 1 - seal : 0);
    fade('pupa', capped ? seal : emerging ? 1 - between(u, 0, .26) : 0);
    fade('lid', capped ? seal : emerging ? 1 - between(u, .05, .35) : 0);
    fade('miteEggs', i === 2 ? between(u, .3, .7) : i === 3 || i === 7 ? 1 : 0);
    fade('newWorker', emerging ? between(u, .03, .29) : 0);
    nodes.newImage.setAttribute('x', 469 + 33 * between(u, .08, .55));
    nodes.newImage.setAttribute('y', 99 - 28 * between(u, .08, .55));
    fade('honeycomb', winter ? .33 : 1 - inField);
    fade('flower', inField);
    fade('fieldBee', foraging ? 1 - between(u, .77, .94) : 0);
    nodes.fieldBee.setAttribute('x', 465 + 40 * between(u, .25, .76));
    nodes.fieldBee.setAttribute('y', 62 + 14 * between(u, .25, .76));
    fade('miteTrail', entering || emerging ? .7 : 0);
    fade('rider', (i < 4 || dose) ? 1 - .88 * doseHit : 0);
    fade('doseMark', dose ? doseHit : 0);
    nodes.doseRing.setAttribute('r', 14 + 17 * doseHit);
    fade('mother', winter ? 1 - .88 * doseHit : 1);
    const travel = entering ? between(u, .04, .88) : capped ? 1 : emerging ? 1 - exit : 0;
    walk('mother', travel, 1);
    if (emerging) {
      const t = 1 - between(u, .39, 1);
      const point = nodes.miteTrail.getPointAtLength(t * trailLength);
      move('daughter', point.x + 20 - 10 * t, point.y - 10 + 18 * t, .71);
    } else {
      move('daughter', capped ? 568 : 148, capped ? 109 : 123, .71);
    }
    fade('daughter', i === 2 ? between(u, .62, .97) : winter ? 1 - .88 * doseHit : i >= 3 ? .93 : 0);
    const state = laying ? (larva < .5 ? 'egg' : 'larva') : entering ? 'larva' : capped ? 'capped' :
      emerging ? 'emerge' : foraging ? (u < .25 ? 'hive' : u < .9 ? 'flower' : 'end') : 'winter';
    get('broodName').textContent = words[state][0];
    get('broodDetail').textContent = (i === 3 || i === 7)
      ? (zh ? '蜡盖遮住了螨' : 'Mites sheltered by wax') : words[state][1];
  }

  const buttons = steps.map(([title], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', (i + 1) + '. ' + title);
    button.title = title;
    button.addEventListener('click', () => {
      const length = section.offsetHeight - section.querySelector('.stage').offsetHeight;
      const top = scrollY + section.getBoundingClientRect().top + length * (i + .5) / steps.length;
      window.scrollTo({top, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    });
    get('idots').append(button);
    return button;
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1, lastProgress = -1;
  function render() {
    const length = Math.max(1, section.offsetHeight - section.querySelector('.stage').offsetHeight);
    const progress = Math.min(steps.length - .0001, clamp(-section.getBoundingClientRect().top / length) * steps.length);
    const i = Math.floor(progress);
    const u = reducedMotion.matches ? (i === 0 ? 0 : .8) : Math.min(1, (progress - i) * 1.25);
    if (current === i && u === lastProgress) return;
    if (current !== i) {
      const [title, caption] = steps[i];
      get('introTitle').textContent = title;
      get('introT').textContent = caption;
      get('introN').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0');
      buttons.forEach((button, k) => {
        if (k === i) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
    }
    draw(i, u);
    current = i;
    lastProgress = u;
  }
  window.addEventListener('scroll', render, {passive: true});
  window.addEventListener('resize', render);
  reducedMotion.addEventListener('change', render);
  render();
}
