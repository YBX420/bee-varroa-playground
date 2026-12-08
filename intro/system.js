function mountColonyAtlas() {
  const host = document.getElementById('colonyAtlas');
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (en, cn) => zh ? cn : en;
  const plans = [[REC.join(','), t('Sep + Oct', '9 月 + 10 月')], ['20,105', t('Jan + Apr', '1 月 + 4 月')], ['', t('No treatment', '不用药')]];
  host.innerHTML = `
    <header class="atlas-head">
      <h2 id="systemHeading">${t('How the colony model works', '蜂群系统如何运转')}</h2>
      <nav><a href="#firstYear">${t('Population curves ↓', '种群曲线 ↓')}</a><a href="#yearWheel">${t('Treatment wheel ↓', '用药年转盘 ↓')}</a></nav>
    </header>
    <div class="atlas-page">
      <div class="atlas-canvas"><svg class="atlas-map" viewBox="0 0 1380 600" role="img" aria-labelledby="systemHeading mapDesc"></svg></div>
      <div class="atlas-dose">
        <h3>${t('At each treatment', '每次施药时')}</h3>
        <span><b>−2%</b>${t('adult workers', '成蜂（含采集蜂）')}</span>
        <span><b>−95%</b>${t('mites on bees', '蜂体上的螨')}</span>
        <span><b>0%</b>${t('mites in cells killed', '巢房内螨的杀灭率')}</span>
      </div>
      <details class="atlas-equations">
        <summary>${t('Equations behind the arrows', '查看图中各流量的方程')}</summary>
        <div class="rates" lang="en">
          <span>dH/dt = L(t) N/(w + N) − HR − γNH</span>
          <span>dF/dt = HR − (m + b)F</span>
          <span>dVₚ/dt = νsₑVᵣ − (a + δ)Vₚ</span>
          <span>dVᵣ/dt = aVₚ − sₑVᵣ</span>
        </div>
        <p>${t('N = H + F. Net recruitment R = α − σF/(k + N). During brood season, entry a = gN and the return multiplier ν = 1.42. In winter a = 0 and ν = 1. Mean residence in a capped cell is 11.75 days. The loss rate δ for mites on bees is 0.006 per day in brood season and 0.002 in winter.', 'N = H + F。净招募率 R = α − σF/(k + N)。育虫期入房率 a = gN，出房乘数 ν = 1.42。越冬期 a = 0，ν = 1。封盖巢房内平均停留 11.75 天。蜂体上的螨每日自然死亡率 δ 在育虫期为 0.006，越冬期为 0.002。')}</p>
        <p id="harmEquation"></p>
      </details>
    </div>
    <section class="atlas-output" id="firstYear" aria-labelledby="curveHeading">
      <div class="atlas-plot-head">
        <div><h2 id="curveHeading">${t('The first year after mites arrive', '染螨后第一年的种群变化')}</h2>
        <p>${t('Gold shading marks brood season. Blue lines mark treatments given.', '金色底纹表示育虫期，蓝色竖线标出实际施药日。')}</p></div>
        <div class="atlas-plans" role="group" aria-label="${t('Treatment schedule', '用药方案')}">${plans.map(([v, label]) => `<button type="button" class="chip" data-preset="${v}">${label}</button>`).join('')}</div>
      </div>
      <div class="atlas-canvas"><svg class="atlas-series" viewBox="0 0 1380 754" role="img" aria-labelledby="curveHeading" aria-describedby="curveDescription"></svg></div>
      <div class="atlas-inspect"><label for="systemDay">${t('Inspect a day', '查看某一天')}</label><input id="systemDay" type="range" min="0" max="365" value="0" step="1"><output id="systemDate" for="systemDay"></output></div>
    </section>`;
  const map = host.querySelector('.atlas-map');
  const graph = host.querySelector('.atlas-series');
  const slider = host.querySelector('#systemDay');
  const mapView = drawColonyMap(map, t);
  let graphView, samples;
  function inspect(index) {
    const q = samples[index];
    slider.value = index;
    const day = dateOf(q[0]) + (q[0] >= 365 ? t(' · year 2', ' · 第 2 年') : '');
    const counts = [q[4], q[5], q[3], q[2]].map(fmt);
    mapView.snapshot.textContent = t('Snapshot · ', '种群快照 · ') + day;
    counts.forEach((n, i) => {mapView.counts[i].textContent = n;});
    graphView.select(q);
    host.querySelector('#systemDate').textContent = day;
    slider.setAttribute('aria-valuetext', `${day}, H ${counts[0]}, F ${counts[1]}, Vᵣ ${counts[2]}, Vₚ ${counts[3]}`);
  }
  slider.addEventListener('input', () => inspect(Number(slider.value)));
  graph.addEventListener('pointermove', event => {
    if (!graphView || event.pointerType === 'touch') return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(graph.getScreenCTM().inverse());
    const index = graphView.indexAt(point.x);
    if (index !== null && index !== Number(slider.value)) inspect(index);
  });
  return function refresh(run, law) {
    const previous = Number(slider.value);
    const stop = run.intro + 365;
    samples = run.pts.slice(0, 367).filter(q => q[0] <= stop);
    const total = law === 'mass_action';
    mapView.cellHarm.style.display = total ? '' : 'none';
    mapView.harmSource.textContent = total ? t('All mites', '全部螨') : law === 'ratio' ? t('Riding mites per adult', '每只成蜂的携螨数') : t('Mites on bees', '蜂体上的螨');
    host.querySelector('#harmEquation').textContent = t('Selected forager harm law', '当前的采集蜂受害项') + '  b = ' +
      (total ? 'c fref (Vₚ + Vᵣ) / Nref' : law === 'ratio' ? 'c Vₚ / N' : 'c Vₚ / Nref') + '.';
    graphView = drawColonySeries(graph, samples, run, t);
    slider.max = samples.length - 1;
    inspect(Math.min(previous, samples.length - 1));
  };
}

