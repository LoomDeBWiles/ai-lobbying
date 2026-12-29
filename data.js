const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const bass = "https://x.com/kevinnbass/status/2137315930795565443";
const git =
  "https://github.com/kevinnbass/anthropic-outside-lobbying-firms/tree/main/eight_lobbyists_for_ai_rules_then_anthropics_too";
const moneyRepo =
  "https://github.com/kevinnbass/ai-safety-nonprofits-funding-record/tree/main/figures/";
const funds = "https://www.anthropic.com/news/donation-public-first-action",
  first = "https://www.anthropic.com/news/donate-public-first-action";
const lda = (id) => "https://lda.gov/filings/public/filing/" + id + "/print/";
const gov = (id) =>
  "https://www.govinfo.gov/content/pkg/BILLS-119" +
  id +
  "/pdf/BILLS-119" +
  id +
  ".pdf";
const fec = (n) => "https://docquery.fec.gov/dcdev/posted/" + n + ".fec";
const ariURL =
    "https://ari.us/senate-passes-landmark-ai-chip-security-measures/",
  axios = "https://www.axios.com/2026/09/08/anthropic-breaks-tech-group-chips";
const tax = [
  moneyRepo +
    "brad_carson_no_money_from_the_tech_sector/tables/the_returns.tsv",
  "https://apps.irs.gov/pub/epostcard/990/xml/2025/2025_TEOS_XML_11D.zip",
  "https://apps.irs.gov/pub/epostcard/990/xml/2026/2026_TEOS_XML_11A.zip",
];
const portraits = {
  brad: [
    "Brad Carson",
    "Former congressman",
    "Brad_carson23.jpg",
    "Monica A. King, US Department of Defense",
  ],
  dario: [
    "Dario Amodei",
    "CEO · Anthropic",
    "Dario_Amodei_at_TechCrunch_Disrupt_2023_01_(cropped).jpg",
    "TechCrunch",
    "by/2.0",
  ],
  dustin: [
    "Dustin Moskovitz",
    "Fund director",
    "Dustin_Moskovitz_Headshot.jpg",
    "Dustin Moskovitz",
    "by-sa/3.0",
  ],
  jensen: [
    "Jensen Huang",
    "CEO · Nvidia",
    "Jensen_Huang_Stanford_2026-04-30_010_(cropped).jpg",
    "Anderseidesvik",
    "by-sa/4.0",
  ],
  mast: ["Brian Mast", "R · Florida", "Rep-Brian-Mast-119th-Congress.jpg"],
  bill: [
    "Bill Huizenga",
    "R · Michigan",
    "Rep._Bill_Huizenga_-_118th_Congress_(portrait_crop).jpg",
  ],
  mike: [
    "Michael Baumgartner",
    "R · Washington",
    "Baumgartner_Michael_119th_Congress_(cropped).jpg",
    "Ike Hayman, House Creative Services",
  ],
  foster: ["Bill Foster", "D · Illinois", "Bill_Foster_119th_Congress.jpg"],
  john: [
    "John Moolenaar",
    "R · Michigan",
    "John_Moolenaar_portrait_(118th_Congress).jpg",
  ],
  ted: [
    "Ted Lieu",
    "D · California",
    "Congressman_Ted_Lieu_official_portrait.jpg",
  ],
  val: [
    "Valerie Foushee",
    "D · North Carolina",
    "Valerie_Foushee_118th_Congress_3.jpg",
  ],
};
const labels = {
  ...portraits,
  anth: ["Anthropic", "AI company"],
  ari: ["Americans for Responsible Innovation", "Advocacy group · ARI"],
  pfa: ["Public First Action", "Nonprofit"],
  cg: [
    "Coefficient Giving Action Fund",
    "Formerly Open Philanthropy Action Fund",
  ],
  kd: ["Kountoupes Denham Carr & Reid", "Lobbying firm"],
  nav: ["Navigators Global", "Lobbying firm"],
  sec: ["Chip Security", "H.R. 3447"],
  over: ["AI OVERWATCH", "H.R. 6875"],
  match: ["MATCH", "H.R. 8170"],
  nv: ["NVIDIA", "Chip designer"],
  ap: ["AnthroPAC", "C00946111"],
  rp: ["ARI PAC", "C00893883"],
  jobs: ["Jobs and Democracy PAC", "C00928374"],
  staff: ["Individual donors", "Employer · Anthropic"],
  aq: ["Aquia Group", "Lobbying firm"],
  fg: ["Fierce Government Relations", "Lobbying firm"],
};
const quarters = Array.from(
  { length: 12 },
  (_, i) => 2024 + Math.floor(i / 4) + "Q" + ((i % 4) + 1),
);
const Q = (s) => quarters.indexOf(s),
  usd = (n) => "$" + n.toLocaleString("en-US");
