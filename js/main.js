/* ====================================================
   SHERIDUS CAD PORTFOLIO — main.js
   All interactive behavior
   ==================================================== */

'use strict';

/* ══════════════════════════════════════════════════
   0. UTILITIES
══════════════════════════════════════════════════ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/* ══════════════════════════════════════════════════
   1. PRELOADER
══════════════════════════════════════════════════ */
(function initPreloader() {
  const loader = $('#preloader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 600);
  });
})();

/* ══════════════════════════════════════════════════
   2. CUSTOM CURSOR
══════════════════════════════════════════════════ */
(function initCursor() {
  const dot  = $('#cursor-dot');
  const ring = $('#cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  (function animRing() {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  $$('a, button, .portfolio-card, .service-card, .filter-btn, .testi-btn').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
})();

/* ══════════════════════════════════════════════════
   3. NAVBAR SCROLL + ACTIVE
══════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks  = $('#nav-links');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // Mobile menu toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    $$('.nav-link', navLinks).forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Active nav link on scroll
  const sections = $$('section[id]');
  const navLinkItems = $$('.nav-link');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinkItems.forEach(l => l.classList.remove('active'));
        const active = navLinkItems.find(l => l.getAttribute('href') === '#' + entry.target.id);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.35 });
  sections.forEach(s => observer.observe(s));
})();

/* ══════════════════════════════════════════════════
   4. HERO CANVAS — Wireframe 3D Cube/Icosahedron
══════════════════════════════════════════════════ */
(function initHeroCanvas() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, angle = 0;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Icosahedron vertices
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1,-phi, 0], [1,-phi, 0],
    [0,-1, phi], [0, 1, phi], [0,-1,-phi], [0, 1,-phi],
    [phi, 0,-1], [phi, 0, 1], [-phi, 0,-1], [-phi, 0, 1]
  ];
  const edges = [
    [0,1],[0,5],[0,7],[0,10],[0,11],
    [1,5],[1,7],[1,8],[1,9],
    [2,3],[2,4],[2,6],[2,10],[2,11],
    [3,4],[3,6],[3,8],[3,9],
    [4,5],[4,9],[4,11],
    [5,9],[5,11],
    [6,7],[6,8],[6,10],
    [7,8],[7,10],
    [8,9],[10,11]
  ];

  const norm = Math.sqrt(1 + phi * phi);
  const verts = rawVerts.map(([x,y,z]) => [x/norm, y/norm, z/norm]);

  function project(x, y, z, cx, cy, scale) {
    const fov = 3;
    const sf = fov / (fov + z);
    return [cx + x * scale * sf, cy + y * scale * sf, sf];
  }

  function rotX(v, a) {
    const [x,y,z] = v;
    return [x, y*Math.cos(a)-z*Math.sin(a), y*Math.sin(a)+z*Math.cos(a)];
  }
  function rotY(v, a) {
    const [x,y,z] = v;
    return [x*Math.cos(a)+z*Math.sin(a), y, -x*Math.sin(a)+z*Math.cos(a)];
  }

  // Particle system for background
  const particles = Array.from({ length: 120 }, () => ({
    x: Math.random(), y: Math.random(),
    vx: (Math.random() - 0.5) * 0.0003,
    vy: (Math.random() - 0.5) * 0.0003,
    r: Math.random() * 1.5 + 0.3,
    alpha: Math.random() * 0.5 + 0.1,
  }));

  function draw(t) {
    ctx.clearRect(0, 0, W, H);

    // Radial gradient background
    const grd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W, H) * 0.7);
    grd.addColorStop(0, 'rgba(124,58,237,0.08)');
    grd.addColorStop(0.5, 'rgba(0,212,255,0.04)');
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    // Floating particles
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
      if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${p.alpha})`;
      ctx.fill();
    });

    // Wireframe icosahedron
    const cx = W / 2, cy = H / 2;
    const scale = Math.min(W, H) * 0.25;
    const ax = t * 0.0003;
    const ay = t * 0.0005;

    const rotated = verts.map(v => rotX(rotY(v, ay), ax));
    const projected = rotated.map(v => project(...v, cx, cy, scale));

    // Draw edges
    edges.forEach(([a, b]) => {
      const [px1, py1, sf1] = projected[a];
      const [px2, py2, sf2] = projected[b];
      const alpha = clamp((sf1 + sf2) * 0.3, 0.04, 0.35);
      ctx.beginPath();
      ctx.moveTo(px1, py1);
      ctx.lineTo(px2, py2);
      const grad = ctx.createLinearGradient(px1, py1, px2, py2);
      grad.addColorStop(0, `rgba(0,212,255,${alpha})`);
      grad.addColorStop(1, `rgba(124,58,237,${alpha})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Draw vertices as glowing dots
    projected.forEach(([px, py, sf]) => {
      const r = sf * 3 + 1;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, r * 4);
      glow.addColorStop(0, `rgba(0,212,255,${clamp(sf * 0.5, 0.1, 0.6)})`);
      glow.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(px, py, r * 4, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${clamp(sf * 0.6, 0.2, 0.8)})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* ══════════════════════════════════════════════════
   5. ABOUT MINI CANVAS — Rotating Gear
══════════════════════════════════════════════════ */
(function initAboutCanvas() {
  const canvas = $('#about-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  let angle = 0;

  function drawGear(cx, cy, outerR, innerR, teeth, rot, color1, color2) {
    const step = (Math.PI * 2) / teeth;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = rot + i * step;
      const a1 = a0 + step * 0.3;
      const a2 = a0 + step * 0.7;
      const a3 = a0 + step;
      ctx.lineTo(Math.cos(a0) * innerR + cx, Math.sin(a0) * innerR + cy);
      ctx.lineTo(Math.cos(a0) * outerR + cx, Math.sin(a0) * outerR + cy);
      ctx.lineTo(Math.cos(a1) * outerR + cx, Math.sin(a1) * outerR + cy);
      ctx.lineTo(Math.cos(a2) * outerR + cx, Math.sin(a2) * outerR + cy);
      ctx.lineTo(Math.cos(a2) * innerR + cx, Math.sin(a2) * innerR + cy);
      ctx.lineTo(Math.cos(a3) * innerR + cx, Math.sin(a3) * innerR + cy);
    }
    ctx.closePath();
    const grd = ctx.createLinearGradient(cx - outerR, cy, cx + outerR, cy);
    grd.addColorStop(0, color1);
    grd.addColorStop(1, color2);
    ctx.strokeStyle = grd;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    angle += 0.005;

    // outer grid rings
    [80, 100, 120].forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(W/2, H/2, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0,212,255,${0.05 + i * 0.02})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Dashes
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
      const x1 = W/2 + Math.cos(a + angle * 0.3) * 108;
      const y1 = H/2 + Math.sin(a + angle * 0.3) * 108;
      const x2 = W/2 + Math.cos(a + angle * 0.3) * 118;
      const y2 = H/2 + Math.sin(a + angle * 0.3) * 118;
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = 'rgba(0,212,255,0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Gears
    drawGear(W/2, H/2, 68, 52, 16, angle, 'rgba(0,212,255,0.6)', 'rgba(124,58,237,0.6)');
    drawGear(W/2, H/2, 38, 28, 10, -angle * 1.6, 'rgba(124,58,237,0.5)', 'rgba(0,212,255,0.5)');

    // Center hub
    const hubGrd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, 18);
    hubGrd.addColorStop(0, 'rgba(0,212,255,0.4)');
    hubGrd.addColorStop(1, 'rgba(124,58,237,0.1)');
    ctx.beginPath();
    ctx.arc(W/2, H/2, 18, 0, Math.PI * 2);
    ctx.fillStyle = hubGrd;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,212,255,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Crosshairs
    ctx.strokeStyle = 'rgba(0,212,255,0.2)';
    ctx.lineWidth = 1;
    [[W/2, H/2-8, W/2, H/2+8], [W/2-8, H/2, W/2+8, H/2]].forEach(([x1,y1,x2,y2]) => {
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    });

    requestAnimationFrame(tick);
  }
  tick();
})();