function drawColonyMap(svg, t) {
  const text = (x, y, label, cls = 'detail', anchor = 'start') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${label}</text>`;
  const link = (d, kind, arrow = true) => `<path d="${d}" fill="none" stroke="var(--${kind})" stroke-width="${kind === 'blue' ? 1.8 : 2.7}" ${kind === 'blue' ? 'stroke-dasharray="5 5"' : ''} ${arrow ? `marker-end="url(#arr-${kind})"` : ''}/>`;
  const rule = (x, y, end) => `<path d="M${x} ${y}H${end}" class="hair"/>`;
  function stock(x, y, symbol, name, color, icon) {
    const bee = color === 'forest';
    return `<g transform="translate(${x} ${y})">
      <rect width="264" height="112" rx="3" fill="${bee ? '#e8eee1' : '#f4e3d3'}" stroke="var(--${color})" stroke-width="1.5"/>
      <path d="M2 1V111" stroke="var(--${color})" stroke-width="4"/>
      ${text(18, 41, symbol, `symbol ${color}`)}${text(75, 39, name, `stock-title ${color}`)}
      <path d="M18 53H247" stroke="${bee ? '#bac9b6' : '#dcc0a9'}"/>
      <text x="18" y="91" class="value ${color}" data-count></text>${icon}
    </g>`;
  }
  const bee = '<image href="intro/worker.webp" x="172" y="53" width="70" height="53"/>';
  const comb = '<image href="intro/comb.webp" x="191" y="58" width="45" height="45"/>';
  const mites = '<g transform="translate(204 78) rotate(-15)"><use href="#atlas-mite"/></g><g transform="translate(231 88) rotate(22) scale(.68)"><use href="#atlas-mite"/></g>';
  const arrowDefs = ['forest','rust','blue'].map(k => `<marker id="arr-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.7" markerHeight="4.7" orient="auto"><path d="M0 0 10 5 0 10Z" fill="var(--${k})"/></marker>`).join('');
  const broodMonths = Array.from({length:13}, (_,i) => `<path d="M${40 + i*19} 474v${i%3 === 0 ? 10 : 5}" stroke="#817e66"/>`).join('');
  svg.innerHTML = `
    <desc id="mapDesc">${t('Hive workers become foragers. The adult population helps determine brood-cell entry. Mites breed under wax, return to adult bees and increase forager mortality. Treatment kills exposed mites and a small fraction of the workers.', '内勤蜂转为采集蜂。成蜂总数影响螨的入房率。螨在封盖巢房繁殖，出房后回到成蜂身上，并增加采集蜂死亡率。用药杀灭暴露的螨，也损失少量成蜂。')}</desc>
    <defs>${arrowDefs}<g id="atlas-mite">
      <path d="M-8-4l-5-6m10 4-3-8m8 7 3-8m4 12 7-7m-23 9-6 7m11-6-2 10m6-9 4 9m3-13 8 6" stroke="#693d2c" fill="none" stroke-width="1.7" stroke-linecap="round"/>
      <ellipse rx="11" ry="7.4" fill="#ae5b3b" stroke="#633b2e" stroke-width="1.4"/><path d="M-7-2q4-4 10-3" fill="none" stroke="#f2b58a" stroke-width="1.6"/>
    </g></defs>
    ${text(34,49,t('Worker population','工蜂种群'),'lane forest')}${rule(342,40,880)}
    <g transform="translate(931 39)">
      ${link('M0 0h33','forest')}${text(44,5,t('Flow','流量'))}
      ${link('M110 0h33','blue')}${text(155,5,t('Influence','影响'))}
    </g>
    <text x="1342" y="44" text-anchor="end" class="detail" id="mapSnapshot"></text>
    <g>
      <image href="intro/comb.webp" x="33" y="107" width="71" height="71"/>
      ${text(119,125,t('Worker brood','工蜂幼体'),'flow-label')}${text(119,151,t('Egg → larva → pupa','卵 → 幼虫 → 蛹'))}
      ${text(119,175,t('≈21 days to emerge','约 21 天后出房'))}
      ${link('M275 147H353','forest')}
      ${text(34,220,t('Seasonal laying and colony size set','季节性产卵和成蜂数量共同决定'))}
      ${text(34,241,t('the supply of new adult workers.','新工蜂的补充速度。'))}
    </g>
    ${stock(360,91,'H',t('Hive workers','内勤蜂'),'forest',bee)}
    ${stock(832,91,'F',t('Foragers','采集蜂'),'forest',bee)}
    ${link('M625 147H825','forest')}
    ${text(728,125,t('Recruitment','招募为采集蜂'),'flow-label forest','middle')}
    ${text(728,174,'H · R','math','middle')}
    ${text(728,196,t('Slows as F/N rises','采集蜂占比越高，招募越慢'),'detail','middle')}
    ${link('M1097 147H1181','forest')}
    ${text(1195,140,t('Forager deaths','采集蜂死亡'),'flow-label')}
    ${text(1195,167,'(m + b) F','math')}
    ${link('M382 204v32','forest')}
    ${text(396,235,t('Crowding loss · γNH','拥挤损失 · γNH'),'detail')}
    ${link('M574 204v56h372v-56','blue',false)}
    <rect x="591" y="245" width="273" height="27" fill="#fcfaef"/>
    ${text(728,264,t('Adult population  N = H + F','成蜂总数  N = H + F'),'flow-label','middle')}
    ${link('M728 276v94','blue')}
    ${text(744,309,t('Larger colonies increase','育虫期内，成蜂越多，'),'detail')}
    ${text(744,330,t('entry during brood season.','螨的入房速率越高。'),'detail')}
    ${text(34,346,t('Varroa population','瓦螨种群'),'lane rust')}${rule(342,338,675)}
    ${text(38,405,t('Brood season','育虫期'),'flow-label')}
    ${text(38,430,t('Mid-April to mid-October','4 月中旬至 10 月中旬'))}
    <rect x="40" y="458" width="228" height="16" fill="#e4e6db"/>
    <rect x="${40+228*B0/365}" y="458" width="${228*TB/365}" height="16" fill="#d3aa60"/>
    ${broodMonths}
    ${text(40,506,t('Jan','1 月'))}${text(154,506,t('Jul','7 月'),'detail','middle')}${text(268,506,t('Dec','12 月'),'detail','end')}
    ${text(38,538,t('Winter closes new cell entry.','越冬期停止新螨入房。'))}
    ${stock(360,409,'Vᵣ',t('Mites in cells','巢房内的螨'),'rust',comb)}
    ${stock(832,409,'Vₚ',t('Mites on bees','蜂体上的螨'),'rust',mites)}
    ${text(728,397,t('Brood-cell entry','封盖前入房'),'flow-label rust','middle')}
    ${link('M830 432H626','rust')}${text(728,454,'a · Vₚ','math','middle')}
    ${text(728,484,t('Emergence','随新蜂出房'),'flow-label rust','middle')}
    ${link('M626 500H827','rust')}
    ${text(728,528,t('1.42× in brood season','育虫期出房乘数 1.42'),'detail','middle')}
    <g id="cellHarm">${link('M496 522v54h650v-88','blue',false)}</g>
    ${link('M1097 487h49V152','blue')}
    <circle cx="1146" cy="487" r="3.1" fill="var(--blue)"/>
    ${text(1164,307,t('Forager harm','采集蜂受害'),'flow-label')}
    <text x="1164" y="332" id="harmSource" class="detail"></text>
    ${text(1164,354,t('set the added','决定额外的'),'detail')}
    ${text(1164,375,t('mortality rate b.','死亡率 b。'),'detail')}
    ${link('M853 523v26','rust')}
    ${text(869,551,t('Natural loss · δVₚ','自然死亡 · δVₚ'),'detail')}
    ${text(36,578,t('Capped-cell residence ≈12 days','封盖房内停留约 12 天'),'detail')}
  `;
  return {counts: [...svg.querySelectorAll('[data-count]')], snapshot: svg.querySelector('#mapSnapshot'),
    harmSource: svg.querySelector('#harmSource'), cellHarm: svg.querySelector('#cellHarm')};
}

function drawColonySeries(svg, samples, run, t) {
  const left = 92, right = 1340, start = run.intro, end = start + 365;
  const x = day => left + (right - left) * (day - start) / 365;
  const last = samples[samples.length - 1][0];
  const doses = run.acts.filter(day => day >= start && day <= end);
  const doseSet = new Set(doses);
  const monthName = new Intl.DateTimeFormat(document.documentElement.lang, {month:'short',timeZone:'UTC'});
  const rows = [
    {title:t('Adult workers','成蜂数量'), top:80, bottom:333, columns:[1,4,5], colors:['#283c35','#3b7267','#708844'], dashes:['2 5','none','8 4'], names:[t('Total adults','成蜂总数'),t('Hive workers','内勤蜂'),t('Foragers','采集蜂')]},
    {title:t('Varroa mites','瓦螨数量'), top:445, bottom:698, columns:[2,3], colors:['#854331','#ce7d33'], dashes:['none','8 4'], names:[t('On adult bees','蜂体上的螨'),t('In brood cells','巢房内的螨')]}
  ];
  svg.replaceChildren();
  el('desc',{id:'curveDescription'},svg,t('Two time series share a calendar axis. The first shows hive workers and foragers, the second shows riding and reproductive mites. The slider reads the four counts for a day.','两幅图共用日期轴，分别显示内勤蜂与采集蜂、蜂体螨与巢房螨。可用滑块读取任一天的四组数量。'));
  const label = (x,y,content,cls,anchor='start') => el('text',{x,y,class:cls,'text-anchor':anchor},svg,content);
  const line = (x1,y1,x2,y2,attrs) => el('line',{x1,y1,x2,y2,...attrs},svg);
  const dots = [], readouts = [], cursors = [];
  for (const row of rows) {
    const max = Math.max(1,...samples.flatMap(q => row.columns.map(c => q[c] / (doseSet.has(q[0]) ? (c===2 ? .05 : c===3 ? 1 : .98) : 1))));
    const power = 10 ** Math.floor(Math.log10(max / 4));
    const tick = ([1,2,2.5,5,10].find(n => n*power >= max/4) || 10) * power;
    const ceiling = Math.ceil(max/tick)*tick;
    row.y = n => row.bottom - Math.max(0,n)/ceiling*(row.bottom-row.top);
    label(33,row.top-35,row.title,'panel-title');
    row.columns.forEach((c,i) => {
      const pos = right - (row.columns.length-i)*280;
      line(pos,row.top-41,pos+36,row.top-41,{stroke:row.colors[i],'stroke-width':3,'stroke-dasharray':row.dashes[i]});
      label(pos+46,row.top-36,row.names[i],'legend');
      const val = label(pos+240,row.top-36,'','legend','end');
      readouts.push({val,c});
    });
    for (let year = Math.floor(start/365); year <= Math.floor(end/365); year++) {
      const a = Math.max(start,year*365+B0), b = Math.min(end,year*365+B1);
      if (b>a) el('rect',{x:x(a),y:row.top,width:x(b)-x(a),height:row.bottom-row.top,fill:'#f4e8c7'},svg);
    }
    for (let n=0; n <= ceiling + tick*.01; n+=tick) {
      line(left,row.y(n),right,row.y(n),{stroke:'#c3c9b7','stroke-width':n? .85:1.35});
      label(left-12,row.y(n)+5,fmt(n),'axis','end');
    }
    if (row === rows[0]) {
      line(left,row.y(1000),right,row.y(1000),{stroke:'#a05448','stroke-width':1.15,'stroke-dasharray':'4 5'});
      const weak = run.dip !== null && run.dip <= end;
      const note = weak
        ? t('Below 1,000 adult workers for 14 days as of ', '截至该日成蜂已连续 14 天低于 1,000 只 · ') + dateOf(run.dip)
        : t('Weak-colony threshold · fewer than 1,000 adult workers for 14 days', '弱群阈值 · 成蜂连续 14 天少于 1,000 只');
      line(left,row.bottom+23,left+29,row.bottom+23,{stroke:'#a05448','stroke-width':1.3,'stroke-dasharray':'4 5'});
      label(left+38,row.bottom+28,note,'axis');
    }
    doses.forEach(day => {
      line(x(day),row.top,x(day),row.bottom,{stroke:'#44728a','stroke-width':1.6,'stroke-dasharray':'5 4'});
      if (row===rows[0]) {
        const near = doses.some(other => other < day && day-other < 22);
        const align = x(day)>right-75 ? 'end' : 'start';
        label(x(day)+(align==='end'?-3:3),near?row.top+17:row.top-5,dateOf(day),'dose-label',align);
      }
    });
    row.columns.forEach((c,i) => {
      const path=[];
      const append = (day,value) => path.push((path.length?'L':'M')+x(day).toFixed(2)+' '+row.y(value).toFixed(2));
      for (const q of samples) {
        if (doseSet.has(q[0])) {
          const survival = c===2 ? .05 : c===3 ? 1 : .98;
          append(q[0],q[c]/survival);
        }
        append(q[0],q[c]);
      }
      el('path',{d:path.join(' '),fill:'none',stroke:row.colors[i],'stroke-width':3.2,
        'stroke-linejoin':'round','stroke-dasharray':row.dashes[i],'data-series':c},svg);
    });
    if (run.collapse !== null && run.collapse <= end) {
      const cx=x(run.collapse);
      line(cx,row.top,cx,row.bottom,{stroke:'#6a463a','stroke-dasharray':'2 4','stroke-width':1.4});
      if(row===rows[0]) label(cx+(cx>right-190?-7:7),row.bottom-12,t('Collapse · ','蜂群崩溃 · ')+dateOf(last),'axis',cx>right-190?'end':'start');
    }
    const cursor = line(left,row.top,left,row.bottom,{stroke:'#38493c','stroke-width':1.25,'pointer-events':'none'});
    cursors.push(cursor);
    row.columns.forEach((c,i) => dots.push({c, row, dot:el('circle',{r:4.5,fill:row.colors[i],stroke:'#fff9ec','stroke-width':1.7},svg)}));
  }
  for(let year=Math.floor(start/365);year<=Math.floor(end/365);year++) {
    let d=year*365;
    MD.forEach((days,month) => {
      if(d>=start && d<end-3) {
        line(x(d),699,x(d),706,{stroke:'#899687'});
        label(x(d),733,monthName.format(Date.UTC(2025,month,1)),'axis','middle');
      }
      d+=days;
    });
  }
  return {
    indexAt(px) {
      if(px < left || px > x(last)+1) return null;
      return Math.max(0, Math.min(samples.length-1, Math.round((px-left)*365/(right-left))));
    },
    select(q) {
      const pos=x(q[0]);
      cursors.forEach(n=>{n.setAttribute('x1',pos);n.setAttribute('x2',pos);});
      dots.forEach(({dot,row,c})=>{dot.setAttribute('cx',pos);dot.setAttribute('cy',row.y(q[c]));});
      readouts.forEach(({val,c})=>{val.textContent=fmt(q[c]);});
    }
  };
}
