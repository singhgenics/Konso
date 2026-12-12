/* Konso loyalty: shared helpers. Backend = Supabase Edge Function "api". */
const API = "https://ffglofzuhwahjmnfmnhw.supabase.co/functions/v1/api";
const JOIN_URL = "https://singhgenics.github.io/Konso/loyalty/";

async function api(action, data = {}, pin) {
  const headers = { "Content-Type": "application/json" };
  if (pin) headers["x-staff-pin"] = pin;
  let res;
  try {
    res = await fetch(API, { method: "POST", headers, body: JSON.stringify({ action, ...data }) });
  } catch (e) {
    throw Object.assign(new Error("No connection. Check the internet and try again."), { status: 0 });
  }
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(out.error || "Something went wrong."), { status: res.status, data: out });
  return out;
}

function qrSvg(text, cell = 4) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize: cell, margin: 0, scalable: true });
}

/* The stamp card. Built with DOM calls only (customer names are never parsed as HTML). */
function renderCard(el, { name, code, stamps, needed, reward }) {
  el.textContent = "";
  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const top = mk("div", "pass-top");
  const logo = mk("img", "pass-logo"); logo.src = "../assets/brand/konso-wordmark-gold-tight.svg"; logo.alt = "Konso";
  const cnt = mk("div", "pass-count");
  cnt.append(mk("span", "pass-count-l", "Stamps"), mk("b", "", stamps + " / " + needed));
  top.append(logo, cnt);
  const grid = mk("div", "pass-grid");
  for (let i = 0; i < needed; i++) grid.append(mk("i", i < stamps ? "on" : "", i < stamps ? "✓" : String(i + 1)));
  const ft = mk("div", "pass-foot");
  const left = mk("div");
  left.append(mk("span", "pass-count-l", "Cardholder"), mk("b", "", name));
  const right = mk("div", "pass-right");
  right.append(mk("span", "pass-count-l", stamps >= needed ? "Ready" : "At " + needed + " stamps"), mk("b", "", reward));
  ft.append(left, right);
  const qr = mk("div", "pass-qr"); qr.innerHTML = qrSvg(code, 4);
  el.append(top, grid, ft, qr);
}

const fmtDate = (iso) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