/* ══════════════════════════════════════════════════
   6. SCROLL REVEAL (IntersectionObserver)
══════════════════════════════════════════════════ */
(function initReveal() {
  const items = $$('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay || 0;
        setTimeout(() => el.classList.add('visible'), Number(delay));
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.12 });

  // Stagger items in same parent
  $$('.services-grid, .portfolio-grid, .skills-grid, .contact-info').forEach(grid => {
    $$('.reveal', grid).forEach((el, i) => {
      el.dataset.delay = i * 80;
    });
  });

  items.forEach(el => observer.observe(el));
})();

/* ══════════════════════════════════════════════════
   7. COUNTER ANIMATION
══════════════════════════════════════════════════ */
(function initCounters() {
  const counters = $$('.stat-num');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = clamp(elapsed / duration, 0, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(ease * target);
        if (progress < 1) requestAnimationFrame(update);
      }
      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ══════════════════════════════════════════════════
   8. SKILL BAR ANIMATION
══════════════════════════════════════════════════ */
(function initSkillBars() {
  const bars = $$('.skill-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const bar = entry.target;
      const w = bar.dataset.width;
      setTimeout(() => bar.style.width = w + '%', 200);
      observer.unobserve(bar);
    });
  }, { threshold: 0.5 });

  bars.forEach(b => observer.observe(b));
})();

