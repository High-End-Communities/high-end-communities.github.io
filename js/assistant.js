/* High End Communities, AI helper (loads after ui.js). It never opens or speaks by itself:
   buyers open it from the menu or the small link under the search box; sellers use one extra button in Quick fill.
   The AI runs in the Supabase Edge Function "assistant"; no AI key is in the site. */
const ASSIST_ON = false;   // switched on once the "assistant" function is deployed with its key
const ASSIST_URL = (typeof SUPABASE_URL === "string" ? SUPABASE_URL : "") + "/functions/v1/assistant";

function assistTxt(){
  const l = window.HE_LANG;
  if (l === "ar") return { open:"اسأل المساعد", link:"مش عارف تدور على إيه؟ اسأل المساعد", title:"مساعد High End",
    lead:"قولّي بتدور على إيه، وأنا أطلّعلك الإعلانات اللي تناسبك.", ph:"مثلاً: هارلي بعد 2018 تحت مليون ونص", ask:"اسأل", wait:"بدوّر…",
    none:"ملقتش إعلانات مناسبة دلوقتي.", note:"الإجابة من الذكاء الاصطناعي وممكن تغلط، راجع الإعلان نفسه.", err:"المساعد مش متاح دلوقتي، جرّب تاني بعد شوية.", busy:"أسئلة كتير في وقت قصير، استنى دقايق وجرّب تاني.",
    sell:"اكتبه بالذكاء الاصطناعي", selling:"بيكتب…", sold:n=>`المساعد ملا ${n} خانة. راجع كل حاجة قبل ما تنشر.`, first:"اكتب كلمتين عن اللي بتبيعه الأول.", close:"إغلاق" };
  if (l === "fr") return { open:"Demander à l'assistant", link:"Vous ne savez pas quoi chercher ? Demandez à l'assistant", title:"Assistant High End",
    lead:"Dites-moi ce que vous cherchez, je vous montre les annonces qui correspondent.", ph:"ex. Harley après 2018 sous 1,5 M", ask:"Demander", wait:"Je cherche…",
    none:"Aucune annonce ne correspond pour l'instant.", note:"Réponse générée par IA, elle peut se tromper : vérifiez l'annonce.", err:"L'assistant n'est pas disponible. Réessayez plus tard.", busy:"Trop de questions en peu de temps. Réessayez dans quelques minutes.",
    sell:"Rédiger avec l'IA", selling:"Rédaction…", sold:n=>`L'assistant a rempli ${n} champs. Vérifiez tout avant de publier.`, first:"Écrivez d'abord quelques mots sur ce que vous vendez.", close:"Fermer" };
  return { open:"Ask the assistant", link:"Not sure what to search? Ask the assistant", title:"High End assistant",
    lead:"Tell me what you are looking for and I will show you the listings that fit.", ph:"e.g. Harley after 2018 under 1.5M EGP", ask:"Ask", wait:"Looking…",
    none:"No listing fits right now.", note:"AI answer, it can be wrong: check the listing itself.", err:"The assistant is not available right now. Try again later.", busy:"Too many questions in a short time. Try again in a few minutes.",
    sell:"Write it with AI", selling:"Writing…", sold:n=>`The assistant filled ${n} fields. Check everything before you publish.`, first:"Write a few words about what you are selling first.", close:"Close" };
}

async function assistCall(body){
  const r = await fetch(ASSIST_URL, { method:"POST", headers:{ "content-type":"application/json", apikey: SUPABASE_ANON_KEY }, body: JSON.stringify({ ...body, lang: window.HE_LANG || "en" }) });
  if (r.status === 429) throw new Error("busy");
  if (!r.ok) throw new Error("failed");
  return r.json();
}

