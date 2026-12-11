/* 폐급 소개팅 소개 사이트 — 동작. 글과 그림 목록은 data.js에 있습니다. */
(() => {
"use strict";
const D = window.PG, M = D.men;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.innerHTML = x; return e; };
const src = n => D.img + n + ".webp", av = id => D.img + "av_" + id + ".webp";
const pos = n => Math.round((D.fx[n] ?? .5) * 100) + "% 40%";
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const re = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
const split = (el, t) => { el.innerHTML = [...t].map((c, i) => c === " " ? " " : `<span style="--i:${i}">${c}</span>`).join(""); };
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
const CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="#3E2A20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z" fill="#F3E6CE"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3"/></svg>';
const DOTS = "<i></i><i></i><i></i>";

/* ── 소리(전부 합성음) ── */
const S = {
  on: true, ctx: null,
  init() { try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === "suspended") this.ctx.resume(); } catch (e) {} },
  tone(f, d = .12, o = {}) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + (o.at || 0), os = c.createOscillator(), g = c.createGain();
    os.type = o.type || "sine"; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || .1, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    os.connect(g).connect(c.destination); os.start(t); os.stop(t + d + .03);
  },
  noise(d = .15, v = .2, fq = 1200) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), a = buf.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = "bandpass"; f.frequency.value = fq; g.gain.value = v; s.connect(f).connect(g).connect(c.destination); s.start();
  },
  ding() { this.tone(1046, .1, { v: .08 }); this.tone(1568, .22, { v: .07, at: .08 }); },
  pop() { this.tone(620, .08, { type: "triangle", to: 300, v: .1 }); },
  tick() { this.tone(900, .04, { type: "square", v: .03 }); },
  whoosh() {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, d = .75, n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), a = buf.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = buf; f.type = "bandpass"; f.Q.value = 1.3; f.frequency.setValueAtTime(320, t); f.frequency.exponentialRampToValueAtTime(2800, t + d);
    g.gain.value = .075; s.connect(f).connect(g).connect(c.destination); s.start();
  },
  impact() {
    // A short midrange attack still reads on a phone speaker; the low tail carries the weight.
    this.tone(146, .16, { type: "triangle", to: 88, v: .095 });
    this.tone(86, .49, { to: 43, v: .15, at: .012 });
    this.noise(.13, .075, 720);
  },
  heart() { this.tone(784, .1, { v: .08 }); this.tone(1174, .2, { v: .08, at: .07 }); },
  no() { this.tone(300, .2, { type: "triangle", to: 170, v: .1 }); }
};

/* ── 작은 도구 ── */
function type(el, text, sp = 24) {
  const id = (el._t = (el._t || 0) + 1); el.textContent = ""; let i = 0;
  return new Promise(res => { (function step() { if (el._t !== id) return res(); el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(step, sp); else res(); })(); });
}
function fader(a, b) {            // 두 장을 번갈아 겹쳐 바꿉니다
  const els = [a, b]; let f = 0, tk = 0;
  return (n, p) => {
    const my = ++tk, im = els[f ^ 1]; im.style.objectPosition = p || pos(n); im.src = src(n);
    const go = () => { if (my !== tk) return; f ^= 1; els[f].classList.add("show"); els[f ^ 1].classList.remove("show"); };
    (im.decode ? im.decode() : Promise.resolve()).then(go, go);
  };
}
function burst(x, y, color, n = 6) {
  for (let i = 0; i < n; i++) {
    const p = h("i", "pp", HEART), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60;
    p.style.cssText = `left:${x}px;top:${y}px;--k:${color};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 30}px;--r:${Math.random() * 120 - 60}deg`;
    document.body.append(p); setTimeout(() => p.remove(), 820);
  }
}
let toastT; function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2600); }
const title = (sec, t, sub) => { split($(".st", sec), t); if (sub) $(".ss", sec).textContent = sub; };