const scenes = ["Funding", "Lobbyists", "Chip bills", "Campaigns", "Firms"].map(
  (tab) => ({ tab, edges: [] }),
);
let scene;
function edge(a, b, kind, label, date, detail, refs, amount = 0, offset = 0) {
  const e = {
    a,
    b,
    kind,
    label,
    date,
    detail,
    refs: [refs].flat(),
    amount,
    offset,
    id: "e" + scene.edges.length,
  };
  scene.edges.push(e);
  return e;
}
scene = scenes[0];
edge(
  "anth",
  "pfa",
  "gift",
  "$40M",
  "2026Q3",
  "Anthropic announced $20 million on February 12 and another $20 million on July 21. It says both gifts were restricted to public education and policy work and could not be used to influence candidate elections. This is the announced total, not a transfer to ARI or to candidates.",
  [funds, first],
  40000000,
);
edge(
  "brad",
  "pfa",
  "role",
  "Co-founder",
  "2025Q4",
  "Brad Carson co-founded Public First Action. It is a separate organization from ARI.",
  "https://rollcall.com/2026/01/21/brad-carsons-latest-role-puts-him-in-the-fight-over-ai",
);
edge(
  "brad",
  "ari",
  "role",
  "President",
  "2024Q1",
  "Carson is co-founder and president of Americans for Responsible Innovation.",
  "https://ari.us/team/brad-carson/",
);
edge(
  "cg",
  "ari",
  "grant",
  "$12.73M",
  "2025Q4",
  "Form 990, Schedule I. In 2024 the fund reported $2,948,728. In 2025 it reported $51,272 and $9,283,100 in general support plus $446,500 in policy advocacy. Total $12,729,600. Recipient EIN 93-3244564. IRS returns 202513209349301211 and 202623209349325787.",
  tax,
  12729600,
);
edge(
  "dario",
  "anth",
  "role",
  "CEO",
  "2024Q1",
  "Dario Amodei is Anthropic’s CEO. The announcement attributes the gifts to the company.",
  "https://www.darioamodei.com/",
);
edge(
  "dustin",
  "cg",
  "role",
  "Director",
  "2024Q4",
  "The fund’s 2024 and 2025 returns list Moskovitz as a director. The grants are reported by the fund.",
  tax,
);
const roster = [
  "Adam Hechavarria",
  "Lisa Kountoupes",
  "David Peluso",
  "MJ Kenny",
  "Leslie Zelenko",
  "Ryan Berger",
  "Andy Keiser",
  "Sarah Rogers",
  "Clayton Hayes",
  "Denise Northrup",
  "Philmore Anderson",
  "Rick Dearborn",
  "Zachary Ostro",
  "Jonathan Hale",
  "Narda Jones",
];
scene = scenes[1];
roster.forEach((name, i) => {
  const id = "l" + i,
    r = roll[name];
  labels[id] = [name, r.firm];

  for (const org of ["ari", "anth"]) {
    const list = Object.entries(r[org]);
    if (!list.length) continue;
    const e = edge(
      org,
      id,
      "listing",
      "Listed",
      list[0][0],
      r.firm +
        " listed " +
        name +
        " for " +
        labels[org][0] +
        ". " +
        (i === 0 && org === "anth"
          ? "Registration only. No quarterly activity report in this comparison. "
          : "") +
        (i === 9
          ? "Earlier filings say Denise Mousouris. Bass groups these with Denise Northrup. "
          : "") +
        "The filing identifies a representative. It does not disclose pay to the individual.",
      list.flatMap(([, a]) => a.map((x) => lda(x[0]))),
    );
    e.roll = list.flatMap(([q, a]) => a.map((x) => [q, x[1], x[2], lda(x[0])]));
  }
});
const measures = [
  [
    "over",
    "mast",
    "2025Q4",
    "December 18, 2025",
    "§2 requires licenses for specified chip transfers linked to countries of concern and at least 15 days’ notice to congressional committees before approval of covered-chip licenses.",
  ],
  [
    "sec",
    "bill",
    "2025Q2",
    "May 15, 2025",
    "§4 directs Commerce to require feasible safeguards against diversion for covered chips transferred abroad within one year of enactment. It does not direct a kill switch or hardware change for location checks.",
  ],
  [
    "match",
    "mike",
    "2026Q2",
    "April 2, 2026",
    "§3 directs Commerce to issue equipment controls within 150 days and calls for alignment with allied suppliers. It can extend US restrictions to specified foreign equipment.",
  ],
];
const billURL = (id) => gov("hr" + labels[id][1].slice(5) + "ih");
scene = scenes[2];
for (const [id, rep, q, date, desc] of measures) {
  edge(
    rep,
    id,
    "sponsor",
    "Sponsor",
    q,
    labels[rep][0] +
      " introduced " +
      labels[id][1] +
      " on " +
      date +
      ". The enrolled package S. 6088 includes related provisions. " +
      desc,
    [billURL(id), gov("s6088enr")],
  );
  edge(
    "anth",
    id,
    "policy",
    "Backed",
    "2026Q3",
    "On September 8 Axios reported that Anthropic supported all three measures and left ITI over its opposition. The company’s Q3 disclosure names this bill. Support for every final clause is unknown.",
    [
      axios,
      "https://finance.yahoo.com/technology/ai/articles/anthropic-breaks-major-tech-group-183505062.html",
      lda("d0b9f104-2212-4fcc-8304-5c978c366768"),
    ],
  );
  edge(
    "ari",
    id,
    "policy",
    "Endorsed",
    "2026Q4",
    "ARI endorsed this measure and urged passage of the package. This marks the December announcement, not necessarily its first support.",
    ariURL,
  );
}
edge(
  "foster",
  "sec",
  "sponsor",
  "Co-sponsor",
  "2025Q2",
  "Bill Foster joined the House bill at introduction. The enrolled version includes related provisions.",
  billURL("sec"),
  0,
  100,
);
edge(
  "jensen",
  "nv",
  "role",
  "CEO",
  "2024Q1",
  "Huang spoke for Nvidia about proposed export controls.",
  "https://nvidianews.nvidia.com/bios/jensen-huang",
);
edge(
  "nv",
  "sec",
  "policy",
  "Testimony",
  "2026Q4",
  "On December 1, Huang expressed support for parts of Chip Security and OVERWATCH while raising concerns. He cited Nvidia’s Fleet Intelligence software. His position on the final mandate is unclear. See pp. 84–85.",
  [
    "https://democrats-foreignaffairs.house.gov/wp-content/uploads/2026/12/HFAC-SCC-HUANG-TI-TRANSCRIPT_Redacted.pdf_6029.pdf#page=85",
    "https://blogs.nvidia.com/blog/optional-data-center-fleet-management-software/",
  ],
  0,
  72,
);
scene = scenes[3];
function gift(a, b, kind, records, desc, offset = 0) {
  const n = records.reduce((s, r) => s + r[1], 0);
  const q = (r) => r[0].slice(0, 4) + "Q" + Math.ceil(+r[0].slice(5, 7) / 3);
  const e = edge(
    a,
    b,
    kind,
    usd(n),
    q(records[0]),
    desc,
    records.map((r) => fec(r[2])),
    n,
    offset,
  );
  e.records = records.map((r) => [
    q(r),
    r[1],
    r[0] + " · " + usd(r[1]) + " · " + r[3],
    fec(r[2]),
  ]);
}
gift(
  "ap",
  "mast",
  "pac",
  [["2026-07-07", 2500, 2007147, "22785513"]],
  "Mast for Congress.",
);
gift(
  "ap",
  "bill",
  "pac",
  [
    ["2026-06-29", 2500, 1999114, "22735685"],
    ["2026-09-30", 1000, 2031402, "23350796"],
  ],
  "Huizenga for Congress.",
);
gift(
  "ap",
  "mike",
  "pac",
  [["2026-09-30", 1500, 2031402, "23350807"]],
  "Vote Baumgartner for Congress.",
  -33,
);
gift(
  "ap",
  "ted",
  "pac",
  [["2026-09-25", 3500, 2031402, "23345092"]],
  "Ted Lieu for Congress.",
  145,
);
gift(
  "rp",
  "mast",
  "pac",
  [["2025-06-23", 2500, 1908215, "SB23.4192"]],
  "Mast for Congress.",
);
gift(
  "rp",
  "bill",
  "pac",
  [
    ["2026-06-09", 2000, 1994590, "SB23.4641"],
    ["2026-09-01", 2000, 2024915, "SB23.4707"],
  ],
  "Huizenga for Congress.",
);
gift(
  "rp",
  "john",
  "pac",
  [["2026-06-02", 2500, 1982202, "SB23.4591"]],
  "Moolenaar Victory Fund, a joint fundraising committee. This is not a direct campaign receipt.",
);
gift(
  "rp",
  "val",
  "pac",
  [
    ["2026-07-07", 1000, 2024915, "SB23.4677"],
    ["2026-09-15", 1000, 2024915, "SB23.4716"],
  ],
  "Foushee for Congress.",
  -13,
);
gift(
  "staff",
  "foster",
  "personal",
  [
    ["2026-03-12", 3500, 1966195, "28090274"],
    ["2026-03-12", 3500, 1966195, "28090275"],
  ],
  "Bill Foster for Congress reported two individual receipts listing Anthropic PBC as employer. These March 12 entries are personal gifts, not corporate funding.",
);
gift(
  "pfa",
  "jobs",
  "transfer",
  [
    ["2026-02-17", 650000, 2020738, "SA17.4153"],
    ["2026-02-23", 1500000, 2020738, "SA17.4157"],
    ["2026-02-24", 500000, 2020738, "SA17.4158"],
  ],
  "The PAC reported three February receipts from Public First Action. Their underlying source is unknown. No link to Anthropic’s restricted donations is established.",
);
gift(
  "jobs",
  "val",
  "ads",
  [["2026-02-20", 261880.29, 2020738, "SE.4112"]],
  "One independent TV ad buy supporting Foushee. The payee was Bryson Gillette, LLC. The candidate received none of this payment.",
);
scene = scenes[4];
for (const [a, b, n, u, txt] of [
  [
    "ari",
    "kd",
    90000,
    "c86e7052-21aa-441a-9f1c-5701353eccfe",
    "Filed Oct 15 at 12:37:24.",
  ],
  [
    "anth",
    "kd",
    60000,
    "53c96e3d-6604-4e42-91bb-12f51686106c",
    "Filed Oct 15 at 12:40:29.",
  ],
  [
    "anth",
    "aq",
    60000,
    "7c921e66-2c9a-4838-afc6-82fc4633c673",
    "All three bills listed.",
  ],
  [
    "anth",
    "fg",
    90000,
    "2cc797fa-e091-4272-96a3-bc0f11dc1c3e",
    "All three bills listed.",
  ],
  [
    "anth",
    "nav",
    60000,
    "7b077098-cf19-45e1-a46c-f609c31f41de",
    "Export controls in the defense bill are mentioned without naming these three measures.",
  ],
]) {
  edge(
    a,
    b,
    "fee",
    usd(n),
    "2026Q3",
    txt +
      " This is the firm’s reported lobbying income for this client across all issues in Q3 2026. " +
      (b === "kd"
        ? "MJ Kenny, David Peluso and Leslie Zelenko appear on both Kountoupes reports. Neither identifies these three bills."
        : ""),
    lda(u),
    n,
  );
  if (["aq", "fg"].includes(b))
    for (const [id] of measures)
      edge(
        b,
        id,
        "listing",
        "Listed",
        "2026Q3",
        "The firm named this bill in its Q3 report for Anthropic. The report does not allocate fees by bill or specify a position.",
        lda(u),
      );
}
const types = {
  gift: ["Commitment", "#c32818"],
  grant: ["Grant", "#c32818"],
  role: ["Role", "#ffe8ae"],
  fee: ["Lobbying income", "#cf261b"],
  policy: ["Public position", "#81d0dc"],
  sponsor: ["Sponsorship", "#ffe6a9"],
  listing: ["Disclosure", "#93d3dc"],
  pac: ["PAC gift", "#e53922"],
  personal: ["Individual", "#ffbd4f"],
  transfer: ["PAC receipt", "#e33920"],
  ads: ["Independent ad", "#89d1dd"],
};