/* ---------- Buyer: a sheet that opens only when tapped ---------- */
function openAssistant(){
  if (!ASSIST_ON) return;
  const t = assistTxt(); document.getElementById("assistSheet")?.remove();
  const ov = document.createElement("div"); ov.className = "modal hemenu"; ov.id = "assistSheet"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label", t.title); ov.setAttribute("data-noi18n","");
  const c = document.createElement("div"); c.className = "card"; ov.appendChild(c);
  const top = document.createElement("div"); top.className = "hm-top"; const h = document.createElement("h3"); h.textContent = t.title;
  const x = document.createElement("button"); x.type = "button"; x.className = "hm-x"; x.setAttribute("aria-label", t.close); x.textContent = "×"; top.append(h, x); c.appendChild(top);
  const p = document.createElement("p"); p.className = "hm-lead"; p.textContent = t.lead; c.appendChild(p);
  const f = document.createElement("form"); f.className = "assist-form";
  const q = document.createElement("textarea"); q.maxLength = 500; q.rows = 2; q.placeholder = t.ph; q.setAttribute("aria-label", t.title);
  const go = document.createElement("button"); go.type = "submit"; go.className = "btn primary small"; go.textContent = t.ask;
  f.append(q, go); c.appendChild(f);
  const res = document.createElement("div"); res.className = "assist-res"; res.setAttribute("aria-live","polite"); c.appendChild(res);
  f.onsubmit = async e => {
    e.preventDefault(); const text = q.value.trim(); if (!text) { q.focus(); return; }
    go.disabled = true; res.textContent = t.wait;
    try {
      const mk = typeof getMarket === "function" ? getMarket() : "";
      const r = await assistCall({ mode:"buyer", text, market: mk });
      res.textContent = "";
      const a = document.createElement("p"); a.textContent = r.reply || t.none; res.appendChild(a);
      if (r.items && r.items.length){
        const nav = document.createElement("nav"); nav.className = "hm-nav";
        r.items.forEach(it => { const l = document.createElement("a"); l.href = "item.html?id=" + encodeURIComponent(it.id);
          const s1 = document.createElement("span"); s1.textContent = it.name; l.appendChild(s1);
          if (it.price){ const s2 = document.createElement("small"); s2.className = "hm-sub"; s2.dir = "ltr"; s2.textContent = it.price; l.appendChild(s2); }
          nav.appendChild(l); });
        res.appendChild(nav);
      }
      const n = document.createElement("p"); n.className = "assist-note"; n.textContent = t.note; res.appendChild(n);
    } catch (err) { res.textContent = err.message === "busy" ? t.busy : t.err; }
    go.disabled = false;
  };
  const close = () => { ov.remove(); document.removeEventListener("keydown", esc); }; const esc = e => { if (e.key === "Escape") close(); };
  x.onclick = close; ov.onclick = e => { if (e.target === ov) close(); }; document.addEventListener("keydown", esc);
  document.body.appendChild(ov); q.focus();
}

/* ---------- Seller: one more button inside Quick fill ---------- */
function assistSchema(){
  const out = {};
  for (const tp of Object.keys(SCHEMAS)){
    out[tp] = { label: LABELS[tp] || tp, fields: SCHEMAS[tp].filter(f => f.k !== "phone").map(f => { const o = { k:f.k, l:f.l, t:f.type || "text" }; if (f.opts) o.opts = f.opts.filter(Boolean); if (f.units) o.units = f.units; return o; }) };
  }
  return out;
}
function addSellerAssist(){
  const dumpBtn = document.getElementById("dumpBtn"); if (!dumpBtn || document.getElementById("aiFillBtn")) return;
  const t = assistTxt();
  const b = document.createElement("button"); b.type = "button"; b.id = "aiFillBtn"; b.className = "btn ghost small"; b.textContent = t.sell; b.setAttribute("data-noi18n","");
  dumpBtn.after(b);
  b.onclick = async () => {
    const hint = document.getElementById("dumpHint"); const raw = (document.getElementById("dumpIn").value || "").trim();
    if (!raw){ hint.textContent = t.first; return; }
    b.disabled = true; const was = b.textContent; b.textContent = t.selling;
    try {
      const r = await assistCall({ mode:"seller", text: raw.replace(/\+?\d[\d\s\-()]{7,}\d/g, m => m.replace(/\D/g,"").length >= 9 ? "[phone]" : m), schema: assistSchema() });   // the number never goes to the AI
      const kept = CAT_PICKED; const tp = SCHEMAS[r.type] ? r.type : null;
      if (!tp && !kept) throw new Error("failed");
      const vals = { ...(r.fields || {}) };
      const local = parseDump(raw, kept ? type : tp).vals || {}; if (local.phone) vals.phone = local.phone;   // the number is read here, never by the AI
      const res = applyVals(tp || type, vals, kept); if (typeof photos !== "undefined" && photos.length) renderThumbs();
      hint.textContent = t.sold(res.n);
      document.getElementById("form").scrollIntoView({ behavior:"smooth" });
    } catch (err) { hint.textContent = err.message === "busy" ? t.busy : t.err; }
    b.disabled = false; b.textContent = was;
  };
}

/* ---------- Quiet entry points ---------- */
function addAssistLink(){
  const bar = document.getElementById("searchbar"); if (!bar || document.getElementById("assistLink")) return;
  const a = document.createElement("button"); a.type = "button"; a.id = "assistLink"; a.className = "assist-link"; a.setAttribute("data-noi18n","");
  a.textContent = assistTxt().link; a.onclick = openAssistant; bar.after(a);
}
function assistInit(){ if (!ASSIST_ON || ADMIN_PAGE) return; addAssistLink(); addSellerAssist(); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", assistInit); else assistInit();
