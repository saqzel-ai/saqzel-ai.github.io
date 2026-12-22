{
  const ar = document.documentElement.lang === "ar";
  const say = (a, e) => ar ? a : e;
  const $ = id => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { rewrite, isArabic } = window.nameTools;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const later = (fn, ms) => setTimeout(fn, calm ? 0 : ms);

  /* ---------- Opening: the falcon, then one name in two alphabets, then the last word ---------- */
  document.fonts.load("700 100px Display", "Aأ").then(() => document.fonts.ready).then(async () => {
    const art = new Image();
    art.src = document.querySelector(".wordmark img").src;
    await art.decode().catch(() => 0);
    const sky = new LetterField($("field"), $("area"), { dust: .05, many: 30000, few: 11000 });
    const settle = () => { sky.grain = Math.max(.8, Math.min(1.25, sky.box.h / 520)); sky.aim(sky.falcon(art)); };
    if (sky.ok && art.naturalWidth) settle();
    const leave = () => { if (sky.ok) sky.scat = calm ? 0 : Math.min(1, Math.max(0, scrollY / innerHeight - .08)); };
    addEventListener("scroll", leave, { passive: true });
    $("still").addEventListener("click", () => {
      const off = !sky.paused;
      sky.paused = names.paused = end.paused = off;
      $("still").setAttribute("aria-pressed", off);
      $("still").textContent = off ? say("شغّل الحركة", "Play motion") : say("أوقف الحركة", "Pause motion");
    });

    /* Scrolling through this part turns each name into the other alphabet and back out into the next one. */
    const stage = $("names"), names = new LetterField($("field2"), $("area2"), { dust: .03 });
    let shapes = [], own = 0;
    const build = () => { shapes = [["فيلتورا", "VELTORA"], ["KORVANA", "كورفانا"]].flatMap(([a, b]) => names.pair(a, b)).map(g => names.lay(g)); };
    const turn = () => {
      if (own || !shapes.length) return;
      const k = stage.getBoundingClientRect(), way = Math.min(1, Math.max(0, -k.top / Math.max(1, k.height - innerHeight))) * (shapes.length - 1);
      const i = Math.min(shapes.length - 2, Math.floor(way)), at = Math.min(1, Math.max(0, (way - i - .18) / .64));
      names.between(shapes[i], shapes[i + 1], calm ? Math.round(at) : at);
    };
    if (names.ok) {
      build(); turn();
      addEventListener("scroll", turn, { passive: true });
      new IntersectionObserver(([e]) => { if (!e.isIntersecting && own) { clearTimeout(own); own = 0; turn(); } }).observe(stage);
    } else { stage.hidden = true; }
    $("try").addEventListener("submit", e => {
      e.preventDefault();
      const raw = $("name").value.trim().replace(/[\u064b-\u0652\u0640]/g, "").replace(/\s+/g, " ");
      const okay = /^[\u0621-\u064a پڤچ]+$/.test(raw) || /^[A-Za-z ]+$/.test(raw);
      if (raw.length < 2 || !okay) {
        $("hint").textContent = say("اكتب حرفين على الأقل، بالعربية فقط أو بالإنجليزية فقط.", "Write at least two letters, all in English or all in Arabic.");
        return;
      }
      const from = isArabic(raw) ? raw : raw.toUpperCase(), to = rewrite(raw), sides = names.pair(from, to);
      $("scene").textContent = `${from}  ⇄  ${to}`;
      $("name").blur();
      $("hint").textContent = say("كتابة تقريبية للعرض. محرك Publication Watch يقارن بالنطق والكتابة والمعنى.", "An approximate spelling for show. The Publication Watch engine compares sound, spelling and meaning.");
      let side = 0;
      clearTimeout(own);
      const flip = () => { names.aim(sides[side % 2]); side++; own = setTimeout(flip, side === 1 ? 2900 : 4600); };
      flip();
    });

    const end = new LetterField($("field3"), $("area3"), { dust: .04 });
    let side = 0, closing = null, beat = 0;
    if (end.ok) {
      const flip = () => { if (!end.paused) { end.aim(closing[side % 2]); side++; } };
      new IntersectionObserver(([e]) => {
        clearInterval(beat);
        if (!e.isIntersecting) return;
        if (!closing) { end.resize(); closing = end.pair("نبدأ", "START"); }
        flip();
        if (!calm) beat = setInterval(flip, 4600);
      }, { threshold: .15 }).observe($("area3"));
    }

    let wide = innerWidth, wait = 0;
    addEventListener("resize", () => {
      if (innerWidth === wide) return; // a phone's address bar only changes the height
      wide = innerWidth; clearTimeout(wait);
      wait = setTimeout(() => {
        if (sky.ok && art.naturalWidth) { sky.resize(); settle(); }
        if (names.ok) { clearTimeout(own); own = 0; names.resize(); names.from = null; build(); turn(); }
        if (end.ok && closing) { end.resize(); closing = end.pair("نبدأ", "START"); end.aim(closing[side % 2]); }
      }, 250);
    });
  });

  /* ---------- Film: it starts without sound; the button turns the sound on ---------- */
  const film = document.querySelector(".film video"), sound = $("sound");
  if (sound) sound.addEventListener("click", () => {
    film.muted = !film.muted; if (!film.muted) film.play();
    sound.setAttribute("aria-pressed", !film.muted);
    sound.textContent = film.muted ? say("شغّل الصوت", "Turn sound on") : say("اقفل الصوت", "Turn sound off");
  });

  /* ---------- Publication Watch: results calculated by the engine for invented names ---------- */
  const DATA = /*DATA*/{"marks": [["VELTORA", "5"], ["GOLDEN SUN", "30"], ["CORVANA", "25"], ["زهرة الوادي", "3"], ["NORAMED", "5"]], "notices": [["فيلتورا", "5"], ["KORVANA", "25"], ["الشمس الذهبية", "30"], ["نوراميد", "5"], ["BLUE HARBOR", "39"], ["زهره الوادى", "3"], ["مرسال", "9"], ["VELTURA", "5"], ["QUANTRIX", "42"], ["بيت الياسمين", "24"], ["كورفانا", "12"], ["NOURAMED", "37"], ["LUMIPAD", "9"], ["شمس الذهب", "30"], ["DESERT PINE", "20"], ["WADI FLOWER", "3"], ["تمرينا", "29"], ["SKYLARK", "12"], ["مدار الرياح", "37"], ["FELTORA", "19"], ["PEARL ROUTE", "35"], ["سنابل", "30"], ["GOLDAN SUN", "12"], ["TERRABIX", "19"], ["قطن النيل", "25"], ["OAKLINE", "20"], ["كورال بلو", "41"], ["ZAHRA WADY", "3"], ["NIMBUS TEA", "30"], ["رحال", "18"]], "results": [[0, 7, 1.0, "alert", "sound"], [0, 19, 1.0, "review", "sound"], [0, 0, 0.979, "alert", "script"], [1, 22, 1.0, "review", "spell"], [1, 2, 0.96, "alert", "mean"], [1, 13, 0.96, "alert", "mean"], [2, 1, 1.0, "alert", "sound"], [2, 10, 1.0, "review", "script"], [3, 5, 0.979, "alert", "spell"], [3, 27, 0.928, "alert", "script"], [4, 3, 1.0, "alert", "script"], [4, 11, 1.0, "review", "sound"]]}/*END*/;
  const WHY = {
    same: say("الاسم نفسه", "Same name"), script: say("الاسم نفسه بحروف أخرى", "Same name, other alphabet"),
    sound: say("نطق متقارب", "Sounds alike"), spell: say("كتابة متقاربة", "Spelled alike"), mean: say("المعنى نفسه", "Same meaning"),
  };
  const list = $("notices"), beam = document.querySelector(".beam"), sheet = $("gazette");
  DATA.notices.forEach(([n, c]) => {
    const ltr = !isArabic(n);
    list.append(el("li", {}, el("b", { textContent: n, lang: ltr ? "en" : "ar", dir: ltr ? "ltr" : "rtl" }), el("small", { textContent: say("الفئة ", "Class ") + c })));
  });
  let runs = [];
  function scan(k) {
    runs.forEach(clearTimeout); runs = [];
    [...$("marks").children].forEach((b, i) => b.setAttribute("aria-pressed", i === k));
    const found = new Map(DATA.results.filter(r => r[0] === k).map(r => [r[1], r])), items = [...list.children];
    items.forEach((li, i) => {
      li.className = ""; li.querySelector(".seal")?.remove();
      li.querySelector("small").textContent = say("الفئة ", "Class ") + DATA.notices[i][1];
    });
    $("tally").textContent = say("يقرأ النشرة…", "Reading the gazette…");
    const tall = sheet.offsetHeight, time = calm ? 0 : 2300;
    if (!calm) beam.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${tall + 90}px)`, opacity: 1 }], { duration: time, easing: "linear" });
    items.forEach((li, i) => runs.push(setTimeout(() => {
      const r = found.get(i);
      if (!r) { li.className = "miss"; return; }
      li.className = "hit " + r[3];
      const pct = Math.round(r[2] * 100), seal = el("span", { className: "seal" });
      seal.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="currentColor"><circle cx="40" cy="40" r="36" stroke-width="1.5" opacity=".35"/><circle cx="40" cy="40" r="29" stroke-width="1.2" stroke-dasharray="1.5 3" opacity=".7"/><circle cx="40" cy="40" r="36" stroke-width="4" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 40 40)"/></svg>`;
      seal.append(el("strong", { textContent: pct }), el("em", { textContent: r[3] === "alert" ? say("تنبيه", "Alert") : say("راجع", "Review") }));
      li.append(seal);
      li.querySelector("small").textContent = WHY[r[4]] + (r[3] === "review" ? say("، والفئة بعيدة", ", different goods") : "");
    }, calm ? 0 : time * (li.offsetTop + li.offsetHeight * .6 + (i % 5) * 12) / tall)));
    runs.push(setTimeout(() => {
      const all = [...found.values()], a = all.filter(r => r[3] === "alert").length, v = all.length - a;
      $("tally").textContent = say(`من 30 علامة: ${a} تنبيه و${v} للمراجعة. الباقي بعيد عنها.`, `Out of 30 marks: ${a} ${a === 1 ? "alert" : "alerts"} and ${v} to review. The rest are not close.`);
    }, time + 200));
  }
  DATA.marks.forEach(([n, c], k) => {
    const ltr = !isArabic(n), b = el("button", { type: "button" }, el("b", { textContent: n, dir: ltr ? "ltr" : "rtl" }), el("span", { textContent: say("الفئة ", "Class ") + c }));
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => { scan(k); if (innerWidth < 900) sheet.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); });
    $("marks").append(b);
  });
  const once = (target, fn, threshold = .3) => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold });
    o.observe(target);
  };
  once(sheet, () => scan(0), .2);

  /* ---------- IP Agent: opposition date ---------- */
  const pad = n => String(n).padStart(2, "0"), today = new Date(new Date().setHours(0, 0, 0, 0));
  $("day").value = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const count = () => {
    const [y, m, d] = $("day").value.split("-").map(Number), rule = $("land").value;
    if (!y) { $("due").textContent = say("اختر تاريخ النشر.", "Choose the publication date."); return; }
    const from = new Date(y, m - 1, d);
    let due;
    if (rule === "3m") { due = new Date(y, m + 2, 1); due.setDate(Math.min(d, new Date(y, m + 3, 0).getDate())); }
    else due = new Date(y, m - 1, d + Number(rule));
    const day = 864e5, whole = Math.round((due - from) / day), left = Math.round((due - today) / day);
    const text = new Intl.DateTimeFormat(ar ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(due);
    const rest = left < 0 ? say("انتهت المدة.", "The period has ended.") : left === 0 ? say("اليوم هو آخر يوم.", "Today is the last day.") : say(`باقي ${left} يومًا من ${whole}.`, `${left} of ${whole} days left.`);
    $("due").replaceChildren(text, el("small", { textContent: rest }));
    $("calc").querySelector(".left b").style.setProperty("--w", Math.max(0, Math.min(1, left / whole)) * 100 + "%");
  };
  $("land").addEventListener("change", count); $("day").addEventListener("input", count);
  $("calc").addEventListener("submit", e => e.preventDefault());
  count();
}
