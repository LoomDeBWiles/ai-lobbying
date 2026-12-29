const order = [0, 1, 4, 2, 3],
  stage = $("#stage"),
  world = $("#world"),
  panel = $("#panel"),
  dialog = $("dialog");
const mobile = () => innerWidth <= 770,
  nameOf = (id) => labels[id][0];
const quarter = () => quarters[$("#quarter").value];
const tag = (q) => (q ? q.replace("Q", " Q") : "All dates");
let beforeSelection,
  current = 0,
  layout,
  edges,
  chosen = "",
  cam = { x: 0, y: 0, s: 1 },
  base = 1,
  lastFocus;
const pos = (x, y, r) => "left:" + x + "px;top:" + y + "px;--r:" + r + "deg";
function updateHash() {
  history.replaceState(
    null,
    "",
    "#" + [current, chosen, quarter() || "all"].join("/"),
  );
}
function selectTime(e, q) {
  if (!q) return e;
  if (e.roll) {
    const rs = e.roll.filter((r) => r[0] === q);
    return rs.length ? { ...e, roll: rs, refs: rs.map((r) => r[3]) } : null;
  }
  if (e.records) {
    const rs = e.records.filter((r) => Q(r[0]) <= Q(q)),
      sum = rs.reduce((s, r) => s + r[1], 0);
    return rs.length
      ? {
          ...e,
          records: rs,
          amount: sum,
          label: usd(sum),
          refs: rs.map((r) => r[3]),
        }
      : null;
  }
  if (e.kind === "gift" && Q(q) >= 8 && Q(q) < 10)
    return {
      ...e,
      label: "$20M",
      amount: 2e7,
      detail:
        "On February 12, 2026 Anthropic announced its first $20 million contribution for public education and policy work.",
      refs: [first],
    };
  if (e.kind === "grant" && Q(q) >= 3 && Q(q) < 7)
    return {
      ...e,
      label: "$2.95M",
      amount: 2948728,
      detail:
        "The fund reported $2,948,728 in 2024 general support. Annual total, Schedule I.",
      refs: tax.slice(0, 2),
    };
  if (e.group === 4 && q !== "2026Q3") return null;
  return Q(q) >= Q(e.date) ? e : null;
}
function active(e, id) {
  return e.a === id || e.b === id || e.id === id;
}
function weight(e) {
  return !e.amount
    ? 3
    : e.amount < 2500
      ? 3.5
      : e.amount < 60000
        ? 5
        : e.amount < 90000
          ? 6
          : e.amount < 1000000
            ? 7
            : e.amount < 20000000
              ? 9
              : 12;
}
function card(id, p) {
  const [name, info] = labels[id],
    photo = portraits[id],
    dual = edges.filter((e) => active(e, id)).length === 2;
  return (
    '<button class="card ' +
    (photo
      ? "photo"
      : id in labels && roll[name]
        ? "person"
        : ["anth", "ari", "cg", "pfa"].includes(id)
          ? "big"
          : stock[id] || "") +
    '" id="n-' +
    id +
    '" data-id="' +
    id +
    '" data-dual="' +
    dual +
    '" style="' +
    pos(p.x, p.y, p.r) +
    '"><i class="pin"></i>' +
    (photo ? '<img alt="" draggable="false" src="img/' + id + '.jpg">' : "") +
    "<strong>" +
    name +
    "</strong><small>" +
    info +
    "</small></button>"
  );
}
const spots = {
  dario: [85, 385, -5],
  anth: [390, 415, -2],
  pfa: [390, 105, 3],
  brad: [850, 145, -4],
  ari: [1320, 415, 2],
  cg: [1320, 110, -2],
  dustin: [1660, 160, 4],
  kd: [850, 410, 1],
  nav: [70, 670, -4],
  aq: [180, 1030, -2],
  fg: [290, 1370, 2],
  over: [590, 1670, -2],
  sec: [1000, 1670, 3],
  match: [1410, 1670, -3],
  mast: [590, 1990, 3],
  bill: [1000, 1990, -2],
  mike: [1410, 1990, 3],
  foster: [1800, 1900, -3],
  jensen: [2140, 1460, 4],
  nv: [1770, 1460, -2],
  staff: [2150, 1850, 3],
  ap: [750, 2410, 2],
  rp: [1270, 2410, -2],
  ted: [320, 2400, 4],
  john: [1680, 2390, -3],
  jobs: [-290, 640, 2],
  val: [-290, 2370, -3],
};
for (let i = 0; i < 15; i++)
  spots["l" + i] =
    i < 8
      ? [850, 610 + i * 116, i % 2 ? 1 : -1]
      : [1910, 425 + (i - 8) * 145, i % 2 ? -2 : 2];
