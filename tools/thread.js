(() => {
  // One thread through two cards. Both header videos have a red thread in them; this draws the piece between the pictures,
  // starting and ending exactly where the thread is in each video at that moment (heights measured by track_thread.py).
  const LINKS = /*LINKS*/[], DATA = /*DATA*/{}, NS = 'http://www.w3.org/2000/svg';
  const grid = document.querySelector('.grid'), ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  LINKS.forEach((link, n) => {
    const ends = [link.from, link.to].map(id => { const card = document.getElementById(id); return card && { id, card, d: DATA[id], media: card.querySelector('.hero-media'), video: card.querySelector('.hero-media video') }; });
    if (!grid || ends.some(x => !x || !x.video)) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'thread'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<defs><linearGradient id="thread${n}" gradientUnits="userSpaceOnUse"><stop/><stop offset="1" stop-color="#cc0d1b"/></linearGradient></defs><path class="under"/><path stroke="url(#thread${n})"/>`;
    grid.append(svg);
    const grad = svg.querySelector('linearGradient'), paths = svg.querySelectorAll('path');
    // The thread at one side of a picture: where it is, how steep it is, and how wide.
    const at = (end, side, o) => {
      const { d, video, media } = end, t = video.currentTime, box = media.getBoundingClientRect(), pic = video.getBoundingClientRect(), [ys, ms] = d[side];
      let y, m;
      if (!video.played.length) { y = d.poster[side][0]; m = d.poster[side][1]; }
      else { const i = t * d.fps, a = Math.floor(i) % ys.length, b = (a + 1) % ys.length, f = i - Math.floor(i); y = ys[a] + (ys[b] - ys[a]) * f; m = ms[a] + (ms[b] - ms[a]) * f; }
      y /= 1000; m /= 100;
      const sign = side === 'L' ? 1 : -1, p = { x: (side === 'L' ? box.left : box.right) - o.left, y: pic.top + y * pic.height - o.top, m, w: box.height * .009, in: sign * 2 };
      const k = link.knot;                             // while the picture shows an emblem instead of the thread, tie the thread to it
      if (k && k.mod === end.id && video.played.length) { const u = ease((t - k.from) / .3) * (1 - ease((t - k.to + .25) / .25));
        p.x += u * (pic.left + k[side][0] * pic.width - o.left - p.x); p.y += u * (pic.top + k[side][1] * pic.height - o.top - p.y); p.m *= 1 - u; }
      return p;
    };
    const draw = () => {
      const home = ends.every(x => grid.contains(x.card)); svg.style.display = home ? '' : 'none'; if (!home) return;
      const o = grid.getBoundingClientRect(), a = ends[0].media.getBoundingClientRect(), b = ends[1].media.getBoundingClientRect();
      const row = Math.abs(a.top - b.top) < a.height / 2, side = row ? b.left > a.left : b.left > a.left + 4;
      const p = at(ends[0], side ? 'R' : 'L', o), q = at(ends[1], side ? 'L' : 'R', o);
      let d = `M${p.x} ${p.y}`;
      if (row) { const w = (q.x - p.x) * .5; d += `C${p.x + w} ${p.y + w * p.m} ${q.x - w} ${q.y - w * q.m} ${q.x} ${q.y}`; }
      else {                                           // the next card is a row further down: the thread hangs down between the two columns
        const x = (p.x + (side ? b.left : b.right) - o.left) / 2, h = q.y - p.y, r = Math.min(34, h / 5), T = ends[0].video.currentTime * Math.PI / 4;
        const sway = f => 2.5 * Math.sin(T + f * 7), x1 = x + sway(0), x2 = x + sway(.5), x3 = x + sway(1), y1 = p.y + r, y2 = p.y + h / 2, y3 = q.y - r, v = (y2 - y1) * .4;
        d += `C${x1} ${p.y + (x1 - p.x) * p.m} ${x1} ${p.y + r * .3} ${x1} ${y1}C${x1} ${y1 + v} ${x2} ${y2 - v} ${x2} ${y2}C${x2} ${y2 + v} ${x3} ${y3 - v} ${x3} ${y3}C${x3} ${q.y - r * .3} ${x3} ${q.y - (q.x - x3) * q.m} ${q.x} ${q.y}`;
      }
      const all = `M${p.x + p.in} ${p.y + p.in * p.m}L` + d.slice(1) + `L${q.x + q.in} ${q.y + q.in * q.m}`; // a little way into both pictures, so no gap can show
      const k = +getComputedStyle(ends[0].card).getPropertyValue('--k') || 0;
      grad.firstChild.setAttribute('stop-color', `rgb(${172 + 40 * k} ${2 + 10 * k} ${6 + 6 * k})`);
      for (const [key, v] of Object.entries({ x1: p.x, y1: p.y, x2: q.x, y2: q.y })) grad.setAttribute(key, v);
      paths.forEach((e, i) => { e.setAttribute('d', i ? all : d); e.setAttribute('stroke-width', p.w + (i ? 0 : 3)); });
    };
    let seen = false, id = 0;
    const loop = () => { draw(); id = seen ? requestAnimationFrame(loop) : 0; };
    draw();
    const eye = new IntersectionObserver(l => { l.forEach(x => { x.target.onScreen = x.isIntersecting; }); seen = ends.some(x => x.media.onScreen); if (seen && !id) id = requestAnimationFrame(loop); });
    ends.forEach(x => eye.observe(x.media)); addEventListener('resize', draw);
  });
})();
