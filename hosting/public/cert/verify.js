"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const MONTHS = "January February March April May June July August September October November December".split(" ");
  const date = s => { const [y, m, d] = s.split("-").map(Number); return d + " " + MONTHS[m - 1] + " " + y; };
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

  function card(kind, title, sub, build) {
    const c = el("div", "", "card " + kind), h = el("div", "", "head"), b = el("div", "", "body");
    h.append(el("h2", title)); if (sub) h.append(el("p", sub));
    build(b); c.append(h, b); $("result").replaceChildren(c);
  }
  function show(r) {
    if (r.result === "valid") card("valid", "Valid certificate", "Issued by WeSkill Training Institute", b => {
      const dl = el("dl"), add = (k, v, c) => { if (v) dl.append(el("dt", k), el("dd", v, c)); };
      add("Awarded to", r.name, "who"); add("Course", r.course); add("Held at", r.venue);
      add(r.from === r.to ? "Date" : "Dates", r.from === r.to ? date(r.from) : date(r.from) + " to " + date(r.to)); add("Certificate number", r.no);
      b.append(dl, el("p", "Compare these details with the certificate in front of you. If anything is different, it has been altered."));
    });
    else if (r.result === "withdrawn") card("withdrawn", "Not valid", "Certificate " + r.no + " was withdrawn", b => b.append(el("p", "WeSkill Training Institute no longer recognises this certificate. Contact us if you need to know more.")));
    else card("unknown", "Not found", "", b => b.append(el("p", "We could not find a certificate with these details in the WeSkill register."), el("p", "Check the number and the name for typing mistakes. If they are correct, contact us before you accept the certificate.")));
  }
  const fail = m => card("error", "Could not check", "", b => b.append(el("p", m)));
  async function ask(url, opt) {
    $("result").replaceChildren(el("p", "Checking..."));
    try {
      const res = await fetch(url, { cache: "no-store", ...opt }), r = await res.json();
      r.ok ? show(r) : fail(r.message); return r;
    } catch (e) { fail("The register cannot be reached. Check your internet connection and try again."); }
  }
  const openForm = () => { $("form").hidden = false; $("again").hidden = true; };
  $("again").onclick = () => { openForm(); $("result").replaceChildren(); $("no").focus(); };
  $("form").onsubmit = async e => {
    e.preventDefault(); const btn = $("form").querySelector("button"); btn.disabled = true;
    await ask("/api/certificate.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ no: $("no").value, name: $("name").value }) });
    btn.disabled = false; $("result").scrollIntoView({ block: "nearest" });
  };
  const code = new URLSearchParams(location.search).get("c");
  if (code) ask("/api/certificate.php?c=" + encodeURIComponent(code)).then(r => { r && r.result === "valid" ? $("again").hidden = false : openForm(); });
  else openForm();
})();