for (const point of Object.values(spots)) if (point[1] >= 1460) point[1] += 360;
const routes = {
  "3-e9": [-290, 105],
  "3-e7": [505, 3020],
  "4-e3": [365, 1610],
  "4-e4": [650, 1610],
  "4-e5": [930, 1610],
  "4-e7": [480, 1710],
  "4-e8": [755, 1710],
  "4-e9": [1060, 1710],
  "2-e1": [415, 1820],
  "2-e4": [555, 1820],
  "2-e7": [710, 1820],
  "2-e2": [1170, 1820],
  "2-e5": [1300, 1820],
  "2-e8": [1440, 1820],
  "2-e9": [1550, 2160],
  "2-e11": [1540, 1930],
  "3-e0": [600, 2530],
  "3-e1": [820, 2530],
  "3-e2": [1070, 2530],
  "3-e4": [840, 2620],
  "3-e5": [1130, 2620],
};
const stock = {
  over: "doc",
  sec: "doc",
  match: "doc",
  kd: "firm",
  nav: "firm",
  aq: "firm",
  fg: "firm",
  ap: "pac",
  rp: "pac",
  jobs: "pac",
};
const zones = [
  ["The money", 390, -48, -2],
  ["The lobbyists", 1910, 315, 2],
  ["The chip bills", 240, 2030, -3],
  ["The campaigns", 260, 2510, 2],
];
const palette = {
  gift: ["Pledge", "#ffb33a"],
  grant: ["Payment", "#f4483b"],
  role: ["Role", "#fff1c8"],
  policy: ["Position", "#65cbff"],
  listing: ["Filing", "#68e2b9"],
  ads: ["Independent ad", "#e3a1ff"],
};
for (const kind of ["pac", "personal", "transfer", "fee"])
  palette[kind] = palette.grant;
