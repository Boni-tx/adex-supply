/* ==========================================================
   ADEX Supply · interações do site
   1. Menu        2. Abertura (cubo → logo → painel)
   3. Ilustrações isométricas     4. Aparecer ao rolar
   5. Mapa sob demanda            6. Detalhes (WhatsApp, ano)
   ========================================================== */
(() => {
  'use strict';

  const raiz = document.documentElement;
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  raiz.classList.add('js');
  if (!semMovimento) raiz.classList.add('js-anima');

  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const fase = (p, ini, dur) => limita((p - ini) / dur);
  const suave = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const acelera = (t) => t * t * t;
  const mistura = (a, b, t) => a + (b - a) * t;

  /* ---------------- 1. Menu ---------------- */
  const topo = document.getElementById('topo');
  const botao = document.querySelector('.menu-botao');
  const fechaMenu = () => { document.body.classList.remove('menu-aberto'); botao.setAttribute('aria-expanded', 'false'); botao.setAttribute('aria-label', 'Abrir menu'); };
  botao.addEventListener('click', () => {
    const abre = !document.body.classList.contains('menu-aberto');
    document.body.classList.toggle('menu-aberto', abre);
    botao.setAttribute('aria-expanded', String(abre));
    botao.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
  });
  document.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', fechaMenu));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenu(); });
  addEventListener('resize', () => { if (innerWidth > 900) fechaMenu(); });

  // link ativo conforme a seção
  const links = [...document.querySelectorAll('.menu > a[href^="#"]')];
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });

  /* ---------------- 2. Abertura ----------------
     Fases conforme a rolagem dentro da seção (p de 0 a 1):
     A 0.00–0.40  o cubo gira e encaixa no ângulo isométrico (o contorno vira o hexágono da logo)
     B 0.32–0.50  o "Y" interno recolhe, o check se desenha e o cubo dá lugar ao ícone exato
     C 0.48–0.64  o nome ADEX SUPPLY aparece ao lado
     D 0.66–0.90  o ícone vira um hexágono azul que cresce até cobrir a tela
     E 0.80–0.94  entram o título e a ilustração */
  const intro = document.getElementById('inicio');
  const palco = intro.querySelector('.intro-palco');
  const lockup = intro.querySelector('.lockup');
  const svgIcone = intro.querySelector('.lockup-icone');
  const gCubo = intro.querySelector('.cubo');
  const check = intro.querySelector('.cubo-check');
  const iconeFinal = intro.querySelector('.icone-final');
  const nome = intro.querySelector('.lockup-nome');
  const dica = intro.querySelector('.intro-dica');
  const painel = intro.querySelector('.intro-painel');
  const pTexto = intro.querySelector('.painel-texto');
  const pArte = intro.querySelector('.painel-arte');

  // Cubo em arame: vértices, faces (com normal) e arestas
  const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const F = [
    { v: [1, 2, 6, 5], n: [1, 0, 0] }, { v: [0, 4, 7, 3], n: [-1, 0, 0] },
    { v: [3, 7, 6, 2], n: [0, 1, 0] }, { v: [0, 1, 5, 4], n: [0, -1, 0] },
    { v: [4, 5, 6, 7], n: [0, 0, 1] }, { v: [0, 3, 2, 1], n: [0, 0, -1] }
  ];
  const A = []; // arestas [a, b, faces]
  F.forEach((f, fi) => f.v.forEach((a, i) => {
    const b = f.v[(i + 1) % 4];
    const k = A.find((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
    if (k) k[2].push(fi); else A.push([a, b, [fi]]);
  }));
  const gira = ([x, y, z], ax, ay, az) => {
    let c = Math.cos(ay), s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(ax); s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  };
  const ISO = [35.264 * Math.PI / 180, 45 * Math.PI / 180, 0];
  // Medidas tiradas do contorno da logo: centro, raio (vértice de cima) e o leve achatamento horizontal do hexágono
  const CX = 115.5, CY = 134, RAIO = 120, KX = .977;
  const ESC = RAIO / Math.sqrt(8 / 3);                   // raio do cubo isométrico de lado 2 = √(8/3)
  const linhas = A.map(() => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); gCubo.appendChild(l); return l; });

  // Na pose final: quem é o vértice central e qual é o canto superior direito
  const finalP = V.map((v) => gira(v, ...ISO));
  const centro = finalP.reduce((m, p, i) => (p[2] > finalP[m][2] ? i : m), 0);
  const tela = (p, s) => [CX + p[0] * s * KX, CY - p[1] * s];
  const finalT = finalP.map((p) => tela(p, ESC));
  const vizinhosCentro = A.filter((e) => e[0] === centro || e[1] === centro).map((e) => (e[0] === centro ? e[1] : e[0]));
  const ladoDe = (i) => {
    const [x, y] = finalT[i];
    if (Math.abs(x - CX) < 2) return 'baixo';
    return x > CX ? 'dir' : 'esq';
  };
  const cantoDir = finalT.reduce((m, p, i) => (i !== centro && p[0] > CX + 50 && p[1] < CY - 20 ? i : m), -1);

  let medidas = null;
  const mede = () => {
    const r = palco.getBoundingClientRect();
    medidas = { w: r.width, h: r.height, celular: innerWidth < 700 };
  };

  const desenhaCubo = (pa, pm) => {
    const e = suave(pa);
    const ax = mistura(-20, 35.264, e) * Math.PI / 180;
    const ay = mistura(45 - 300, 45, e) * Math.PI / 180;
    const az = mistura(-28, 0, e) * Math.PI / 180;
    const s = ESC * mistura(.62, 1, e);
    const P = V.map((v) => gira(v, ax, ay, az));
    const T = P.map((p) => tela(p, s));
    const visivel = F.map((f) => gira(f.n, ax, ay, az)[2] > .02);
    A.forEach(([a, b, fs], i) => {
      const l = linhas[i];
      if (!fs.some((fi) => visivel[fi])) { l.setAttribute('visibility', 'hidden'); return; }
      l.setAttribute('visibility', 'visible');
      // recortes da fase B: o Y interno recolhe e abre a "janela" do check no canto direito
      let ta = 0, tb = 0, dx = 0, dy = 0; // fração cortada em cada ponta e ajuste fino de posição
      const toca = (v) => a === v || b === v;
      if (toca(centro)) {
        const outro = a === centro ? b : a;
        const lado = ladoDe(outro);
        // o braço esquerdo fica (é o da logo); o de baixo some no contorno e o da direita recolhe antes do canto abrir
        const corte = lado === 'esq' ? .09 * pm : lado === 'baixo' ? Math.min(1, pm * 1.5) : Math.min(1, pm * 2.2);
        if (a === centro) ta = corte; else tb = corte;
        if (lado === 'esq') { dx = 1.5 * pm; dy = -4 * pm; }   // na logo esse braço fica um tiquinho mais alto
      } else if (cantoDir >= 0 && toca(cantoDir)) {
        const outro = a === cantoDir ? b : a;
        const corte = (finalT[outro][1] < finalT[cantoDir][1] ? .29 : .47) * fase(pm, .3, .7);
        if (a === cantoDir) ta = corte; else tb = corte;
      }
      const [x1, y1] = T[a], [x2, y2] = T[b];
      if (ta + tb >= .999) { l.setAttribute('visibility', 'hidden'); return; }
      l.setAttribute('x1', mistura(x1, x2, ta) + dx); l.setAttribute('y1', mistura(y1, y2, ta) + dy);
      l.setAttribute('x2', mistura(x2, x1, tb) + dx); l.setAttribute('y2', mistura(y2, y1, tb) + dy);
    });
  };

  const hexagono = (cx, cy, r) => {
    const k = .8660254 * r;
    return `polygon(${cx}px ${cy - r}px, ${cx + k}px ${cy - r / 2}px, ${cx + k}px ${cy + r / 2}px, ${cx}px ${cy + r}px, ${cx - k}px ${cy + r / 2}px, ${cx - k}px ${cy - r / 2}px)`;
  };

  let ultimoP = -1;
  const anima = () => {
    if (!medidas) mede();
    const faixa = intro.offsetHeight - palco.offsetHeight;
    const p = limita((scrollY - intro.offsetTop) / (faixa || 1));
    if (Math.abs(p - ultimoP) < .0004) return;
    ultimoP = p;

    const pa = fase(p, 0, .40), pm = fase(p, .32, .16), pc = fase(p, .475, .03);
    const pn = suave(fase(p, .48, .16)), pd = fase(p, .66, .24), pe = suave(fase(p, .80, .14));

    desenhaCubo(pa, pm);
    check.style.strokeDashoffset = 230 * (1 - suave(pm));
    gCubo.style.opacity = check.style.opacity = 1 - pc;
    iconeFinal.style.opacity = pc;

    const escala0 = medidas.celular ? 1.7 : 1.3;
    lockup.style.transform = `translateX(${36.38 * (1 - pn)}%) scale(${mistura(escala0, 1, pn)})`;
    nome.style.clipPath = `inset(0 ${100 - 100 * pn}% 0 0)`;
    dica.style.opacity = 1 - fase(p, 0, .05);

    if (pd <= 0) {
      painel.style.clipPath = hexagono(0, 0, 0);
    } else if (pd >= 1) {
      painel.style.clipPath = 'none';
    } else {
      const ri = svgIcone.getBoundingClientRect(), rp = palco.getBoundingClientRect();
      const cx = ri.left - rp.left + ri.width / 2, cy = ri.top - rp.top + ri.height / 2;
      const r0 = ri.height * (131.9 / 267.8);
      const longe = Math.max(Math.hypot(cx, cy), Math.hypot(medidas.w - cx, cy), Math.hypot(cx, medidas.h - cy), Math.hypot(medidas.w - cx, medidas.h - cy));
      painel.style.clipPath = hexagono(cx, cy, mistura(r0, longe / .866 + 20, acelera(pd)));
    }
    pTexto.style.opacity = pe; pTexto.style.transform = `translateY(${30 * (1 - pe)}px)`;
    pArte.style.opacity = pe; pArte.style.transform = `translateY(${50 * (1 - pe)}px)`;
  };

  if (!semMovimento) {
    lockup.style.transformOrigin = '13.62% 50%';
    let pedido = false;
    const agenda = () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; anima(); }); } };
    addEventListener('scroll', agenda, { passive: true });
    addEventListener('resize', () => { mede(); ultimoP = -1; agenda(); });
    mede(); anima();
  }

  addEventListener('scroll', () => topo.classList.toggle('rolou', scrollY > 8), { passive: true });

  /* ---------------- 3. Ilustrações isométricas ----------------
     Desenhadas aqui mesmo, no estilo do cubo da logo. x vai para a direita-baixo,
     y para a esquerda-baixo e z para cima. */
  const C30 = Math.cos(Math.PI / 6);
  const TEMAS = {
    claro: { traco: '#0E2D49', topo: '#FFFFFF', esq: '#E4EBF2', dir: '#C9D7E5', fino: 'rgba(14,45,73,.35)', chao: 'rgba(14,45,73,.10)', acento: '#0E2D49', vidro: '#9DB6CE' },
    escuro: { traco: '#D3E2F0', topo: '#25537F', esq: '#1B466E', dir: '#123A5F', fino: 'rgba(211,226,240,.45)', chao: 'rgba(255,255,255,.07)', acento: '#FFFFFF', vidro: '#6E95BB' }
  };

  class Cena {
    constructor(tema, u = 30) { this.t = TEMAS[tema]; this.u = u; this.partes = []; this.min = [Infinity, Infinity]; this.max = [-Infinity, -Infinity]; this.rotulos = []; }
    P(x, y, z) { const p = [(x - y) * C30 * this.u, (x + y) * .5 * this.u - z * this.u]; this.min[0] = Math.min(this.min[0], p[0]); this.min[1] = Math.min(this.min[1], p[1]); this.max[0] = Math.max(this.max[0], p[0]); this.max[1] = Math.max(this.max[1], p[1]); return p; }
    pts(lista) { return lista.map((q) => this.P(...q).map((n) => n.toFixed(1)).join(',')).join(' '); }
    poli(lista, fill, extra = '') { this.partes.push(`<polygon points="${this.pts(lista)}" fill="${fill}" stroke="${this.t.traco}" ${extra}/>`); }
    linha(lista, cor, extra = '') { this.partes.push(`<polyline points="${this.pts(lista)}" fill="none" stroke="${cor || this.t.traco}" ${extra}/>`); }
    caixa(x, y, z, w, d, h, cores = {}) {
      const t = this.t;
      this.poli([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], cores.esq || t.esq);
      this.poli([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], cores.dir || t.dir);
      this.poli([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], cores.topo || t.topo);
    }
    // desenhos 2D colados nas faces: (u, v) com v para cima
    faceY(x, y, z, pts) { return pts.map(([u, v]) => [x + u, y, z + v]); }     // face da esquerda (plano y)
    faceX(x, y, z, pts) { return pts.map(([u, v]) => [x, y - u, z + v]); }     // face da direita (plano x), u da esquerda p/ direita
    // matriz que leva a logo (ícone, 233.8 x 267.8) para uma face
    logo(face, x, y, z, altura, cor) {
      const k = altura / 267.8, U = this.u, o = this.P(x, y, z);
      this.P(...(face === 'y' ? [x + 233.8 * k, y, z - altura] : [x, y - 233.8 * k, z - altura]));
      const a = k * C30 * U, b = (face === 'y' ? 1 : -1) * k * .5 * U, d = k * U;
      this.partes.push(`<use href="#p-icone" fill="${cor || this.t.acento}" transform="matrix(${a.toFixed(4)} ${b.toFixed(4)} 0 ${d.toFixed(4)} ${o[0].toFixed(1)} ${o[1].toFixed(1)})"/>`);
    }
    rotulo(x, y, z, texto, classe = '') { this.rotulos.push({ p: this.P(x, y, z), texto, classe }); }
    svg(pad = 14) {
      const [x0, y0] = this.min, [x1, y1] = this.max;
      const vb = [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2];
      return { vb, html: `<svg viewBox="${vb.map((n) => n.toFixed(1)).join(' ')}" xmlns="http://www.w3.org/2000/svg"><g stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke">${this.partes.join('')}</g></svg>` };
    }
  }

  // ---- peças reutilizáveis ----
  const pecas = {
    deposito(c, x, y) {
      c.caixa(x, y, 0, 6, 4.4, 3.2);
      c.caixa(x - .1, y - .1, 3.2, 6.2, 4.6, .22, { topo: c.t.topo });
      // portão de enrolar na face da esquerda
      c.poli(c.faceY(x + 1, y + 4.4, 0, [[0, 0], [2.4, 0], [2.4, 2.3], [0, 2.3]]), c.t.dir);
      for (let i = 1; i < 6; i++) c.linha(c.faceY(x + 1, y + 4.4, 0, [[0, i * .38], [2.4, i * .38]]), c.t.fino);
      c.poli(c.faceY(x + 4, y + 4.4, 0, [[0, 0], [1, 0], [1, 1.9], [0, 1.9]]), c.t.dir);
      // faixa de janelas
      for (let i = 0; i < 3; i++) c.poli(c.faceY(x + .9 + i * 1.6, y + 4.4, 2.6, [[0, 0], [1.1, 0], [1.1, .34], [0, .34]]), c.t.vidro);
      c.logo('x', x + 6, y + 4.4 - 1.25, 2.6, 1.7);
    },
    pallet(c, x, y) {
      c.caixa(x, y, 0, 2.2, 2.2, .2, { topo: c.t.esq });
      [[0, 0, 0], [1.1, 0, 0], [0, 1.1, 0], [1.1, 1.1, 0], [0, 0, 1], [1.1, 0, 1], [0, 1.1, 1]].forEach(([dx, dy, dz]) => {
        c.caixa(x + dx + .05, y + dy + .05, .2 + dz * .95, 1, 1, .95);
        c.linha([[x + dx + .55, y + dy + .05, 1.15 + dz * .95], [x + dx + .55, y + dy + 1.05, 1.15 + dz * .95]], c.t.fino);
      });
    },
    caminhao(c, x, y) {
      c.caixa(x, y + .1, .32, 4.8, 1.3, .22, { topo: c.t.dir, esq: c.t.dir });
      c.caixa(x, y, .54, 3.4, 1.5, 1.9);
      c.logo('y', x + .9, y + 1.5, 2.05, 1.2);
      c.caixa(x + 3.5, y, .54, 1.3, 1.5, 1.25);
      c.poli(c.faceX(x + 4.8, y + 1.5, .54, [[.18, .55], [1.32, .55], [1.32, 1.1], [.18, 1.1]]), c.t.vidro);
      c.poli(c.faceY(x + 3.62, y + 1.5, .54, [[0, .55], [.62, .55], [.62, 1.1], [0, 1.1]]), c.t.vidro);
      [.8, 2.5, 4.1].forEach((u) => {
        const pts = [];
        for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; pts.push([u + Math.cos(a) * .42, .42 + Math.sin(a) * .42]); }
        c.poli(c.faceY(x, y + 1.5, 0, pts), c.t.traco);
        const cubo = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cubo.push([u + Math.cos(a) * .16, .42 + Math.sin(a) * .16]); }
        c.poli(c.faceY(x, y + 1.5, 0, cubo), c.t.dir);
      });
    },
    escritorio(c, x, y) {
      c.caixa(x, y, 0, 2, 2, 4.4);
      for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) {
        c.poli(c.faceY(x + .25 + k * .55, y + 2, .5 + r * .62, [[0, 0], [.35, 0], [.35, .38], [0, .38]]), c.t.vidro);
        c.poli(c.faceX(x + 2, y + 2, .5 + r * .62, [[.25 + k * .55, 0], [.6 + k * .55, 0], [.6 + k * .55, .38], [.25 + k * .55, .38]]), c.t.vidro);
      }
    },
    industria(c, x, y) {
      c.caixa(x + 2.4, y + .3, 0, .55, .55, 3.2);
      c.caixa(x, y, 0, 3.4, 2.6, 1.5);
      for (let i = 0; i < 3; i++) {
        const x0 = x + i * 1.13;
        c.poli([[x0, y + 2.6, 1.5], [x0 + 1.13, y + 2.6, 1.5], [x0 + 1.13, y + 2.6, 2.15]], c.t.esq);
        c.poli([[x0, y, 1.5], [x0, y + 2.6, 1.5], [x0 + 1.13, y + 2.6, 2.15], [x0 + 1.13, y, 2.15]], c.t.topo);
        c.poli([[x0 + 1.13, y, 1.5], [x0 + 1.13, y + 2.6, 1.5], [x0 + 1.13, y + 2.6, 2.15], [x0 + 1.13, y, 2.15]], c.t.dir);
      }
      c.poli(c.faceY(x + 1.2, y + 2.6, 0, [[0, 0], [1, 0], [1, 1], [0, 1]]), c.t.dir);
    },
    comercio(c, x, y) {
      c.caixa(x, y, 0, 2.8, 2.2, 1.7);
      c.poli(c.faceY(x + .3, y + 2.2, 0, [[0, 0], [1, 0], [1, 1.05], [0, 1.05]]), c.t.vidro);
      c.poli(c.faceY(x + 1.5, y + 2.2, 0, [[0, 0], [1, 0], [1, 1.05], [0, 1.05]]), c.t.dir);
      // toldo listrado
      for (let i = 0; i < 7; i++) {
        const x0 = x + i * .4;
        c.poli([[x0, y + 2.2, 1.45], [x0 + .4, y + 2.2, 1.45], [x0 + .4, y + 2.75, 1.12], [x0, y + 2.75, 1.12]], i % 2 ? c.t.topo : c.t.acento);
      }
      c.caixa(x + .2, y + .2, 1.7, 2.4, 1.8, .14, { topo: c.t.esq });
    },
    publico(c, x, y) {
      c.caixa(x - .2, y - .2, 0, 3.4, 2.8, .25, { topo: c.t.esq });
      c.caixa(x, y, .25, 3, 1.6, 1.5);
      for (let i = 0; i < 5; i++) c.caixa(x + .1 + i * .66, y + 1.85, .25, .2, .2, 1.4);
      c.caixa(x - .05, y - .05, 1.65, 3.1, 2.25, .18);
      c.poli([[x - .05, y + 2.2, 1.83], [x + 3.05, y + 2.2, 1.83], [x + 1.5, y + 2.2, 2.6]], c.t.topo);
      c.poli([[x + 3.05, y - .05, 1.83], [x + 3.05, y + 2.2, 1.83], [x + 1.5, y + 2.2, 2.6], [x + 1.5, y - .05, 2.6]], c.t.dir);
    },
    celular(c, x, y) {
      c.caixa(x, y, 0, .28, 1.7, 3);
      c.poli(c.faceX(x + .28, y + 1.7, 0, [[.12, .25], [1.58, .25], [1.58, 2.75], [.12, 2.75]]), c.t.esq);
      c.poli(c.faceX(x + .28, y + 1.7, 0, [[.25, 2.05], [1.15, 2.05], [1.15, 2.5], [.25, 2.5]]), c.t.vidro);
      c.poli(c.faceX(x + .28, y + 1.7, 0, [[.45, 1.4], [1.45, 1.4], [1.45, 1.85], [.45, 1.85]]), c.t.acento);
      c.poli(c.faceX(x + .28, y + 1.7, 0, [[.25, .75], [1.05, .75], [1.05, 1.2], [.25, 1.2]]), c.t.vidro);
    },
    selo(c, x, y, z, r = .55) {
      const pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z]); }
      c.poli(pts, c.t.acento);
      const [a, b, d] = [c.P(x - .28, y + .05, z), c.P(x - .05, y + .25, z), c.P(x + .3, y - .25, z)];
      c.partes.push(`<polyline points="${[a, b, d].map((q) => q.join(',')).join(' ')}" fill="none" stroke="${c.t.topo}" stroke-width="2.4"/>`);
    }
  };

  const cenas = {
    cena() {
      const c = new Cena('escuro', 34);
      for (let i = -2; i <= 16; i += 1) c.linha([[i, -2, 0], [i, 10, 0]], c.t.chao);
      for (let j = -2; j <= 10; j += 1) c.linha([[-2, j, 0], [16, j, 0]], c.t.chao);
      pecas.deposito(c, 0, 0);
      pecas.pallet(c, 6.8, .5);
      c.linha([[12.5, 6.1, .02], [15.4, 6.1, .02], [15.4, 9.6, .02]], '#FFFFFF', 'stroke-dasharray="2 9" class="rota"');
      pecas.caminhao(c, 7.4, 5.2);
      return c;
    },
    hub() {
      const c = new Cena('claro', 26);
      const rota = (a, b) => c.linha([a, b], '#0E2D49', 'stroke-width="2.2" class="rota"');
      // no centro, o depósito da ADEX; as rotas saem dele para cada tipo de cliente
      rota([0, -2.4, .02], [0, -7.6, .02]);
      rota([-3.1, 0, .02], [-6.9, 0, .02]);
      pecas.escritorio(c, -1, -10); c.rotulo(0, -10, 4.9, 'Empresas');
      pecas.publico(c, -10.2, -1.6); c.rotulo(-8.7, -1.6, 3.1, 'Órgãos públicos');
      pecas.deposito(c, -3, -2.2); c.rotulo(0, 0, 4.2, 'ADEX Supply', 'destaque');
      rota([3.1, 0, .02], [7.4, 0, .02]);
      rota([0, 2.3, .02], [0, 7.2, .02]);
      pecas.industria(c, 7.6, -1.3); c.rotulo(9.3, -1.3, 3.6, 'Indústrias');
      pecas.comercio(c, -1.4, 7.4); c.rotulo(0, 7.4, 2.4, 'Comércio');
      return c;
    },
    empresa() { const c = new Cena('claro', 22); pecas.escritorio(c, 0, 0); return c; },
    industria() { const c = new Cena('claro', 22); pecas.industria(c, 0, 0); return c; },
    comercio() { const c = new Cena('claro', 22); pecas.comercio(c, 0, 0); return c; },
    publico() { const c = new Cena('claro', 22); pecas.publico(c, 0, 0); return c; },
    atendimento() { const c = new Cena('claro', 26); c.caixa(-.6, -.4, 0, 2.6, 2.8, .12, { topo: c.t.esq }); pecas.celular(c, 0, .2); return c; },
    selecao() {
      const c = new Cena('claro', 26);
      c.caixa(0, 0, 0, 1.6, 1.6, 1.3); c.caixa(1.7, .2, 0, 1.2, 1.2, 1); c.caixa(.3, .3, 1.3, 1.1, 1.1, .95);
      pecas.selo(c, .85, .85, 2.25, .5);
      return c;
    },
    logistica() { const c = new Cena('claro', 22); pecas.caminhao(c, 0, 0); return c; },
    entrega() {
      const c = new Cena('claro', 26);
      c.caixa(-.5, -.5, 0, 3, 3, .12, { topo: c.t.esq });
      c.caixa(0, .2, .12, 1.8, 1.8, 1.5);
      c.linha([[.9, .2, 1.62], [.9, 2, 1.62]], c.t.fino);
      c.logo('y', .55, 2, 1.25, .75);
      // pino de localização
      const [px, py] = c.P(.9, 1.1, 2.9);
      c.partes.push(`<path d="M${px} ${py + 34} c-14-17-21-26-21-37 a21 21 0 0 1 42 0 c0 11-7 20-21 37z" fill="#0E2D49"/><circle cx="${px}" cy="${py - 3}" r="7.5" fill="#fff"/>`);
      c.P(.9, 1.1, 4.6);
      return c;
    }
  };

  document.querySelectorAll('[data-iso]').forEach((el) => {
    const faz = cenas[el.dataset.iso];
    if (!faz) return;
    const c = faz();
    const { vb, html } = c.svg();
    el.innerHTML = html;
    if (c.rotulos.length) {
      el.style.position = 'relative';
      c.rotulos.forEach((r) => {
        const { p, texto } = r;
        const s = document.createElement('span');
        s.className = 'hub-rot ' + (r.classe || '');
        s.textContent = texto;
        s.style.left = ((p[0] - vb[0]) / vb[2] * 100).toFixed(2) + '%';
        s.style.top = ((p[1] - vb[1]) / vb[3] * 100).toFixed(2) + '%';
        el.appendChild(s);
      });
    }
  });

  /* ---------------- 4. Aparecer ao rolar ---------------- */
  const revela = document.querySelectorAll('[data-revela]');
  const grupos = new Map();
  revela.forEach((el) => {
    const pai = el.parentElement;
    const i = grupos.get(pai) || 0; grupos.set(pai, i + 1);
    el.style.transitionDelay = (Math.min(i, 5) * 90) + 'ms';
  });
  const ior = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visivel'); ior.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  revela.forEach((el) => ior.observe(el));

  /* ---------------- 5. Mapa sob demanda ---------------- */
  const mapa = document.getElementById('mapa');
  const iframe = mapa.querySelector('iframe');
  const iom = new IntersectionObserver((ents) => {
    if (!ents[0].isIntersecting) return;
    iframe.addEventListener('load', () => mapa.classList.add('carregado'), { once: true });
    iframe.src = iframe.dataset.src;
    iom.disconnect();
  }, { rootMargin: '400px 0px' });
  iom.observe(mapa);

  /* ---------------- 6. Detalhes ---------------- */
  const msg = 'Olá! Vim pelo site da ADEX Supply e gostaria de um atendimento.';
  document.querySelectorAll('[data-whats]').forEach((a) => { a.href = 'https://wa.me/555433120022?text=' + encodeURIComponent(msg); a.target = '_blank'; a.rel = 'noopener'; });
  document.querySelectorAll('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
