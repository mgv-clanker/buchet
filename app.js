(() => {
  const C = window.CONTINUT, $ = s => document.querySelector(s), [NX, NY] = window.NOD;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scena = $("#scena"), buchet = $("#buchet"), spate = $("#spate");
  const u = () => scena.offsetWidth / 1000;
  document.title = C.titlu;

  /* ── buchetul ── */
  const poza = (src, cls) => { const i = new Image(); i.src = "img/" + src; i.alt = ""; i.draggable = false; if (cls) i.className = cls; return i; };
  const imagini = [], tinte = []; let plic;
  spate.append(Object.assign(document.createElement("div"), { className: "umbra" }));
  imagini.push(poza("hartie-spate.webp", "hartie")); spate.append(imagini[0]);

  window.BUCHET.forEach(([n, x, y, w, extra = 0, oglinda], i) => {
    const e = document.createElement("div"); e.className = "f";
    const d = Math.hypot(NX - x, NY - y) || 1;
    const pune = (k, v) => e.style.setProperty(k, v);
    pune("--x", x); pune("--y", y); pune("--d", (0.15 + i * 0.035).toFixed(3) + "s");
    pune("--t", (5 + (i * 37 % 40) / 10) + "s"); pune("--a", (0.35 + (i * 53 % 60) / 100) * (i % 2 ? 1 : -1) + "deg");
    pune("--ox", ((x - NX) / d * 26).toFixed(1)); pune("--oy", ((y - NY) / d * 26).toFixed(1));
    let W, H, cx = .5, cy = .5, r, rot = extra, fel, ext = "webp", fis = n;
    if (n === "PLIC") { W = 820; H = 560; r = .44; fel = "plic"; fis = "plic"; plic = e; }
    else {
      const a = window.FLORI[n]; let sx, sy; [W, H, cx, cy, r, sx, sy, fel] = a; if (a[8]) { ext = a[8]; e.classList.add("pixel"); }
      let vx = (sx - cx) * W, vy = (sy - cy) * H; if (oglinda) vx = -vx;
      rot = (Math.atan2(NY - y, NX - x) - Math.atan2(vy, vx)) * 180 / Math.PI + extra;
    }
    const h = w * H / W, im = poza(fis + "." + ext);
    Object.assign(im.style, { width: `calc(${w}*var(--u))`, left: `calc(${-cx * w}*var(--u))`, top: `calc(${-cy * h}*var(--u))`,
      transformOrigin: `${cx * 100}% ${cy * 100}%`, transform: `rotate(${rot.toFixed(2)}deg)${oglinda ? " scaleX(-1)" : ""}` });
    e.append(im); buchet.append(e); imagini.push(im);
    tinte.push({ n, e, im, x, y, r: r * w, fel, w, h, rot, i, cx, cy, m: oglinda ? -1 : 1 });
    if (n === "crin") {                                   // musca din „Jar of Flies”
      const m = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" class="musca" viewBox="0 0 40 40"><path d="M12 12 4 7M12 20H3m9 8-7 6M28 12l8-5M28 20h9m-9 8 7 6" stroke="#141118" stroke-width="1.6"/><ellipse cx="20" cy="23" rx="7" ry="10" fill="#1b1822"/><ellipse cx="13" cy="26" rx="5.5" ry="11" fill="#cfd6e4" opacity=".62" transform="rotate(24 13 20)"/><ellipse cx="27" cy="26" rx="5.5" ry="11" fill="#cfd6e4" opacity=".62" transform="rotate(-24 27 20)"/><circle cx="20" cy="11" r="5.5" fill="#201b27"/><circle cx="16.5" cy="9.5" r="2.6" fill="#7c2430"/><circle cx="23.5" cy="9.5" r="2.6" fill="#7c2430"/></svg>', "image/svg+xml").documentElement;
      m.style.left = "calc(-105*var(--u))"; m.style.top = "calc(-62*var(--u))"; e.append(document.importNode(m, true));
      tinte.push({ e, x: x - 62, y: y - 40, r: 46, fel: "musca", i: i + .5 });
    }
  });
  const fata = ["hartie-fata.webp", "funda.webp"].map(s => { const im = poza(s, "hartie"); buchet.append(im); imagini.push(im); return { im, x: 0, y: 0, w: 1000, h: 1450, rot: 0, cx: 0, cy: 0, m: 1 }; });

  const porneste = () => requestAnimationFrame(() => requestAnimationFrame(() => buchet.classList.add("gata")));
  Promise.race([Promise.all(imagini.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 7000))]).then(porneste);

  /* conturul fiecărei poze, ca apăsarea să nimerească exact floarea care se vede */
  const contur = t => {
    try {
      const W = Math.max(1, Math.round(t.w * .4)), H = Math.max(1, Math.round(t.h * .4)), c = Object.assign(document.createElement("canvas"), { width: W, height: H });
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(t.im, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 150; t.masca = { W, H, a };
    } catch { }                                           // fără contur rămâne cercul
  };
  [...tinte, ...fata].forEach(t => t.im?.decode().then(() => contur(t)).catch(() => {}));
  const acopera = (t, x, y) => {
    const dx = x - t.x, dy = y - t.y;
    if (!t.masca) return t.r ? Math.hypot(dx, dy) < t.r : false;
    const a = -t.rot * Math.PI / 180, X = (dx * Math.cos(a) - dy * Math.sin(a)) * t.m / t.w + t.cx, Y = (dx * Math.sin(a) + dy * Math.cos(a)) / t.h + t.cy, { W, H, a: A } = t.masca;
    return X >= 0 && Y >= 0 && X < 1 && Y < 1 && !!A[(Y * H | 0) * W + (X * W | 0)];
  };

  /* ── referințele ── */
  const etichete = C.referinte.filter(r => !r.gol), vazute = new Set(), et = $("#eticheta"), carton = et.querySelector(".carton"); let ridicata;
  const contor = () => { $("#contor").textContent = `${vazute.size} din ${etichete.length} ${C.numarate}`; };
  /* fiecare floare primește eticheta ei; ce e în plus iese la a doua apăsare */
  const casa = { fel: "casa", x: 126, y: 1085 }, cu = [...tinte.filter(t => t.fel !== "plic"), casa]; cu.forEach(t => { t.et = []; t.k = 0; });
  const speciale = ["fuggler", "pixel-lalea", "pixel-roza", "coada", "musca", "casa"], libere = [];
  for (const r of C.referinte) { const t = r.la && (cu.find(t => !t.et.length && t.n === r.la) || cu.find(t => !t.et.length && t.fel === r.la)); t ? t.et.push(r) : libere.push(r); }
  const goale = cu.filter(t => !t.et.length && !speciale.includes(t.fel)), flori = cu.filter(t => !speciale.includes(t.fel));
  libere.forEach((r, i) => (goale[i] || flori[(i - goale.length) % flori.length]).et.push(r));
  cu.forEach(t => { t.et = t.et.filter(r => !r.gol); });     // o floare poate rămâne goală
  const ascunde = () => { et.hidden = true; ridicata?.classList.remove("sus"); ridicata = null; };
  const realizare = (t, icon) => { const r = $("#realizare"); r.hidden = true; r.querySelector("img").src = `img/${icon === "pixel-roza" ? icon : "pixel-lalea"}.png`; void r.offsetWidth; r.querySelector("span").textContent = t; r.hidden = false; clearTimeout(realizare.t); realizare.t = setTimeout(() => r.hidden = true, 4600); };
  const scrie = r => {
    const loc = carton.querySelector(".scris"), el = (tag, cls, t) => Object.assign(document.createElement(tag), { className: cls, textContent: t }); loc.replaceChildren();
    if (!r.dialog) return loc.append(el("p", "", r.ea ? `„${r.text}”` : r.text));
    let cine, d; for (const [c, t] of r.dialog) { if (c !== cine) { loc.append(d = el("div", "replica " + c, "")); d.append(el("b", "", c)); cine = c; } d.append(el("p", "", t)); }
  };
  function arata(t, x, y) {
    ascunde(); if (!t.et.length) return; const r = t.et[t.k++ % t.et.length], elem = t.e;
    if (elem) { ridicata = elem; elem.classList.add("sus"); }
    carton.querySelector("h2").textContent = r.titlu; scrie(r);
    et.hidden = false;
    const k = u(), px = x * k, py = y * k, box = scena.getBoundingClientRect(), L = et.offsetWidth, H = et.offsetHeight;
    const m = Math.min(26, (innerWidth - L) / 2), left = Math.max(m - box.left, Math.min(px - L / 2, innerWidth - m - box.left - L));
    const jos = Math.min(innerHeight - box.top - 12, box.height - 4) - H, top = Math.max(8 - box.top, Math.min(py + 34, jos));
    et.style.left = left + "px"; et.style.top = top + "px"; et.style.setProperty("--s", Math.max(0, top + 17 - py) + "px");
    const nou = !vazute.has(r); vazute.add(r); contor();
    if (nou && vazute.size === etichete.length) setTimeout(realizare, r.realizare ? 4700 : 900, C.toateGasite);
    if (r.realizare) realizare(r.realizare, r.la);
  }
  const sub = (x, y) => {                                   // ce se vede exact în punctul ăsta
    if (fata.some(t => acopera(t, x, y))) return null;
    let best = null; for (const t of tinte) if ((!best || t.i > best.i) && acopera(t, x, y)) best = t; return best;
  };
  const loveste = (x, y) => {                               // degetul e mai gros decât un punct: caută și puțin în jur
    const m = tinte.find(t => t.fel === "musca"); if (m && Math.hypot(x - m.x, y - m.y) < m.r) return m;
    let t = sub(x, y); if (t) return t;
    for (const d of [5, 10, 15]) for (let a = 0; a < 12; a++) if (t = sub(x + Math.cos(a * Math.PI / 6) * d / u(), y + Math.sin(a * Math.PI / 6) * d / u())) return t;
    return null;
  };
  buchet.addEventListener("click", ev => {
    const b = buchet.getBoundingClientRect(), k = u(), x = (ev.clientX - b.left) / k, y = (ev.clientY - b.top) / k, t = loveste(x, y);
    if (!t) return x > 18 && x < 234 && y > 1042 && y < 1228 ? arata(casa, casa.x, casa.y) : ascunde();   // casa e sub buchet, aici îi ajunge atingerea
    if (t.fel === "plic") return deschide();
    arata(t, x, y);
  });
  let rand_t = 0; buchet.addEventListener("keydown", ev => { if (ev.key !== "Enter" && ev.key !== " ") return; ev.preventDefault(); const f = cu.filter(t => t.et.length), t = f[rand_t++ % f.length]; arata(t, t.x, t.y); });
  $(".casa").addEventListener("click", () => arata(casa, casa.x, casa.y));
  document.addEventListener("click", ev => { if (!ev.target.closest("#buchet,#eticheta,.casa")) ascunde(); });
  et.addEventListener("click", ascunde);
  let latime = innerWidth; addEventListener("resize", () => { if (innerWidth !== latime) { latime = innerWidth; ascunde(); } });
  contor();

  /* ── datele ── */
  const zi = 864e5, plural = (n, unu, multe) => n === 1 ? (unu === "minut" ? "un " : "o ") + unu : n + (n % 100 >= 20 || (n && n % 100 === 0) ? " de " : " ") + multe;
  const randuri = C.date.map(d => {
    const li = document.createElement("li"), pune = (tag, t) => { const e = document.createElement(tag); e.textContent = t; li.append(e); return e; };
    pune("b", d.zi); d.titlu ? pune("span", d.titlu) : li.className = "doar-zi"; if (d.detaliu) pune("small", d.detaliu);
    const s = d.numara && pune("small", ""); $("#date").append(li); return { d, s };
  });
  const timp = () => randuri.forEach(({ d, s }) => {
    if (!s) return; const acum = new Date(); let t;
    if (d.numara === "de-la") { const m = Math.max(0, acum - new Date(d.cand)); t = `acum ${plural(Math.floor(m / zi), "zi", "zile")}, ${plural(Math.floor(m % zi / 36e5), "oră", "ore")} și ${plural(Math.floor(m % 36e5 / 6e4), "minut", "minute")}`; }
    else { const azi = new Date(acum.getFullYear(), acum.getMonth(), acum.getDate()); let p = new Date(acum.getFullYear(), d.luna - 1, d.ziua); if (p < azi) p = new Date(acum.getFullYear() + 1, d.luna - 1, d.ziua); const n = Math.round((p - azi) / zi); t = n ? `mai ${n === 1 ? "e" : "sunt"} ${plural(n, "zi", "zile")}` : "E azi!"; }
    if (s.textContent !== t) s.textContent = t;
  });
  timp(); setInterval(timp, 5000);

  /* ── scrisoarea ── */
  const dlg = $("#scrisoare"), pl = dlg.querySelector(".plic"), text = $("#text");
  C.scrisoare.trim().split(/\n\s*\n/).forEach(p => { const e = document.createElement("p"); e.textContent = p.trim(); if (/\n/.test(e.textContent)) e.className = "versuri"; text.append(e); });
  if (C.semnatura) text.append(Object.assign(document.createElement("p"), { className: "semnatura", textContent: C.semnatura }));
  const asteapta = ms => new Promise(r => setTimeout(r, ms)); let rand = 0;
  async function deschide() {
    if (dlg.open) return; ascunde(); const eu = ++rand, sari = () => eu !== rand;
    dlg.className = ""; pl.className = "plic"; pl.style.opacity = ""; dlg.showModal(); document.documentElement.style.overflow = "hidden"; dlg.querySelector(".derulare").scrollTop = 0;
    requestAnimationFrame(() => dlg.classList.add("deschis"));
    if (calm) { pl.style.opacity = 0; plic.style.visibility = "hidden"; dlg.classList.add("citire"); return; }
    const t = tinte.find(t => t.fel === "plic"), b = scena.getBoundingClientRect(), k = u(), r = pl.getBoundingClientRect();
    const dx = b.left + t.x * k - (r.left + r.width / 2), dy = b.top + t.y * k - (r.top + r.height / 2), s = t.w * k * .927 / r.width;
    plic.style.visibility = "hidden";
    await pl.animate([{ transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(${t.rot}deg)` }, { transform: `translate(${dx * .5}px,${dy * .5 - 70}px) scale(${(1 + s) / 2}) rotate(${t.rot * .3}deg)`, offset: .5 }, { transform: "none" }], { duration: 850, easing: "cubic-bezier(.4,0,.2,1)" }).finished.catch(() => {});
    if (sari()) return; await asteapta(180); pl.classList.add("rupt"); await asteapta(300);
    if (sari()) return; pl.classList.add("desfacut"); await asteapta(620);
    if (sari()) return; pl.classList.add("scos"); await asteapta(560);
    if (sari()) return; dlg.classList.add("citire");
    pl.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(160px)" }], { duration: 500, easing: "ease-in", fill: "forwards" });
  }
  dlg.addEventListener("close", () => { rand++; pl.getAnimations().forEach(a => a.cancel()); dlg.className = ""; document.documentElement.style.overflow = ""; plic.style.visibility = ""; });
  dlg.querySelectorAll(".x,.inchide").forEach(b => b.addEventListener("click", () => dlg.close()));
  dlg.addEventListener("click", ev => { if (dlg.classList.contains("citire") && ev.target.classList.contains("derulare")) dlg.close(); });
})();
