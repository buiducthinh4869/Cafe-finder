/* Hôm nay ngồi đâu? — gợi ý quán cafe làm việc, có bản đồ và chỉ đường */
(function () {
  "use strict";

  const ORIGINS = {
    hotay: { name: "Hồ Tây", lat: 21.0585, lng: 105.823 },
    chualang: { name: "Chùa Láng", lat: 21.0235, lng: 105.8065 }
  };
  const ROAD_FACTOR = 1.3;
  const CFG = window.CAFE_CONFIG || {};

  // Đặc điểm của quán và trọng số khởi điểm. Trọng số rút ra từ 17 quán hai bạn đã chấm:
  // quán điểm cao đều rộng, vắng, bàn to; quán điểm thấp hẹp, đông hoặc sát mặt đường.
  const FEATURES = {
    rong:       { label: "rộng rãi",        w: 0.12 },
    vang:       { label: "vắng, yên tĩnh",  w: 0.12 },
    ban_rong:   { label: "bàn rộng",        w: 0.12 },
    ghe_em:     { label: "ghế êm",          w: 0.08 },
    coworking:  { label: "chuyên làm việc", w: 0.06 },
    view_ho:    { label: "view hồ",         w: 0.05 },
    o_dien:     { label: "nhiều ổ điện",    w: 0.05 },
    wifi:       { label: "wifi tốt",        w: 0.05 },
    dieu_hoa:   { label: "có điều hòa",     w: 0.03 },
    do_uong:    { label: "đồ uống ngon",    w: 0.03 },
    ngoai_troi: { label: "chủ yếu ngoài trời", w: -0.04 },
    dong:       { label: "hay đông",        w: -0.12 },
    ban_chat:   { label: "bàn hoặc chỗ chật", w: -0.15 },
    ghe_cung:   { label: "ghế cứng hoặc thấp", w: -0.08 },
    mat_duong:  { label: "sát mặt đường, ồn", w: -0.08 },
    wifi_yeu:   { label: "wifi yếu",        w: -0.06 },
    nong:       { label: "nóng, thiếu điều hòa", w: -0.06 },
    do_uong_do: { label: "đồ uống dở",      w: -0.02 }
  };
  const CHIPS_POS = [
    ["rong", "Rộng rãi"], ["vang", "Vắng"], ["ban_rong", "Bàn rộng"], ["ghe_em", "Ghế êm, ngồi lâu được"], ["o_dien", "Nhiều ổ điện"],
    ["wifi", "Wifi tốt"], ["view_ho", "View đẹp"], ["do_uong", "Đồ uống ngon"]
  ];
  const CHIPS_NEG = [
    ["dong", "Đông"], ["mat_duong", "Ồn"], ["ban_chat", "Bàn chật"], ["ghe_cung", "Ghế cứng hoặc thấp"], ["wifi_yeu", "Wifi yếu"],
    ["nong", "Nóng"], ["do_uong_do", "Đồ uống dở"], ["xa", "Xa, không đáng đi"]
  ];
  const OPPOSITE = { rong: "ban_chat", ban_chat: "rong", vang: "dong", dong: "vang", wifi: "wifi_yeu", wifi_yeu: "wifi", do_uong: "do_uong_do", do_uong_do: "do_uong", dieu_hoa: "nong", nong: "dieu_hoa", ghe_em: "ghe_cung", ghe_cung: "ghe_em" };

  const MODES = {
    hotay:    { origin: "hotay",    near: true, min: 1, max: 8,  step: 0.5, def: 4 },
    chualang: { origin: "chualang", near: true, min: 1, max: 8,  step: 0.5, def: 4 },
    khac:     { origin: "custom",   near: true, min: 1, max: 10, step: 0.5, def: 3 },
    xa:       { origin: null,       near: false, min: 15, max: 45, step: 5, def: 40, floor: 10 }
  };

  const AREAS = [
    ["Cầu Giấy", 21.0333, 105.7940], ["Duy Tân", 21.0310, 105.7830], ["Trần Quốc Vượng", 21.0345, 105.7840],
    ["Đống Đa", 21.0170, 105.8250], ["Thái Hà", 21.0125, 105.8200], ["Láng Hạ", 21.0150, 105.8140],
    ["Ba Đình", 21.0340, 105.8140], ["Kim Mã", 21.0315, 105.8180], ["Ngọc Khánh", 21.0270, 105.8130],
    ["Hoàn Kiếm", 21.0285, 105.8525], ["Hồ Gươm", 21.0288, 105.8520], ["Phố cổ", 21.0340, 105.8500],
    ["Hai Bà Trưng", 21.0090, 105.8560], ["Times City", 20.9955, 105.8680], ["Bạch Mai", 21.0010, 105.8500],
    ["Thanh Xuân", 20.9940, 105.8100], ["Royal City", 21.0030, 105.8150], ["Ngã Tư Sở", 21.0030, 105.8200],
    ["Hoàng Mai", 20.9760, 105.8600], ["Linh Đàm", 20.9650, 105.8280],
    ["Nam Từ Liêm", 21.0120, 105.7650], ["Mỹ Đình", 21.0280, 105.7720], ["Bắc Từ Liêm", 21.0700, 105.7650],
    ["Hà Đông", 20.9710, 105.7790], ["Long Biên", 21.0360, 105.8880], ["Gia Lâm", 21.0170, 105.9380],
    ["Tây Hồ", 21.0700, 105.8200], ["Xuân Diệu", 21.0610, 105.8300], ["Lạc Long Quân", 21.0600, 105.8100],
    ["Chùa Láng", 21.0235, 105.8065], ["Nguyễn Chí Thanh", 21.0230, 105.8100],
    ["Ecopark", 20.9530, 105.9400], ["Đông Anh", 21.1360, 105.8480], ["Sóc Sơn", 21.2550, 105.8300],
    ["Hòa Lạc", 21.0100, 105.5300], ["Thạch Thất", 21.0500, 105.5700]
  ];
  const MIN_RESULTS = 5;
  const fold = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").trim();

  // ---------- icon ----------
  const P = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    rong: P('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'),
    vang: P('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>'),
    ban_rong: P('<rect x="2" y="7" width="20" height="4" rx="1"/><path d="M5 11v8M19 11v8"/>'),
    ghe_em: P('<path d="M6 11V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6"/><path d="M4 11h16v4H4zM6 15v6M18 15v6"/>'),
    ghe_cung: P('<path d="M7 3v9h10V3M5 12h14M7 12v9M17 12v9"/>'),
    coworking: P('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>'),
    view_ho: P('<path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><circle cx="17" cy="6" r="2"/>'),
    o_dien: P('<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8z"/>'),
    wifi: P('<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0"/><circle cx="12" cy="19.5" r=".5"/>'),
    dieu_hoa: P('<path d="M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1 19.1 4.9"/>'),
    do_uong: P('<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>'),
    ngoai_troi: P('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/>'),
    dong: P('<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 4a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6"/>'),
    ban_chat: P('<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>'),
    mat_duong: P('<path d="M4 19 8 5M20 19 16 5M12 6v2M12 11v2M12 16v2"/>'),
    wifi_yeu: P('<path d="M2 2l20 20M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".5"/>'),
    nong: P('<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>'),
    do_uong_do: P('<path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM2 2l20 20"/>'),
    pin: P('<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
    clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    star: P('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    cash: P('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'),
    moto: P('<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M8.5 17h6l2-6h-4l-2-3H7M14 6h3l1.5 5"/>'),
    walk: P('<circle cx="13" cy="4" r="2"/><path d="m9 21 2-6 3 3v3M10 12l1-5 4 3 3 1M7 11l3-4"/>'),
    bike: P('<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M12 17 9 9M15 9l-1-3h-2"/>'),
    close: P('<path d="M6 6l12 12M18 6 6 18"/>'),
    s_left: P('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v5"/>'),
    s_right: P('<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0-6 6v5"/>'),
    s_straight: P('<path d="M12 20V4M6 10l6-6 6 6"/>'),
    s_uturn: P('<path d="M9 20V9a5 5 0 0 1 10 0v4M15 16l4-3 4 3"/>'),
    s_round: P('<circle cx="12" cy="12" r="4"/><path d="M12 8V3M9 3l3-2 3 2M12 16v5"/>'),
    s_flag: P('<path d="M5 21V4h11l-2 4 2 4H5"/>'),
    s_start: P('<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="9"/>')
  };

  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };

  const state = {
    cafes: [], byId: {},
    feedback: [],
    mode: LS.get("cf_mode", "hotay"),
    origin: LS.get("cf_origin", "hotay"),
    ranges: LS.get("cf_ranges", {}),
    custom: null,
    locating: false,
    f: { catCafe: false, openNow: false, onlyNew: false, comfySeat: false, cheap: false, showHidden: false },
    sort: "fit",
    remoteOk: false,
    selected: null,
    travel: LS.get("cf_travel", "car"),
    picking: false,
    dist: {},          // khoảng cách đường đi thật theo điểm xuất phát
    lastRows: []
  };

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v;
      else if (k === "style") n.style.cssText = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(k));
    return n;
  };
  const fill = (n, ...kids) => n.replaceChildren(...kids.flat().filter(k => k != null && k !== false));
  const ico = (k, cls) => { const s = document.createElement("span"); s.className = "i " + (cls || ""); s.innerHTML = ICONS[k] || ""; return s.firstChild; };
  const isDesktop = () => matchMedia("(min-width: 1024px)").matches;
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- tiện ích ----------
  function haversine(a, b) {
    const R = 6371, toR = x => x * Math.PI / 180;
    const dLa = toR(b.lat - a.lat), dLo = toR(b.lng - a.lng);
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const fmtKm = k => (k < 10 ? k.toFixed(1) : Math.round(k)).toString().replace(".", ",") + " km";
  const fmtMin = m => m < 60 ? Math.max(1, Math.round(m)) + " phút" : Math.floor(m / 60) + " giờ " + String(Math.round(m % 60)).padStart(2, "0");
  const fmtNum = x => String(x).replace(".", ",");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const oKey = o => o.lat.toFixed(4) + "," + o.lng.toFixed(4);
  const priceMin = c => { const m = (c.price || "").match(/\d+/); return m ? +m[0] : null; };

  function openStatus(hours) {
    if (!hours) return null;
    if (/24h/i.test(hours)) return true;
    const now = new Date();
    let h = hours;
    // "T2–T6 8:00–18:00; T7–CN 9:00–18:00": chọn đoạn hợp với hôm nay
    if (h.includes(";")) {
      const wd = now.getDay(); // 0 = CN
      const parts = h.split(";").map(s => s.trim());
      const hit = parts.find(p => /T7|CN/.test(p) ? (wd === 0 || wd === 6) : (wd >= 1 && wd <= 5));
      h = hit || parts[0];
    }
    const m = h.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
    if (!m) return null;
    const t = now.getHours() * 60 + now.getMinutes();
    const a = +m[1] * 60 + +m[2];
    const b = +m[3] * 60 + +m[4];
    if (b <= a) return t >= a || t < b;
    return t >= a && t < b;
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 3200);
  }

  function hash01(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  // ---------- học từ feedback ----------
  function cafeSignals() {
    const by = {};
    for (const f of state.feedback) {
      if (f.type !== "feedback") continue;
      const s = by[f.place_id] || (by[f.place_id] = { stars: [], chips: {}, hide: false, hideBy: "", notes: [] });
      if (f.stars) s.stars.push(+f.stars);
      for (const c of f.chips || []) s.chips[c] = (s.chips[c] || 0) + 1;
      if (f.hide) { s.hide = true; s.hideBy = f.who; }
      if (f.unhide) s.hide = false;
      if (f.note || f.stars) s.notes.push(f);
    }
    return by;
  }

  function learnedWeights(signals) {
    const delta = {};
    for (const k in FEATURES) delta[k] = 0;
    for (const f of state.feedback) {
      if (f.type !== "feedback") continue;
      const c = state.byId[f.place_id];
      if (c && f.stars) {
        const feats = effectiveFeatures(c, signals[c.id]);
        for (const k of feats) if (k in delta) delta[k] += 0.01 * (+f.stars - 3);
      }
      for (const ch of f.chips || []) if (ch in delta) delta[ch] += 0.004 * Math.sign(FEATURES[ch].w);
    }
    const w = {};
    for (const k in FEATURES) {
      const d = clamp(delta[k], -0.08, 0.08);
      w[k] = { base: FEATURES[k].w, delta: d, now: FEATURES[k].w + d };
    }
    return w;
  }

  function effectiveFeatures(c, sig) {
    const set = new Set(c.features || []);
    if (!sig) return set;
    for (const [ch, n] of Object.entries(sig.chips)) {
      if (!(ch in FEATURES)) continue;
      const opp = OPPOSITE[ch];
      const oppN = opp ? (sig.chips[opp] || 0) : 0;
      if (n > oppN) { set.add(ch); if (opp) set.delete(opp); }
    }
    return set;
  }

  // Ghế: lấy từ review, rồi để feedback của hai bạn ghi đè.
  function seatInfo(c, sig) {
    const base = c.seat ? Object.assign({}, c.seat) : null;
    if (sig) {
      const up = sig.chips.ghe_em || 0, down = sig.chips.ghe_cung || 0;
      if (up > down) return { score: Math.max(base ? base.score : 4, 4), type: "Hai bạn báo ghế êm", note: base ? base.note : "", src: "feedback" };
      if (down > up) return { score: Math.min(base ? base.score : 2, 2), type: "Hai bạn báo ghế cứng hoặc thấp", note: base ? base.note : "", src: "feedback" };
    }
    return base;
  }

  // ---------- chấm điểm ----------
  function scoreCafe(c, ctx) {
    const sig = ctx.signals[c.id];
    const feats = effectiveFeatures(c, sig);
    const seat = seatInfo(c, sig);
    const parts = [];
    let s = 0;

    const work = c.work != null ? c.work : (c.myScore ? c.myScore / 2 : 3);
    if (ctx.cat && c.cat) s += 0.35 * (c.cat.care / 5) + 0.05 * (work / 5);
    else s += 0.35 * (work / 5);

    if (c.rating) {
      const rel = c.reviews / (c.reviews + 40);
      // Quán chưa đọc review: điểm Google là tín hiệu chất lượng duy nhất nên được tính nặng hơn.
      s += (c.unverified ? 0.15 : 0.1) * clamp((c.rating - 4) / 1, 0, 1) * rel;
    }

    for (const k of feats) {
      const w = ctx.weights[k] ? ctx.weights[k].now : 0;
      s += w;
      parts.push([k, w]);
    }
    if (seat && seat.score && !feats.has("ghe_em") && !feats.has("ghe_cung")) s += 0.025 * (seat.score - 3);

    if (c.myScore) s += (c.myScore - 8) * 0.08;
    if (sig && sig.stars.length) {
      const avg = sig.stars.reduce((a, b) => a + b, 0) / sig.stars.length;
      s += (avg - 3) * 0.08 * Math.min(sig.stars.length, 3) / 1.5;
    }
    if (sig && sig.chips.xa) s -= 0.04 * sig.chips.xa * (ctx.near ? 1 : 0.3);

    s -= ctx.near ? 0.025 * c.km : 0.002 * c.km;
    if (!c.visited && !(sig && sig.stars.length)) s += 0.02;

    parts.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    return { score: s, parts, feats, sig, seatEff: seat };
  }

  function currentOrigin() {
    const m = MODES[state.mode];
    const key = m.origin || state.origin;
    return key === "custom" ? state.custom : ORIGINS[key];
  }

  function withDistance(c, origin) {
    const real = state.dist[oKey(origin)] && state.dist[oKey(origin)][c.id];
    if (real) return { km: real.km, min: real.min, realKm: true };
    const km = haversine(origin, c) * ROAD_FACTOR;
    return { km, min: km / 22 * 60 + 3, realKm: false };
  }

  function rank() {
    const m = MODES[state.mode];
    const origin = currentOrigin();
    const signals = cafeSignals();
    const weights = learnedWeights(signals);
    if (!origin) return { rows: [], all: [], origin: null, range: 0, weights, needArea: true, signals };
    const range = state.ranges[state.mode] || m.def;
    const ctx = { signals, weights, near: m.near, cat: state.f.catCafe };
    const visitedByFb = new Set(state.feedback.filter(f => f.type === "feedback" && f.stars).map(f => f.place_id));

    let all = state.cafes.map(c => Object.assign({}, c, withDistance(c, origin)));
    all = all.map(c => Object.assign(c, scoreCafe(c, ctx), { beenThere: c.visited || visitedByFb.has(c.id), open: openStatus(c.hours) }));
    const everything = all;
    if (!state.f.showHidden) all = all.filter(c => !(c.sig && c.sig.hide));
    // Cafe mèo: bật thì chỉ hiện quán mèo; tắt thì chỉ giữ quán mèo nào cũng hợp làm việc (work >= 3).
    all = state.f.catCafe ? all.filter(c => c.cat) : all.filter(c => !c.cat || (c.work || 0) >= 3);
    if (state.f.onlyNew) all = all.filter(c => !c.beenThere);
    if (state.f.openNow) all = all.filter(c => c.open !== false);
    if (state.f.comfySeat) all = all.filter(c => c.seatEff && c.seatEff.score >= 4);
    if (state.f.cheap) all = all.filter(c => { const p = priceMin(c); return p != null && p < 50; });
    let rows = all.filter(c => m.near ? c.km <= range : (c.km >= m.floor && c.km <= range));
    const sorters = {
      fit: (a, b) => b.score - a.score,
      near: (a, b) => a.km - b.km,
      rating: (a, b) => (b.rating || 0) - (a.rating || 0) || b.reviews - a.reviews,
      seat: (a, b) => ((b.seatEff && b.seatEff.score) || 0) - ((a.seatEff && a.seatEff.score) || 0) || b.score - a.score,
      cheap: (a, b) => (priceMin(a) ?? 999) - (priceMin(b) ?? 999) || b.score - a.score
    };
    rows.sort(sorters[state.sort] || sorters.fit);
    const inRange = rows.length;
    if (m.near && (inRange < MIN_RESULTS || state.f.catCafe)) {
      const extra = all.filter(c => c.km > range).sort((a, b) => a.km - b.km).slice(0, state.f.catCafe ? 99 : MIN_RESULTS - inRange);
      extra.forEach(c => { c.beyond = true; });
      rows = rows.concat(extra);
    }
    return { rows, all: everything, origin, range, weights, inRange, signals, ctx };
  }

  // ---------- 5 quán đáng thử hôm nay ----------
  // Cố định trong một ngày, đổi khi sang ngày mới và tránh lặp lại năm quán hôm trước.
  function pickReason(c) {
    if (c.seatEff && c.seatEff.score >= 4) return "Ghế êm, ngồi lâu được";
    if ((c.source || "").startsWith("goiy-")) return "Bạn đã gợi ý quán này";
    if (/^claude-2026-(11-28|12-19)/.test(c.source || "")) return "Mới thêm vào danh sách";
    if (c.beenThere && c.myScore >= 8) return `Quán quen ${fmtNum(c.myScore)}/10, đáng quay lại`;
    if (!c.beenThere && c.rating >= 4.8 && c.reviews >= 50) return `Chưa đi, Google ${fmtNum(c.rating)}`;
    if (c.feats.has("coworking")) return "Chuyên để làm việc";
    if (c.feats.has("vang")) return "Yên tĩnh";
    if (c.feats.has("rong")) return "Rộng rãi";
    return "Hợp làm việc";
  }

  function computePicks(date, exclude) {
    const origin = currentOrigin() || ORIGINS.hotay;
    const signals = cafeSignals();
    const ctx = { signals, weights: learnedWeights(signals), near: true };
    const visitedByFb = new Set(state.feedback.filter(f => f.type === "feedback" && f.stars).map(f => f.place_id));
    const cands = state.cafes.map(c => {
      const o = Object.assign({}, c, withDistance(c, origin));
      Object.assign(o, scoreCafe(o, ctx), { beenThere: c.visited || visitedByFb.has(c.id) });
      return o;
    }).filter(c => !(c.sig && c.sig.hide) && !exclude.has(c.id) && c.km <= 14 && !(c.cat && (c.work || 0) < 3) &&
      ((c.work || 0) >= 3 || (c.myScore || 0) >= 8 || (c.rating || 0) >= 4.7) &&
      !(c.sig && c.sig.stars.length && Math.max(...c.sig.stars) <= 2));
    cands.forEach(c => {
      c.pickScore = c.score + 0.32 * hash01(date + "|" + c.id) + (c.beenThere ? -0.06 : 0.06) +
        (c.seatEff && c.seatEff.score >= 4 ? 0.04 : 0);
    });
    cands.sort((a, b) => b.pickScore - a.pickScore);
    const out = [], perArea = {};
    let visited = 0;
    for (const c of cands) {
      const ar = c.area.split("(")[0].trim();
      if ((perArea[ar] || 0) >= 2) continue;
      if (c.beenThere && visited >= 1) continue;
      out.push(c); perArea[ar] = (perArea[ar] || 0) + 1; if (c.beenThere) visited++;
      if (out.length === 5) break;
    }
    return out;
  }

  function dailyPicks() {
    const today = dayKey();
    let saved = LS.get("cf_today", null);
    if (saved && saved.date === today && saved.ids.every(id => state.byId[id])) return saved.ids;
    const prev = saved && saved.date !== today ? new Set(saved.ids) : new Set(computePicks(dayKey(new Date(Date.now() - 864e5)), new Set()).map(c => c.id));
    const ids = computePicks(today, prev).map(c => c.id);
    LS.set("cf_today", { date: today, ids });
    return ids;
  }

  function renderToday(origin) {
    const ids = dailyPicks();
    const d = new Date();
    const wd = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][d.getDay()];
    $("#todayDate").textContent = `${wd}, ${d.getDate()}/${d.getMonth() + 1}`;
    const signals = cafeSignals();
    const ctx = { signals, weights: learnedWeights(signals), near: true };
    const o = origin || ORIGINS.hotay;
    const tl = $("#todayList");
    tl.classList.toggle("enter", !renderToday.done);
    renderToday.done = true;
    tl.replaceChildren(...ids.map((id, i) => {
      const base = state.byId[id];
      const c = Object.assign({}, base, withDistance(base, o));
      Object.assign(c, scoreCafe(c, ctx), { beenThere: base.visited });
      const open = openStatus(c.hours);
      const sub = [c.area, c.price ? c.price : null, open === false ? "đang đóng" : null].filter(Boolean).join(", ");
      return el("li", { style: `--i:${i}` }, el("button", { type: "button", onclick: () => select(id, { fly: true }) },
        el("span", {}, el("b", {}, c.name), el("small", {}, sub), el("span", { class: "why-tag" }, pickReason(c))),
        el("span", { class: "tkm" }, (c.realKm ? "" : "≈ ") + fmtKm(c.km))));
    }));
  }

  // ---------- giao diện ----------
  function renderControls() {
    document.querySelectorAll(".mode").forEach(b => b.setAttribute("aria-selected", String(b.dataset.mode === state.mode)));
    const m = MODES[state.mode];
    const r = $("#range");
    r.min = m.min; r.max = m.max; r.step = m.step;
    r.value = state.ranges[state.mode] || m.def;
    $("#rangeLabel").textContent = m.near ? "Bán kính" : "Xa tối đa";
    $("#rangeOut").textContent = fmtKm(+r.value);
    $("#originRow").hidden = m.near;
    $("#areaRow").hidden = state.mode !== "khac";
    document.querySelectorAll("#originSeg button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.origin === state.origin)));
    document.querySelectorAll(".fchip").forEach(b => b.setAttribute("aria-pressed", String(!!state.f[b.dataset.f])));
    $("#sortSel").value = state.sort;
  }

  function reasonText(c) {
    const good = c.parts.filter(p => p[1] > 0).slice(0, 3).map(p => FEATURES[p[0]].label);
    const bad = c.parts.filter(p => p[1] < 0).slice(0, 2).map(p => FEATURES[p[0]].label);
    const bits = [];
    if (c.myScore) bits.push("đã được chấm " + fmtNum(c.myScore) + "/10");
    if (good.length) bits.push(good.join(", "));
    let t = bits.length ? "Gợi ý vì " + bits.join("; ") + "." : "";
    if (bad.length) t += " Lưu ý: " + bad.join(", ") + ".";
    return t;
  }

  let firstPaint = true;
  function vt(fn) {
    if (document.startViewTransition && !reduceMotion() && !firstPaint) document.startViewTransition(fn);
    else fn();
  }

  function renderList(opts = {}) {
    const res = rank();
    const { rows, origin, range, weights, needArea, inRange } = res;
    state.lastRows = rows;
    const list = $("#list");
    const m = MODES[state.mode];
    const animate = opts.animate || firstPaint;
    if (needArea) {
      list.replaceChildren(el("p", { class: "empty" }, el("img", { src: "cat.svg", alt: "" }), state.locating ? "Đang lấy vị trí của bạn…" : "Bấm Dùng vị trí của tôi, chọn một điểm trên bản đồ hoặc gõ một địa điểm ở Hà Nội."));
      $("#summary").textContent = "Chọn một điểm xuất phát để bắt đầu.";
      $("#count").textContent = "";
    } else if (!rows.length) {
      list.replaceChildren(el("p", { class: "empty" }, el("img", { src: "cat.svg", alt: "" }), "Không có quán nào khớp bộ lọc. Bỏ bớt bộ lọc hoặc kéo bán kính rộng hơn."), mapsMore(origin));
      $("#count").textContent = "0 quán";
    } else {
      const cards = [];
      rows.forEach((c, i) => {
        if (c.beyond && (i === 0 || !rows[i - 1].beyond)) {
          cards.push(el("p", { class: "hint" }, state.f.catCafe ? `Các quán cafe mèo khác ngoài ${fmtKm(range)}, xếp từ gần đến xa.` : inRange
            ? `Chỉ có ${inRange} quán trong ${fmtKm(range)}. Dưới đây là các quán gần nhất ngoài bán kính.`
            : `Chưa có quán nào trong ${fmtKm(range)}. Dưới đây là các quán gần nhất.`));
        }
        cards.push(card(c, i, origin, animate));
      });
      if (m.near) cards.push(mapsMore(origin));
      list.replaceChildren(...cards);
      const openN = rows.filter(c => c.open === true).length;
      $("#count").textContent = `${inRange} quán`;
      const best = rows[0];
      $("#summary").textContent = state.f.catCafe
        ? `${rows.length} quán cafe mèo, ${inRange} quán trong ${fmtKm(range)} quanh ${origin.name}. Mèo được chăm tốt nhất gần đây: ${best.name}.`
        : m.near
        ? `${inRange} quán trong ${fmtKm(range)} quanh ${origin.name}, ${openN} quán đang mở. Hợp nhất lúc này: ${best.name}.`
        : `${inRange} quán cách ${origin.name} từ 10 đến ${fmtKm(range)}. Hợp nhất: ${best.name}.`;
    }
    if (state.mode === "khac" && origin && inRange < 3) logGap(origin, inRange);
    renderModel(weights);
    renderMap(res, animate);
    renderToday(origin);
    if (state.selected) {
      const cardEl = document.getElementById("c-" + cssId(state.selected));
      if (cardEl) cardEl.classList.add("sel");
    }
    firstPaint = false;
  }

  const cssId = id => id.replace(/[^a-zA-Z0-9_-]/g, "_");

  function ring(score) {
    const p = clamp(score, 0, 1);
    const tier = tierOf(p);
    const w = el("div", { class: "ringwrap", title: "Điểm hợp làm việc" });
    w.innerHTML = `<svg class="ring ${tier}" viewBox="0 0 52 52" aria-hidden="true"><circle class="bg" cx="26" cy="26" r="22"/><circle class="fg" cx="26" cy="26" r="22"/></svg><b>${Math.round(p * 100)}</b>`;
    const fg = w.querySelector(".fg");
    requestAnimationFrame(() => requestAnimationFrame(() => fg.style.setProperty("--p", p)));
    w.setAttribute("aria-label", `Điểm hợp ${Math.round(p * 100)} trên 100`);
    return w;
  }

  function pips(n) {
    const s = el("span", { class: "pips", "aria-hidden": "true" });
    for (let i = 1; i <= 5; i++) s.append(el("i", { class: i <= n ? "on" : "" }));
    return s;
  }

  function factList(c) {
    const ul = el("ul", { class: "facts" });
    const li = (icon, ...kids) => { const l = el("li", {}, ...kids); l.prepend(ico(icon)); return l; };
    ul.append(li("pin", el("span", { class: c.realKm ? "real" : "" }, (c.realKm ? "" : "≈ ") + fmtKm(c.km) + ", " + fmtMin(c.min) + " xe máy")));
    ul.append(c.rating ? li("star", el("span", {}, el("span", { class: "stars-sm", "aria-hidden": "true" }, "★"), ` ${fmtNum(c.rating)} (${c.reviews})`))
      : li("star", el("span", { class: "na" }, "chưa có điểm Google")));
    ul.append(li("cash", c.price ? el("span", {}, c.price) : el("span", { class: "na" }, "chưa rõ giá")));
    if (c.seatEff) ul.append(li("ghe_em", el("span", { title: c.seatEff.note || "" }, c.seatEff.type + " "), pips(c.seatEff.score)));
    else ul.append(li("ghe_em", el("span", { class: "na" }, "chưa rõ ghế")));
    ul.append(li("clock", c.open === true ? el("span", { class: "open-yes" }, "Đang mở") : c.open === false ? el("span", { class: "open-no" }, "Đã đóng") : el("span", { class: "na" }, "chưa rõ giờ"), c.hours ? el("span", { class: "na" }, c.hours) : null));
    return ul;
  }

  function card(c, i, origin, animate) {
    const badges = [];
    if (c.beenThere) badges.push(el("span", { class: "badge me" }, c.myScore ? "Đã đi, " + fmtNum(c.myScore) + "/10" : "Đã đi"));
    if ((c.source || "").startsWith("goiy-")) badges.push(el("span", { class: "badge new" }, "Bạn gợi ý"));
    else if (/^claude-2026-(11-28|12-19)/.test(c.source || "")) badges.push(el("span", { class: "badge new" }, "Mới thêm"));
    if (c.cat) badges.push(el("span", { class: "badge cat" }, "🐈 Cafe mèo"));
    if (c.unverified) badges.push(el("span", { class: "badge warn", title: "Thêm từ Google Maps, chưa đọc review về chỗ ngồi làm việc. Mức hợp làm việc là ước tính." }, "Chưa kiểm chứng"));
    if (c.approx) badges.push(el("span", { class: "badge warn", title: "Vị trí đặt theo địa chỉ, có thể lệch vài chục mét" }, "Vị trí gần đúng"));
    for (const k of c.feats) {
      const w = FEATURES[k] ? FEATURES[k].w : 0;
      const b = el("span", { class: "badge " + (w < 0 ? "warn" : "good") });
      b.append(ico(k), FEATURES[k] ? FEATURES[k].label : k);
      badges.push(b);
    }
    const fbs = c.sig ? c.sig.notes.slice(-3) : [];
    const idx = state.cafes.findIndex(x => x.id === c.id);
    const art = el("article", {
      class: "card" + (c.sig && c.sig.hide ? " hidden-cafe" : "") + (c.beyond ? " beyond" : "") + (animate ? " enter" : "") + (state.selected === c.id ? " sel" : ""),
      id: "c-" + cssId(c.id), style: `--i:${Math.min(i, 14)};${i < 24 ? `view-transition-name:vt${idx}` : ""}`,
      onmouseenter: () => hot(c.id, true), onmouseleave: () => hot(c.id, false)
    },
      el("div", { class: "card-top" },
        el("div", { class: "rank" }, String(i + 1)),
        el("div", {}, el("h3", {}, el("button", { type: "button", onclick: () => select(c.id, { fly: true }) }, c.name)), el("div", { class: "area-name" }, c.address || c.area), c.ward ? el("div", { class: "ward-name" }, c.ward + " (sau sáp nhập)") : null),
        ring(c.score)
      ),
      factList(c),
      el("div", { class: "badges" }, badges),
      c.cat ? catBox(c) : el("p", { class: "why" }, reasonText(c)),
      c.note ? el("p", { class: "note" }, c.note) : null,
      c.myNote ? el("p", { class: "note" }, "Ghi chú: " + c.myNote) : null,
      fbs.length ? el("div", { class: "fb-list" }, fbs.map(f =>
        el("p", {}, `${f.who ? f.who + ": " : ""}${f.stars ? "★".repeat(+f.stars) : ""} ${(f.chips || []).map(chipLabel).join(", ")}${f.note ? ", " + f.note : ""}`))) : null,
      el("div", { class: "actions" },
        el("button", { class: "btn primary", type: "button", onclick: () => select(c.id, { fly: true }) }, ico("moto"), "Xem đường đi"),
        c.sig && c.sig.hide
          ? el("button", { class: "btn", type: "button", onclick: () => unhide(c) }, "Gợi ý lại")
          : el("button", { class: "btn", type: "button", onclick: () => openFeedback(c) }, "Feedback"),
        el("a", { class: "btn", href: gmapsPlace(c), target: "_blank", rel: "noopener" }, ico("pin"), "Xem trên Google Maps"),
        c.phone ? el("a", { class: "btn ghost", href: "tel:" + c.phone.replace(/\s/g, "") }, "Gọi") : null
      )
    );
    return art;
  }

  function catBox(c) {
    const k = c.cat;
    return el("div", { class: "cat-box" },
      el("b", {}, "🐈 " + k.count + " · mèo được chăm " + k.care + "/5 "), pips(k.care),
      el("span", {}, k.fee + "."),
      k.rules ? el("span", {}, "Quy định: " + k.rules + ".") : null,
      k.warn ? el("span", { class: "cat-warn" }, "Lưu ý: " + k.warn + ".") : null);
  }

  const chipLabel = k => (CHIPS_POS.concat(CHIPS_NEG).find(x => x[0] === k) || [k, k])[1];

  function renderModel(weights) {
    const n = state.feedback.filter(f => f.type === "feedback").length;
    const rowsW = Object.entries(weights)
      .sort((a, b) => Math.abs(b[1].now) - Math.abs(a[1].now))
      .map(([k, v]) => {
        const d = v.delta;
        const dTxt = Math.abs(d) < 0.0005 ? "" : (d > 0 ? " ↑" : " ↓");
        return el("tr", {},
          el("td", {}, FEATURES[k].label),
          el("td", { class: d > 0 ? "delta-up" : d < 0 ? "delta-down" : "" }, (v.now >= 0 ? "+" : "") + v.now.toFixed(2).replace(".", ",") + dTxt));
      });
    $("#modelBody").replaceChildren(
      el("p", { class: "muted" }, `Điểm hợp = mức phù hợp để làm việc + điểm Google + độ êm của ghế + cộng trừ theo đặc điểm dưới đây − khoảng cách đường đi. ` +
        `Feedback chấm cao làm tăng trọng số đặc điểm của quán đó, chấm thấp thì giảm. Đã có ${n} feedback.`),
      el("table", { class: "weights" }, el("tbody", {}, rowsW))
    );
  }

  function mapsMore(origin) {
    return el("a", { class: "more-link", target: "_blank", rel: "noopener",
      href: `https://www.google.com/maps/search/${encodeURIComponent("cafe làm việc")}/@${origin.lat},${origin.lng},15z` },
      `Tìm thêm quán cafe làm việc quanh ${origin.name} trên Google Maps`);
  }

  function logGap(origin, n) {
    const key = origin.lat.toFixed(3) + "," + origin.lng.toFixed(3);
    const seen = LS.get("cf_gaps", []);
    if (seen.includes(key)) return;
    seen.push(key); LS.set("cf_gaps", seen.slice(-200));
    const row = { type: "gap", place_id: "", name: origin.name, stars: "", chips: [], note: `${origin.lat.toFixed(5)},${origin.lng.toFixed(5)}, ${n} quán trong bán kính`, hide: false, who: "" };
    row.time = new Date().toISOString(); row.id = row.time + "-" + Math.random().toString(36).slice(2, 7);
    const pending = LS.get("cf_pending", []); pending.push(row); LS.set("cf_pending", pending);
    flush();
  }

  // ---------- bản đồ (MapLibre GL + OpenFreeMap, không cần key) ----------
  // Nền vector "positron" của OpenFreeMap (dữ liệu OpenStreetMap), tô lại theo màu của web, thêm ranh giới phường mới (sau 1/7/2025).
  const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
  const EMPTY = { type: "FeatureCollection", features: [] };
  let map = null, mapReady = false, pendingMap = null, originMarker = null;
  const markers = new Map();
  let wardsData = null;

  function glOK() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }

  function tuneStyle() {
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    const C = dark
      ? { bg: "#151b18", water: "#21363a", park: "#1c2a22", land: "#18201c", road: "#2a3330", text: "#c9c2ba", halo: "rgba(21,27,24,.9)", wtext: "#7fb0bd" }
      : { bg: "#eef0ea", water: "#b9d3d3", park: "#dde6d3", land: "#e9ebe3", road: "#ffffff", text: "#4e4640", halo: "rgba(246,247,243,.92)", wtext: "#3f6f74" };
    const name = ["coalesce", ["get", "name:vi"], ["get", "name"]];
    for (const l of map.getStyle().layers) {
      const id = l.id, sl = l["source-layer"], fs = JSON.stringify(l.filter || "");
      if (l.source === "ne2_shaded" || sl === "boundary" || /^label_country|^label_state/.test(id) || (sl === "place" && /"(country|state|province|continent)"/.test(fs))) {
        map.setLayoutProperty(id, "visibility", "none"); continue;
      }
      if (l.type === "background") map.setPaintProperty(id, "background-color", C.bg);
      else if (sl === "water" && l.type === "fill") map.setPaintProperty(id, "fill-color", C.water);
      else if (sl === "waterway" && l.type === "line") map.setPaintProperty(id, "line-color", C.water);
      else if (sl === "park" || (sl === "landcover" && l.type === "fill")) map.setPaintProperty(id, "fill-color", C.park);
      else if (sl === "landuse" && l.type === "fill") map.setPaintProperty(id, "fill-color", C.land);
      else if (sl === "building" && l.type === "fill") map.setPaintProperty(id, "fill-color", dark ? "#1f2724" : "#e2e3dc");
      else if (sl === "transportation" && l.type === "line" && dark && !/casing/.test(id)) map.setPaintProperty(id, "line-color", C.road);
      else if (l.type === "symbol" && l.paint && l.paint["text-color"] !== undefined) {
        map.setPaintProperty(id, "text-color", sl === "water_name" ? C.wtext : C.text);
        map.setPaintProperty(id, "text-halo-color", C.halo);
      }
      if (l.type === "symbol" && l.source === "openmaptiles" && l.layout && l.layout["text-field"] && !/shield/.test(id)) map.setLayoutProperty(id, "text-field", name);
    }
    return C;
  }
  function firstSymbol() { const ls = map.getStyle().layers; for (const l of ls) if (l.type === "symbol") return l.id; return undefined; }

  function initMap() {
    if (!window.maplibregl || !glOK()) {
      $("#map").replaceChildren(el("p", { class: "empty map-fail" }, "Trình duyệt này không vẽ được bản đồ. Danh sách và nút mở Google Maps vẫn dùng bình thường."));
      return;
    }
    map = new maplibregl.Map({
      container: "map", style: STYLE_URL, center: [105.82, 21.035], zoom: 12.6, minZoom: 9, maxZoom: 18.5,
      attributionControl: false, dragRotate: false, pitchWithRotate: false, cooperativeGestures: false
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: 'Ranh giới phường: <a href="https://github.com/ThangLeQuoc/vietnamese-provinces-database" target="_blank" rel="noopener">vietnamese-provinces-database</a>' }), "bottom-right");
    map.on("load", () => {
      const C = tuneStyle();
      const sym = firstSymbol();
      const dark = matchMedia("(prefers-color-scheme: dark)").matches;
      const ink = dark ? "#7cc2a9" : "#1e5245";
      map.addSource("wards", { type: "geojson", data: EMPTY });
      map.addSource("ward-lbl", { type: "geojson", data: EMPTY });
      map.addSource("range", { type: "geojson", data: EMPTY });
      map.addSource("route", { type: "geojson", data: EMPTY, lineMetrics: true });
      map.addLayer({ id: "ward-hl", type: "fill", source: "wards", paint: { "fill-color": ink, "fill-opacity": ["case", ["boolean", ["feature-state", "hov"], false], 0.07, 0] } }, sym);
      map.addLayer({ id: "ward-line", type: "line", source: "wards", paint: { "line-color": ink, "line-opacity": ["interpolate", ["linear"], ["zoom"], 10, 0.18, 14, 0.4], "line-width": ["interpolate", ["linear"], ["zoom"], 10, 0.5, 15, 1.4], "line-dasharray": [3, 2] } }, sym);
      map.addLayer({ id: "range-fill", type: "fill", source: "range", filter: ["==", ["get", "k"], "outer"], paint: { "fill-color": ink, "fill-opacity": 0.05 } }, sym);
      map.addLayer({ id: "range-line", type: "line", source: "range", paint: { "line-color": ink, "line-width": 1.6, "line-opacity": 0.8, "line-dasharray": [2, 2.5] } }, sym);
      map.addLayer({ id: "route-casing", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": dark ? "#0b1210" : "#ffffff", "line-width": ["interpolate", ["linear"], ["zoom"], 11, 7, 16, 13] } }, sym);
      map.addLayer({ id: "route-line", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-width": ["interpolate", ["linear"], ["zoom"], 11, 4, 16, 8], "line-gradient": ["interpolate", ["linear"], ["line-progress"], 0, "#2563eb", 1, dark ? "#7cc2a9" : "#1e5245"] } }, sym);
      map.addLayer({ id: "ward-name", type: "symbol", source: "ward-lbl", minzoom: 12.6,
        layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Italic"], "text-size": ["interpolate", ["linear"], ["zoom"], 12.6, 11, 16, 14], "text-letter-spacing": 0.02, "text-max-width": 8 },
        paint: { "text-color": ink, "text-opacity": 0.75, "text-halo-color": C.halo, "text-halo-width": 1.4 } });
      let hov = null;
      map.on("mousemove", "ward-hl", e => {
        const f = e.features && e.features[0]; if (!f) return;
        if (hov !== null && hov !== f.id) map.setFeatureState({ source: "wards", id: hov }, { hov: false });
        hov = f.id; map.setFeatureState({ source: "wards", id: hov }, { hov: true });
      });
      map.on("mouseleave", "ward-hl", () => { if (hov !== null) map.setFeatureState({ source: "wards", id: hov }, { hov: false }); hov = null; });
      mapReady = true;
      loadWards();
      if (pendingMap) { const p = pendingMap; pendingMap = null; renderMap(p.res, p.animate); }
      if (pendingRoute) { const r = pendingRoute; pendingRoute = null; drawRoute(r); }
    });
    map.on("error", e => { if (e && e.error && /styles\/positron/.test(String(e.error.message || ""))) toast("Chưa tải được nền bản đồ. Kiểm tra kết nối mạng."); });
    map.on("click", e => { if (state.picking) { setPicking(false); setCustomFromMap(e.lngLat.lat, e.lngLat.lng); } });
  }

  async function loadWards() {
    try {
      if (!wardsData) {
        const res = await fetch("data/wards_hn.json");
        wardsData = await res.json();
        wardsData.features.forEach((f, i) => { f.id = i; });
      }
      map.getSource("wards").setData(wardsData);
      map.getSource("ward-lbl").setData({ type: "FeatureCollection", features: wardsData.features.map(f => ({ type: "Feature", properties: { name: f.properties.name.replace(/^Phường /, "") }, geometry: { type: "Point", coordinates: f.properties.c } })) });
    } catch (e) { /* không có ranh giới phường thì bản đồ vẫn chạy */ }
  }

  function circlePoly(o, km, n = 72) {
    const pts = [];
    const dLat = km / 110.574, dLng = km / (111.32 * Math.cos(o.lat * Math.PI / 180));
    for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; pts.push([o.lng + dLng * Math.cos(a), o.lat + dLat * Math.sin(a)]); }
    return pts;
  }

  function tierOf(score) { return score >= 0.55 ? "" : score >= 0.4 ? "mid" : "low"; }

  function renderMap(res, animate) {
    if (!map) return;
    if (!mapReady) { pendingMap = { res, animate: animate || (pendingMap && pendingMap.animate) }; return; }
    const { rows, all, origin, range } = res;
    markers.forEach(m => m.remove()); markers.clear();
    const shown = new Map(rows.map((c, i) => [c.id, i]));
    const rest = (all || []).filter(c => !shown.has(c.id) && !(c.sig && c.sig.hide));
    rest.forEach(c => addMarker(c, null, animate, 900));
    rows.slice().reverse().forEach(c => { const i = shown.get(c.id); addMarker(c, i, animate, Math.min(i, 24) * 45); });
    const feats = [];
    if (origin) {
      const m = MODES[state.mode];
      const outer = (m.near ? range : range) / ROAD_FACTOR;
      feats.push({ type: "Feature", properties: { k: "outer" }, geometry: { type: "Polygon", coordinates: [circlePoly(origin, outer)] } });
      if (!m.near) feats.push({ type: "Feature", properties: { k: "inner" }, geometry: { type: "LineString", coordinates: circlePoly(origin, m.floor / ROAD_FACTOR) } });
      placeOrigin(origin);
    }
    map.getSource("range").setData({ type: "FeatureCollection", features: feats });
    if (animate && origin) fitRows(rows, origin);
  }

  function addMarker(c, i, animate, delay) {
    const ranked = i != null;
    const cls = ranked ? tierOf(c.score) : "dot";
    const wrap = document.createElement("div");
    wrap.className = "pin-wrap" + (animate ? " drop" : "") + (state.selected === c.id ? " sel" : "") + (ranked ? "" : " is-dot");
    wrap.innerHTML = `<div class="pin ${cls}" style="--d:${delay}ms"><b>${ranked ? i + 1 : ""}</b></div>`;
    wrap.title = c.name;
    wrap.setAttribute("role", "button");
    wrap.setAttribute("aria-label", (ranked ? `Hạng ${i + 1}: ` : "") + c.name);
    wrap.tabIndex = ranked && i < 30 ? 0 : -1;
    wrap.style.zIndex = ranked ? String(600 - i) : "1";
    wrap.addEventListener("click", e => { e.stopPropagation(); select(c.id, { fly: false, scroll: true }); });
    wrap.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(c.id, { scroll: true }); } });
    wrap.addEventListener("mouseenter", () => hot(c.id, true));
    wrap.addEventListener("mouseleave", () => hot(c.id, false));
    const mk = new maplibregl.Marker({ element: wrap, anchor: ranked ? "bottom" : "center", offset: ranked ? [0, -6] : [0, 0] }).setLngLat([c.lng, c.lat]).addTo(map);
    markers.set(c.id, mk);
  }

  function placeOrigin(o) {
    if (originMarker) { originMarker.remove(); originMarker = null; }
    const wrap = document.createElement("div");
    wrap.className = "org-wrap";
    wrap.innerHTML = `<div class="org" title="Kéo để đổi điểm xuất phát"></div><span class="org-label"></span>`;
    wrap.querySelector(".org-label").textContent = o.name;
    wrap.style.zIndex = "900";
    originMarker = new maplibregl.Marker({ element: wrap, draggable: true, anchor: "center" }).setLngLat([o.lng, o.lat]).addTo(map);
    originMarker.on("dragend", () => { const p = originMarker.getLngLat(); setCustomFromMap(p.lat, p.lng); });
  }

  function sheetPad() {
    const open = !$("#sheet").hidden;
    if (!open) return { top: 60, left: 50, right: 80, bottom: 60 };
    return isDesktop() ? { top: 60, left: 470, right: 80, bottom: 50 } : { top: 40, left: 30, right: 30, bottom: Math.round(innerHeight * 0.62) };
  }

  function boundsOf(pts) {
    let w = 180, s = 90, e = -180, n = -90;
    for (const [lng, lat] of pts) { w = Math.min(w, lng); e = Math.max(e, lng); s = Math.min(s, lat); n = Math.max(n, lat); }
    return [[w, s], [e, n]];
  }

  function fitRows(rows, origin) {
    if (!map || !mapReady) return;
    const pts = rows.filter(c => !c.beyond).slice(0, 12).map(c => [c.lng, c.lat]);
    pts.push([origin.lng, origin.lat]);
    if (pts.length < 2) { map.easeTo({ center: [origin.lng, origin.lat], zoom: 14.5 }); return; }
    map.fitBounds(boundsOf(pts), { padding: sheetPad(), maxZoom: 15, duration: reduceMotion() ? 0 : 1000 });
  }

  function hot(id, on) {
    const mk = markers.get(id);
    if (mk) mk.getElement().classList.toggle("hot", on);
    const c = document.getElementById("c-" + cssId(id));
    if (c) c.classList.toggle("hot", on);
  }

  function setPicking(on) {
    state.picking = on;
    $("#mPick").setAttribute("aria-pressed", String(on));
    $("#pickHint").hidden = !on;
    document.querySelector(".mapwrap").classList.toggle("map-picking", on);
    if (on) setView("map");
  }

  function setCustomFromMap(lat, lng) {
    if (!inHN(lat, lng)) { toast("Điểm này nằm ngoài Hà Nội. Chọn một điểm khác."); renderList(); return; }
    state.mode = "khac"; LS.set("cf_mode", "khac");
    setCustom(wardName(lat, lng) || "Điểm đã chọn", lat, lng);
  }

  // Tên phường mới chứa một điểm, dùng ranh giới đã tải.
  function inRing(x, y, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[i], [x2, y2] = ring[j];
      if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) inside = !inside;
    }
    return inside;
  }
  function wardName(lat, lng) {
    if (!wardsData) return null;
    for (const f of wardsData.features) {
      const g = f.geometry, polys = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
      for (const p of polys) if (inRing(lng, lat, p[0]) && !p.slice(1).some(h => inRing(lng, lat, h))) return f.properties.name;
    }
    return null;
  }

  // ---------- chỉ đường (OSRM) ----------
  const ROUTERS = {
    car: ["https://routing.openstreetmap.de/routed-car", "https://router.project-osrm.org"],
    bike: ["https://routing.openstreetmap.de/routed-bike"],
    foot: ["https://routing.openstreetmap.de/routed-foot"]
  };
  const TRAVEL = {
    car: { label: "Xe máy", icon: "moto", factor: 1.15, gmode: "two-wheeler", emode: "driving" },
    bike: { label: "Xe đạp", icon: "bike", factor: 1, gmode: "bicycling", emode: "bicycling" },
    foot: { label: "Đi bộ", icon: "walk", factor: 1, gmode: "walking", emode: "walking" }
  };
  const routeCache = new Map();

  async function osrm(profile, path) {
    let lastErr;
    for (const base of ROUTERS[profile]) {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 9000);
      try {
        const res = await fetch(`${base}/${path}`, { signal: ctl.signal });
        clearTimeout(t);
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        if (data.code !== "Ok") throw new Error(data.code);
        return data;
      } catch (e) { clearTimeout(t); lastErr = e; }
    }
    throw lastErr || new Error("no router");
  }

  function getRoute(profile, o, c) {
    const key = [profile, oKey(o), c.id].join("|");
    if (routeCache.has(key)) return routeCache.get(key);
    const p = osrm(profile, `route/v1/driving/${o.lng},${o.lat};${c.lng},${c.lat}?overview=full&geometries=geojson&steps=true`)
      .then(d => {
        const r = d.routes[0];
        return { km: r.distance / 1000, min: r.duration / 60 * TRAVEL[profile].factor, coords: r.geometry.coordinates.map(([x, y]) => [y, x]), steps: r.legs[0].steps };
      });
    p.catch(() => routeCache.delete(key));
    routeCache.set(key, p);
    return p;
  }

  // Khoảng cách đường đi thật từ điểm xuất phát tới mọi quán, để xếp hạng đúng hơn.
  let distSeq = 0;
  async function loadRealDistances(origin) {
    if (!origin) return;
    const key = oKey(origin);
    if (state.dist[key]) return;
    const cached = LS.get("cf_dist", {});
    if (cached[key] && Object.keys(cached[key]).length >= state.cafes.length * 0.8) { state.dist[key] = cached[key]; renderList(); return; }
    const seq = ++distSeq;
    const out = {};
    const chunk = 80;
    try {
      for (let i = 0; i < state.cafes.length; i += chunk) {
        const part = state.cafes.slice(i, i + chunk);
        const coords = [`${origin.lng},${origin.lat}`].concat(part.map(c => `${c.lng},${c.lat}`)).join(";");
        const d = await osrm("car", `table/v1/driving/${coords}?sources=0&annotations=distance,duration`);
        part.forEach((c, j) => {
          const dist = d.distances && d.distances[0][j + 1], dur = d.durations && d.durations[0][j + 1];
          if (dist != null) out[c.id] = { km: dist / 1000, min: dur / 60 * TRAVEL.car.factor };
        });
        if (seq !== distSeq) return;
      }
    } catch (e) { if (!Object.keys(out).length) return; }
    if (seq !== distSeq) return;
    state.dist[key] = out;
    const keep = Object.fromEntries(Object.entries(cached).slice(-6)); keep[key] = out; LS.set("cf_dist", keep);
    renderList();
  }

  function stepText(s) {
    const m = s.maneuver || {}, mod = m.modifier || "", name = s.name ? s.name : "";
    const dir = { left: "Rẽ trái", right: "Rẽ phải", "slight left": "Chếch sang trái", "slight right": "Chếch sang phải", "sharp left": "Rẽ gắt sang trái", "sharp right": "Rẽ gắt sang phải", uturn: "Quay đầu", straight: "Đi thẳng" }[mod] || "Đi tiếp";
    const on = name ? " vào " + name : "";
    switch (m.type) {
      case "depart": return { t: "Xuất phát" + (name ? " trên " + name : ""), i: "s_start" };
      case "arrive": return { t: "Đến quán" + (mod === "left" ? ", quán ở bên trái" : mod === "right" ? ", quán ở bên phải" : ""), i: "s_flag" };
      case "roundabout": case "rotary": case "exit roundabout": case "exit rotary":
        return { t: `Vào vòng xuyến, ra ở lối thứ ${m.exit || 1}${on}`, i: "s_round" };
      case "fork": return { t: (mod.includes("left") ? "Đi nhánh trái" : "Đi nhánh phải") + on, i: mod.includes("left") ? "s_left" : "s_right" };
      case "merge": return { t: "Nhập làn" + on, i: "s_straight" };
      case "on ramp": return { t: "Lên đường dẫn" + on, i: mod.includes("left") ? "s_left" : "s_right" };
      case "off ramp": return { t: "Rời đường" + on, i: mod.includes("left") ? "s_left" : "s_right" };
      case "new name": case "continue": return { t: (mod.includes("left") ? "Chếch trái, đi tiếp" : mod.includes("right") ? "Chếch phải, đi tiếp" : "Đi tiếp") + on, i: mod.includes("left") ? "s_left" : mod.includes("right") ? "s_right" : "s_straight" };
      default: return { t: dir + on, i: mod.includes("left") ? "s_left" : mod.includes("right") ? "s_right" : mod === "uturn" ? "s_uturn" : "s_straight" };
    }
  }

  // Tuyến đường tự vẽ dần từ điểm xuất phát tới quán.
  let pendingRoute = null, routeAnim = 0;
  function drawRoute(r) {
    if (!map) return;
    if (!mapReady) { pendingRoute = r; return; }
    cancelAnimationFrame(routeAnim);
    const src = map.getSource("route");
    if (!r) { src.setData(EMPTY); return; }
    const co = r.coords.map(([lat, lng]) => [lng, lat]);
    const cum = [0];
    for (let i = 1; i < co.length; i++) cum.push(cum[i - 1] + Math.hypot(co[i][0] - co[i - 1][0], co[i][1] - co[i - 1][1]));
    const total = cum[cum.length - 1] || 1;
    const line = cs => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: cs } });
    map.fitBounds(boundsOf(co), { padding: sheetPad(), maxZoom: 16, duration: reduceMotion() ? 0 : 800 });
    if (reduceMotion() || co.length < 2) { src.setData(line(co)); return; }
    const t0 = performance.now(), dur = 1100;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), d = e * total;
      let i = cum.findIndex(x => x >= d); if (i < 1) i = 1;
      const f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
      const head = [co[i - 1][0] + (co[i][0] - co[i - 1][0]) * f, co[i - 1][1] + (co[i][1] - co[i - 1][1]) * f];
      src.setData(line(co.slice(0, i).concat([head])));
      if (k < 1) routeAnim = requestAnimationFrame(step);
    };
    routeAnim = requestAnimationFrame(step);
  }
  function clearRoute() { cancelAnimationFrame(routeAnim); if (map && mapReady) map.getSource("route").setData(EMPTY); }

  // ---------- ngăn chi tiết ----------
  function cafeView(id) {
    const origin = currentOrigin() || ORIGINS.hotay;
    const fromRows = state.lastRows.find(c => c.id === id);
    if (fromRows) return { c: fromRows, origin };
    const signals = cafeSignals();
    const base = state.byId[id];
    const c = Object.assign({}, base, withDistance(base, origin));
    Object.assign(c, scoreCafe(c, { signals, weights: learnedWeights(signals), near: true }), { open: openStatus(c.hours), beenThere: base.visited });
    return { c, origin };
  }

  function select(id, opts = {}) {
    if (!state.byId[id]) return;
    const prev = state.selected;
    state.selected = id;
    document.querySelectorAll(".card.sel").forEach(n => n.classList.remove("sel"));
    document.querySelectorAll(".pin-wrap.sel").forEach(n => n.classList.remove("sel"));
    const cardEl = document.getElementById("c-" + cssId(id));
    if (cardEl) { cardEl.classList.add("sel"); if (opts.scroll) cardEl.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" }); }
    const mk = markers.get(id);
    if (mk && mk.getElement()) mk.getElement().classList.add("sel");
    try { history.replaceState(null, "", "#c=" + encodeURIComponent(id)); } catch (e) { /* bỏ qua */ }
    if (!isDesktop()) setView("map");
    openSheet(id, prev !== id);
  }

  let sheetTab = "info", gView = "route";
  function openSheet(id) {
    const sheet = $("#sheet");
    sheet.hidden = false;
    renderSheet(id);
    if (map) setTimeout(() => map.resize(), 50);
  }

  function closeSheet() {
    $("#sheet").hidden = true;
    state.selected = null;
    clearRoute();
    document.querySelectorAll(".card.sel, .pin-wrap.sel").forEach(n => n.classList.remove("sel"));
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* bỏ qua */ }
  }

  function gmapsDir(c, o, mode) {
    const dest = c.id.startsWith("ChIJ") ? `&destination=${encodeURIComponent(c.name)}&destination_place_id=${c.id}` : `&destination=${c.lat},${c.lng}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${o.lat},${o.lng}${dest}&travelmode=${TRAVEL[mode].gmode}`;
  }
  function gmapsPlace(c) {
    return c.id.startsWith("ChIJ")
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.name)}&query_place_id=${c.id}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.name + ", " + c.address + ", Hà Nội")}`;
  }
  function gEmbed(c, o, view, mode) {
    const key = CFG.GOOGLE_MAPS_EMBED_KEY;
    const place = c.id.startsWith("ChIJ") ? "place_id:" + c.id : `${c.name}, ${c.address}, Hà Nội`;
    if (key) {
      return view === "route"
        ? `https://www.google.com/maps/embed/v1/directions?key=${key}&origin=${o.lat},${o.lng}&destination=${encodeURIComponent(place)}&mode=${TRAVEL[mode].emode}&language=vi`
        : `https://www.google.com/maps/embed/v1/place?key=${key}&q=${encodeURIComponent(place)}&language=vi`;
    }
    return view === "route"
      ? `https://maps.google.com/maps?saddr=${o.lat},${o.lng}&daddr=${c.lat},${c.lng}&dirflg=${mode === "foot" ? "w" : mode === "bike" ? "b" : "d"}&hl=vi&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(c.name + ", " + c.address + ", Hà Nội")}&ll=${c.lat},${c.lng}&z=17&hl=vi&output=embed`;
  }

  let routeSeq = 0;
  function renderSheet(id) {
    const { c, origin } = cafeView(id);
    const body = $("#sheetBody");
    const seat = c.seatEff;
    const stat = (k, v, sub) => el("div", { class: "stat" }, el("dt", {}, k), el("dd", {}, v, sub ? el("small", {}, sub) : null));
    const modesRow = el("div", { class: "travel-modes", role: "group", "aria-label": "Phương tiện" },
      Object.entries(TRAVEL).map(([k, t]) => el("button", { class: "tm", type: "button", "data-m": k, "aria-pressed": String(state.travel === k), onclick: () => { state.travel = k; LS.set("cf_travel", k); renderSheet(id); } },
        ico(t.icon), el("span", {}, t.label), el("b", { "data-t": k }, "…"))));
    const routeBox = el("div", { id: "routeBox" }, el("div", { class: "loading-line" }, el("span", { class: "mini-phin", "aria-hidden": "true" }), "Đang tìm đường từ " + origin.name + "…"));
    const panelHost = el("div", { class: "tabpanel" });
    const tabs = el("div", { class: "tabs", role: "tablist" },
      ["info", "google"].map(t => el("button", { class: "tab", role: "tab", type: "button", "data-tab": t, "aria-selected": String(sheetTab === t), onclick: () => {
        sheetTab = t; tabs.querySelectorAll(".tab").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === t))); fillPanel();
      } }, t === "info" ? "Ghi chú và ghế" : "Google Maps")));
    const fillPanel = () => {
      if (sheetTab === "info") {
        fill(panelHost, 
          seat ? el("div", { class: "seat-box" }, el("b", {}, "Ghế ngồi: " + seat.type + " (" + seat.score + "/5)"), seat.note || (seat.src === "feedback" ? "Theo feedback của hai bạn." : "")) :
            el("div", { class: "seat-box" }, el("b", {}, "Chưa có thông tin về ghế"), "Nếu đã ngồi thử, chọn Ghế êm hoặc Ghế cứng trong Feedback để web nhớ."),
          c.cat ? catBox(c) : null,
          c.note ? el("p", { class: "note" }, c.note) : null,
          c.myNote ? el("p", { class: "note" }, "Ghi chú: " + c.myNote) : null,
          c.tags && c.tags.length ? el("div", { class: "badges" }, c.tags.map(t => el("span", { class: "badge" }, t))) : null,
          el("p", { class: "why" }, reasonText(c)));
      } else {
        const seg = el("div", { class: "seg", role: "group", "aria-label": "Nội dung Google Maps" },
          ["route", "place"].map(v => el("button", { type: "button", "aria-pressed": String(gView === v), onclick: () => { gView = v; fillPanel(); } }, v === "route" ? "Đường đi" : "Trang quán")));
        fill(panelHost, seg,
          el("iframe", { class: "gframe", style: "margin-top:10px", loading: "lazy", referrerpolicy: "no-referrer-when-downgrade", title: "Google Maps: " + c.name, src: gEmbed(c, origin, gView, state.travel) }),
          el("p", { class: "muted" }, "Bản đồ nhúng từ Google Maps. Tab Trang quán có ảnh và review của quán."));
      }
    };
    fillPanel();
    fill(body, 
      el("div", { class: "sh-head" },
        el("div", { style: "flex:1;min-width:0" }, el("h2", { id: "shName" }, c.name), el("p", { class: "sh-sub" }, c.address + ", " + c.area), c.ward ? el("p", { class: "sh-sub ward-name" }, "Thuộc " + c.ward + " (đơn vị hành chính mới)") : null),
        el("button", { class: "sh-close", type: "button", "aria-label": "Đóng", onclick: closeSheet, html: ICONS.close })),
      el("dl", { class: "sh-grid" },
        stat("Điểm Google", c.rating ? "★ " + fmtNum(c.rating) : "Chưa có", c.rating ? c.reviews + " review" : null),
        stat("Giá đồ uống", c.price || "Chưa rõ", c.priceLevel ? ["", "Rẻ", "Vừa", "Cao"][c.priceLevel] : null),
        stat("Giờ mở cửa", c.hours || "Chưa rõ", c.open === true ? "Đang mở" : c.open === false ? "Đang đóng" : null),
        c.cat && state.f.catCafe ? stat("Mèo được chăm", c.cat.care + "/5", "theo review gần đây") : stat("Điểm hợp", Math.round(clamp(c.score, 0, 1) * 100) + "/100", c.beenThere ? (c.myScore ? "Hai bạn chấm " + fmtNum(c.myScore) + "/10" : "Đã đi") : "Chưa đi")),
      el("div", { class: "travel" }, modesRow, routeBox),
      tabs, panelHost,
      el("div", { class: "sh-actions" },
        el("a", { class: "btn primary wide", href: gmapsDir(c, origin, state.travel), target: "_blank", rel: "noopener" }, ico("pin"), "Mở chỉ đường trong Google Maps"),
        el("a", { class: "btn", href: gmapsPlace(c), target: "_blank", rel: "noopener" }, "Xem quán trên Google Maps"),
        el("button", { class: "btn", type: "button", onclick: () => openFeedback(c) }, "Feedback"),
        c.phone ? el("a", { class: "btn wide", href: "tel:" + c.phone.replace(/\s/g, "") }, "Gọi " + c.phone) : null)
    );
    loadRoutes(c, origin);
  }

  function loadRoutes(c, origin) {
    const seq = ++routeSeq;
    Object.keys(TRAVEL).forEach(k => getRoute(k, origin, c).then(r => {
      if (seq !== routeSeq) return;
      const b = document.querySelector(`#sheetBody [data-t="${k}"]`);
      if (b) b.textContent = fmtMin(r.min);
    }).catch(() => {
      if (seq !== routeSeq) return;
      const b = document.querySelector(`#sheetBody [data-t="${k}"]`);
      if (b) b.textContent = "—";
    }));
    getRoute(state.travel, origin, c).then(r => {
      if (seq !== routeSeq) return;
      drawRoute(r);
      const steps = r.steps.filter(s => s.maneuver && (s.distance > 0 || s.maneuver.type === "arrive"));
      const ol = el("ol", { class: "steps", hidden: true }, steps.map(s => { const st = stepText(s); return el("li", {}, ico(st.i), el("span", {}, st.t), el("small", {}, s.distance ? fmtKm(s.distance / 1000) : "")); }));
      const tog = el("button", { class: "btn ghost steps-toggle", type: "button", "aria-expanded": "false", onclick: e => {
        ol.hidden = !ol.hidden; e.currentTarget.setAttribute("aria-expanded", String(!ol.hidden));
        e.currentTarget.textContent = ol.hidden ? `Xem ${steps.length} bước rẽ` : "Ẩn các bước rẽ";
      } }, `Xem ${steps.length} bước rẽ`);
      fill($("#routeBox"), 
        el("div", { class: "route-sum" }, el("b", {}, fmtMin(r.min)), el("span", {}, fmtKm(r.km) + " " + TRAVEL[state.travel].label.toLowerCase() + " từ " + origin.name)),
        state.travel === "car" ? el("p", { class: "muted", style: "margin:2px 0 0" }, "Thời gian xe máy ước tính theo đường ô tô, chưa tính tắc đường.") : null,
        tog, ol);
    }).catch(() => {
      if (seq !== routeSeq) return;
      clearRoute();
      const km = haversine(origin, c) * ROAD_FACTOR;
      fill($("#routeBox"), el("p", { class: "muted" }, `Chưa tải được đường đi. Ước tính khoảng ${fmtKm(km)} từ ${origin.name}. Mở Google Maps ở dưới để có đường chi tiết.`),
        el("button", { class: "btn", type: "button", onclick: () => loadRoutes(c, origin) }, "Thử tìm đường lại"));
      if (map) map.flyTo({ center: [c.lng, c.lat], zoom: 15.5, duration: reduceMotion() ? 0 : 800 });
    });
  }

  function setView(v) {
    const app = $("#app");
    if (app.dataset.view === v) return;
    app.dataset.view = v;
    document.querySelectorAll(".viewswitch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    if (v === "map" && map) setTimeout(() => map.resize(), 60);
  }

  // ---------- chọn khu vực ----------
  function locateMe() {
    if (!navigator.geolocation) { toast("Trình duyệt không hỗ trợ định vị. Hãy gõ một địa điểm."); return; }
    if (state.locating) return;
    state.locating = true; renderList();
    navigator.geolocation.getCurrentPosition(
      p => {
        state.locating = false;
        if (!inHN(p.coords.latitude, p.coords.longitude)) { renderList(); toast("Vị trí hiện tại nằm ngoài Hà Nội. Hãy gõ một địa điểm."); return; }
        state.mode = "khac"; LS.set("cf_mode", "khac");
        setCustom("Vị trí của bạn", p.coords.latitude, p.coords.longitude);
      },
      () => { state.locating = false; renderList(); toast("Chưa lấy được vị trí. Cho phép truy cập vị trí hoặc gõ một địa điểm."); },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function setCustom(name, lat, lng) {
    state.custom = { name, lat: +lat, lng: +lng };
    $("#areaResults").replaceChildren();
    $("#areaInput").value = "";
    renderControls(); renderList({ animate: true });
    loadRealDistances(state.custom);
    if (state.selected) renderSheet(state.selected);
  }

  const HN = { minLat: 20.55, maxLat: 21.42, minLng: 105.28, maxLng: 106.0 };
  const inHN = (lat, lng) => lat > HN.minLat && lat < HN.maxLat && lng > HN.minLng && lng < HN.maxLng;
  let areaItems = [], areaActive = -1, areaSeq = 0, areaTimer = null;

  function parseCoords(q) {
    const pats = [/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /[?&](?:q|query|ll|center|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i, /^\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{2,3}\.\d+)\s*$/];
    for (const p of pats) { const m = q.match(p); if (m) return { lat: +m[1], lng: +m[2] }; }
    return null;
  }

  function renderAreaItems(items, msg) {
    areaItems = items; areaActive = items.length ? 0 : -1;
    const box = $("#areaResults");
    if (!items.length) { box.replaceChildren(msg ? el("p", { class: "muted" }, msg) : ""); return; }
    box.replaceChildren(...items.map((it, i) => el("button", {
      type: "button", role: "option", class: i === 0 ? "active" : "",
      onclick: () => setCustom(it.name, it.lat, it.lng)
    }, el("span", {}, it.name), it.sub ? el("small", {}, it.sub) : null)));
  }

  function localMatches(q) {
    const f = fold(q);
    if (f.length < 2) return [];
    const areas = AREAS.filter(a => fold(a[0]).includes(f)).slice(0, 3)
      .map(a => ({ name: a[0], sub: "Khu vực", lat: a[1], lng: a[2] }));
    const cafes = state.cafes.filter(c => fold(c.name).includes(f)).slice(0, 3)
      .map(c => ({ name: c.name, sub: "Quán trong danh sách, " + c.area, lat: c.lat, lng: c.lng }));
    return areas.concat(cafes);
  }

  async function photon(q, limit = 8) {
    const url = `https://photon.komoot.io/api/?limit=${limit}&lat=21.03&lon=105.83&bbox=` +
      [HN.minLng, HN.minLat, HN.maxLng, HN.maxLat].join(",") + "&q=" + encodeURIComponent(q);
    const res = await fetch(url);
    const data = await res.json();
    const seen = new Set();
    return (data.features || []).map(ft => {
      const p = ft.properties || {}, [lng, lat] = ft.geometry.coordinates;
      const name = p.name || [p.housenumber, p.street].filter(Boolean).join(" ") || p.district || p.city;
      const sub = [p.name && p.street ? [p.housenumber, p.street].filter(Boolean).join(" ") : "", p.locality || p.district, p.city || p.county]
        .filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
      return { name, sub, lat, lng };
    }).filter(it => it.name && inHN(it.lat, it.lng)).filter(it => {
      const k = fold(it.name + it.sub); if (seen.has(k)) return false; seen.add(k); return true;
    });
  }

  async function nominatim(q) {
    const url = "https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=vn&bounded=1&viewbox=105.28,21.42,106.0,20.55&accept-language=vi&q=" + encodeURIComponent(q);
    const res = await fetch(url);
    const data = await res.json();
    return data.map(d => {
      const parts = d.display_name.split(",").map(s => s.trim());
      return { name: parts[0], sub: parts.slice(1, 3).join(", "), lat: +d.lat, lng: +d.lon };
    });
  }

  async function searchArea(q, final) {
    const seq = ++areaSeq;
    const c = parseCoords(q);
    if (c) {
      if (!inHN(c.lat, c.lng)) { renderAreaItems([], "Địa điểm trong link nằm ngoài Hà Nội."); return; }
      setCustom("Địa điểm từ link", c.lat, c.lng); return;
    }
    if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(q)) {
      renderAreaItems([], "Link rút gọn chưa đọc được. Mở link trên Google Maps, rồi copy link đầy đủ trên thanh địa chỉ."); return;
    }
    const local = localMatches(q);
    if (q.trim().length < 3) { renderAreaItems(local); return; }
    renderAreaItems(local, "Đang tìm…");
    let remote = [];
    try { remote = await photon(q); } catch (e) { /* thử nguồn khác */ }
    if (!remote.length && final) { try { remote = await nominatim(q); } catch (e) { /* bỏ qua */ } }
    if (seq !== areaSeq) return;
    renderAreaItems(local.concat(remote).slice(0, 8), "Không tìm thấy địa điểm này ở Hà Nội. Thử thêm tên phường hoặc quận.");
  }

  // Quán mới thêm có vị trí đặt theo địa chỉ. Thử dò lại bằng bản đồ mở, chỉ nhận kết quả gần vị trí cũ.
  async function refineApprox() {
    const cache = LS.get("cf_geo", {});
    let changed = false;
    for (const c of state.cafes.filter(x => x.approx)) {
      const hit = cache[c.id];
      if (hit && hit.t > Date.now() - 14 * 864e5) {
        if (hit.lat) { c.lat = hit.lat; c.lng = hit.lng; c.approx = false; changed = true; }
        continue;
      }
      try {
        const res = await photon(c.name + " " + c.address.replace(/^Tầng[^,]*,\s*/i, ""), 4);
        const near = res.map(r => Object.assign(r, { d: haversine(r, c) })).filter(r => r.d < 0.9 && fold(r.name).split(" ").some(w => w.length > 2 && fold(c.name).includes(w))).sort((a, b) => a.d - b.d)[0];
        cache[c.id] = near ? { lat: near.lat, lng: near.lng, t: Date.now() } : { t: Date.now() };
        if (near) { c.lat = near.lat; c.lng = near.lng; c.approx = false; changed = true; }
      } catch (e) { break; }
      await new Promise(r => setTimeout(r, 400));
    }
    LS.set("cf_geo", cache);
    if (changed) renderList();
  }

  function renderSync() {
    const bar = $("#syncBar");
    const pending = LS.get("cf_pending", []).length;
    if (!CFG.SCRIPT_URL) bar.textContent = "Feedback đang lưu trên máy này. Kết nối Google Sheet để mọi người dùng chung.";
    else if (!state.remoteOk) bar.textContent = "Chưa tải được feedback từ Google Sheet. Feedback mới vẫn lưu trên máy.";
    else bar.textContent = pending ? `Đang chờ gửi ${pending} feedback lên Google Sheet.` : "Feedback đã đồng bộ với Google Sheet.";
  }

  // ---------- feedback ----------
  let fbCafe = null, fbStars = 0;
  function openFeedback(c) {
    fbCafe = c; fbStars = 0;
    $("#fbTitle").textContent = c.name;
    $("#fbNote").value = "";
    $("#fbHide").checked = false;
    const stars = $("#stars");
    stars.replaceChildren(...[1, 2, 3, 4, 5].map(n => el("button", {
      type: "button", "aria-label": n + " sao", onclick: () => { fbStars = n; paintStars(); }
    }, "★")));
    paintStars();
    const mk = (arr, cls) => arr.map(([k, label]) => el("button", {
      type: "button", class: "chip " + cls, "aria-pressed": "false", "data-k": k,
      onclick: e => { const b = e.currentTarget; b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); }
    }, label));
    $("#chipsPos").replaceChildren(...mk(CHIPS_POS, "pos"));
    $("#chipsNeg").replaceChildren(...mk(CHIPS_NEG, "neg"));
    $("#fbDialog").showModal();
  }
  function paintStars() { [...$("#stars").children].forEach((b, i) => b.classList.toggle("on", i < fbStars)); }

  function saveFeedback() {
    const chips = [...document.querySelectorAll("#fbDialog .chip[aria-pressed='true']")].map(b => b.dataset.k);
    const note = $("#fbNote").value.trim();
    const hide = $("#fbHide").checked;
    if (!fbStars && !chips.length && !note && !hide) { toast("Chưa có gì để lưu."); return; }
    submit({ type: "feedback", place_id: fbCafe.id, name: fbCafe.name, stars: fbStars || "", chips, note, hide });
    toast("Đã lưu feedback cho " + fbCafe.name + ".");
  }

  function unhide(c) {
    submit({ type: "feedback", place_id: c.id, name: c.name, stars: "", chips: [], note: "Gợi ý lại quán này", hide: false, unhide: true });
    toast("Sẽ gợi ý lại " + c.name + ".");
  }

  function submit(row) {
    row.time = new Date().toISOString();
    row.who = row.who || "";
    row.id = row.time + "-" + Math.random().toString(36).slice(2, 7);
    state.feedback.push(row);
    const local = LS.get("cf_feedback", []); local.push(row); LS.set("cf_feedback", local);
    const pending = LS.get("cf_pending", []); pending.push(row); LS.set("cf_pending", pending);
    vt(() => renderList());
    flush();
  }

  async function flush() {
    const url = CFG.SCRIPT_URL;
    if (!url) { renderSync(); return; }
    const pending = LS.get("cf_pending", []);
    const left = [];
    for (const row of pending) {
      try { await fetch(url, { method: "POST", mode: "no-cors", body: JSON.stringify(row) }); }
      catch (e) { left.push(row); }
    }
    LS.set("cf_pending", left);
    renderSync();
  }

  async function loadRemote() {
    const url = CFG.SCRIPT_URL;
    if (!url) return [];
    try {
      const res = await fetch(url + (url.includes("?") ? "&" : "?") + "action=list", { cache: "no-store" });
      const data = await res.json();
      state.remoteOk = true;
      return (data.rows || []).map(r => Object.assign(r, {
        chips: typeof r.chips === "string" ? r.chips.split(",").map(s => s.trim()).filter(Boolean) : (r.chips || []),
        hide: r.hide === true || r.hide === "TRUE" || r.hide === "true",
        unhide: r.unhide === true || r.unhide === "TRUE" || r.unhide === "true"
      }));
    } catch (e) { state.remoteOk = false; return []; }
  }

  function mergeFeedback(remote) {
    const local = LS.get("cf_feedback", []);
    const seen = new Set(remote.map(r => r.id));
    state.feedback = remote.concat(local.filter(r => !seen.has(r.id)));
  }


  // ---------- mèo đi dạo trên đầu trang ----------
  // Mỗi chú là một SVG nhỏ vẽ tay: chân bước so le, đuôi vẫy, thân nhún nhẹ; cả chú trôi ngang lối đi rồi lặp lại.
  function catSVG(o) {
    const eye = o.eye || "#241812";
    const stripes = o.stripes ? `<path d="M17 12.5v4M21 11.5v5M25 12v4" stroke="${o.stripes}" stroke-width="1.6" stroke-linecap="round" fill="none"/>` : "";
    const sock = o.sock || o.coat;
    const leg = (x, cls) => `<g class="leg ${cls}"><rect x="${x}" y="19" width="3.4" height="9.5" rx="1.6" fill="${o.coat}"/><rect x="${x}" y="26" width="3.4" height="2.6" rx="1.3" fill="${sock}"/></g>`;
    const cup = o.cup ? `<g class="cup"><rect x="40.5" y="13.5" width="5" height="6" rx="1.2" fill="#fbefcd"/><rect x="40.5" y="13.5" width="5" height="2" rx="1" fill="#6b4a32"/><path d="M42 12.8c-.6-1 .6-1.6 0-2.6M44 12.8c-.6-1 .6-1.6 0-2.6" stroke="#fff" stroke-width=".7" fill="none" class="cup-steam"/></g>` : "";
    return `<svg viewBox="0 0 48 32" width="${o.w}" height="${Math.round(o.w * 32 / 48)}">
      <ellipse cx="23" cy="30" rx="13" ry="1.6" fill="rgba(0,0,0,.22)"/>
      <g class="bob">
        <path class="tail" d="M11.5 15.5C5 15 3.5 7.5 7.5 3.5" stroke="${o.coat}" stroke-width="3.6" stroke-linecap="round" fill="none"/>
        ${leg(12.5, "l1")}${leg(17, "l2")}
        <ellipse cx="22" cy="16.5" rx="12.5" ry="6.6" fill="${o.coat}"/>
        ${stripes}
        ${leg(26.5, "l2")}${leg(31, "l1")}
        <g class="head">
          <path d="M29.5 8.2 30.6 1.6 34.6 5.4zM36 5.2 40.2 1.8 40.8 8.4z" fill="${o.coat}"/>
          <path d="M30.8 6.6 31.3 3.6 33.2 5.4z" fill="#e9a7a0" opacity=".8"/>
          <circle cx="35.2" cy="10.6" r="6.6" fill="${o.coat}"/>
          ${o.chest ? `<ellipse cx="37.6" cy="13.4" rx="3.2" ry="2.4" fill="${o.chest}"/>` : ""}
          <g class="eyes"><ellipse cx="37.6" cy="9.4" rx="1" ry="1.25" fill="${eye}"/><ellipse cx="34" cy="9.6" rx=".9" ry="1.15" fill="${eye}"/></g>
          <path d="M40.6 11.4l1.2-.3-.5 1z" fill="#d9776f"/>
          <path d="M42 12.4l3.6-.4M42 13.4l3.4.6" stroke="${o.whisker || "rgba(255,255,255,.7)"}" stroke-width=".5"/>
        </g>
        ${cup}
      </g>
    </svg>`;
  }

  function renderCats() {
    const lane = $("#catLane");
    if (!lane) return;
    const cats = [
      { coat: "#e7a14d", stripes: "#c97b2c", chest: "#f6dcb4", w: 52, dur: 26, delay: -4, step: 0.46 },
      { coat: "#f1e2c6", chest: "#fff8ea", w: 46, dur: 34, delay: -20, rev: true, step: 0.52, cup: true, whisker: "rgba(80,60,50,.5)" },
      { coat: "#231a14", sock: "#f4f1ea", chest: "#f4f1ea", eye: "#e9b949", w: 38, dur: 15, delay: -9, step: 0.28, trot: true },
      { coat: "#9ea7a2", stripes: "#7d8681", chest: "#dfe4e1", w: 48, dur: 30, delay: -27, rev: true, step: 0.5, wide: true }
    ];
    lane.replaceChildren(...cats.map((o, i) => {
      const d = el("div", { class: "wcat" + (o.rev ? " rev" : "") + (o.trot ? " trot" : "") + (o.wide ? " wide-only" : ""),
        style: `--dur:${o.dur}s;--delay:${o.delay}s;--step:${o.step}s;--n:${i}`, html: catSVG(o) });
      return d;
    }));
  }

  // ---------- khởi động ----------
  function bind() {
    document.querySelectorAll(".mode").forEach(b => b.addEventListener("click", () => {
      if (state.mode === b.dataset.mode) return;
      state.mode = b.dataset.mode; LS.set("cf_mode", state.mode); renderControls();
      vt(() => renderList({ animate: true }));
      if (state.mode === "khac" && !state.custom) locateMe();
      loadRealDistances(currentOrigin());
      if (state.selected) renderSheet(state.selected);
    }));
    let rangeT;
    $("#range").addEventListener("input", e => {
      state.ranges[state.mode] = +e.target.value; LS.set("cf_ranges", state.ranges);
      $("#rangeOut").textContent = fmtKm(+e.target.value);
      clearTimeout(rangeT); rangeT = setTimeout(() => vt(() => renderList()), 120);
    });
    document.querySelectorAll("#originSeg button").forEach(b => b.addEventListener("click", () => {
      state.origin = b.dataset.origin; LS.set("cf_origin", state.origin); renderControls();
      vt(() => renderList({ animate: true })); loadRealDistances(currentOrigin());
      if (state.selected) renderSheet(state.selected);
    }));
    document.querySelectorAll(".fchip").forEach(b => b.addEventListener("click", () => {
      state.f[b.dataset.f] = !state.f[b.dataset.f]; renderControls(); vt(() => renderList());
    }));
    $("#sortSel").addEventListener("change", e => { state.sort = e.target.value; vt(() => renderList()); });
    const ai = $("#areaInput");
    ai.addEventListener("input", () => {
      clearTimeout(areaTimer);
      const q = ai.value.trim();
      if (!q) { renderAreaItems([]); return; }
      areaTimer = setTimeout(() => searchArea(q, false), 280);
    });
    ai.addEventListener("keydown", e => {
      if (!areaItems.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        areaActive = (areaActive + (e.key === "ArrowDown" ? 1 : -1) + areaItems.length) % areaItems.length;
        [...$("#areaResults").children].forEach((b, i) => b.classList.toggle("active", i === areaActive));
      }
    });
    $("#areaForm").addEventListener("submit", async e => {
      e.preventDefault();
      const q = ai.value.trim();
      if (!q) return;
      if (areaItems.length && areaActive >= 0) { const it = areaItems[areaActive]; setCustom(it.name, it.lat, it.lng); return; }
      clearTimeout(areaTimer);
      await searchArea(q, true);
      if (areaItems.length === 1) setCustom(areaItems[0].name, areaItems[0].lat, areaItems[0].lng);
    });
    $("#geoBtn").addEventListener("click", () => locateMe());
    $("#mLocate").addEventListener("click", () => locateMe());
    $("#pickBtn").addEventListener("click", () => setPicking(true));
    $("#mPick").addEventListener("click", () => setPicking(!state.picking));
    $("#mFit").addEventListener("click", () => { const o = currentOrigin(); if (o) fitRows(state.lastRows, o); });
    document.querySelectorAll(".viewswitch button").forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !$("#fbDialog").open) { if (state.picking) setPicking(false); else if (!$("#sheet").hidden) closeSheet(); }
    });
    $("#fbForm").addEventListener("submit", e => { if (e.submitter && e.submitter.value === "save") saveFeedback(); });
    $("#suggestForm").addEventListener("submit", e => {
      e.preventDefault();
      const name = $("#sgName").value.trim();
      if (!name) return;
      submit({ type: "suggest", place_id: "", name, stars: "", chips: [], note: $("#sgNote").value.trim(), hide: false });
      $("#sgName").value = ""; $("#sgNote").value = "";
      toast("Đã gửi gợi ý. Claude sẽ kiểm tra và thêm vào danh sách.");
    });
  }

  async function init() {
    renderCats();
    bind();
    renderControls();
    initMap();
    try {
      const res = await fetch("data/cafes.json?t=" + Date.now(), { cache: "no-store" });
      const data = await res.json();
      state.cafes = data.cafes;
      state.byId = Object.fromEntries(state.cafes.map(c => [c.id, c]));
      $("#updated").textContent = data.updated.split("-").reverse().join("/");
    } catch (e) {
      $("#list").replaceChildren(el("p", { class: "empty" }, "Không tải được danh sách quán. Tải lại trang để thử lại."));
      return;
    }
    try { localStorage.removeItem("cf_custom"); } catch (e) { /* bỏ qua */ }
    mergeFeedback([]);
    renderList();
    if (state.mode === "khac") locateMe();
    renderSync();
    const hashId = decodeURIComponent((location.hash.match(/c=([^&]+)/) || [])[1] || "");
    if (hashId && state.byId[hashId]) setTimeout(() => select(hashId, { scroll: true }), 700);
    loadRealDistances(currentOrigin());
    const remote = await loadRemote();
    mergeFeedback(remote);
    renderList();
    flush();
    setTimeout(refineApprox, 2500);
  }

  init();
})();