palette.sponsor = palette.role;
const allEdges = order.flatMap((i) =>
  scenes[i].edges.map((e) => ({ ...e, group: i, id: i + "-" + e.id })),
);
function draw() {
  const q = quarter();
  edges = allEdges.map((e) => selectTime(e, q)).filter(Boolean);
  layout = {};
  for (const [id, [x, y, r]] of Object.entries(spots)) {
    if (edges.some((e) => active(e, id))) layout[id] = { x, y, r };
  }
  $("#time").textContent = tag(q);
  $("#quarter").style.setProperty(
    "--p",
    ($("#quarter").value / 12) * 100 + "%",
  );
  $("#all").style.visibility = q ? "visible" : "hidden";
  $("#quarter").setAttribute("aria-valuetext", tag(q));
  $("#pins").innerHTML =
    zones
      .map(
        ([name, x, y, r]) =>
          '<div class="zone" style="' + pos(x, y, r) + '">' + name + "</div>",
      )
      .join("") +
    Object.entries(layout)
      .map(([id, p]) => card(id, p))
      .join("");
  $("#key").innerHTML = Object.values(palette)
    .slice(0, 6)
    .map(
      ([name, c]) =>
        '<span><i style="background:' +
        c +
        ';height:4px"></i>' +
        name +
        "</span>",
    )
    .join("");
  wires();
}
function caption(e) {
  return {
    gift: e.label + " pledged",
    grant: e.label + " grants",
    fee: e.label + " fees",
    pac: e.label + " gift",
    personal: e.label + " gifts",
    transfer: e.label + " to PAC",
    ads: e.label + " ad supporting Foushee",
    listing: e.roll
      ? e.a === "ari"
        ? "ARI filing"
        : "Anthropic filing"
      : "Bill listed",
    policy: e.label,
    sponsor: e.label,
    role: e.label,
  }[e.kind];
}
function wires() {
  let paths = "",
    chips = "";
  const boxes = Object.entries(layout).map(([id, p]) => {
    const el = $("#n-" + id);
    return [p.x, p.y, el.offsetWidth / 2 + 6, el.offsetHeight / 2 + 8];
  });
  for (const e of edges) {
    const p = layout[e.a],
      b = layout[e.b],
      w = weight(e),
      c = palette[e.kind][1];
    const x = p.x,
      y = p.y,
      X = b.x,
      Y = b.y;
    const big = ["gift", "grant"].includes(e.kind);
    const text = caption(e);
    const width = big ? 244 : Math.ceil(text.length * 9.4 + 38),
      height = big ? 55 : 36;
    const options = [];
    const horizontal = Math.abs(X - x) > Math.abs(Y - y);
    const rollSide = e.roll
      ? e.a === "ari" && Number(e.b.slice(1)) < 8
        ? 1
        : -1
      : 0;
    for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9]) {
      for (const bend of [
        0, 45, -45, 90, -90, 145, -145, 220, -220, 310, -310, 400, -400, 520,
        -520,
      ]) {
        let u = x + (X - x) * t + (horizontal ? 0 : bend),
          v = y + (Y - y) * t + (horizontal ? bend : 0);
        if (rollSide) {
          u = X + rollSide * (242 + bend);
          v = Y + (t - 0.5) * 140;
        }
        const hits = boxes.filter(
          ([cx, cy, a, h]) =>
            Math.abs(u - cx) < a + width / 2 &&
            Math.abs(v - cy) < h + height / 2,
        ).length;
        options.push([
          hits * 10000 + Math.abs(bend) + Math.abs(0.5 - t) * 220,
          u,
          v,
        ]);
        if (!hits && !bend && t === 0.5) break;
      }
      if (!options[0][0]) break;
    }
    let [, u, v] = options.sort((a, b) => a[0] - b[0])[0];
    const route = routes[e.id];
    if (route) {
      const [ax, ay] = spots[e.a],
        [bx, by] = spots[e.b];
      u = route[0] + (x - ax + X - bx) / 2;
      v = route[1] + (y - ay + Y - by) / 2;
    }
    boxes.push([u, v, width / 2 + 4, height / 2 + 4]);
    const lane =
      e.kind === "policy" && e.a !== "nv"
        ? " L" +
          (e.a === "anth" ? 420 + (u - 415) * 0.25 : 1220 + (u - 1170) * 0.35) +
          " " +
          (y + 1050)
        : "";
    const sag = (ax, ay, bx, by) =>
      " Q" +
      (ax + bx) / 2 +
      " " +
      ((ay + by) / 2 + Math.min(22, Math.abs(bx - ax) * 0.07)) +
      " " +
      bx +
      " " +
      by;
    const d =
      "M" +
      x +
      " " +
      y +
      lane +
      (lane ? " L" + u + " " + v : sag(x, y, u, v)) +
      sag(u, v, X, Y);
    const path = (color, width, other = "") =>
      '<path d="' +
      d +
      '" stroke="' +
      color +
      '" stroke-width="' +
      width +
      '" ' +
      other +
      "/>";
    paths +=
      '<g data-id="' +
      e.id +
      '" class="wire k-' +
      e.kind +
      '">' +
      path("#1a0a0466", w + 3, 'transform="translate(4 9)"') +
      path("#40180d", w + 1) +
      path(c, w) +
      path(
        "#2a080045",
        w,
        'stroke-dasharray="1.6 4.4" style="stroke-linecap:butt"',
      ) +
      path(
        "#fff7bd70",
        w * 0.45,
        'stroke-dasharray="1 3" transform="translate(0 -0.8)"',
      ) +
      path("transparent", Math.max(20, w)) +
      "</g>";
    const arrow =
      Math.abs(X - u) > Math.abs(Y - v)
        ? X > u
          ? " →"
          : " ←"
        : Y > v
          ? " ↓"
          : " ↑";
    const title = nameOf(e.a) + " · " + text + " · " + nameOf(e.b);
    chips +=
      '<button class="thread ' +
      "k-" +
      e.kind +
      (big ? " large" : "") +
      '" data-id="' +
      e.id +
      '" title="' +
      title +
      '" aria-label="' +
      title +
      '" style="' +
      pos(u, v, 0) +
      ";--ink:" +
      c +
      '">' +
      (big ? "<b>" + e.label + "</b>" + text.slice(e.label.length) : text) +
      (e.amount && e.kind !== "ads" ? arrow : "") +
      "</button>";
  }
  $("#threads").innerHTML = paths;
  $$(".thread").forEach((el) => el.remove());
  $("#pins").insertAdjacentHTML("beforeend", chips);
  mark();
}
function mark() {
  const matches = edges.filter((e) => active(e, chosen)),
    lit = new Set(matches.flatMap((e) => [e.id, e.a, e.b]));
  $$("#world [data-id]").forEach((n) => {
    n.classList.toggle("dim", !!chosen && !lit.has(n.dataset.id));
    n.classList.toggle("lit", chosen === n.dataset.id);
    if (n.matches(".wire") && chosen && lit.has(n.dataset.id))
      n.parentElement.append(n);
  });
}
function camera(animate = false) {
  stage.scrollTop = stage.scrollLeft = 0;
  const timing = animate ? ".38s ease" : "0s";
  world.style.transition = "transform " + timing;
  stage.style.transition = `background-position ${timing}, background-size ${timing}`;
  stage.style.backgroundPosition = `${cam.x}px ${cam.y}px`;
  stage.style.backgroundSize = `${600 * cam.s}px auto`;
  world.style.transform =
    "translate(" + cam.x + "px," + cam.y + "px) scale(" + cam.s + ")";
}
function center(x, y, s, animate = true, side = false) {
  let w = stage.clientWidth,
    h = stage.clientHeight - 32;
  if (side) {
    if (mobile()) h = Math.max(100, h - panel.offsetHeight + 55);
    else w -= panel.offsetWidth;
  }
  cam = { x: w / 2 - x * s, y: h / 2 - y * s, s };
  camera(animate);
}
function fit() {
  base = Math.min(stage.clientWidth / 2840, (stage.clientHeight - 72) / 3320);
  center(935, 1500, base, false);
}
function home() {
  const s = Math.min(
    1.25,
    stage.clientWidth / (mobile() ? 575 : 1870),
    (stage.clientHeight - 60) / 835,
  );
  center(mobile() ? 262 : 865, 360, s, false);
}
function zoom(x, y, ratio) {
  const s = Math.min(3.2, Math.max(base * 0.75, cam.s * ratio));
  cam = {
    x: x - ((x - cam.x) * s) / cam.s,
    y: y - ((y - cam.y) * s) / cam.s,
    s,
  };
  camera();
}
function hide() {
  panel.hidden = true;
  chosen = "";
  mark();
  updateHash();
}
function change(i, id = "", resetTime = true) {
  pointers.clear();
  drag = null;
  panel.hidden = true;
  chosen = "";
  current = i;
  if (resetTime) $("#quarter").value = 12;
  draw();
  fit();
  home();
  updateHash();
  if (/^e\d+$/.test(id)) id = i + "-" + id;
  if (id && (Object.hasOwn(layout, id) || edges.some((e) => e.id === id)))
    openItem(id);
}
function via(u) {
  return new URL(u).hostname.replace("www.", "");
}
function sourceName(u) {
  if (u.endsWith(".fec"))
    return "FEC report " + u.split("/").pop() + " · download";
  if (u.endsWith(".zip"))
    return "IRS archive · " + u.split("/").pop() + " · large ZIP";
  if (u.includes("lda.gov"))
    return "Lobbying disclosure · " + u.split("/")[5].slice(0, 8);
  if (u.includes("govinfo"))
    return u.includes("6088")
      ? "Enrolled text · S. 6088"
      : "Introduced House bill";
  if (u === axios) return "Axios · September 8, 2026";
  if (u.includes("finance.yahoo")) return "Axios via Yahoo Finance";
  if (u === funds) return "Anthropic · July 21, 2026";
  if (u === first) return "Anthropic · February 12, 2026";
  return via(u);
}
function out(url, label = sourceName(url)) {
  return (
    '<a target="_blank" rel="noopener noreferrer" href="' +
    url +
    '">' +
    label +
    " ↗</a>"
  );
}
const jump = (i, id, txt) =>
  '<button class="link" data-jump="' + i + "/" + id + '">' + txt + "</button>";