/* ── 입장: 톡 알림 한 장 → 누르면 위아래로 늘어나 폰이 됨 → 대화 → 커지는 글자 ── */
let heroStart = () => {};
function gate() {
  const G = D.gate, g = $("#gate"), jj = $("#jj"), wrap = $("#phWrap"), room = $("#room"), list = $("#roomList"), banner = $("#phBanner"), hint = $(".g-hint");
  const SP = G.speed || 1;
  $(".g-skip").textContent = G.skip; hint.textContent = G.hint;
  $(".noti-ico").textContent = G.app; $(".noti-tx b").textContent = G.from; $(".noti-tx em").textContent = G.preview;
  $(".noti-time").textContent = G.time; $(".noti-n").textContent = G.count;
  let started = false, fast = false, dead = false;
  let buildup, portrait;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const times = $$("time", g);
  function displayTime() {
    const now = new Date();
    const hhmm = [now.getHours(), now.getMinutes()].map(value => String(value).padStart(2, "0")).join(":");
    for (const time of times) {
      time.dateTime = hhmm;
      time.textContent = hhmm;
    }
  }
  displayTime();
  const clockTimer = setInterval(displayTime, 15000);
  const W = ms => wait(fast ? Math.min(ms, 80) : ms * SP);

  // The same clock advances the incoming message and the camera.
  function buildBeat(ms, strength) {
    const duration = fast ? ms * .56 : ms * SP;
    buildup?.advance(strength, duration);
    return wait(duration);
  }

  function startRumble(bubble) {
    const row = bubble.closest(".msg");
    for (const message of $$(".msg", list)) {
      if (message !== row) message.classList.add("earlier");
    }
    g.classList.add("winding");
    if (reduceMotion) return;

    const camera = $(".ph-move", wrap);
    const phone = $(".ph", camera);
    const frame = camera.getBoundingClientRect();
    const line = bubble.getBoundingClientRect();
    const x = line.left + line.width / 2;
    const y = line.top + line.height / 2;
    const dx = innerWidth * .47 - x;
    const dy = innerHeight * .55 - y;
    const magnification = innerWidth < 600 ? .50 : .82;
    camera.style.transformOrigin = `${x - frame.left}px ${y - frame.top}px`;
    let frameId, phase = 0, previous = performance.now();
    let from = 0, to = 0, began = previous, span = 1;
    const strengthAt = now => from + (to - from) * clamp((now - began) / span);
    function draw(now) {
      const strength = strengthAt(now);
      const push = strength * (.54 + .46 * strength);
      camera.style.transform = `translate3d(${dx * push}px,${dy * push}px,0) scale(${1 + magnification * push})`;

      // Keep phase continuous across typing and delivery, even on a slow frame.
      phase += 2 * Math.PI * (5.8 + 7.8 * strength) * Math.min(50, now - previous) / 1000;
      previous = now;
      const amplitude = .4 + 3.8 * push;
      const shakeX = amplitude * (.78 * Math.sin(phase) + .22 * Math.sin(phase * 1.39));
      const shakeY = amplitude * (.54 * Math.sin(phase * .83) + .18 * Math.sin(phase * 1.57));
      phone.style.transform = `translate3d(${shakeX}px,${shakeY}px,0)`;
      frameId = requestAnimationFrame(draw);
    }
    frameId = requestAnimationFrame(draw);
    return {
      advance(strength, duration) {
        const now = performance.now();
        from = strengthAt(now);
        to = Math.max(from, strength);
        began = now;
        span = duration;
      },
      stop() { cancelAnimationFrame(frameId); }
    };
  }

  function enterPage() {
    if (document.body.classList.contains("entered")) return;
    document.body.classList.add("entered");
    heroStart();
  }

  function finish(instant) {
    if (dead) return; dead = true;
    buildup?.stop();
    clearInterval(clockTimer);
    const removeOpening = () => {
      portrait?.dispose();
      g.remove();
      jj.remove();
      document.body.classList.remove("gate-on");
    };
    enterPage();
    if (instant) { removeOpening(); return; }

    g.classList.add("out");
    if (jj.classList.contains("on")) {
      const exit = reduceMotion ? [{ opacity: 1 }, { opacity: 0 }] : [
        { transform: "translateY(0)", opacity: 1 },
        { transform: "translateY(-.09em)", opacity: 0, filter: "blur(2px)" }
      ];
      $("b", jj).animate(exit, { duration: 285, easing: "cubic-bezier(.4,0,.35,1)", fill: "forwards" });
    }
    setTimeout(removeOpening, g.classList.contains("boom") ? 485 : 565);
  }
  if (/[?&]skip/.test(location.search)) return finish(true);

  const who = R => R.who === "J" ? CUP : `<img src="${av(R.who)}" alt="">`;
  const setRoom = R => {
    $(".room-name", room).textContent = R.name;
    $(".contact-avatar", room).innerHTML = who(R);
  };
  $(".noti-portrait", g).innerHTML = who(G.rooms[0]);
  const addThem = (R, cont, typing) => {
    const row = h("div", "msg" + (cont ? " cont" : ""), `<span class="av">${who(R)}</span><div><div class="who">${R.name}</div><span class="bb${typing ? " typing" : ""}">${typing ? DOTS : ""}</span></div>`);
    list.append(row); return $(".bb", row);
  };
  /* 알림으로 온 첫 말은 펼치기 전부터 방에 들어 있습니다 */
  setRoom(G.rooms[0]); addThem(G.rooms[0], false, false).textContent = G.rooms[0].msgs[0].t;

  async function boom(bb) {
    buildup?.stop();
    // Capture the actual message after the last shake, including the camera zoom.
    const range = document.createRange();
    range.selectNodeContents(bb);
    const offset = bb.textContent.lastIndexOf(D.shout);
    if (offset >= 0) range.setStart(bb.firstChild, offset);
    const source = range.getBoundingClientRect();
    const x = source.left + source.width / 2;
    const y = source.top + source.height / 2;

    const title = $("b", jj);
    const narrow = innerWidth / innerHeight <= .8;
    const letters = Array.from(D.shout);
    letters.forEach((letter, i) => {
      if (narrow && i === Math.floor(letters.length / 2)) title.append(document.createElement("br"));
      const span = document.createElement("span");
      span.textContent = letter;
      title.append(span);
    });
    const width = jj.clientWidth, height = jj.clientHeight;
    const bounds = title.getBoundingClientRect();
    const inset = Math.min(width, height) * .035;
    const left = clamp(x - bounds.width / 2, inset, width - bounds.width - inset);
    const top = clamp(y - bounds.height / 2, inset, height - bounds.height - inset);
    title.style.left = left + "px";
    title.style.top = top + "px";
    title.style.transformOrigin = `${x - left}px ${y - top}px`;
    g.style.setProperty("--wave-x", x + "px");
    g.style.setProperty("--wave-y", y + "px");
    const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    g.style.setProperty("--wave-reach", reach + "px");

    enterPage();
    portrait?.play(x, y);
    bb.style.visibility = "hidden";
    g.classList.add("boom");
    jj.classList.add("on");
    S.impact();
    if (reduceMotion) {
      title.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      await wait(420);
      if (!dead) finish(false);
      return;
    }

    const scale = clamp(source.width / bounds.width, .045, .32);
    title.animate([
      { transform: `scale(${scale})` },
      { transform: "scale(1)" }
    ], { duration: 215, easing: "cubic-bezier(.12,.88,.20,1)" });

    await wait(465);
    if (dead) return;
    title.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 265, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards"
    });
    // Keep the gate in place until the wave has uncovered the farthest corner.
    await wait(865);
    if (!dead) finish(true);
  }

  async function play() {
    for (let r = 0; r < G.rooms.length; r++) {
      const R = G.rooms[r]; let prev = "them", k0 = 1;
      if (r > 0) {
        banner.innerHTML = `${who(R)}<div><b>${R.name}</b><span>${R.msgs[0].t}</span></div>`; banner.classList.add("show"); S.ding();
        await W(1100); if (dead) return;
        banner.classList.remove("show"); room.classList.add("swap"); await W(260);
        list.innerHTML = ""; setRoom(R); room.classList.remove("swap"); prev = ""; k0 = 0;
      }
      for (let k = k0; k < R.msgs.length; k++) {
        const m = R.msgs[k]; if (dead) return;
        if (m.me) { await W(480); const row = h("div", "msg me", `<span class="bb"></span>`); $(".bb", row).textContent = m.t; list.append(row); S.pop(); prev = "me"; await W(240); continue; }
        const bb = addThem(R, prev === "them", k > 0);
        if (k === 0) bb.textContent = m.t;
        else {
          const typingTime = m.cards ? 420 : 260 + Math.min(m.t.length * 16, 440);
          if (m.boom) await buildBeat(typingTime, .68);
          else await W(typingTime);
          if (dead) return;
          bb.classList.remove("typing"); bb.innerHTML = "";
          if (m.cards) {
            const box = h("div", "pcards"); bb.append(box);
            for (const x of M) { box.append(h("div", "pcard", `<img src="${av(x.id)}" alt=""><div><b>${x.name}</b><span>${x.pitch}</span></div>`)); S.tick(); await W(190); }
          } else {
            bb.textContent = m.t;
            if (m.rumble) buildup = startRumble(bb);
            if (m.boom) bb.classList.add("last-line");
            if (!m.rumble && !m.boom) S.ding();
          }
        }
        prev = "them";
        if (m.boom) {
          await buildBeat(460, 1);
          if (dead) return;
          return boom(bb);
        }
        if (m.rumble) await buildBeat(450, .28);
        else await W(300);
      }
      await W(450);
    }
    finish(false);
  }

  async function open() {
    if (started) { fast = true; return; }
    started = true;
    if (!reduceMotion) {
      import("./portrait-wave.js?v=8")
        .then(module => module.preparePortrait($(".scene-still canvas", g), src("A_36")))
        .then(effect => { if (dead) effect?.dispose(); else portrait = effect; })
        .catch(() => {}); // The CSS color reveal also works without a graphics context.
    }
    S.init(); S.whoosh(); hint.classList.add("off"); wrap.classList.add("opening");
    await wait(950); if (dead) return; wrap.classList.add("open"); S.ding();
    await wait(550); if (dead) return; play();
  }
  wrap.addEventListener("click", open); hint.addEventListener("click", open);
  document.addEventListener("keydown", e => { if (!dead && !e.target.closest?.("button") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); } });
  $(".g-skip").addEventListener("click", () => { S.init(); finish(false); });
}