/* ══════════════════════════════════════════════════
   9. PORTFOLIO FILTER + LIGHTBOX
══════════════════════════════════════════════════ */
const PROJECT_DATA = [
  {
    img: 'assets/cad_mechanical_engine.jpg',
    cat: 'Mechanical',
    title: 'V6 Engine Assembly',
    desc: 'A complete parametric V6 engine assembly modeled in SolidWorks, featuring 247 individual components including pistons, crankshaft, camshaft, and timing system. Full motion simulation validates kinematics and detects collisions before manufacture.',
    tags: ['SolidWorks', 'Assembly', 'Motion Simulation', 'GD&T'],
    meta: [
      { label: 'Components', value: '247 parts' },
      { label: 'Software', value: 'SolidWorks 2024' },
      { label: 'Duration', value: '6 weeks' },
      { label: 'Deliverables', value: 'SLDASM, STEP, DWG, BOM' },
    ]
  },
  {
    img: 'assets/cad_architecture_building.jpg',
    cat: 'Architectural',
    title: 'Commercial Tower BIM',
    desc: 'A 32-floor commercial tower modeled in Revit at LOD 350. The model includes full architectural, structural, and MEP coordination with zero clash issues verified through Navisworks. Construction documentation includes 120+ sheet set.',
    tags: ['Revit', 'BIM', 'LOD 350', 'MEP Coordination', 'Navisworks'],
    meta: [
      { label: 'Floors', value: '32 above grade' },
      { label: 'Software', value: 'Revit 2024 + Navisworks' },
      { label: 'Duration', value: '14 weeks' },
      { label: 'LOD', value: '350' },
    ]
  },
  {
    img: 'assets/cad_product_drone.jpg',
    cat: 'Product Design',
    title: 'Industrial Surveillance Drone',
    desc: 'A high-performance industrial surveillance drone designed in Fusion 360. The airframe uses advanced surface modeling for aerodynamic optimization. Full DFM analysis ensures CNC-machined and injection-molded parts are cost-efficient to produce.',
    tags: ['Fusion 360', 'Surface Modeling', 'DFM', 'Rendering', 'CNC Ready'],
    meta: [
      { label: 'Wingspan', value: '1,200 mm' },
      { label: 'Software', value: 'Fusion 360 + Keyshot' },
      { label: 'Duration', value: '5 weeks' },
      { label: 'Deliverables', value: 'F3D, STEP, STL, Renders' },
    ]
  },
  {
    img: 'assets/cad_blueprint_industrial.jpg',
    cat: 'Mechanical',
    title: 'Industrial Press Machine',
    desc: 'Comprehensive 2D technical drawings for a 150-ton hydraulic press machine in AutoCAD. Complete drawing package includes general arrangement, detail drawings, assembly views, BOM, and weld symbols — all conforming to ISO 128 standards.',
    tags: ['AutoCAD', 'GD&T', 'ISO 128', 'Hydraulics', 'Weld Symbols'],
    meta: [
      { label: 'Drawing Sheets', value: '34 sheets' },
      { label: 'Software', value: 'AutoCAD 2024' },
      { label: 'Duration', value: '3 weeks' },
      { label: 'Standard', value: 'ISO 128 / ASME Y14.5' },
    ]
  },
  {
    img: 'assets/cad_fea_turbine.jpg',
    cat: 'Simulation',
    title: 'Turbine Blade FEA Analysis',
    desc: 'Finite element analysis of a high-pressure turbine blade for aerospace application using SolidWorks Simulation. Combined thermal and structural analysis at 900°C operating temperature identified critical stress concentrations, leading to a 22% improvement in fatigue life through geometry optimization.',
    tags: ['SolidWorks Simulation', 'FEA', 'Thermal Analysis', 'Aerospace', 'Optimization'],
    meta: [
      { label: 'Temp. Range', value: '25°C – 900°C' },
      { label: 'Software', value: 'SolidWorks Simulation 2024' },
      { label: 'Duration', value: '2 weeks' },
      { label: 'Improvement', value: '+22% fatigue life' },
    ]
  },
  {
    img: 'assets/cad_interior_office.jpg',
    cat: 'Architectural',
    title: 'Corporate Office Interior',
    desc: 'Full interior BIM model for a 4,800 m² corporate headquarters created in Revit. The model includes detailed furniture families, lighting fixtures, partitions, flooring systems, and ceiling grid — all coordinated with MEP services for accurate construction documentation.',
    tags: ['Revit', 'Interior BIM', 'Lighting', 'Furniture Families', 'Render'],
    meta: [
      { label: 'Floor Area', value: '4,800 m²' },
      { label: 'Software', value: 'Revit 2024 + Lumion' },
      { label: 'Duration', value: '8 weeks' },
      { label: 'Deliverables', value: 'RVT, DWG, PDF, Renders' },
    ]
  },
];