function evidence(e) {
  const q = quarter();
  const intro =
    '<div class="eyebrow">' +
    types[e.kind][0] +
    " · " +
    (e.records || e.roll
      ? tag(q)
      : e.kind === "role"
        ? "Organization"
        : tag(
            e.amount === 2e7
              ? "2026Q1"
              : e.amount === 2948728
                ? "2024Q4"
                : e.date,
          )) +
    "</div>";
  const refs = e.records
    ? e.records.map((r) => [r[3], r[2]])
    : e.roll
      ? e.roll.map((r) => [r[3], r[0] + " · " + r[1] + " · filed " + r[2]])
      : e.refs.map((u) => [u, sourceName(u)]);
  return (
    intro +
    "<h2>" +
    nameOf(e.a) +
    (e.kind === "ads"
      ? " · Ad supporting "
      : e.kind === "role"
        ? " · "
        : " → ") +
    nameOf(e.b) +
    "</h2>" +
    (e.amount ? "<h3>" + usd(e.amount) + "</h3>" : "") +
    "<p>" +
    e.detail +
    "</p>" +
    (e.records
      ? "<p>Selected entries only. Dates, amounts and transaction IDs below. Files open as raw FEC data.</p>"
      : "") +
    "<h3>Original records</h3>" +
    refs
      .map(([u, t]) => '<div class="source">' + out(u, t) + "</div>")
      .join("") +
    jump(current, e.a, "Explore " + nameOf(e.a)) +
    jump(current, e.b, "Explore " + nameOf(e.b))
  );
}
function openItem(id) {
  const e = edges.find((r) => r.id === id),
    p = Object.hasOwn(layout, id) ? layout[id] : null;
  if (!e && !p) return;
  if (!chosen) beforeSelection = { ...cam };
  lastFocus = document.activeElement;
  chosen = id;
  mark();
  panel.hidden = false;
  panel.classList.remove("expanded");
  let content;
  if (e) content = evidence(e);
  else {
    content =
      (portraits[id]
        ? '<img class="mug" alt="" src="img/' + id + '.jpg">'
        : "") +
      '<div class="eyebrow">' +
      labels[id][1] +
      "</div><h2>" +
      nameOf(id) +
      "</h2>";
    if (["ap", "staff", "anth", "pfa"].includes(id))
      content +=
        '<button class="action" data-ledger="' +
        (id === "ap" ? "pac" : id === "staff" ? "staff" : "company") +
        '">Explore donations ↗</button>';
    if (id === "pfa")
      content +=
        "<p>Anthropic restricted its gifts to policy and education. Election filings do not identify those gifts as the source of any PAC receipt.</p>";
    if (id === "ari")
      content +=
        "<p>ARI and Public First Action are separate organizations. Their shared co-founder is Brad Carson.</p>";
    if (id === "brad")
      content +=
        "<p>Carson co-founded both groups. Only Public First Action was named in Anthropic’s donation announcements.</p>";
    if (["john", "ted"].includes(id))
      content +=
        "<p>Also named as an original co-sponsor on " +
        out(billURL("sec"), "H.R. 3447") +
        ". A contribution alone cannot explain a legislative decision.</p>";
    if (id === "val")
      content +=
        "<p>The independent ad buyer paid a vendor. The ARI PAC gifts went to Foushee for Congress.</p>";
    if (id === "staff" || id === "ap" || id === "rp")
      content +=
        "<p>Separate from corporate treasury funding. The examples below cover selected transactions only.</p>";
    content +=
      "<h3>On this board</h3>" +
      edges
        .filter((r) => active(r, id))
        .map((r) =>
          jump(
            current,
            r.id,
            "<strong>" +
              r.label +
              " · " +
              types[r.kind][0] +
              "</strong>" +
              nameOf(r.a) +
              " → " +
              nameOf(r.b),
          ),
        )
        .join("");
  }
  $("#reading").innerHTML = content;
  panel.scrollTop = 0;
  updateHash();
  const a = p || layout[e.a],
    b = p || layout[e.b];
  const chip = e && document.querySelector('.thread[data-id="' + e.id + '"]');
  const minX = Math.min(a.x, b.x, chip ? chip.offsetLeft : a.x),
    maxX = Math.max(a.x, b.x, chip ? chip.offsetLeft : a.x);
  const minY = Math.min(a.y, b.y, chip ? chip.offsetTop : a.y),
    maxY = Math.max(a.y, b.y, chip ? chip.offsetTop : a.y);
  center(
    (minX + maxX) / 2,
    (minY + maxY) / 2,
    Math.min(
      1,
      Math.max(95, stage.clientHeight - (mobile() ? panel.offsetHeight : 20)) /
        (maxY - minY + 290),
      (stage.clientWidth - (mobile() ? 0 : panel.offsetWidth)) /
        (maxX - minX + 255),
    ),
    true,
    true,
  );
  panel.querySelector(".close").focus({ preventScroll: true });
}
function modal(html) {
  $("#sheet").innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function about() {
  modal(
    "<h2>How to read the board</h2><p>Each thread represents one documented relationship. Select a label to open its record. Arrows point toward the recipient. Drag the cork to move around, or choose Fit all for the full map. Money labels show the recipient or the candidate supported by an independent ad. No inference of influence, corruption or coordination follows from overlap.</p><h3>Thread width · US dollars</h3>" +
      [
        [0, 2499],
        [2500, 59999],
        [60000, 89999],
        [90000, 999999],
        [1000000, 19999999],
        [20000000, 0],
      ]
        .map(
          ([a, b]) =>
            '<p><span style="display:inline-block;width:65px;background:#ed684a;height:' +
            weight({ amount: a || 1 }) +
            'px"></span> ' +
            usd(a) +
            (b ? " – " + usd(b) : " and up") +
            "</p>",
        )
        .join("") +
      "<p>Compare like categories only. Annual grants, commitments, quarterly lobbying income and selected campaign transactions cover different periods. Firm income includes other issues. Do not add it to client expenses.</p><h3>Scope · December 28, 2026</h3><p>Use the slider for a single quarter of lobbying reports, or cumulative selected transactions and public statements through a quarter. Annual grants appear at year end. Roles provide context from the period shown and do not indicate exact tenure. Firm income covers Q3 2026 only. Source links for IRS filings point to large annual archive bundles. The linked table identifies each line. The last lobbying reports examined cover September. Registrations and reports are identified separately. Campaign selections are examples across parties, not rankings or cycle totals. Bill sponsors are shown separately from recipients. No votes are inferred.</p><p>Research starting points by Kevin Bass: " +
      out(bass, "original post") +
      " · " +
      out(git, "lobbying roster") +
      " · " +
      out(
        moneyRepo +
          "three_of_533_members_have_four_kinds_of_money_and_lead_the_three_chip_bills",
        "political filings index",
      ) +
      ". Use Records for the underlying documents.</p><h3>Photo credits</h3><p>Photos framed with CSS. Originals retain their licenses.</p>" +
      Object.values({
        ...portraits,
        cork: [
          "Cork closeup",
          "",
          "Cork_closeup.jpg",
          "Buzzabuzza",
          "by-sa/3.0",
        ],
      })
        .map(
          ([name, , file, author, cc]) =>
            "<p>" +
            out("https://commons.wikimedia.org/wiki/File:" + file, name) +
            " · " +
            (author || "US House of Representatives") +
            " · " +
            (cc
              ? out(
                  "https://creativecommons.org/licenses/" + cc + "/",
                  "CC " + cc,
                )
              : "Public domain") +
            "</p>",
        )
        .join("") +
      "<p>Fonts · " +
      out("fonts/caveat.txt", "Caveat") +
      " and " +
      out("fonts/barlowcondensed.txt", "Barlow Condensed") +
      "</p>",
  );
}
function records() {
  modal(
    '<h2>Source register</h2><button class="action" data-ledger="pac">Donation records ↗</button><p>All dates. Select a row to see its context. Dollar amounts are reported under different rules. No grand total is implied.</p><button class="action" id="csv">Download board sources</button>' +
      order
        .map(
          (i) =>
            "<h3>" +
            scenes[i].tab +
            "</h3><table><thead><tr><th>Connection</th><th>Record</th><th>Sources</th></tr></thead><tbody>" +
            scenes[i].edges
              .map(
                (e) =>
                  "<tr><td>" +
                  jump(
                    i,
                    e.id,
                    nameOf(e.a) +
                      (e.kind === "ads" ? " · Ad supporting " : " → ") +
                      nameOf(e.b),
                  ) +
                  "</td><td>" +
                  types[e.kind][0] +
                  "<br>" +
                  (e.amount
                    ? usd(e.amount)
                    : e.roll
                      ? e.roll.length + " filings"
                      : tag(e.date)) +
                  "</td><td>" +
                  e.refs
                    .map((u, j) =>
                      out(
                        u,
                        e.roll
                          ? e.roll[j][0] + " " + e.roll[j][1]
                          : sourceName(u),
                      ),
                    )
                    .join(" ") +
                  "</td></tr>",
              )
              .join("") +
            "</tbody></table>",
        )
        .join(""),
  );
  $("#csv").onclick = () => {
    const rows = [
      [
        "Category",
        "From",
        "To or supported candidate",
        "Relationship",
        "Date or reporting period",
        "USD",
        "Details",
        "Source",
      ],
    ];
    for (const s of scenes)
      for (const e of s.edges) {
        const prefix = [s.tab, nameOf(e.a), nameOf(e.b), types[e.kind][0]];
        if (e.roll)
          for (const [q, type, date, u] of e.roll)
            rows.push([
              ...prefix,
              q,
              "",
              type + " filed " + date + ". " + e.detail,
              u,
            ]);
        else if (e.records)
          for (const [, n, t, u] of e.records)
            rows.push([...prefix, t.slice(0, 10), n, t + " " + e.detail, u]);
        else
          rows.push([
            ...prefix,
            e.date,
            e.amount || "",
            e.detail,
            e.refs.join(" "),
          ]);
      }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          rows
            .map((r) =>
              r
                .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
                .join(","),
            )
            .join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = "ai-lobbying-sources.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
function find() {
  modal(
    '<h2>Find a connection</h2><button class="link" data-ledger="pac">Search donation recipients ↗</button><input id="query" type="search" placeholder="Name, firm, bill or amount" aria-label="Search the board"><div id="results"></div>',
  );
  const el = $("#query");
  el.oninput = () => {
    const q = el.value.toLowerCase().trim();
    $("#results").innerHTML =
      order
        .map(
          (i) =>
            Object.keys(spots)
              .filter((id) => allEdges.find((e) => active(e, id))?.group === i)
              .filter((id) =>
                labels[id].slice(0, 2).join(" ").toLowerCase().includes(q),
              )
              .map((id) =>
                jump(
                  i,
                  id,
                  "<strong>" +
                    nameOf(id) +
                    "</strong>" +
                    scenes[i].tab +
                    " · " +
                    labels[id][1],
                ),
              )
              .join("") +
            (q
              ? scenes[i].edges
                  .filter(
                    (e) =>
                      e.amount &&
                      (e.label + " " + usd(e.amount)).toLowerCase().includes(q),
                  )
                  .map((e) =>
                    jump(
                      i,
                      e.id,
                      e.label + " · " + nameOf(e.a) + " → " + nameOf(e.b),
                    ),
                  )
                  .join("")
              : ""),
        )
        .join("") || "No matches";
  };
  el.oninput();
  el.focus();
}
$("#sources").onclick = records;
$("#about").onclick = about;
$("#find").onclick = find;
$("#fit").onclick = () => {
  hide();
  fit();
};
function filterTime() {
  hide();
  draw();
}
$("#quarter").oninput = filterTime;
$("#all").onclick = () => {
  $("#quarter").value = 12;
  filterTime();
};
$("#home").onclick = () => change(current, "", false);
$("#plus").onclick = () =>
  zoom(stage.clientWidth / 2, stage.clientHeight / 2, 1.3);
$("#minus").onclick = () =>
  zoom(stage.clientWidth / 2, stage.clientHeight / 2, 1 / 1.3);
function dismiss() {
  if (chosen && beforeSelection) {
    cam = beforeSelection;
    camera(true);
  }
  hide();
  if (lastFocus?.isConnected && !panel.contains(lastFocus))
    lastFocus.focus({ preventScroll: true });
}
panel.querySelector(".close").onclick = dismiss;
dialog.querySelector(".close").onclick = () => dialog.close();
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !dialog.open && !panel.hidden) dismiss();
});
document.addEventListener("click", (ev) => {
  const n = ev.target.closest("button,[data-id]");
  if (!n) return;
  const d = n.dataset;
  if (d.jump) {
    const [i, id] = d.jump.split("/");
    if (dialog.open) {
      dialog.close();
      change(+i, id);
    } else if (+i === current) openItem(id);
    else change(+i, id);
  } else if (d.id && (!ev.detail || !dragged)) openItem(d.id);
  else if (d.scene !== undefined) change(+d.scene);
  else if (d.info) about();
  else if (d.all) change(current);
});
let pointers = new Map(),
  dragged = false,
  drag,
  dist = 0;