/* ── 위쪽 줄 ── */
function nav() {
  $(".logo").textContent = D.title;
  const links = $(".links"); D.nav.forEach(([id, t]) => { const a = h("a", "", t); a.href = "#" + id; links.append(a); });
  const hs = $(".nav-hearts"); for (let i = 0; i < 5; i++) hs.append(h("span", "nh", HEART + "<i>" + HEART + "</i>"));
  const nh = $$(".nh"), as = $$("a", links), secs = D.nav.map(([id]) => $("#" + id));
  let tick = false;
  const onScroll = () => {
    tick = false; const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
    nh.forEach((e, k) => e.style.setProperty("--f", clamp(p * 5 - k) * 100 + "%"));
    let cur = -1; secs.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * .45) cur = k; });
    as.forEach((a, k) => a.classList.toggle("on", k === cur));
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  const sb = $(".snd"); sb.onclick = () => { S.on = !S.on; sb.classList.toggle("off", !S.on); if (S.on) { S.init(); S.pop(); } };
  $$("[data-crack]").forEach(a => { a.textContent = D.hero.cta; a.href = D.crackUrl; a.addEventListener("click", e => { if (D.crackUrl === "#") { e.preventDefault(); toast(D.crackSoon); } }); });
}

/* ── 메인: 소개와 실물 ── */
function hero() {
  const T = D.hero, H = $("#top"), cmp = $("#cmp"), pick = $("#heroPick");
  $(".tag-a em").textContent = T.tagA; $(".tag-b em").textContent = T.tagB;
  $(".eyebrow").textContent = T.eyebrow; split($("h1", H), D.title); $(".hero-copy p").textContent = T.lead;
  $(".hero-copy .btn:not(.pri)").textContent = T.more;
  M.forEach((m, i) => {
    cmp.append(h("div", "cmp-set", `<div class="la"><img alt="" style="object-position:${pos(m.hero.a)}"><i class="spk"></i></div><div class="lb"><img alt="" style="object-position:${pos(m.hero.b)}"></div>`));
    const b = h("button", "hp", `<svg class="ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/></svg><img src="${av(m.id)}" alt=""><span>${m.short}</span>`);
    b.type = "button"; b.style.setProperty("--c", m.color); b.onclick = () => { S.pop(); set(i); }; pick.append(b);
  });
  const sets = $$(".cmp-set", cmp), btns = $$(".hp", pick), qa = $(".tag-a b"), say = $(".say");
  let cur = -1, timer;
  const load = i => { const [a, b] = $$("img", sets[i]); if (!a.getAttribute("src")) { a.src = src(M[i].hero.a); b.src = src(M[i].hero.b); } };
  function set(i) {
    load(i); load((i + 1) % M.length); cur = i; const m = M[i];
    sets.forEach((s, k) => s.classList.toggle("on", k === i));
    btns.forEach((b, k) => { b.classList.remove("on"); if (k === i) { void b.offsetWidth; b.classList.add("on"); } });
    H.style.setProperty("--c", m.color);
    qa.textContent = "“" + m.pitch + "”"; say.textContent = m.hero.say; re(qa, "swap-in"); re(say, "swap-in");
    clearTimeout(timer); timer = setTimeout(() => set((cur + 1) % M.length), 7000);
  }
  /* 소개 쪽 얼굴은 화면 왼쪽에, 실물 쪽 얼굴은 오른쪽에 오게 그림 자리를 잡습니다 */
  const place = (im, n, want) => { const v = Math.min(1, H.clientWidth / H.clientHeight / 2.4), f = D.fx[n] ?? .5; im.style.objectPosition = (v >= 1 ? 50 : Math.round(clamp((f - want * v) / (1 - v)) * 100)) + "% 40%"; };
  const layout = () => sets.forEach((s, i) => { const [a, b] = $$("img", s); place(a, M[i].hero.a, .27); place(b, M[i].hero.b, .73); });
  layout(); addEventListener("resize", layout);
  load(0);
  heroStart = () => { H.classList.add("go"); set(0); };

  let x = 50, tx = 50, manual = false, drag = false, idle, vis = true; const t0 = performance.now();
  const move = e => {
    if (e.pointerType !== "mouse" && !drag) return;
    const r = H.getBoundingClientRect(); tx = clamp((e.clientX - r.left) / r.width * 100, 3, 97);
    manual = true; clearTimeout(idle); idle = setTimeout(() => manual = false, 2600);
  };
  H.addEventListener("pointermove", move);
  H.addEventListener("pointerdown", e => { if (e.target.closest("a,button")) return; drag = true; move(e); });
  addEventListener("pointerup", () => drag = false); addEventListener("pointercancel", () => drag = false);
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(H);
  (function loop(now) {
    if (vis) {
      if (!manual) tx = 50 + 26 * Math.sin((now - t0) / 1000 * .8);
      x += (tx - x) * (manual ? .22 : .06);
      H.style.setProperty("--x", x.toFixed(2) + "%");
      H.style.setProperty("--ta", clamp((x - 12) / 14).toFixed(2)); H.style.setProperty("--tb", clamp((88 - x) / 14).toFixed(2));
    }
    requestAnimationFrame(loop);
  })(t0);

  const mq = $(".marq-in"), cols = M.map(m => m.color).concat(["#F08BA4", "#6FC3A2", "#FFDD33"]);
  mq.innerHTML = [0, 1].map(() => D.marquee.map((t, i) => `<span style="--k:${cols[i % cols.length]}">${t}</span>`).join("")).join("");
}