(function initPortfolio() {
  const filterBtns = $$('.filter-btn');
  const cards      = $$('.portfolio-card');
  const grid       = $('#portfolio-grid');
  const lightbox   = $('#lightbox');
  const lbClose    = $('#lightbox-close');

  if (!grid) return;

  // ── Filter ──
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeUp 0.5s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // ── Lightbox ──
  function openLightbox(idx) {
    const proj = PROJECT_DATA[idx];
    if (!proj || !lightbox) return;

    $('#lightbox-img').src = proj.img;
    $('#lightbox-img').alt = proj.title;
    $('#lightbox-cat').textContent = proj.cat;
    $('#lightbox-title').textContent = proj.title;
    $('#lightbox-desc').textContent  = proj.desc;

    const tagsEl = $('#lightbox-tags');
    tagsEl.innerHTML = proj.tags.map(t => `<span class="lightbox-tag">${t}</span>`).join('');

    const metaEl = $('#lightbox-meta');
    metaEl.innerHTML = proj.meta.map(m =>
      `<span class="lightbox-meta-item"><strong>${m.label}:</strong> ${m.value}</span>`
    ).join('');

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  $$('.portfolio-expand').forEach(btn => {
    btn.addEventListener('click', () => openLightbox(Number(btn.dataset.project)));
  });

  lbClose && lbClose.addEventListener('click', closeLightbox);
  $('#lightbox .lightbox-backdrop') && $('#lightbox .lightbox-backdrop').addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });
})();