stage.onpointerdown = (ev) => {
  if (ev.target.closest("#key,.tools,.giving") || ev.button !== 0) return;
  dragged = false;
  const el = ev.target.closest(".card"),
    id = el?.dataset.id;
  pointers.set(ev.pointerId, [ev.clientX, ev.clientY]);
  drag = {
    id,
    el,
    x: ev.clientX,
    y: ev.clientY,
    origin: { ...(id ? layout[id] : cam) },
  };
  if (pointers.size === 2) {
    dist = distance();
    dragged = true;
  }
};
function distance() {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
stage.onpointermove = (ev) => {
  if (!pointers.has(ev.pointerId)) return;
  pointers.set(ev.pointerId, [ev.clientX, ev.clientY]);
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()],
      r = stage.getBoundingClientRect(),
      d = distance();
    zoom(
      (a[0] + b[0]) / 2 - r.x,
      (a[1] + b[1]) / 2 - r.y,
      d / Math.max(1, dist),
    );
    dist = d;
    return;
  }
  if (!drag) return;
  const dx = ev.clientX - drag.x,
    dy = ev.clientY - drag.y;
  if (!dragged && Math.hypot(dx, dy) < 6) return;
  dragged = true;
  stage.setPointerCapture(ev.pointerId);
  if (drag.id) {
    const n = layout[drag.id];
    n.x = drag.origin.x + dx / cam.s;
    n.y = drag.origin.y + dy / cam.s;
    drag.el.style.cssText = pos(n.x, n.y, n.r);
    drag.el.classList.add("moving");
    wires();
  } else {
    cam.x = drag.origin.x + dx;
    cam.y = drag.origin.y + dy;
    camera();
  }
};
stage.onpointerup = stage.onpointercancel = (ev) => {
  pointers.delete(ev.pointerId);
  drag?.el?.classList.remove("moving");
  drag = null;
  if (chosen && !dragged && ev.target.matches("#threads,#stage,#world"))
    dismiss();
};
stage.onwheel = (ev) => {
  ev.preventDefault();
  const r = stage.getBoundingClientRect();
  zoom(ev.clientX - r.left, ev.clientY - r.top, Math.exp(-ev.deltaY * 0.0015));
};
stage.addEventListener("focusin", (ev) => {
  const id = ev.target.dataset.id;
  if (!id || !ev.target.matches(":focus-visible")) return;
  const b = ev.target.getBoundingClientRect(),
    r = stage.getBoundingClientRect();
  if (b.x < 0 || b.right > innerWidth || b.y < r.y || b.bottom > r.bottom) {
    const p = layout[id] || { x: ev.target.offsetLeft, y: ev.target.offsetTop };
    center(p.x, p.y, 1, false);
  }
});
window.addEventListener("pointerup", (e) => {
  if (pointers.has(e.pointerId)) {
    pointers.delete(e.pointerId);
    drag = null;
  }
});
let startY;
panel.ontouchstart = (e) => {
  startY = e.touches[0].clientY;
};
panel.ontouchend = (e) => {
  const dy = e.changedTouches[0].clientY - startY;
  if (dy < -38) panel.classList.add("expanded");
  if (dy > 65 && !panel.scrollTop) panel.classList.remove("expanded");
};
window.onresize = () => change(current, chosen, false);

function restore() {
  const [i, id, q] = location.hash.slice(1).split("/");
  $("#quarter").value = quarters.includes(q) ? Q(q) : 12;
  change(order.includes(+i) ? +i : 0, id, false);
}
window.onhashchange = restore;
document.fonts.ready.then(restore);
restore();