/* ── 소개 ── */
function about() {
  const T = D.about, sec = $("#about"), K = ["var(--mint)", "var(--pink)", "var(--sky)", "#F2B824"];
  const icons = ["5", HEART.replace('<svg ', '<svg class="heart-icon" '), '<svg viewBox="0 0 24 24"><path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/><path d="M16 9h2a3 3 0 0 1 0 6h-2M7 3v2M11 2v3M3 22h16"/></svg>', '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>'];
  title(sec, T.title); $(".lead", sec).textContent = T.body;
  const box = $(".ab-cards", sec);
  T.cards.forEach(([ic, t, p], i) => {
    const c = h("div", "abc rvk", `<i aria-hidden="true">${icons[i] || ic}</i><b>${t}</b><p>${p}</p>`); c.style.setProperty("--k", K[i % 4]); c.style.setProperty("--d", i * .09 + "s");
    c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 14 + "deg"); c.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 14 + "deg"); });
    c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    box.append(c);
  });
  const st = $(".stats", sec);
  T.stats.forEach(([n, u, t], i) => { const s = h("div", "stat rvk", `<b><em data-n="${n}" style="font-style:normal">0</em><small>${u}</small></b><span>${t}</span>`); s.style.setProperty("--k", [M[0].color, "var(--pink)", M[2].color, M[3].color][i % 4]); s.style.setProperty("--d", i * .08 + "s"); st.append(s); });
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return; o.disconnect();
    $$("em[data-n]", st).forEach(e => { const n = +e.dataset.n, t0 = performance.now(); (function up(now) { const p = clamp((now - t0) / 1300), v = 1 - Math.pow(1 - p, 3); e.textContent = Math.round(n * v); if (p < 1) requestAnimationFrame(up); })(t0); });
  }, { threshold: .4 }).observe(st);
}

