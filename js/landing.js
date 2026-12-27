/* Fills the landing page from results/results.js, which "npm run verify" writes. */
{
  const data = window.STQA_RESULTS;
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    node.textContent = text || "";
    if (className) {
      node.className = className;
    }
    return node;
  };
  const row = cells => {
    const tr = document.createElement("tr");
    tr.append(...cells);
    return tr;
  };
  const table = (id, headings, rows) => {
    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");
    thead.append(row(headings.map(text => el("th", text))));
    tbody.append(...rows);
    document.getElementById(id).append(thead, tbody);
  };
  const passed = suite => suite.total - suite.failed.length;
  const scoreCell = suite =>
    el("td", `${passed(suite)} of ${suite.total} passed`, suite.failed.length ? "fail" : "pass");

  document.querySelectorAll("[data-score]").forEach(node => {
    const { unit, browser } = data[node.dataset.score];
    const failed = unit.failed.length + browser.failed.length;
    const total = unit.total + browser.total;
    node.textContent = failed ? `${failed} of ${total} tests fail` : `All ${total} tests pass`;
  });

  table("totals", ["Test suite", "Project", "With Bugs"], [
    row([el("td", "Unit tests (Jest)"), scoreCell(data.project.unit), scoreCell(data["with-bugs"].unit)]),
    row([el("td", "Browser tests (Chromium)"), scoreCell(data.project.browser), scoreCell(data["with-bugs"].browser)])
  ]);

  data.bugs.forEach(bug => {
    const article = el("article", "", "bug");
    const words = document.createElement("div");
    const line = (label, text, isCode) => {
      const p = el("p", `${label}: `);
      p.append(el(isCode ? "code" : "span", text));
      return p;
    };
    words.append(
      el("h3", `${bug.id}: ${bug.title}`),
      line("Try it", bug.steps),
      line("Expected", bug.expected),
      line("Actual", bug.actual),
      line("Wrong code", bug.wrong, true),
      line("Correct code", bug.right, true),
      line("Found by", bug.technique)
    );
    const image = new Image();
    image.src = bug.screenshot;
    image.alt = `${bug.id} in the With Bugs version`;
    image.loading = "lazy";
    article.append(words, image);
    document.getElementById("bugs").append(article);
  });

  const statusCell = item => {
    const td = el("td", "", item.status === "PASS" ? "pass" : "fail");
    const link = el("a", item.status);
    link.href = item.screenshot;
    td.append(link);
    return td;
  };
  table("cases", ["ID", "Test case", "Expected", "Project", "With Bugs"], data.cases.map(item =>
    row([el("td", item.id), el("td", item.requirement), el("td", item.expected), statusCell(item.project), statusCell(item["with-bugs"])])
  ));
}
