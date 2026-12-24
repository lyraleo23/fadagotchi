/* ---------- 3f. ARTE DE NATAL (visuais vetoriais) ----------
   Peças do evento para o Suave, o Ilustrado e o Pintado, em unidades do
   mundo (192×120) e com o contexto g recebido de quem chama. O Pixel art e
   o LCD têm a própria versão. T(c) aplica a luz da hora numa cor.
   tree() e houseLights() devolvem os brilhos [x, y, raio, cor, força].    */
const NatalArt = (() => {
  const GROUND = 100, W = 192, H = 120, SNOW = 0xf4f8ff;
  const BULBS = [0xff5a5a, 0xffd95a, 0x6fd8ff, 0xff8fd0, 0x8cf08c];
  const css = (n, a = 1) => `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  function mix(a, b, t) { const c = k => Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t); return (c(16) << 16) | (c(8) << 8) | c(0); }
  const winter = (c, k = .84) => mix(c, SNOW, k);
  function ell(g, x, y, rx, ry, f, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fillStyle = f; g.fill(); }
  function grad(g, x0, y0, x1, y1, ...cs) { const r = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => r.addColorStop(i / (cs.length - 1), css(c))); return r; }
  function line(g, c, w) { g.strokeStyle = css(c); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
  function star5(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
  // pisca-pisca: cada lâmpada acende num ritmo
  const lit = (t, i) => .45 + .55 * Math.max(0, Math.sin(t * .0028 + i * 2.1));
  function bulb(g, x, y, i, t, out) { const c = BULBS[i % 5], a = lit(t, i); ell(g, x, y, .75, .9, css(mix(mix(c, 0x3a2030, .45), mix(c, 0xffffff, .35), a))); out.push([x, y, 4.5, c, .6 * a]); }

  function tree(g, t, T) {
    const x = Natal.tree.x * W, b = GROUND + 1.5, out = [];
    ell(g, x, b, 13, 2, css(T(0x5a78a0), .3));
    g.fillStyle = grad(g, x - 1.6, 0, x + 1.6, 0, T(0x9a6440), T(0x55331e)); g.fillRect(x - 1.6, b - 5, 3.2, 5);
    const tiers = [[b - 4, 12, 13], [b - 13, 9.4, 12], [b - 21, 6.6, 11]];
    tiers.forEach(([y, w, h]) => {
      const n = 6, edge = k => { for (let i = 0; i < n; i++) { const u0 = -1 + 2 * i / n, u1 = -1 + 2 * (i + 1) / n, um = (u0 + u1) / 2, dip = u => y - 1.8 * u * u; g.quadraticCurveTo(x + um * w, dip(um) + k, x + u1 * w, dip(u1)); } };
      const shape = () => { g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x - w * .4, y - h * .35, x - w, y - 1.8); edge(1.8); g.quadraticCurveTo(x + w * .4, y - h * .35, x, y - h); g.closePath(); };
      shape(); g.fillStyle = grad(g, x - w, 0, x + w, 0, T(0x6fc27c), T(0x3f9358), T(0x236040)); g.fill(); line(g, T(0x1d4a34), .3);
      // neve nas pontas
      g.save(); shape(); g.clip();
      for (let i = 0; i < 5; i++) { const u = -.86 + i * .43; ell(g, x + u * w, y - 1.6 * u * u + .2, w * .17, 1, css(T(SNOW), .92), u * -.25); }
      g.restore();
    });
    // cordão de luzes em cada andar
    let n = 0;
    [[b - 7.5, 9], [b - 16, 6.6], [b - 24, 3.8]].forEach(([y, w], k) => {
      g.beginPath(); g.moveTo(x - w, y - 1); g.quadraticCurveTo(x, y + 3, x + w, y - 1); line(g, T(0xf0a53c), .3);
      const m = 5 - k; for (let i = 0; i < m; i++) { const u = m === 1 ? 0 : -1 + 2 * i / (m - 1); bulb(g, x + u * w * .9, y + 1 - 1.6 * u * u, n++, t, out); }
    });
    star5(g, x, b - 33, 3.6); g.fillStyle = grad(g, x, b - 37, x, b - 30, 0xfffbe0, 0xffd95a, 0xf0a53c); g.fill(); line(g, 0xb87a28, .25);
    out.push([x, b - 33, 11, 0xffe27a, .5 + .15 * Math.sin(t * .004)]);
    return out;
  }

  function gift(g, t) {
    const hop = Math.max(0, Math.sin(t * .006)) * (t % 3200 < 1050 ? 2 : 0);
    const x = Natal.gift.x * W, b = GROUND + 9, y = b - 8.5 - hop;
    ell(g, x, b, 6, 1.1, 'rgba(40,60,100,.3)');
    g.fillStyle = grad(g, x - 5, 0, x + 5, 0, 0xff8a8a, 0xe04050, 0xa82840); g.fillRect(x - 4.6, y + 2, 9.2, 6.5);
    g.fillStyle = grad(g, x - 5.4, 0, x + 5.4, 0, 0xffa0a0, 0xf05060, 0xb83048); g.fillRect(x - 5.3, y, 10.6, 2.6);
    g.fillStyle = css(0xffe28a); g.fillRect(x - .9, y, 1.8, 8.5);
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s * 1.5, y - 4, x + s * 5, y - 3, x + s * 3.6, y - .6); g.quadraticCurveTo(x + s * 2, y + .5, x, y); g.fillStyle = css(0xffe28a); g.fill(); line(g, 0xc08a30, .3); });
    ell(g, x, y - .4, 1, .9, css(0xf5bc4a));
    return [[x, y + 3, 11, 0xfff0a0, .3 + .12 * Math.sin(t * .005)]];
  }

  // neve no telhado do cogumelo e na soleira
  function houseSnow(g, T) {
    g.beginPath(); g.moveTo(5.2, 76.5); g.bezierCurveTo(9, 64.4, 35, 64.4, 38.8, 76.5);
    [[34.5, 73.6], [29.5, 76.8], [24, 73.4], [18, 77], [12, 73.6], [5.2, 76.5]].reduce(([px, py], [x, y]) => { g.quadraticCurveTo((px + x) / 2, Math.max(py, y) + 1.6, x, y); return [x, y]; }, [38.8, 76.5]);
    g.closePath(); g.fillStyle = grad(g, 0, 66, 0, 78, T(0xffffff), T(SNOW), T(0xc8d8f0)); g.fill();
    ell(g, 12, GROUND + .4, 4.5, 1.5, css(T(0xffffff))); ell(g, 31.5, GROUND + .4, 5, 1.7, css(T(0xffffff)));
  }
  function houseLights(g, t, T) {
    const out = [], at = i => [22 + i * 2.6, 84.4 + (1 - (i / 7) ** 2) * 1.7];
    g.beginPath(); for (let i = -7; i <= 7; i++) g.lineTo(...at(i)); line(g, T(0x3a5a40), .35);
    for (let i = -7; i <= 7; i += 2) { const [x, y] = at(i); bulb(g, x, y + .9, i + 7, t, out); }
    return out;
  }

  function snowfall(g, t) {
    for (let i = 0; i < 54; i++) {
      const k = i % 3, r = .4 + k * .25, y = (i * 37.7 + t * (.006 + k * .003)) % (H + 6) - 3;
      const x = ((i * 53.3 + Math.sin(t * .0007 + i) * 5) % W + W) % W;
      ell(g, x, y, r, r, css(0xffffff, .55 + k * .15));
    }
  }
  function flake(g, x, y, r, a) {
    g.beginPath(); for (let i = 0; i < 3; i++) { const q = i * Math.PI / 3 + a, c = Math.cos(q) * r, s = Math.sin(q) * r; g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); }
    line(g, 0xffffff, r * .3); ell(g, x, y, r * .3, r * .3, css(0xbfe6ff));
  }
  // acessório "Flocos encantados": flocos girando em volta dela (f = caixa da fada)
  function flakes(g, f, t) {
    return Array.from({ length: 7 }, (_, i) => {
      const a = t * .0011 + i * Math.PI * 2 / 7, x = f.hx + Math.cos(a) * 21, y = f.cy + Math.sin(a) * 13 + Math.sin(t * .002 + i) * 2;
      flake(g, x, y, 1.5 + (i % 3) * .4, a * 2);
      return [x, y, 4, 0xc8ecff, .35];
    });
  }

  // gorro: (hx, hy) centro da cabeça, rx meia largura do cabelo, R raio
  function hat(g, hx, hy, rx, R, sway = 0) {
    const b = hy - R * .55, px = hx + rx + 2.4 + sway * .5, py = b - R * .25;
    g.beginPath(); g.moveTo(hx - rx, b); g.bezierCurveTo(hx - rx * .95, b - R * 1.25, hx - rx * .1, b - R * 1.75, hx + rx * .6, b - R * 1.35);
    g.quadraticCurveTo(hx + rx * 1.35, b - R * .95, px, py); g.quadraticCurveTo(hx + rx * 1.1, b - R * .6, hx + rx * .8, b - R * .55); g.lineTo(hx + rx, b); g.closePath();
    g.fillStyle = grad(g, hx - rx, 0, hx + rx * 1.3, 0, 0xff8080, 0xe0384a, 0x9c2038); g.fill(); line(g, 0x6e1830, .3);
    g.beginPath(); g.moveTo(hx + rx * .15, b - R * 1.1); g.quadraticCurveTo(hx + rx * .8, b - R * 1.05, hx + rx, b - R * .7); line(g, 0xa82840, .35);
    const brim = () => { g.beginPath(); g.moveTo(hx - rx, b + .5); g.quadraticCurveTo(hx, b - R * .32, hx + rx, b + .5); };
    brim(); line(g, 0xb8bfd4, 3.1); brim(); line(g, 0xffffff, 2.6);
    ell(g, px, py, 1.95, 1.95, css(0xb8bfd4)); ell(g, px - .1, py - .1, 1.7, 1.7, css(0xffffff));
  }
  // cachecol: (x, y) base do pescoço, w meia largura
  function scarf(g, x, y, w, sway = 0) {
    const tail = () => { g.beginPath(); g.moveTo(x + w * .45, y + .5); g.quadraticCurveTo(x + w * .75, y + 3.5, x + w * .6 + sway * .5, y + 7.5); };
    tail(); line(g, 0x7a1c34, 2.7); tail(); line(g, 0xe0384a, 2.2);
    g.setLineDash([1, 1.6]); g.beginPath(); g.moveTo(x + w * .45, y + 1); g.quadraticCurveTo(x + w * .75, y + 3.5, x + w * .6 + sway * .5, y + 7.5); g.strokeStyle = css(0xfff4e8); g.lineWidth = 2.2; g.lineCap = 'butt'; g.stroke(); g.setLineDash([]);
    const band = () => { g.beginPath(); g.moveTo(x - w, y - .5); g.quadraticCurveTo(x, y + 1.8, x + w, y - .5); };
    band(); line(g, 0x7a1c34, 2.7); band(); line(g, 0xf04a5a, 2.2);
    [-.6, 0, .6].forEach(u => { g.beginPath(); g.moveTo(x + u * w, y - .5 + (1 - u * u) * 1.1 - 1); g.lineTo(x + u * w, y - .5 + (1 - u * u) * 1.1 + 1); line(g, 0xfff4e8, .7); });
  }
  // panetone, centrado em (0, 0), no lugar do doce
  function panettone(g) {
    g.beginPath(); g.moveTo(-5, 0); g.bezierCurveTo(-7.6, -7.4, 7.6, -7.4, 5, 0); g.closePath(); g.fillStyle = grad(g, -5, -6, 5, 0, 0xf0b868, 0xc47a38, 0x8a4c22); g.fill(); line(g, 0x5a3018, .35);
    [[-2.6, -2.6, 0xe8505b], [.4, -4.2, 0x6fc274], [2.8, -2.2, 0xe8505b], [0, -1.6, 0xffd95a]].forEach(([x, y, c]) => ell(g, x, y, .65, .55, css(c)));
    g.beginPath(); g.moveTo(-5.2, -.4); g.lineTo(5.2, -.4); g.lineTo(4.4, 5); g.lineTo(-4.4, 5); g.closePath(); g.fillStyle = grad(g, -5, 0, 5, 0, 0xff8080, 0xe0384a, 0x9c2038); g.fill(); line(g, 0x6e1830, .35);
    g.beginPath(); g.moveTo(-4.9, 1.8); g.lineTo(4.9, 1.8); line(g, 0xffe28a, 1);
    ell(g, 0, 1.8, 1.2, 1.2, css(0xfff4c4));
  }
  return { winter, tree, gift, houseSnow, houseLights, snowfall, flakes, hat, scarf, panettone };
})();