/* ── 다섯 남자 ── */
function men() {
  const T = D.menSec, sec = $("#men"), tabs = $("#menTabs"), P = $("#menPanel"), bub = $("#menBub");
  title(sec, T.title, T.sub);
  $(".pitch em", P).textContent = T.pitch; $(".real em", P).textContent = T.real; $(".habit em", P).textContent = T.habit; $(".chips em", P).textContent = T.chips;
  const fade = fader($(".p0", P), $(".p1", P)); let cur = -1, chip = -1;
  M.forEach((m, i) => { const b = h("button", "mt", `<img src="${av(m.id)}" alt="">${m.name}`); b.type = "button"; b.style.setProperty("--k", m.color); b.onclick = () => { S.pop(); set(i); }; tabs.append(b); });
  function pick(k) {
    const m = M[cur], bs = $$(".chip", P);
    if (k === chip) { chip = -1; bs.forEach(b => b.classList.remove("on")); fade(m.id + "_1", "50% 30%"); bub.classList.remove("on"); return; }
    chip = k; bs.forEach((b, j) => b.classList.toggle("on", j === k)); const c = m.chips[k];
    fade(c.img); bub.textContent = c.line; re(bub, "on"); S.pop();
  }
  function set(i) {
    if (i === cur) return; cur = i; chip = -1; const m = M[i];
    sec.style.setProperty("--c", m.color); sec.style.setProperty("--cs", m.soft);
    $$(".mt", tabs).forEach((b, k) => b.classList.toggle("on", k === i));
    fade(m.id + "_1", "50% 30%"); bub.classList.remove("on");
    $(".nm", P).textContent = m.name; $(".ag", P).textContent = m.age + "세"; $(".jb", P).textContent = m.job;
    $(".pitch p", P).textContent = "“" + m.pitch + "”"; $(".real p", P).textContent = m.real;
    $(".habit ul", P).innerHTML = m.habits.map(t => `<li>${t}</li>`).join("");
    const row = $(".chip-row", P); row.innerHTML = "";
    m.chips.forEach((c, k) => { const b = h("button", "chip", c.t); b.type = "button"; b.onclick = () => pick(k); row.append(b); });
    re($(".stamp", P), "hit"); [".pitch p", ".real", ".habit", ".chips", ".men-id"].forEach(s => re($(s, P), "swap"));
  }
  set(0);
}

