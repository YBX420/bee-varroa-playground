/* The story is drawn on a 360 × 202 canvas. Scroll position is the animation clock. */
(() => {
  const story = document.querySelector('.hive-story');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = story.querySelector('.hive-stage');
  const beats = [...story.querySelectorAll('.hive-beat')];
  const canvases = beats.map(beat => beat.querySelector('canvas'));
  const frames = canvases.map(frame => {
    const canvas = frame.cloneNode();
    canvas.removeAttribute('role');
    canvas.removeAttribute('aria-label');
    stage.append(canvas);
    return canvas;
  });
  const width = 360, height = 202;
  const clamp = (n, max = 1) => Math.max(0, Math.min(max, n));
  const ease = n => n * n * (3 - 2 * n);
  const phase = (p, start, end) => ease(clamp((p - start) / (end - start)));
  const mix = (a, b, p) => a + (b - a) * p;
  const ink = '#261d27', wood = '#81452e', wax = '#f4a93f';
  const dimWax = '#b97536', lightWax = '#ffd773';
  const blue = '#81eee1', cream = '#fff1be';
  let g;
  function rect(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function poly(points, color) {
    g.fillStyle = color;
    g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
    g.fill();
  }
  function at(x, y, scale, flipped, draw) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(flipped ? -scale : scale, scale);
    draw();
    g.restore();
  }
  function mark(x, y, color, surprise = true) {
    if (surprise) rect(x, y, 3, 8, color);
    else {
      rect(x, y, 7, 3, color);
      rect(x + 5, y + 2, 3, 4, color);
      rect(x + 2, y + 5, 4, 4, color);
    }
    rect(x + 2 * !surprise, y + 11, 3, 3, color);
  }

  // An intentionally lopsided worker, with a separate face and wings for each pose.
  function bee(x, y, size, p, {flip = false, tired = false, startle = false} = {}) {
    at(x, y, size, flip, () => {
      const wing = Math.round(5 * Math.sin(p * 61));
      rect(-14, -23 + wing, 17, 18 - wing, '#8aaeb0');
      rect(-17, -25 + wing, 13, 17 - wing, '#c4eeeb');
      rect(0, -22 - wing, 19, 18 + wing, '#9dd4d4');
      rect(3, -24 - wing, 14, 15 + wing, '#e0fbec');
      rect(-23, 7, 40, 6, ink);
      rect(-20, 12, 5, 6, '#432e34'); rect(-9, 12, 5, 7, '#432e34');
      rect(7, 12, 5, 6, '#432e34');
      rect(-28, -7, 8, 5, '#60413a');
      rect(-23, -11, 38, 23, ink);
      rect(-22, -12, 36, 7, '#ffda67');
      rect(-23, -6, 36, 15, '#ec9e35');
      rect(-19, -11, 6, 20, '#754831'); rect(-6, -11, 6, 20, '#754831');
      rect(-19, -12, 6, 4, '#ab6936'); rect(-6, -12, 6, 4, '#ab6936');
      rect(9, -12, 23, 24, ink);
      rect(9, -13, 23, 6, '#ffdb6f');
      rect(9, -8, 23, 18, '#f8ba4a');
      rect(13, -19, 3, 7, '#4d3738'); rect(10, -22, 6, 3, '#4d3738');
      rect(25, -20, 3, 8, '#4d3738'); rect(25, -23, 6, 3, '#4d3738');
      if (tired) {
        rect(13, -4, 7, 3, '#986b39'); rect(23, -3, 6, 3, '#986b39');
        rect(16, -1, 3, 4, ink); rect(25, 0, 3, 3, ink);
      } else {
        rect(14, -4, 5, startle ? 8 : 6, ink); rect(25, -4, 4, startle ? 8 : 6, ink);
        if (startle) { rect(15, -4, 2, 3, cream); rect(26, -4, 2, 3, cream); }
      }
      rect(17, 6, startle ? 6 : 5, startle ? 4 : 2, '#60413a');
      rect(27, 4, 3, 2, '#e38b4c');
    });
  }
  function mite(x, y, size, p, rattled = false) {
    at(x, y, size, false, () => {
      const foot = Math.round(2 * Math.sin(p * 70));
      for (let i = 0; i < 4; i++) {
        rect(-12 + i * 8, -8 - (i % 2 ? foot : 0), 3, 4, '#ab343f');
        rect(-12 + i * 8, 6 + (i % 2 ? foot : 0), 3, 4, '#ab343f');
      }
      rect(-15, -5, 30, 12, '#73263b');
      rect(-12, -8, 24, 14, rattled ? '#ff7959' : '#df5147');
      rect(-8, -8, 17, 2, '#ff8d62');
      rect(-6, -4, 5, 4, cream); rect(4, -4, 5, 4, cream);
      rect(rattled ? -5 : -3, -3, 2, 3, ink); rect(7, -3, 2, 3, ink);
      rect(-2, 3, 6, rattled ? 3 : 1, '#73263b');
    });
  }
  function larva(x, y, size, pupa = false) {
    at(x, y, size, false, () => {
      for (let i = 0; i < 4; i++) {
        rect(-17 + 7*i, (i+1)%3, 11, 14, '#ad784e');
        rect(-17 + 7*i, -3 + (i+1)%3, 10, 14, '#e3c290');
        rect(-16 + 7*i, -3 + (i+1)%3, 7, 4, cream);
      }
      rect(5, -9, 14, 15, '#f3d7a0');
      rect(9, -4, 5, 2, '#735144');
      if (pupa) {
        rect(-10, -7, 15, 9, '#c29e79'); rect(-12, -8, 16, 5, cream);
        rect(3, 7, 12, 3, '#a47658');
      }
    });
  }
  function honeyShape(x, y, r, fill) {
    poly([[x-r,y-6],[x-r+4,y-6],[x-r+4,y-r*.7],[x+r-4,y-r*.7],[x+r-4,y-6],
      [x+r,y-6],[x+r,y+6],[x+r-4,y+6],[x+r-4,y+r*.7],[x-r+4,y+r*.7],[x-r+4,y+6],[x-r,y+6]],fill);
  }
  function backdrop(winter) {
    const low = winter ? '#253d4d' : '#503037';
    rect(0, 0, width, height, winter ? '#314859' : '#3c2933');
    for (let j=0; j<5; j++) for (let i=0; i<10; i++) {
      const x=23+i*39+(j%2)*19, y=12+j*32;
      honeyShape(x,y,19,low);
      honeyShape(x,y-1,15,winter ? '#2c4354' : '#412a31');
      rect(x-8,y+8,16,2,winter ? '#3a5360' : '#5d3636');
    }
    rect(0, 165, width, 37, winter ? '#372f38' : '#533637');
    rect(0, 161, width, 5, winter ? '#658183' : '#754638');
    for (let i=0; i<18; i++) rect(126+(51*i)%233, 171+(11*i)%30, 4+(7*i)%12, 2,low);
  }
  function chamber(x, y, w, h) {
    rect(x-12, y-3, w+25, h+23, wood);
    rect(x-8, y+1, w+17, h+16, dimWax);
    rect(x, y, w, h, '#5c3537');
    rect(x+9, y+6, w-18, h-14, '#492b32');
    rect(x-10, y+h-3, w+22, 9, wax);
    rect(x-7, y+h-3, w+16, 3, lightWax);
    for (let i=0; i<6; i++) rect(x-7+i*17,y+h+8+i%2*3,7,3,'#9c5831');
  }
  function cap(x, y, w) {
    rect(x-3,y-2,w+6,11,wood);
    rect(x,y-4,w,10,wax);
    rect(x+3,y-4,w-6,3,lightWax);
    for(let i=0;i<w-8;i+=15) rect(x+6+i,y+2,5,2,'#d18339');
  }
  function dust(x, y, p, direction = 1) {
    for (let i=0; i<16; i++) {
      const offset = (11*i + Math.round(110*p)) % 117;
      rect(x+direction*offset, y + (23*i)%39, i%4===0 ? 4 : 2, 2, i%3===0 ? '#d4fff0' : blue);
    }
  }

  function render(canvas, shot, progress) {
    g = canvas.getContext('2d');
    if (!g) return;
    const p = ease(progress);
    backdrop(shot===5);
    if (shot === 0) {
      chamber(273, 113, 70, 47);
      larva(310, 135, .78);
      const x=mix(199,264,p), y=89+4*Math.sin(p*7);
      bee(x,y,1.54,p);
      mite(x-7,y-21,.78,p*.15);
      if (p>.53) mark(x+48,y-28,lightWax,false);
    } else if (shot === 1) {
      chamber(208, 91, 125, 67);
      larva(285,129,1.15);
      const jump=phase(p,.12,.52), sneak=phase(p,.49,.91);
      bee(mix(181,171,p),mix(65,48,p),.76,p);
      mite(mix(174,228,jump)+44*sneak,65+56*jump-29*Math.sin(Math.PI*jump),.79,p);
      if(p>.4) mark(303,104,cream,false);
    } else if (shot === 2) {
      chamber(205, 92, 124, 66);
      cap(202, mix(51,90,phase(p,.02,.44)), 130);
      larva(282,126,1.09,true);
      mite(225,129,.76,p);
      for(let i=0;i<3;i++) if(p>.36+i*.12) {
        rect(243+i*6,137-i%2*3,4,5,'#ba875e');
        rect(243+i*6,136-i%2*3,3,4,cream);
      }
    } else if (shot === 3) {
      chamber(205, 91, 124, 67);
      cap(202,89,130);
      larva(282,127,1.08,true); mite(225,132,.73,0);
      mite(246,139,.41,.08);
      const hit=phase(p,.28,.86), x=253+18*hit, y=52-6*hit;
      bee(x,y,.94,p,{startle:p>.28});
      if(p>.14) dust(152,35,p);
      if (hit<.94) mite(x-7+47*hit,y-13-22*hit,.56,p,true);
      if(p>.34 && p<.88) mark(281+Math.round(43*hit),24,blue);
    } else if (shot === 4) {
      chamber(219, 91, 108, 68);
      const rise=phase(p,.13,.82);
      const x=269-24*rise, y=102-53*rise;
      bee(x,y,1.26,p,{tired:true,flip:true});
      mite(x+11,y-17,.73,p*.12); mite(x+29,y-13,.42,p*.11);
      cap(212,90,43);
      cap(290,90,43);
      if (rise<.35) cap(249,90,48);
      if(rise>.25) for(let i=0;i<6;i++) {
        const spread=Math.round(25*rise);
        rect(265+(i-3)*spread/2,82+(i%2?-spread:spread),5,4,i%2?wax:lightWax);
      }
      if (rise>.68) { mark(195,30,cream,false); mark(186,42,'#c1b284',false); }
    } else {
      chamber(258, 46, 72, 37); chamber(259,109,70,35);
      for(let i=0;i<3;i++) {
        const x=179+(i%2)*40, y=110+Math.floor(i/2)*40;
        bee(x,y,.67,p,{startle:p>.48,flip:true});
        if (p<.82) mite(x+6+46*phase(p,.46,.81),y-12-24*phase(p,.46,.81),.43,p,true);
      }
      if (p>.26) dust(139,75,p); if(p>.38) dust(138,121,p+.28);
    }
  }

  let pending = false;
  function paint() {
    pending = false;
    if (motion.matches) return;
    const camera = stage.offsetHeight / 2;
    const tops = beats.map(beat => beat.getBoundingClientRect().top);
    if (tops[0] > camera || tops.at(-1) < -stage.offsetHeight) return;
    const fades = tops.map((top,i) => i ? ease(clamp((camera-top)/(camera*.84)+.5)) : 1);
    const base = fades.lastIndexOf(1);
    for (let i = 0; i < frames.length; i++) {
      const visible = i >= base && fades[i] > 0;
      frames[i].style.opacity = visible ? fades[i] : 0;
      if (visible) {
        const progress = i === 0
          ? -tops[i] / (beats[i].offsetHeight * .78)
          : (camera-tops[i]) / beats[i].offsetHeight;
        render(frames[i], i, clamp(progress));
      }
    }
  }
  function schedule() {
    if (pending || motion.matches) return;
    pending = true;
    requestAnimationFrame(paint);
  }
  function syncMotion() {
    story.classList.toggle('is-playing', !motion.matches);
    paint();
  }
  const freeze = [.52,.7,.8,.59,.83,.6];
  canvases.forEach((canvas,i) => render(canvas, i, freeze[i]));
  motion.addEventListener('change', syncMotion);
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  syncMotion();
})();
