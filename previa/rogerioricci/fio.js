(() => {
  const N = 480, TAU = Math.PI * 2;
  const canvas = document.getElementById('fio'), ctx = canvas.getContext('2d');
  const slots = [...document.querySelectorAll('[data-fio]')];
  const pin = document.querySelector('.solta');
  const frases = [...document.querySelectorAll('.frases p')];
  const itens = [...document.querySelectorAll('.trilha li')];
  const selo = document.querySelector('.selo'), botoes = [...document.querySelectorAll('.btn, address a, .crise a')];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const suave = v => { v = lim(v); return v * v * (3 - 2 * v); };
  let W, H, faixas = [];

  /* Uma só família de curvas: u=0 é o nó, u=1 é a onda calma. */
  function corda(r, u, T) {
    const pts = new Array(N), k = 1 - suave(u), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const lado = r.x > W * .2; // no computador o nó do início fica à direita
    const R = Math.min(r.w * (lado ? .42 : .46), r.h * .47), Rx = Math.min(R * 1.22, r.w * .46);
    const kk = Math.pow(k, .8), voltas = mix(1.2, 13, kk), gira = mix(.2, 3.3, kk), solto = mix(.5, 4.7, kk);
    const giro = T * .13, cg = Math.cos(giro), sg = Math.sin(giro), ponta = mix(.16, .05, k), puxa = Math.min(1, k * 4);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), s = t - .5;
      // voltas num novelo cujo eixo vai girando, com o raio irregular
      const f = TAU * voltas * s + .5 * Math.sin(TAU * solto * s), g = TAU * gira * s + .6, h = 1.05 * Math.sin(TAU * solto * .6 * s + .8);
      const raio = .8 + .2 * Math.sin(TAU * solto * 1.7 * s + T * .22);
      const X0 = Math.cos(f), Y0 = Math.sin(f) * Math.cos(h), Z0 = Math.sin(f) * Math.sin(h);
      const a = (X0 * Math.cos(g) - Y0 * Math.sin(g)) * raio, b = (X0 * Math.sin(g) + Y0 * Math.cos(g)) * raio, c = Z0 * raio;
      const x3 = a * cg + c * sg, z3 = c * cg - a * sg;
      const onda = Math.sin(TAU * 1.6 * s + T * .35) * r.h * .26 * (.65 + .35 * Math.cos(TAU * s));
      const x = cx + x3 * Rx * k + s * (W + 60) * (1 - k) * (r.w / W);
      const y = cy + b * R * k + onda * (1 - k);
      const q = (1 - suave(Math.min(t, 1 - t) / ponta)) * puxa;
      const px = t < .5 && !lado ? -30 : W + 30;
      const py = t < .5 ? r.y + r.h * .1 : r.y + r.h * .84;
      pts[i] = [mix(x, px, q), mix(y, py, q), z3 * k];
    }
    return pts;
  }

  /* Linha vertical com uma voltinha em cada passo. */
  function trilha(r, T, desloc) {
    const pts = new Array(N), cx = r.x + r.w * .4, raio = r.w * .23, jan = 46 / r.h;
    const voltas = itens.map(el => (el.getBoundingClientRect().top + scrollY - desloc + 18 - r.y) / r.h);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      let x = cx + Math.sin(TAU * t * 2 + T * .4) * 4, y = r.y + t * r.h;
      for (const v of voltas) {
        const g = TAU * lim((t - v) / jan + .5);
        x += raio * (1 - Math.cos(g)); y += raio * Math.sin(g);
      }
      pts[i] = [x, y, 0];
    }
    return pts;
  }

  /* Contorno do balão, começando e terminando na pontinha. */
  function balao(r) {
    const R = Math.min(44, r.h * .3), p = [], x = r.x, y = r.y, X = x + r.w, Y = y + r.h, bx = x + R + 14;
    const canto = (cx, cy, a) => { for (let i = 0; i <= 12; i++) { const g = a + i / 12 * Math.PI / 2; p.push([cx + R * Math.cos(g), cy + R * Math.sin(g)]); } };
    p.push([bx - 6, Y + 38]);
    p.push([bx, Y]);
    canto(x + R, Y - R, Math.PI / 2); canto(x + R, y + R, Math.PI); canto(X - R, y + R, -Math.PI / 2); canto(X - R, Y - R, 0);
    p.push([bx + 40, Y], [bx - 6, Y + 38]);
    const d = [0];
    for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const tot = d[d.length - 1], out = new Array(N);
    for (let i = 0, j = 0; i < N; i++) {
      const a = i / (N - 1) * tot;
      while (j < d.length - 2 && d[j + 1] < a) j++;
      const k = (a - d[j]) / (d[j + 1] - d[j] || 1);
      out[i] = [mix(p[j][0], p[j + 1][0], k), mix(p[j][1], p[j + 1][1], k), 0];
    }
    return out;
  }

  const retangulo = (el, desloc) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY - desloc, w: b.width, h: b.height }; };
  function forma(i, T, u, desloc) {
    const el = slots[i], r = retangulo(el, desloc);
    switch (el.dataset.fio) {
      case 'no': return corda(r, 0, T);
      case 'solta': return corda(r, u, T);
      case 'trilha': return trilha(r, T, desloc);
      case 'balao': return balao(r);
      default: return corda(r, 1, T);
    }
  }

  function desenha(p, ate, no) {
    ctx.clearRect(0, 0, W, H);
    const lw = W < 800 ? 3.4 : 4.6, seg = [];
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#F0532D';
    for (let i = 1; i < N - 1 && i < ate; i += 2) seg.push(i);
    seg.sort((a, b) => p[a][2] - p[b][2] || a - b);
    const traco = (i, n) => {
      i = Math.max(1, i); n = Math.min(N - 2, n);
      ctx.beginPath();
      ctx.moveTo((p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2);
      for (; i <= n; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
      ctx.stroke();
    };
    if (!no) { ctx.lineCap = 'round'; traco(1, Math.min(N - 2, ate | 0)); return; }
    for (const i of seg) {
      // apaga uma margem em volta do trecho da frente: dá o efeito de passar por cima
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = 'butt'; ctx.lineWidth = lw * 2.5; traco(i, i + 1);
      ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round'; ctx.lineWidth = lw; traco(i - 1, i + 2);
    }
  }

  function medir() {
    W = document.documentElement.clientWidth; H = canvas.clientHeight || innerHeight;
    const vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    if (!calmo.matches) {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    faixas = slots.map(el => {
      const tipo = el.dataset.fio;
      if (tipo === 'no') return [0, vh * .12];
      if (tipo === 'solta') { const t = pin.getBoundingClientRect().top + scrollY; return [t, t + pin.offsetHeight - vh]; }
      const r = retangulo(el, 0);
      if (tipo === 'balao') { const a = Math.min(max - 40, r.y + r.h - vh * .92); return [a, max + 9]; }
      if (tipo === 'trilha') return [r.y - vh * .5, r.y + r.h - vh * .55];
      return [r.y + r.h / 2 - vh * .66, r.y + r.h - vh * .06];
    });
    for (let i = 1; i < faixas.length; i++) faixas[i - 1][1] = Math.max(faixas[i - 1][0], Math.min(faixas[i - 1][1], faixas[i][0] - vh * .3));
  }

  let sy = scrollY, inicio = 0;
  function quadro(agora) {
    if (calmo.matches) return;
    if (!inicio) inicio = agora;
    const T = (agora - inicio) / 1000 + 2;
    sy += (scrollY - sy) * .16; if (Math.abs(scrollY - sy) < .3) sy = scrollY;
    const [a, b] = faixas[1], prog = lim((sy - a) / (b - a));
    let i = 0; while (i < slots.length - 1 && sy >= faixas[i + 1][0]) i++;
    const u = prog * .97;
    let p = forma(i, T, u, scrollY), forca = 1;
    if (i < slots.length - 1 && sy > faixas[i][1]) {
      const de = faixas[i][1], k = suave((sy - de) / Math.max(1, faixas[i + 1][0] - de));
      const q = forma(i + 1, T, u, scrollY);
      forca = 1 - (i ? .72 : .5) * Math.sin(Math.PI * k); // mais claro enquanto cruza textos
      if (i === 1) forca = 1;
      p = p.map((v, j) => [mix(v[0], q[j][0], k), mix(v[1], q[j][1], k), mix(v[2], q[j][2], k)]);
    }
    canvas.style.opacity = forca.toFixed(3);
    desenha(p, N * suave((agora - inicio) / 2200), i < 2 && u < .9);
    frases.forEach((el, n) => {
      const c = prog * 3 - n; // cada frase ocupa um terço
      const ent = n ? suave(c / .16) : 1, sai = n < 2 ? 1 - suave((c - .84) / .16) : 1;
      el.style.opacity = Math.min(ent, sai); el.style.transform = `translateY(${(1 - ent) * 14 - (1 - sai) * 14}px)`;
    });
    requestAnimationFrame(quadro);
  }

  function parado() {
    document.querySelector('.fio-parado')?.remove();
    const alt = document.documentElement.scrollHeight, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fio-parado'); svg.setAttribute('width', W); svg.setAttribute('height', alt); svg.setAttribute('aria-hidden', 'true');
    slots.forEach((_, i) => {
      const p = document.createElementNS(svg.namespaceURI, 'path');
      p.setAttribute('d', 'M' + forma(i, 2, .55, 0).map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join('L'));
      p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#F0532D'); p.setAttribute('stroke-width', W < 800 ? 3.2 : 4.4); p.setAttribute('stroke-linejoin', 'round');
      svg.append(p);
    });
    document.body.append(svg);
  }

  function verSelo() {
    const s = selo.getBoundingClientRect();
    selo.classList.toggle('some', botoes.some(el => { const b = el.getBoundingClientRect(); return b.left < s.right + 8 && b.bottom > s.top - 8 && b.top < s.bottom + 8; }));
  }
  function ajustar() { medir(); if (calmo.matches) parado(); verSelo(); }
  function ligar() {
    const c = calmo.matches;
    document.documentElement.classList.toggle('prende', !c);
    canvas.hidden = c; canvas.style.display = c ? 'none' : '';
    document.querySelector('.fio-parado')?.remove();
    frases.forEach(el => el.removeAttribute('style'));
    inicio = 0; ajustar();
    if (!c) requestAnimationFrame(quadro);
  }
  new ResizeObserver(ajustar).observe(document.body);
  addEventListener('resize', ajustar);
  addEventListener('scroll', verSelo, { passive: true });
  calmo.addEventListener('change', ligar);
  ligar();
})();