/* ── 소개팅 자리 ── */
function date() {
  const T = D.date, I = T.info, sec = $("#date"), pickBox = $("#datePick"), opts = $("#dateOpts"), infow = $("#infow"), hz = $("#dateHeart"), again = $("#dateAgain");
  title(sec, T.title, T.sub); $(".date-note", sec).textContent = T.note; again.textContent = T.again;
  const fade = fader($(".d0", sec), $(".d1", sec)), nm = $(".date-line b", sec), ln = $(".date-line p", sec);
  hz.innerHTML = HEART.repeat(5); let cur = -1, busy = false;
  const hearts = n => "♥".repeat(n) + "♡".repeat(5 - n);
  function info(m, o) {
    let s = `${I.head}\n${I.when}\n━━━━━━━━━━━━━━\n`;
    M.forEach(x => { s += x === m ? `<span class="hl">${x.name} ─ ${I.stage} ─ ${hearts(o ? o.up : 0)}</span>\n └ ɪɴꜱɪᴅᴇ │ <span class="in">${o ? "" : `<span class="dm">${I.wait}</span>`}</span>\n` : `<span class="dm">${x.name} ─ ${I.before}</span>\n`; });
    infow.innerHTML = s; if (o) type($(".in", infow), o.inside, 34);
  }
  async function choose(k, btn) {
    if (busy) return; busy = true; const m = M[cur], o = m.date.opts[k];
    $$(".opt", opts).forEach(b => b.classList.add(b === btn ? "sel" : "dim")); S.pop();
    fade(o.img); await type(ln, o.re, 26);
    $$("svg", hz).forEach((s, j) => s.classList.toggle("f", j < o.up));
    if (o.up) { S.heart(); const r = hz.getBoundingClientRect(); burst(r.left + 20, r.top + 16, "#F08BA4", 8); } else S.no();
    info(m, o); again.classList.add("on"); busy = false;
  }
  function set(i, force) {
    if (i === cur && !force) return; cur = i; busy = false; const m = M[i];
    sec.style.setProperty("--c", m.color); sec.style.setProperty("--cs", m.soft);
    $$(".dp", pickBox).forEach((b, k) => b.classList.toggle("on", k === i));
    fade(m.date.img); nm.textContent = m.name; type(ln, m.date.line, 22);
    $$("svg", hz).forEach(s => s.classList.remove("f")); again.classList.remove("on");
    opts.innerHTML = ""; m.date.opts.forEach((o, k) => { const b = h("button", "opt", `<small>${T.you}</small>${o.t}`); b.type = "button"; b.onclick = () => choose(k, b); opts.append(b); });
    info(m, null);
  }
  M.forEach((m, i) => { const b = h("button", "dp", `<img src="${av(m.id)}" alt="">${m.short}`); b.type = "button"; b.style.setProperty("--k", m.color); b.onclick = () => { S.pop(); set(i); }; pickBox.append(b); });
  again.onclick = () => { S.pop(); set(cur, true); };
  set(0);
}

