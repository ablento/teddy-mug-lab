// Teddy Mug Lab: small touches shared by every page (2026-12-16, "make sure UX is very good").
// Everything here is an enhancement: pages work without it. Storage is per browser and wrapped in try/catch.
(() => {
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };

  // Light / dark switch in the header (default follows the system).
  const root = document.documentElement;
  const saved = store.get("theme");
  if (saved) root.dataset.theme = saved;
  const nav = document.querySelector(".top nav");
  if (nav) {
    const b = document.createElement("button");
    b.className = "theme";
    const dark = () => (root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
    const paint = () => { b.textContent = dark() ? "☀️" : "🌙"; b.setAttribute("aria-label", dark() ? "Switch to light mode" : "Switch to dark mode"); b.title = b.getAttribute("aria-label"); };
    b.onclick = () => { root.dataset.theme = dark() ? "light" : "dark"; store.set("theme", root.dataset.theme); paint(); };
    paint();
    nav.appendChild(b);
  }

  // Toast: short confirmations ("Copied!").
  window.toast = (msg) => {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 1600);
  };
  const copy = async (text, what = "Copied!") => {
    try { await navigator.clipboard.writeText(text); toast("📋 " + what); }
    catch { toast("Couldn't copy – select and copy by hand"); }
  };
  window.copyText = copy;

  // Copy button on every code example in the guides.
  document.querySelectorAll("pre.sql").forEach((pre) => {
    if (pre.closest(".play")) return;
    const b = document.createElement("button");
    b.className = "copy";
    b.type = "button";
    b.textContent = "Copy";
    b.setAttribute("aria-label", "Copy this SQL");
    b.onclick = () => copy(pre.innerText, "SQL copied");
    const wrap = document.createElement("div");
    wrap.className = "code-wrap";
    pre.replaceWith(wrap);
    wrap.append(pre, b);
  });

  // Quick checks: tap an answer to see if it's right, then the explanation opens.
  document.querySelectorAll(".callout.check").forEach((box) => {
    const list = box.querySelector(".options");
    const det = box.querySelector("details");
    if (!list || !det) return;
    const right = +list.dataset.answer;
    [...list.children].forEach((li, i) => {
      li.tabIndex = 0;
      li.setAttribute("role", "button");
      const pick = () => {
        if (box.classList.contains("answered")) return;
        box.classList.add("answered");
        li.classList.add(i === right ? "right" : "wrong");
        list.children[right].classList.add("right");
        det.open = true;
        det.querySelector("summary").textContent = i === right ? "🎉 Correct! Here's why" : "Not quite – here's why";
      };
      li.addEventListener("click", pick);
      li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
    const hint = document.createElement("p");
    hint.className = "tap";
    hint.textContent = "Tap an answer";
    list.before(hint);
  });

  // Guides: "On this page" menu from the h2 headings; CSS shows it beside the text on wide screens only.
  const art = document.querySelector("main.guide article");
  const heads = art ? [...art.querySelectorAll("h2")] : [];
  if (heads.length >= 3) {
    const toc = document.createElement("nav");
    toc.className = "toc";
    toc.setAttribute("aria-label", "On this page");
    toc.innerHTML = "<p>On this page</p><ol></ol>";
    heads.forEach((h, i) => {
      h.id = h.id || "s" + (i + 1) + "-" + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent.replace(/:.*/, "");
      const li = document.createElement("li");
      li.appendChild(a);
      toc.querySelector("ol").appendChild(li);
    });
    art.after(toc);
    const links = [...toc.querySelectorAll("a")];
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.hash === "#" + e.target.id));
    }), { rootMargin: "-20% 0px -70% 0px" });
    heads.forEach((h) => spy.observe(h));
  }

  // Progress: a guide you opened gets a ✓ on the guide list; finished challenges show on their cards.
  const guide = document.body.dataset.guide;
  if (guide) store.set("seen:" + guide, "1");
  document.querySelectorAll("a.ep[data-guide]").forEach((a) => {
    if (store.get("seen:" + a.dataset.guide)) a.classList.add("seen");
  });
  document.querySelectorAll(".challenge[data-id]").forEach((c) => {
    if (store.get("done:" + c.dataset.id)) c.classList.add("done");
  });
  const total = document.querySelectorAll("a.ep[data-guide]").length;
  const seen = document.querySelectorAll("a.ep.seen").length;
  const prog = document.querySelector(".progress");
  if (prog && total && seen) {  // hidden until the first guide is opened ("0 of 79" looked discouraging)
    prog.hidden = false;
    prog.querySelector("b").textContent = `${seen} of ${total}`;
    prog.querySelector(".bar i").style.width = `${Math.round((100 * seen) / total)}%`;
  }
})();