/* ══════════════════════════════════════════════════
   10. TESTIMONIALS CAROUSEL
══════════════════════════════════════════════════ */
(function initTestimonials() {
  const slides = $$('.testimonial-slide');
  const dots   = $$('.testi-dot');
  const prev   = $('#testi-prev');
  const next   = $('#testi-next');
  if (!slides.length) return;

  let current = 0;
  let timer;

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected', 'false');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');
    resetTimer();
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5000);
  }

  prev && prev.addEventListener('click', () => goTo(current - 1));
  next && next.addEventListener('click', () => goTo(current + 1));
  dots.forEach(dot => dot.addEventListener('click', () => goTo(Number(dot.dataset.index))));

  // Swipe support
  let startX = 0;
  const track = $('#testimonials-track');
  if (track) {
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  resetTimer();
})();

/* ══════════════════════════════════════════════════
   11. CONTACT FORM VALIDATION
══════════════════════════════════════════════════ */
(function initContactForm() {
  const form    = $('#contact-form');
  const success = $('#form-success');
  if (!form) return;

  function setError(inputId, errId, msg) {
    const input = $('#' + inputId);
    const err   = $('#' + errId);
    if (!input || !err) return;
    input.classList.toggle('error', !!msg);
    err.textContent = msg || '';
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function clearErrors() {
    [['form-name','error-name'], ['form-email','error-email'],
     ['form-service','error-service'], ['form-message','error-message']
    ].forEach(([i, e]) => setError(i, e, ''));
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    clearErrors();

    const name    = $('#form-name').value.trim();
    const email   = $('#form-email').value.trim();
    const service = $('#form-service').value;
    const message = $('#form-message').value.trim();
    let valid = true;

    if (!name || name.length < 2) {
      setError('form-name', 'error-name', 'Please enter your full name.');
      valid = false;
    }
    if (!email || !validateEmail(email)) {
      setError('form-email', 'error-email', 'Please enter a valid email address.');
      valid = false;
    }
    if (!service) {
      setError('form-service', 'error-service', 'Please select a service.');
      valid = false;
    }
    if (!message || message.length < 20) {
      setError('form-message', 'error-message', 'Please describe your project in at least 20 characters.');
      valid = false;
    }

    if (!valid) return;

    // Simulate async submit
    const submitBtn = $('#form-submit');
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Sending…';

    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn-text').textContent = 'Send Message';
      if (success) {
        success.style.display = 'flex';
        setTimeout(() => { success.style.display = 'none'; }, 6000);
      }
    }, 1200);
  });

  // Live validation feedback
  $$('input, select, textarea', form).forEach(input => {
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        input.classList.remove('error');
        const errId = 'error-' + input.id.replace('form-', '');
        const err = $('#' + errId);
        if (err) err.textContent = '';
      }
    });
  });
})();

/* ══════════════════════════════════════════════════
   12. SMOOTH SCROLL FOR ALL ANCHOR LINKS
══════════════════════════════════════════════════ */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      const offset = 80; // navbar height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ══════════════════════════════════════════════════
   13. PARALLAX SUBTLE EFFECT ON HERO
══════════════════════════════════════════════════ */
(function initParallax() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        canvas.style.transform = `translateY(${y * 0.3}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* ══════════════════════════════════════════════════
   14. CURSOR HOVER REFRESH AFTER DOM UPDATES
══════════════════════════════════════════════════ */
(function refreshCursorTargets() {
  const refreshSelectors = 'a, button, .portfolio-card, .service-card, .filter-btn, .testi-btn, .workflow-step';
  const observer = new MutationObserver(() => {
    $$(refreshSelectors).forEach(el => {
      el.onmouseenter = () => document.body.classList.add('cursor-hover');
      el.onmouseleave = () => document.body.classList.remove('cursor-hover');
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