/* ── 연락 ── */
function talk() {
  const sec = $("#talk"), row = $("#talkRow"); title(sec, D.talk.title, D.talk.sub);
  M.forEach((m, i) => {
    const c = h("div", "tk rvk", `<div class="tk-top"><img src="${av(m.id)}" alt=""><div><b>${m.name}</b><span>${m.talk.style}</span></div></div><div class="tk-body"></div>`);
    c.style.setProperty("--k", m.color); c.style.setProperty("--d", i * .08 + "s"); row.append(c);
  });
  async function play(m, body) {
    if (m.talk.voice) {
      const bars = Array.from({ length: 16 }, (_, k) => `<i style="--h:${(.25 + .75 * Math.abs(Math.sin(k * 1.7))).toFixed(2)}"></i>`).join("");
      body.append(h("span", "bb voice", bars + `<span>${m.talk.voice}</span>`)); await wait(800);
    }
    for (const t of m.talk.msgs) { const b = h("span", "bb typing", DOTS); body.append(b); await wait(480 + Math.min(t.length * 12, 900)); b.classList.remove("typing"); b.textContent = t; await wait(260); }
    if (m.talk.note) body.append(h("span", "tk-note", m.talk.note));
  }
  new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); $$(".tk-body", row).forEach((b, i) => setTimeout(() => play(M[i], b), 300 + i * 380)); }, { threshold: .25 }).observe(row);
}

