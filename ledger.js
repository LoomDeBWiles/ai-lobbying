{
  const tabs = { pac: "AnthroPAC", staff: "Employees", company: "Company" };
  const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const money = (n) => dollars.format(n);
  const safe = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const date = (s) => s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6);
  const committeeURL = (c) =>
    "https://www.fec.gov/data/committee/" + c + "/?cycle=2026";
  const period = (s) =>
    s.slice(0, 4) + "Q" + Math.ceil(Number(s.slice(4, 6)) / 3);
  const party = (c) =>
    ({ DEM: "Democratic", REP: "Republican" })[giving.info[c][1]] ||
    "Other / unspecified";
  const entry = (d, n, u, t) =>
    '<div class="entry">' +
    date(d) +
    " · " +
    money(n) +
    out(u, safe(t)) +
    "</div>";
  function showLedger(tab) {
    const cutoff = quarter();
    const allowed = (d) => !cutoff || Q(period(d)) <= Q(cutoff);
    modal(
      '<div id="ledger"><div class="eyebrow">2025–26 cycle · ' +
        (cutoff ? "Through " + tag(cutoff) : "All available dates") +
        '</div><h2>Political giving</h2><div class="tabs">' +
        Object.entries(tabs)
          .map(
            ([k, v]) =>
              '<button aria-pressed="' +
              (k === tab) +
              '" data-ledger="' +
              k +
              '">' +
              v +
              "</button>",
          )
          .join("") +
        '</div><div id="book"></div></div>',
    );
    const book = $("#book");
    if (tab === "company") {
      const gifts = [
        ["20260212", first],
        ["20260721", funds],
      ].filter(([d]) => allowed(d));
      book.innerHTML =
        '<div class="amount">' +
        money(20000000 * gifts.length) +
        "</div><h3>Public First Action</h3><p>Anthropic says these gifts were restricted to public education and policy work and could not fund candidate elections. This list covers its two public announcements. It is not a complete register of corporate giving.</p>" +
        gifts
          .map(([d, u]) => entry(d, 20000000, u, "Anthropic announcement"))
          .join("") +
        (allowed("20260921")
          ? "<h3>Unresolved receipt · excluded from totals</h3><p>Jim Risch’s Senate committee listed $2,500 from “Anthropic PBC” on September 21. AnthroPAC also reported $2,500 checks to the same committee. These entries may describe the same money. The records do not establish an additional corporate gift.</p>" +
            out(fec(2027653), "FEC 2027653 · A450E959657954E94A0F") +
            " · " +
            out(fec(2013792), "August PAC report") +
            " · " +
            out(fec(2031402), "September PAC report")
          : "");
      return;
    }
    const pac = tab === "pac";
    const rows = giving[tab].filter((r) => allowed(r[1]));
    const note = pac
      ? "AnthroPAC is a separate federal PAC. All line 23 contributions from April 3 through November 23, 2026, including voids and replacements. Recipients include campaigns, PACs and joint fundraisers. " +
        out(committeeURL("C00946111"), "FEC summary")
      : "Federal receipts listing Anthropic as employer, including gifts to AnthroPAC. Employment is self-reported. Federal data is incomplete and mostly in whole dollars. Do not add these gifts to PAC spending. " +
        out(
          "https://www.fec.gov/campaign-finance-data/contributions-individuals-file-description/",
          "FEC methodology",
        );
    book.innerHTML =
      '<div id="sum"></div><p class="noteText">' +
      note +
      '</p><div class="filters"><input type="search" id="recipient" aria-label="Search recipients" placeholder="Candidate, committee or FEC ID"><select id="affiliation" aria-label="Committee party"><option value="">All parties</option><option value="Democratic">Democratic</option><option value="Republican">Republican</option><option value="Other / unspecified">Other / unspecified</option></select></div><div class="meta"><span id="counts"></span><button class="export">Download CSV</button></div><details><summary>Coverage and sources</summary><p class="noteText">Party is the recipient committee’s FEC affiliation. Unspecified committees can support candidates from either party. The board strings show selected examples. The quarter slider applies to transaction dates. State and local records are outside this dataset.</p>' +
      (pac
        ? "<p>Eight Form 3X reports, including periods with no contributions. Totals below cover full reports.</p>" +
          giving.reports
            .map(([f, start, end, n]) => entry(end, n, fec(f), "Report " + f))
            .join("")
        : '<p class="noteText">' +
          safe(giving.method) +
          "</p>" +
          out(
            "https://www.fec.gov/files/bulk-downloads/2026/indiv26.zip",
            "FEC individual contributions · large ZIP",
          )) +
      '</details><div id="recipients"></div>';
    const search = $("#recipient"),
      select = $("#affiliation");
    function render() {
      const q = search.value.trim().toUpperCase();
      const matches = rows.filter(([c]) =>
        [c, ...giving.info[c]].join(" ").toUpperCase().includes(q),
      );
      for (const option of select.options) {
        if (!option.value) continue;
        const subtotal = matches.reduce(
          (n, [c, , v]) => (party(c) === option.value ? n + v : n),
          0,
        );
        option.textContent = option.value + " · " + money(subtotal);
      }
      const found = matches.filter(
        ([c]) => !select.value || party(c) === select.value,
      );
      const groups = new Map();
      let total = 0;
      for (const r of found) {
        const c = r[0];
        if (!groups.has(c)) groups.set(c, { id: c, value: 0, items: [] });
        const g = groups.get(c);
        g.value += r[2];
        total += r[2];
        g.items.push(r);
      }
      const sorted = [...groups.values()].sort((a, b) => b.value - a.value);
      $("#sum").innerHTML =
        '<div class="amount">' +
        (pac ? money(total) : "≈ " + money(Math.round(total))) +
        "</div>" +
        (pac
          ? "Net PAC contributions"
          : "Itemized personal gifts · reported employer");
      $("#counts").textContent =
        groups.size + " committees · " + found.length + " entries";
      $("#recipients").innerHTML =
        sorted
          .map(({ id, value, items }) => {
            const [name, code, candidate, type] = giving.info[id];
            return (
              "<details><summary><span>" +
              safe(name) +
              "<small>" +
              safe([candidate, type, party(id)].filter(Boolean).join(" · ")) +
              '</small><i class="bar" style="width:' +
              Math.max(0, (value / Math.max(1, sorted[0].value)) * 100) +
              '%"></i></span><b>' +
              money(value) +
              "</b></summary>" +
              out(committeeURL(id), id + " · FEC profile") +
              items
                .map(
                  ([, d, n, f, t, detail]) =>
                    entry(d, n, fec(f), f + " · " + t) +
                    (detail ? "<small>" + safe(detail) + "</small>" : ""),
                )
                .join("") +
              "</details>"
            );
          })
          .join("") ||
        "<p>No entries match these filters. Try Show all on the timeline.</p>";
      $(".export").onclick = () => {
        const lines = [
          [
            "Committee ID",
            "Recipient",
            "Party code",
            "Date",
            "USD",
            "Report",
            "Transaction",
            "Source",
          ],
          ...found.map(([c, d, n, f, t]) => [
            c,
            giving.info[c][0],
            giving.info[c][1],
            date(d),
            n,
            f,
            t,
            fec(f),
          ]),
        ];
        const csv = lines
          .map((r) =>
            r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
          )
          .join("\r\n");
        const link = document.createElement("a");
        link.download = tab + "-giving.csv";
        link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      };
    }
    search.oninput = select.onchange = render;
    render();
  }
  document.addEventListener("click", (ev) => {
    const tab = ev.target.closest("[data-ledger]")?.dataset.ledger;
    if (tab) showLedger(tab);
  });
  const requested = new URLSearchParams(location.search).get("giving");
  if (Object.hasOwn(tabs, requested)) showLedger(requested);
}