/* ── 마음 ── */
function heart() {
  const T = D.heart, sec = $("#heart"), hb = $("#hzHearts"), pk = $("#hzPick"), photo = $(".hz-photo", sec);
  title(sec, T.title, T.sub);
  const fade = fader($(".h0", sec), $(".h1", sec)); let mi = 0, lv = 0, auto = true, vis = false;
  function set(n, user) {
    lv = n; const m = M[mi], hs = $$(".hh", hb);
    hs.forEach((b, k) => { b.classList.toggle("f", k < n); if (k === n - 1) re(b, "pop"); });
    $(".hz-lv b", sec).innerHTML = `<small>${n}칸</small>${T.levels[n - 1][0]}`; $(".hz-lv p", sec).textContent = T.levels[n - 1][1];
    fade(m.hearts[n - 1]); $$(".hzp", pk).forEach((b, k) => b.classList.toggle("on", k === mi));
    if (user) { S.heart(); const r = hs[n - 1].getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, "#F08BA4", 7); }
  }
  for (let k = 0; k < 5; k++) { const b = h("button", "hh", HEART); b.type = "button"; b.setAttribute("aria-label", (k + 1) + "칸"); b.onclick = () => { auto = false; set(k + 1, true); }; hb.append(b); }
  M.forEach((m, i) => { const b = h("button", "hzp", `<img src="${av(m.id)}" alt="${m.name}">`); b.type = "button"; b.style.setProperty("--k", m.color); b.onclick = () => { auto = false; mi = i; S.pop(); set(lv || 1); }; pk.append(b); });
  set(1);
  new IntersectionObserver(es => vis = es[0].isIntersecting, { threshold: .3 }).observe(photo);
  setInterval(() => { if (auto && vis) set(lv % 5 + 1); }, 2400);

  $(".steps h3", sec).textContent = T.stepTitle; $(".steps p", sec).textContent = T.stepSub;
  const line = $("#stepLine"); line.innerHTML = T.steps.map(s => `<span class="stp">${s}</span>`).join('<i class="stl"></i>') + `<i class="stl"></i><span class="stp fin">${T.end}</span>`;
  const sp = $$(".stp:not(.fin)", line); let si = -1, sv = false;
  new IntersectionObserver(es => sv = es[0].isIntersecting).observe(line);
  setInterval(() => { if (!sv) return; si = (si + 1) % sp.length; sp.forEach((e, k) => e.classList.toggle("on", k === si)); }, 900);

  $(".jeal h3", sec).textContent = T.jealTitle; $(".jeal>p", sec).textContent = T.jealSub;
  const jr = $("#jealRow");
  M.forEach((m, i) => { const c = h("div", "jc rvk", `<img src="${src(m.id + "_24")}" alt="" loading="lazy" style="object-position:${pos(m.id + "_24")}"><div><b>${m.name}</b><p>${m.jealous}</p></div>`); c.style.setProperty("--k", m.color); c.style.setProperty("--d", i * .08 + "s"); jr.append(c); });
}

/* ── 장소 ── */
function place() {
  const T = D.place, sec = $("#place"); title(sec, T.title, T.sub);
  const box = $("#bands");
  T.rows.forEach((r, i) => { const b = h("div", "band" + (i % 2 ? " r" : "")); b.innerHTML = [0, 1].map(() => r.map(n => `<img src="${D.img}bg_${n}.webp" alt="" loading="lazy">`).join("")).join(""); box.append(b); });
  $(".off-t", sec).textContent = T.offTitle;
  const row = $("#offRow"), R = [-3, 2, -1.5, 2.5, -2];
  M.forEach((m, i) => { const c = h("div", "oc rvk", `<img src="${src(m.id + "_82")}" alt="" loading="lazy"><b>${m.name}</b><span>${m.off}</span>`); c.style.setProperty("--k", m.color); c.style.setProperty("--r", R[i] + "deg"); c.style.setProperty("--d", i * .08 + "s"); row.append(c); });
}

/* ── 시작 ── */
function start() {
  const T = D.start, sec = $("#start"), K = ["var(--mint)", "var(--pink)", "var(--sky)"]; title(sec, T.title, T.sub);
  const box = $("#tickets");
  T.items.forEach(([t, p], i) => { const c = h("div", "tkt rvk", `<i>0${i + 1}</i><b>${t}</b><p>${p}</p>`); c.style.setProperty("--k", K[i % 3]); c.style.setProperty("--d", i * .1 + "s"); box.append(c); });
  $("#endAvs").innerHTML = M.map((m, i) => `<img src="${av(m.id)}" alt="${m.name}" style="--i:${i};--k:${m.color}">`).join("");
  $(".end h3", sec).textContent = T.endTitle; $(".end p", sec).textContent = T.endSub;
  $("footer b").textContent = D.title; $("footer span").textContent = T.foot;
}

/* ── 시작 ── */
hero(); about(); men(); date(); talk(); heart(); place(); start(); nav();
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .14, rootMargin: "0px 0px -6% 0px" });
$$(".rv,.rvk,.st").forEach(e => io.observe(e));
document.addEventListener("pointerdown", e => { if (!document.body.classList.contains("entered") || e.target.closest("#gate")) return; burst(e.clientX, e.clientY, ["#F08BA4", "#FFDD33", "#6FC3A2"][Math.floor(Math.random() * 3)], 4); });
gate();
})();
