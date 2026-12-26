/* High End Communities, shared engine part 5 of 5: Shared page pieces, pickers, HD flyer, photo viewer, intro, ratings, menu, terms. Load order matters: core, export, data, business, ui. */
/* ===================== Shared page pieces ===================== */
const BRAND_ART = "brand.jpg";   // the engraved community crest (motorcycle story, all categories around it)
function initHeader(){
  const m=$("#mainLogo"); if (m){ m.onerror=()=>{ m.onerror=null; m.src=MAIN_LOGO; }; m.src = BRAND_ART; m.classList.add("crest"); }
  const b=$("#brands"); if (b){ b.innerHTML=""; [["moto","Motorcycles"],["car","Cars"],["watch","Watches"],["boat","Marine Market"],["equine","Equine Haven"]].forEach(([k,n])=>{ const i=document.createElement("img"); i.src=BRAND_LOGOS[k]; i.alt="High End "+n; b.appendChild(i); }); }
  document.querySelectorAll("img[data-brand]").forEach(i=>{ i.src = BRAND_LOGOS[i.dataset.brand] || BRAND_ART; });   // no logo of its own: the crest
}
function fmtDate(t){ return new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}); }
// Builds a listing card. Photos load in full only when the viewer asks for them.
function buildCard(item, mode){
  const {id, L} = item;
  const sold = L.status==="sold";
  const card=document.createElement("article"); card.className="item"+(sold?" sold":""); card.dataset.lid=id;
  if (mode!=="admin" && safeId(id)) card.id="l-"+id;
  if (sold || L.status==="pending" || L.status==="rejected"){
    const r=document.createElement("div"); r.className="ribbon"+(L.status==="pending"?" pend":"");
    r.textContent = sold?"SOLD":L.status==="pending"?"PENDING":"REJECTED"; card.appendChild(r);
  }
  const gw=document.createElement("div"); gw.className="gwrap";
  const gal=document.createElement("div"); gal.className="gallery";
  const first = L.thumb || (L.photos||[])[0];
  if (first){ const im=document.createElement("img"); im.src=first; im.alt="listing photo"; im.loading="lazy"; gal.appendChild(im); }
  gw.appendChild(gal);
  const np = Number(L.f._np)||0;
  if (np>0){
    const mb=document.createElement("button"); mb.type="button"; mb.className="morephotos"; mb.textContent = np>1?np+" photos":"1 photo";
    mb.onclick=(e)=>{ e.stopPropagation(); openViewer(item, 0, mb); };
    gw.appendChild(mb);
  }
  // tap the photo → full screen viewer with all photos
  if (first){ gal.classList.add("tappable"); gal.onclick=()=>openViewer(item, 0);
    const z=document.createElement("span"); z.className="zoomhint"; z.textContent="⤢"; z.setAttribute("aria-hidden","true"); gw.appendChild(z); }
  card.appendChild(gw);
  const body=document.createElement("div"); body.className="body";
  const badge=document.createElement("div"); badge.className="badge";
  badge.textContent = LABELS[L.type] + (L.f.category?" · "+L.f.category:"") + (L.f.condition?" · "+L.f.condition:"") + (mode==="admin" && marketOf(L)!=="EG" ? " · "+marketName(marketOf(L)) : "");
  const h=document.createElement("h3"); h.textContent=titleOf(L);
  const pr=document.createElement("div"); pr.className="price"; if (sold) pr.textContent="Sold"; else { const ps=priceStr(L.f), m=ps.match(/^(.*?)\s*([A-Z]{3})$/); if (m){ pr.textContent=m[1]+" "; const u=document.createElement("small"); u.textContent=m[2]; pr.appendChild(u); } else pr.textContent=ps; }
  const tags=document.createElement("div"); tags.className="tags";
  if (!sold && isFeatured(L)){ card.classList.add("featured"); const t=document.createElement("span"); t.className="tag feat"; t.textContent="Featured"; tags.appendChild(t); }
  if (!sold && L.discount){ const t=document.createElement("span"); t.className="tag disc"; t.textContent=`${L.discount}% off with code`; tags.appendChild(t); }
  if (!sold && L.stock!==null && L.stock!==undefined){ const t=document.createElement("span"); t.className="tag stock"+(L.stock<=2?" low":""); t.textContent = L.stock>0 ? `${L.stock} in stock` : "Out of stock"; tags.appendChild(t); }
  const dl=document.createElement("dl");
  for (const [k,v] of rows(L)){ const dt=document.createElement("dt"); dt.textContent=k; const dd=document.createElement("dd"); dd.textContent=v; dl.append(dt,dd); }
  const c=document.createElement("div"); c.className="contact";
  const phone=phoneOf(L).replace(/[^\d]/g,"");
  if (!sold){
    const hello=`Hello, I'm interested in "${titleOf(L)}" listed on ${MARKET_NAME}.`;
    const wa=document.createElement("a"); wa.className="wa"; wa.target="_blank"; wa.rel="noopener"; wa.textContent="WhatsApp";
    const tel=document.createElement("a"); tel.className="tel";
    if (phone){ wa.href="https://wa.me/"+waNum(phone)+"?text="+encodeURIComponent(hello); tel.href="tel:"+phone; tel.textContent=phone; tel.setAttribute("aria-label","Call "+phone); }
    else { hiddenContact(wa,"listing",id,p=>"https://wa.me/"+waNum(p)+"?text="+encodeURIComponent(hello)); hiddenContact(tel,"listing",id,p=>"tel:+"+waNum(p)); tel.textContent="Call"; tel.setAttribute("aria-label","Call the seller"); }
    c.append(wa,tel);
    if (mode!=="pending"){
      const sh=document.createElement("a"); sh.href=waHref(shareText(L,id)); sh.target="_blank"; sh.rel="noopener"; sh.textContent="↗ Share";
      const bI=document.createElement("button"); bI.type="button"; bI.textContent="Image"; bI.onclick=()=>exportImage(L,id);
      const bG=(ADMIN_PAGE||POST_PAGE) ? document.createElement("button") : null; if (bG){ bG.type="button"; bG.textContent="Share poster to group"; bG.onclick=()=>exportGroupPoster(L,id); }
      const bS=(bG && SHOW_TYPES.includes(L.type)) ? document.createElement("button") : null; if (bS){ bS.type="button"; bS.textContent="Showcase poster"; bS.onclick=()=>exportShowPoster(L,id); }
      const bC=bG ? document.createElement("button") : null; if (bC){ bC.type="button"; bC.textContent="Collage poster"; bC.onclick=()=>exportCollagePoster(L,id); }
      const bP=document.createElement("button"); bP.type="button"; bP.textContent="PDF"; bP.onclick=()=>exportPdf(L,id);
      const bH=document.createElement("button"); bH.type="button"; bH.textContent="HD image"; bH.onclick=()=>exportHD(L,id,false);
      const bHP=document.createElement("button"); bHP.type="button"; bHP.textContent="HD PDF"; bHP.onclick=()=>exportHD(L,id,true);
      c.append(sh,bI,bP,bH,bHP); if (bG) c.insertBefore(bG, bI); if (bS) c.insertBefore(bS, bI); if (bC) c.insertBefore(bC, bI);
    }
  }
  if (mode==="public"){
    // tidy card: 3 key facts on one line, full details + extra tools folded away
    const r = rows(L), spec=document.createElement("div"); spec.className="spec";
    const tl=titleOf(L).toLowerCase();
    spec.textContent = r.filter(x=>!tl.includes(String(x[1]).toLowerCase())).slice(0,3).map(x=>x[1]).join("  ·  ");
    // full details, photos and tools open on the listing's own page
    const det=document.createElement("a"); det.className="more moredetails"; det.href=itemHref(id);
    det.innerHTML='<span>More details</span><i class="chev" aria-hidden="true"></i>';
    [...c.querySelectorAll("a:not(.wa):not([href^='tel:']),button")].forEach(e=>e.remove());
    const ha=document.createElement("a"); ha.href=itemHref(id); ha.className="tlink"; ha.textContent=h.textContent; h.textContent=""; h.appendChild(ha);
    body.append(badge,h,pr); if (tags.childNodes.length) body.appendChild(tags);
    if (L.type==="watch"){
      const ws=watchSpecs(L).slice(0,4);
      if (ws.length){ const g=document.createElement("div"); g.className="wspec";
        ws.forEach(([k,v])=>{ const c=document.createElement("div"); const a=document.createElement("span"); a.textContent=k; const b=document.createElement("b"); b.textContent=v; c.append(a,b); g.appendChild(c); });
        body.appendChild(g); }
      if (!FX_DAY) {}
      else if (L.f.price_unit!=="USD" && priceEGP(L.f)) { const u=document.createElement("div"); u.className="usd"; u.textContent="≈ $"+fmt(Math.round(priceEGP(L.f)/USD_TO_EGP))+fxNote(); pr.after(u); }
      else if (L.f.price_unit==="USD") { const u=document.createElement("div"); u.className="usd"; u.textContent="≈ "+fmt(Math.round(priceEGP(L.f)))+" EGP"+fxNote(); pr.after(u); }
    } else if (spec.textContent) body.appendChild(spec);
    body.appendChild(det);
    body.appendChild(c);
    if (!sold){ const se=checkSlotEl(L); if (se) body.appendChild(se); }
    if (!sold && INSPECT_TYPES.includes(L.type)){ const ib=document.createElement("button"); ib.type="button"; ib.className="inspect"; ib.textContent=inspectLabel(L); ib.onclick=()=>openInspect(item); body.appendChild(ib); }
    card.appendChild(body);
    const meta=document.createElement("div"); meta.className="muted meta";
    meta.textContent = (L.at?fmtDate(L.at):"") + (sold&&L.soldAt?" · Sold "+fmtDate(L.soldAt):"");
    const v=document.createElement("span"); v.className="views"; v.textContent="  ·  "+fmtViews(L.views)+(Number(L.views)===1?" view":" views"); meta.appendChild(v);
    return {card, body, meta, more:det};
  }
  body.append(badge,h,pr); if (tags.childNodes.length) body.appendChild(tags); body.append(dl,c);
  if (!sold){ const se=checkSlotEl(L); if (se) body.appendChild(se); }
  const meta=document.createElement("div"); meta.className="muted";
  meta.textContent = (L.at?"Posted "+fmtDate(L.at):"") + (sold&&L.soldAt?" · Sold "+fmtDate(L.soldAt):"");
  if (L.status!=="pending"){ const v=document.createElement("span"); v.className="views"; v.textContent="  ·  "+fmtViews(L.views)+(Number(L.views)===1?" view":" views"); meta.appendChild(v); }
  card.appendChild(body);
  return {card, body, meta};
}

async function ensureFonts(){ try{ await Promise.all([document.fonts.load('700 20px "Roboto Slab"'),document.fonts.load('400 20px Inter'),document.fonts.load('700 20px Inter')]); }catch(e){} }

async function exportImage(L,id){
  await ensureFonts(); if (!L.photos || !L.photos.length) L.photos = await loadPhotos({id,L});
  const k = 1080/FW; const c=document.createElement("canvas"); c.width=1080; c.height=Math.round(FH*k);
  const ctx=c.getContext("2d"); FLYER_IMAGE=true; try{ await drawFlyer(canvasPainter(ctx,k),L,id); } finally{ FLYER_IMAGE=false; }
  const blob = await new Promise(r=>c.toBlob(r,"image/jpeg",0.82));
  await saveFile(fileBase(L)+".jpg", blob, c.toDataURL("image/jpeg",0.82));
}
async function exportPdf(L,id){
  if (!window.jspdf){ toast("PDF tool didn't load - check your connection."); return; }
  if (!L.photos || !L.photos.length) L.photos = await loadPhotos({id,L});
  const doc = new jspdf.jsPDF({unit:"mm",format:[FW,FH],compress:true});
  aliasMap.clear();
  await drawFlyer(pdfPainter(doc),L,id);
  doc.setProperties({title:pdfSafe(titleOf(L))+" - "+MARKET_NAME});
  await saveFile(fileBase(L)+".pdf", doc.output("blob"));
}
async function exportCatalogue(){
  if (!window.jspdf){ toast("PDF tool didn't load - check your connection."); return; }
  const items = shownItems.filter(x=>x.L&&x.L.f&&SCHEMAS[x.L.type]);
  if (!items.length) return;
  const doc = new jspdf.jsPDF({unit:"mm",format:"a4",compress:true}); aliasMap.clear();
  const P = pdfPainter(doc), PW=210, PH=297, M=10, G=6, CW=(PW-2*M-G)/2, CH=70;
  const logo = await loadSrc(LOGO_SRC()), CSP = flyerSponsor(), masar = CSP ? await loadSrc(CSP.image) : null;
  let y, col=0, page=0;
  const footer = ()=>{ P.text(DISCLAIMER,PW/2,PH-19,{size:6,color:"#77736b",align:"center"}); masarStrip(P,masar,M,PH-17,PW-2*M,11,CSP); P.text("Page "+(page),PW-M,PH-3,{size:6,color:"#77736b",align:"right"}); P.text(baseUrl().replace(/^https?:\/\//,""),M,PH-3,{size:6,color:"#77736b"}); P.link(M,PH-6,80,4,baseUrl()); checker(P,0,PH-1.5,PW,0.75); };
  const newPage = ()=>{
    if (page>0){ footer(); doc.addPage(); }
    page++; checker(P,0,0,PW,1.5);
    if (page===1){
      const lw=46, lh=lw*logo.naturalHeight/logo.naturalWidth; P.img(logo,(PW-lw)/2,7,lw,lh);
      y = 7+lh+5;
      P.text(CAT_TITLE ? pdfSafe(CAT_TITLE).toUpperCase()+" CATALOGUE" : "CATALOGUE",PW/2,y,{size:13,bold:1,serif:1,align:"center"});
      const site = baseUrl().replace(/^https?:\/\//,"");
      P.text("Live catalogue: "+site,PW/2,y+5.5,{size:9,bold:1,color:"#2b2b2b",align:"center"});
      P.link(PW/2-45,y+1.5,90,5.5,baseUrl()+"/");
      P.text(items.length+(items.length===1?" listing - ":" listings - ")+new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),PW/2,y+9.5,{size:7,color:"#77736b",align:"center"});
      if (drawQR(P, baseUrl()+"/", PW-M-26, 7, 26)) P.text("Scan to open the site", PW-M-13, 7+26+3, {size:5.5, color:"#77736b", align:"center"});
      y += 10;
    } else y = 8;
  };
  newPage();
  const sections = bySection(items), many = sections.length>1;
  const flat = [];
  for (const [t,xs] of sections) xs.forEach((it,i)=>flat.push({...it, head: many && i===0 ? [t, xs.length] : null}));
  for (const {id,L,head} of flat){
    if (head){
      if (col===1){ col=0; y+=CH; }
      if (y+9+CH > PH-20) newPage();
      const [t,n]=head, ic=GROUP[t];
      P.text(pdfSafe(SECTION_NAMES[t]||LABELS[t]).toUpperCase(),M,y+5,{size:11,bold:1,serif:1});
      P.text(n+(n===1?" listing":" listings"),PW-M,y+5,{size:7.5,color:"#77736b",align:"right"});
      P.rect(M,y+7,PW-2*M,0.4,"#2b2b2b");
      y+=10;
    }
    if (col===0 && y+CH > PH-20) newPage();
    const x = M + col*(CW+G);
    P.rect(x,y,CW,CH-4,"#f6f5f2",2);
    const ph = L.thumb || (L.photos||[]).find(isPhoto);
    let phi=null; if (ph) try{ phi=await loadSrc(ph); }catch(e){}
    if (phi) await fitImg(P,phi,x,y,CW,42); else P.rect(x,y,CW,42,"#dedad2");
    let ty = y+46.5;
    P.text((LABELS[L.type]+(L.f.category?" - "+L.f.category:"")).toUpperCase(),x+3,ty,{size:6.5,bold:1,color:"#77736b"});
    ty+=5.5;
    const pt=priceStr(L.f), pw=P.width(pt,{size:12,bold:1,serif:1});
    P.text(clip(P,titleOf(L),{size:11,bold:1,serif:1},CW-pw-9),x+3,ty,{size:11,bold:1,serif:1});
    P.text(pt,x+CW-3,ty,{size:12,bold:1,serif:1,align:"right"});
    ty+=5;
    const facts = rows(L).filter(([k])=>!["Brand","Builder / brand","Item type","Accessory type","Type","Part type","Add-ons","Options & extras"].includes(k)).map(([k,v])=>v).join("  |  ");
    P.text(clip(P,facts,{size:7.5},CW-6),x+3,ty,{size:7.5,color:"#4a463f"});
    ty+=6.5;
    P.rect(x+3,ty-4.2,CW-6,6,"#2b2b2b",1.5);
    P.text(phoneOf(L)?"Call / WhatsApp  "+phoneOf(L):"Contact via the listing page",x+CW/2,ty,{size:8.5,bold:1,color:"#ffffff",align:"center"});
    P.link(x+3,ty-4.2,CW-6,6,contactBarLink(L,id));
    P.link(x,y,CW,42,linkFor(id));
    col++; if (col===2){ col=0; y+=CH; }
  }
  footer();
  doc.setProperties({title:MARKET_NAME+" - Catalogue"});
  const slug = CAT_TITLE ? "-"+pdfSafe(CAT_TITLE).replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"") : "";
  await saveFile("High-End"+slug+"-Catalogue.pdf", doc.output("blob"));
}

/* ===================== Motorcycle brand & model pickers ===================== */
// A real dropdown (works on iPhone) above the text box. "Other" lets the seller type anything.
function setupBikePickers(DB){ DB = DB || DB;
  const br=$("#f_brand"), md=$("#f_model"); if (!br || !md) return;
  const OTHER="__other";
  const mk=(id,first)=>{ const s=document.createElement("select"); s.id=id; s.className="picker"; const o=document.createElement("option"); o.value=""; o.textContent=first; s.appendChild(o); return s; };
  const sb=mk("p_brand","Choose the brand…"), sm=mk("p_model","Choose the model…");
  Object.keys(DB).sort((a,b)=>a.localeCompare(b)).forEach(b=>{ const o=document.createElement("option"); o.value=b; o.textContent=b; sb.appendChild(o); });
  const ob=document.createElement("option"); ob.value=OTHER; ob.textContent="Other brand (type it)"; sb.appendChild(ob);
  (br.closest(".unitrow")||br).before(sb); (md.closest(".unitrow")||md).before(sm);
  const wb=sb.parentElement, wm=sm.parentElement;
  if (wb && wm && wb!==wm && (wm.compareDocumentPosition(wb) & Node.DOCUMENT_POSITION_FOLLOWING)) wm.before(wb);
  const keyOf=v=>Object.keys(DB).find(b=>b.toLowerCase()===String(v||"").trim().toLowerCase());
  // Motorcycles: the year comes before the model, and the model list keeps only models made that year
  const yr = DB===BIKE_DB ? $("#f_year") : null;
  const yearNow = ()=>{ const n = Number(String(yr ? yr.value : "").replace(/[^\d]/g,"")); return n>=1900 && n<=thisYear+1 ? n : 0; };
  if (yr){ const wy = yr.closest(".field"), wmd = md.closest(".field"); if (wy && wmd && wy!==wmd) wmd.before(wy); }
  const fillModels=()=>{
    const key=keyOf(br.value), y=yearNow(), checked = key && y && BIKE_YEARS[key];
    sm.innerHTML=""; const f=document.createElement("option"); f.value=""; f.textContent= key ? `Choose the ${key} model${checked?" ("+y+")":""}…` : "Choose the brand first"; sm.appendChild(f);
    (key?DB[key]:[]).filter(m=>!checked || madeIn(key,m,y)).forEach(m=>{ const o=document.createElement("option"); o.value=m; o.textContent=m; sm.appendChild(o); });
    const om=document.createElement("option"); om.value=OTHER; om.textContent="Other model (type it)"; sm.appendChild(om);
    sm.disabled = !key && !br.value;
  };
  const show=(input, on)=>{ input.hidden=!on; (input.closest(".unitrow")||input).hidden=!on; };
  window.syncBikePickers = ()=>{
    const key=keyOf(br.value);
    sb.value = key || (br.value ? OTHER : ""); if (key) br.value=key;
    show(br, sb.value===OTHER);
    fillModels();
    const m=(DB[key]||[]).find(x=>x.toLowerCase()===String(md.value).trim().toLowerCase());
    sm.value = m || (md.value ? OTHER : ""); if (m) md.value=m;
    show(md, sm.value===OTHER || (!key && !!br.value));
  };
  sb.addEventListener("change", ()=>{
    if (sb.value===OTHER){ br.value=""; show(br,true); br.focus(); }
    else { br.value=sb.value; show(br,false); }
    md.value=""; fillModels(); sm.value=""; show(md, sb.value===OTHER);
    br.dispatchEvent(new Event("input",{bubbles:true}));
  });
  sm.addEventListener("change", ()=>{
    if (sm.value===OTHER){ md.value=""; show(md,true); md.focus(); }
    else { md.value=sm.value; show(md,false); }
    md.dispatchEvent(new Event("input",{bubbles:true}));
  });
  br.addEventListener("input", ()=>{ if (sb.value===OTHER) fillModels(); });
  if (yr){
    const onYear = ()=>{
      const key=keyOf(br.value), y=yearNow(), was=md.value, h=$("#h_model");
      if (key && was && sm.value!==OTHER && y && !madeIn(key, was, y)){
        md.value=""; if (h) h.textContent = `The ${key} ${was} wasn't made in ${y} (made ${yearsText(modelYears(key, was))}). Choose the model again.`;
      } else if (h && /wasn't made in/.test(h.textContent)) h.textContent = "";
      const keep = sm.value===OTHER; fillModels(); if (keep) sm.value=OTHER; else sm.value = md.value || "";
    };
    yr.addEventListener("input", onYear); yr.addEventListener("change", onYear);
  }
  syncBikePickers();
}

/* ===================== Watches section (filters, sort, reference search) ===================== */
function priceEGP(f){ const n=Number(String(f.price||"").replace(/[^\d.]/g,""))||0; return toEGP(n, f.price_unit||"EGP"); }
function watchSpecs(L){
  const f=L.f, out=[];
  if (f.ref) out.push(["Ref.", f.ref]);
  if (f.year) out.push(["Year", f.year]);
  if (f.size) out.push(["Case", f.size+" mm"]);
  if (f.papers) out.push(["Box & papers", f.papers]);
  if (f.movement) out.push(["Movement", f.movement]);
  if (f.material) out.push(["Material", f.material]);
  return out;
}
const WF = {q:"", brand:"", min:"", max:"", papers:"", cond:"", move:"", sort:"featured"};
function watchFilterApply(items){
  const q=WF.q.trim().toLowerCase().replace(/\s+/g," ");
  const min=Number(String(WF.min).replace(/\D/g,""))||0, max=Number(String(WF.max).replace(/\D/g,""))||0;
  let xs=items.filter(({L})=>{
    const f=L.f;
    if (q && ![f.brand,f.model,f.ref,f.material].join(" ").toLowerCase().replace(/[\s\-]+/g,"").includes(q.replace(/[\s\-]+/g,""))) return false;
    if (WF.brand && String(f.brand||"").toLowerCase()!==WF.brand.toLowerCase()) return false;
    const p=priceEGP(f); if (min && p<min) return false; if (max && p>max) return false;
    if (WF.papers==="full" && f.papers!=="Full set") return false;
    if (WF.papers && WF.papers!=="full" && f.papers!==WF.papers) return false;
    if (WF.cond && f.condition!==WF.cond) return false;
    if (WF.move && f.movement!==WF.move) return false;
    return true;
  });
  const by={ "price_asc":(a,b)=>priceEGP(a.L.f)-priceEGP(b.L.f), "price_desc":(a,b)=>priceEGP(b.L.f)-priceEGP(a.L.f),
    "newest":(a,b)=>(b.L.at||0)-(a.L.at||0), "year":(a,b)=>(Number(b.L.f.year)||0)-(Number(a.L.f.year)||0) }[WF.sort];
  return by ? xs.slice().sort(by) : xs;
}
function drawWatchFilters(box, items, onChange){
  const brands=[...new Set(items.map(x=>String(x.L.f.brand||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  const opt=(v,t)=>`<option value="${v.replace(/"/g,"&quot;")}">${t}</option>`;
  box.innerHTML = `
    <div class="wf-row"><input id="wfQ" type="search" placeholder="Search brand, model or reference (e.g. 126610)" autocomplete="off"></div>
    <div class="wf-row">
      <select id="wfBrand">${opt("","All brands")}${brands.map(b=>opt(b,b)).join("")}</select>
      <select id="wfSort">${opt("featured","Sort: Featured")}${opt("price_asc","Price: low to high")}${opt("price_desc","Price: high to low")}${opt("newest","Newest listed")}${opt("year","Year: newest")}</select>
    </div>
    <details class="wf-more"><summary>More filters</summary>
      <div class="wf-row"><input id="wfMin" inputmode="numeric" placeholder="Min price EGP"><input id="wfMax" inputmode="numeric" placeholder="Max price EGP"></div>
      <div class="wf-row">
        <select id="wfPapers">${opt("","Box & papers: any")}${opt("full","Full set only")}${opt("Box only","Box only")}${opt("Papers only","Papers only")}${opt("None","No box or papers")}</select>
        <select id="wfCond">${opt("","New or used")}${opt("New","New")}${opt("Used","Used")}</select>
      </div>
      <div class="wf-row"><select id="wfMove">${opt("","Any movement")}${["Automatic","Manual winding","Quartz","Smart"].map(m=>opt(m,m)).join("")}</select>
        <button type="button" class="btn ghost small" id="wfReset">Clear filters</button></div>
    </details>
    <div class="wf-count" id="wfCount"></div>`;
  const map={wfQ:"q",wfBrand:"brand",wfSort:"sort",wfMin:"min",wfMax:"max",wfPapers:"papers",wfCond:"cond",wfMove:"move"};
  for (const [id,k] of Object.entries(map)){ const el=box.querySelector("#"+id); el.value=WF[k];
    el.addEventListener(el.tagName==="SELECT"?"change":"input", ()=>{ if (id==="wfMin"||id==="wfMax"){ const d=el.value.replace(/\D/g,""); el.value=d?fmt(d):""; } WF[k]=el.value; onChange(); }); }
  if (WF.min||WF.max||WF.papers||WF.cond||WF.move) box.querySelector(".wf-more").open=true;
  box.querySelector("#wfReset").onclick=()=>{ Object.assign(WF,{q:"",brand:"",min:"",max:"",papers:"",cond:"",move:"",sort:"featured"}); drawWatchFilters(box,items,onChange); onChange(); };
}

/* ===================== HD flyer (all photos + all details + QR) ===================== */
// HD photo from the owner's original file (with the High End watermark), for the post page
async function hdPhoto(file, edge, withMark){
  const img = await loadImage(file); let mark=null; try{ mark=await loadSrc(watermarkSrc()); }catch(e){}
  const s = Math.min(1, edge/Math.max(img.naturalWidth,img.naturalHeight));
  const w=Math.round(img.naturalWidth*s), h=Math.round(img.naturalHeight*s);
  const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.imageSmoothingQuality="high"; x.drawImage(img,0,0,w,h);
  if (withMark) drawWatermark(x,w,h,mark);
  return loadSrc(c.toDataURL("image/jpeg",0.9));
}
function dryPainter(){
  const ctx=document.createElement("canvas").getContext("2d"), cp=canvasPainter(ctx,4);
  return {dry:true, rect(){}, img(){}, text(){}, link(){}, width:cp.width};
}
async function drawFlyerHD(P, L, id, ph){
  const SP = flyerSponsor({market:marketOf(L), group:GROUP[L.type]||""});
  const logo = P.dry ? null : await loadSrc(logoFor(L.type)), masar = (P.dry || !SP) ? null : await loadSrc(SP.image);
  const M = 8, W = FW-2*M;
  if (!P.dry){ P.rect(0,0,FW,9999,PAPER); checker(P,0,0,FW,2); }
  // header: logo, QR to the listing, reference
  const lh = 30; if (logo){ const r=lh/logo.naturalHeight, lw=logo.naturalWidth*r; P.img(logo,(FW-lw)/2,6,lw,lh); }
  if (!P.dry && drawQR(P, linkFor(id), FW-M-24, 6, 24)) P.text("Scan to open the listing", FW-M-12, 6+24+3, {size:5,color:"#77736b",align:"center"});
  P.text("REF  HE-"+String(id||"").replace(/-/g,"").slice(0,8).toUpperCase(), M, 10, {size:6.5,bold:1,color:"#77736b"});
  P.text(new Date(L.at||Date.now()).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}), M, 14, {size:6.5,color:"#77736b"});
  let y = 6+lh+8;
  // title + price
  const badge = (LABELS[L.type] + (L.f.category?" - "+L.f.category:"") + (L.f.condition?" - "+L.f.condition:"")).toUpperCase();
  P.text(badge,M,y,{size:7.5,bold:1,color:"#77736b"}); y+=7;
  const tl = wrapText(P,titleOf(L),{size:17,bold:1,serif:1},W,3);
  tl.forEach((l,i)=>P.text(l,M,y+i*7,{size:17,bold:1,serif:1})); y += tl.length*7;
  P.text(priceStr(L.f),M,y+3,{size:22,bold:1,serif:1});
  const eg = priceEGP(L.f);
  if (eg && FX_DAY){ const alt = (L.f.price_unit==="USD" ? "≈ "+fmt(Math.round(eg))+" EGP" : "≈ $"+fmt(Math.round(eg/USD_TO_EGP))) + fxNote(); P.text(alt, M+P.width(priceStr(L.f),{size:22,bold:1,serif:1})+4, y+3, {size:9,color:"#77736b"}); }
  y += 10;
  // photos: main big, the rest two per row
  if (ph.length){ const h=W*0.72; await fitImg(P,ph[0],M,y,W,h); y+=h+3; }
  const rest = ph.slice(1), tw=(W-3)/2, th=tw*0.75;
  for (let i=0;i<rest.length;i+=2){
    await fitImg(P,rest[i],M,y,tw,th);
    if (rest[i+1]) await fitImg(P,rest[i+1],M+tw+3,y,tw,th);
    y += th+3;
  }
  if (ph.length) P.text(ph.length+(ph.length===1?" photo":" photos"), FW-M, y+1, {size:6,color:"#9a958c",align:"right"});
  y += 6;
  // every detail the owner entered
  P.text("DETAILS",M,y,{size:8,bold:1,color:"#2b2b2b"}); P.rect(M,y+2,W,0.3,"#dedad2"); y+=7;
  const det = rows(L).filter(([k])=>k!=="Add-ons" && k!=="Options & extras");
  const cw = W/2;
  for (let i=0;i<det.length;i+=2){
    let rh=0;
    for (let j=0;j<2 && det[i+j];j++){
      const [k,v]=det[i+j], cx=M+j*cw;
      P.text(k,cx,y,{size:6.8,color:"#77736b"});
      const vl=wrapText(P,String(v),{size:9.5,bold:1},cw-4,3);
      vl.forEach((l,n)=>P.text(l,cx,y+4.4+n*4.2,{size:9.5,bold:1}));
      rh=Math.max(rh, 4.4+vl.length*4.2);
    }
    y += rh+3;
  }
  if (L.f.addons){
    P.text(L.type==="car"?"OPTIONS & EXTRAS":"ADD-ONS",M,y,{size:6.8,color:"#77736b"}); y+=4.4;
    const al=wrapText(P,L.f.addons,{size:9.5},W,12); al.forEach((l,n)=>P.text(l,M,y+n*4.4,{size:9.5})); y+=al.length*4.4+2;
  }
  if (L.f.notes || L.f.desc){ const t=L.f.notes||L.f.desc; P.text("NOTES",M,y,{size:6.8,color:"#77736b"}); y+=4.4; const nl=wrapText(P,t,{size:9.5},W,14); nl.forEach((l,n)=>P.text(l,M,y+n*4.4,{size:9.5})); y+=nl.length*4.4+2; }
  y += 4;
  // contact + footer
  P.rect(M,y,W,12,"#2b2b2b",2);
  P.text(contactBarText(L),FW/2,y+7.8,{size:12.5,bold:1,color:"#ffffff",align:"center"});
  P.link(M,y,W,12,contactBarLink(L,id));
  y += 17;
  P.text("More listings: "+baseUrl().replace(/^https?:\/\//,""),FW/2,y,{size:7.5,bold:1,color:"#2b2b2b",align:"center"}); P.link(M,y-3.5,W,4.5,linkFor(id));
  y += 4;
  const dl = wrapText(P,DISCLAIMER,{size:5.6},W,3); dl.forEach((l,i)=>P.text(l,FW/2,y+i*2.6,{size:5.6,color:"#9a958c",align:"center"})); y += dl.length*2.6+2;
  if (!P.dry) masarStrip(P,masar,M,y,W,11,SP);
  y += 14;
  if (!P.dry) checker(P,0,y-2,FW,1);
  return y;
}
// sources: optional list of images (the owner's HD originals on the post page); otherwise the listing's photos
/* "Download now": the original, highest-definition copy of the ad (item page) */
const DL_ICON='<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M24 12v20M15 24l9 9 9-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function hdTxt(){ const l=window.HE_LANG;
  return l==="ar" ? {btn:"حمّل الآن", sub:"الإعلان الأصلي بأعلى جودة", h:"الإعلان الأصلي — أعلى جودة", p:"دي النسخة الأصلية من الإعلان بأعلى دقة، مباشرة من High End Communities.", img:"صورة HD", pdf:"ملف PDF HD", close:"إغلاق"}
       : l==="fr" ? {btn:"Télécharger", sub:"Annonce originale en haute définition", h:"Annonce originale — haute définition", p:"Voici la copie originale de cette annonce, dans la plus haute définition, directement de High End Communities.", img:"Image HD", pdf:"PDF HD", close:"Fermer"}
       : {btn:"Download now", sub:"Original ad · highest definition", h:"Original ad — highest definition", p:"This is the original, highest-definition copy of this ad, straight from High End Communities.", img:"HD image", pdf:"HD PDF", close:"Close"}; }
function hdPopup(L, id){
  const t=hdTxt(); document.getElementById("hdModal")?.remove();
  const ov=document.createElement("div"); ov.className="modal hd-modal"; ov.id="hdModal"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label",t.h);
  const c=document.createElement("div"); c.className="card";
  const ic=document.createElement("div"); ic.className="hd-ic"; ic.innerHTML=DL_ICON;
  const h=document.createElement("h3"); h.textContent=t.h; h.setAttribute("data-noi18n","");
  const p=document.createElement("p"); p.textContent=t.p; p.setAttribute("data-noi18n","");
  const row=document.createElement("div"); row.className="hd-row";
  const bi=document.createElement("button"); bi.type="button"; bi.className="btn primary"; bi.textContent="⬇ "+t.img; bi.setAttribute("data-noi18n","");
  const bp=document.createElement("button"); bp.type="button"; bp.className="btn ghost"; bp.textContent="⬇ "+t.pdf; bp.setAttribute("data-noi18n","");
  const bx=document.createElement("button"); bx.type="button"; bx.className="btn ghost small"; bx.textContent=t.close; bx.setAttribute("data-noi18n","");
  bi.onclick=()=>{ ov.remove(); exportHD(L,id,false); }; bp.onclick=()=>{ ov.remove(); exportHD(L,id,true); };
  bx.onclick=()=>ov.remove(); ov.onclick=e=>{ if (e.target===ov) ov.remove(); };
  row.append(bi,bp); c.append(ic,h,p,row,bx); ov.appendChild(c); document.body.appendChild(ov); bi.focus();
}
function hdCta(L, id){
  const t=hdTxt(); const b=document.createElement("button"); b.type="button"; b.className="hd-cta"; b.setAttribute("data-noi18n","");
  b.innerHTML=DL_ICON; const x=document.createElement("span"); const s1=document.createElement("b"); s1.textContent=t.btn; const s2=document.createElement("small"); s2.textContent=t.sub;
  x.append(s1,s2); b.appendChild(x); b.onclick=()=>hdPopup(L,id); return b;
}
async function exportHD(L, id, asPdf, sources){
  if (asPdf && !window.jspdf){ toast("PDF tool didn't load - check your connection."); return; }
  toast("Making your HD flyer…");
  await ensureFonts();
  let ph = sources;
  if (!ph || !ph.length){ if (!L.photos || !L.photos.length) L.photos = await loadPhotos({id,L});
    ph = await loadPhotoImgs(L.photos); }
  FLYER_HD = true; let H; try{ H = Math.ceil(await drawFlyerHD(dryPainter(), L, id, ph)); } finally{ FLYER_HD = false; }
  const old = FILL_PXMM; FILL_PXMM = asPdf ? 9 : 14;
  try{
    FLYER_HD = true;
    if (asPdf){
      const doc = new jspdf.jsPDF({unit:"mm",format:[FW,H],compress:true}); aliasMap.clear();
      await drawFlyerHD(pdfPainter(doc), L, id, ph);
      doc.setProperties({title:pdfSafe(titleOf(L))+" - "+MARKET_NAME});
      await saveFile(fileBase(L)+"-HD.pdf", doc.output("blob"));
    } else {
      const k = 2160/FW, c=document.createElement("canvas"); c.width=2160; c.height=Math.round(H*k);
      FLYER_IMAGE=true; try{ await drawFlyerHD(canvasPainter(c.getContext("2d"),k), L, id, ph); } finally{ FLYER_IMAGE=false; }
      const blob = await new Promise(r=>c.toBlob(r,"image/jpeg",0.9));
      await saveFile(fileBase(L)+"-HD.jpg", blob);
    }
  } finally { FILL_PXMM = old; FLYER_HD = false; }
}

/* ===================== Full screen photo viewer ===================== */
async function openViewer(item, start, btn){
  const old=btn?btn.textContent:null; if (btn) btn.textContent="Loading…";
  let ps=[]; try{ ps=(await loadPhotos(item)).filter(isPhoto); }catch(e){}
  if (btn) btn.textContent=old;
  if (!ps.length && item.L.thumb) ps=[item.L.thumb];
  if (!ps.length) return;
  try{ queueView(item.id); }catch(e){}
  const ov=document.createElement("div"); ov.className="viewer"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","Photos");
  ov.innerHTML=`<div class="v-top"><span class="v-title"></span><span class="v-count"></span><button type="button" class="v-close" aria-label="Close">×</button></div>
    <div class="v-track"></div>
    <button type="button" class="v-nav v-prev" aria-label="Previous photo">‹</button><button type="button" class="v-nav v-next" aria-label="Next photo">›</button>
    <div class="v-dots"></div>`;
  ov.querySelector(".v-title").textContent=titleOf(item.L);
  const tr=ov.querySelector(".v-track"), dots=ov.querySelector(".v-dots");
  ps.forEach((src,i)=>{ const f=document.createElement("figure"); const im=document.createElement("img"); im.src=src; im.alt=`photo ${i+1}`; f.appendChild(im); tr.appendChild(f);
    const d=document.createElement("button"); d.type="button"; d.setAttribute("aria-label",`Photo ${i+1}`); d.onclick=()=>go(i); dots.appendChild(d); });
  if (ps.length<2){ ov.querySelectorAll(".v-nav,.v-dots").forEach(e=>e.hidden=true); }
  let cur=0;
  const mark=()=>{ cur=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth)); ov.querySelector(".v-count").textContent=ps.length>1?`${cur+1} / ${ps.length}`:"";
    [...dots.children].forEach((d,i)=>d.classList.toggle("on",i===cur)); ov.querySelector(".v-prev").disabled=cur===0; ov.querySelector(".v-next").disabled=cur===ps.length-1; };
  const go=(i)=>{ i=Math.max(0,Math.min(ps.length-1,i)); tr.scrollTo({left:i*tr.clientWidth,behavior:"smooth"}); };
  tr.addEventListener("scroll",()=>{ clearTimeout(tr._t); tr._t=setTimeout(mark,60); });
  ov.querySelector(".v-prev").onclick=()=>go(cur-1); ov.querySelector(".v-next").onclick=()=>go(cur+1);
  const close=()=>{ ov.remove(); document.body.style.overflow=""; document.removeEventListener("keydown",key); };
  const key=(e)=>{ if(e.key==="Escape") close(); else if(e.key==="ArrowRight") go(cur+1); else if(e.key==="ArrowLeft") go(cur-1); };
  ov.querySelector(".v-close").onclick=close;
  tr.addEventListener("click",(e)=>{ if (e.target===tr || e.target.tagName==="FIGURE") close(); });
  document.addEventListener("keydown",key);
  document.body.appendChild(ov); document.body.style.overflow="hidden";
  requestAnimationFrame(()=>{ tr.scrollLeft=(start||0)*tr.clientWidth; mark(); });
}

/* Watermark only the main photo (added when publishing, so the owner can still change the main photo) */
async function watermarkUrl(url){
  try{
    const im=await loadSrc(url), mark=await loadSrc(watermarkSrc());
    const c=document.createElement("canvas"); c.width=im.naturalWidth; c.height=im.naturalHeight;
    const x=c.getContext("2d"); x.drawImage(im,0,0); drawWatermark(x,c.width,c.height,mark);
    return c.toDataURL("image/jpeg",0.6);
  }catch(e){ return url; }
}

/* ===================== Intro video + countdown (catalogue, once per visit) ===================== */
// The intro ends on "Why High End?": the site's features appear one by one while the countdown runs.
const INTRO_COUNT = 8;
const INTRO_FEATS = {
  ar:{h:"ليه High End؟", f:[["swap","من المالك للمشتري","من غير وسيط ولا عمولة"],["tag","اعرض بسعرك","مفيش فصال في الأسعار"],["lock","رقمك محمي","مش ظاهر على الموقع، والتواصل بزرار واتساب"],
    ["dl","حمّل الأصل بأعلى جودة","صورة فخمة تليق بقطع قيمتها عالية"],["doc","ملف PDF واحد بكل الصور","بلينكات شغالة، وبيوفر باقة الموبايل"],["gift","أول إعلان مجاناً","جرّب من غير أي مخاطرة"]]},
  en:{h:"Why High End?", f:[["swap","Owner to buyer","No middleman, no commission"],["tag","Your price, no haggling","The price you list is the price"],["lock","Your number stays private","Not shown on the site; buyers reach you by WhatsApp"],
    ["dl","Download the HD original","A premium image worthy of high-value pieces"],["doc","One PDF with every photo","With live links, light on mobile data"],["gift","First listing free","Try it with no risk"]]},
  fr:{h:"Pourquoi High End ?", f:[["swap","Du propriétaire à l'acheteur","Sans intermédiaire ni commission"],["tag","Votre prix, sans marchandage","Le prix affiché est le prix"],["lock","Votre numéro protégé","Absent du site ; contact par WhatsApp"],
    ["dl","L'original en haute définition","Une image digne d'objets de grande valeur"],["doc","Un seul PDF avec toutes les photos","Liens actifs, peu de données mobiles"],["gift","Première annonce gratuite","Essayez sans risque"]]}
};
const INTRO_ICON = {
  swap:"<path d='M7 7h11l-3-3M17 17H6l3 3' fill='none' stroke-linecap='round' stroke-linejoin='round'/>",
  tag:"<path d='M3 12V4h8l10 10-8 8z' fill='none' stroke-linejoin='round'/><circle cx='7.5' cy='8.5' r='1.4'/>",
  lock:"<rect x='5' y='11' width='14' height='10' rx='2' fill='none'/><path d='M8 11V8a4 4 0 0 1 8 0v3' fill='none'/>",
  dl:"<circle cx='12' cy='12' r='9' fill='none'/><path d='M12 7v9M8 12l4 4 4-4' fill='none' stroke-linecap='round' stroke-linejoin='round'/>",
  doc:"<path d='M6 3h8l4 4v14H6z' fill='none' stroke-linejoin='round'/><path d='M9 12h6M9 16h6'/>",
  gift:"<rect x='4' y='9' width='16' height='12' rx='1' fill='none'/><path d='M4 13h16M12 9v12M12 9c-3 0-5-1.5-4-3.5S12 6 12 9zm0 0c3 0 5-1.5 4-3.5S12 6 12 9z' fill='none'/>"
};
function introFeats(){
  const L = INTRO_FEATS[window.HE_LANG] || INTRO_FEATS.en;
  return `<div class="intro-feats" data-noi18n><h2>${esc(L.h)}</h2><ul>${L.f.map(([ic,a,b],i)=>`<li style="--i:${i}"><span class="ifi"><svg viewBox="0 0 24 24" aria-hidden="true">${INTRO_ICON[ic]}</svg></span><span><b>${esc(a)}</b><small>${esc(b)}</small></span></li>`).join("")}</ul></div>`;
}
function runIntro(key){ key = key || "he_intro";
  try{
    if (/[?&]nointro\b/.test(location.search) || /^#l-/.test(location.hash)) return;   // shared listing links go straight in
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key,"1");
  }catch(e){}
  const END_AT = 6;    // short opening ("A moment for you · Pause · Breathe"), then the features with the countdown
  const ov=document.createElement("div"); ov.className="intro"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","Welcome");
  ov.innerHTML=`<video class="intro-vid" playsinline muted preload="auto" poster="intro-poster.jpg"><source src="intro.mp4" type="video/mp4"></video>
    <div class="intro-btns"><button type="button" class="intro-sound" aria-label="Sound off"></button><button type="button" class="intro-skip">Skip ›</button></div>
    <button type="button" class="intro-gate" hidden><span><svg viewBox='0 0 24 24' width='34' height='34' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round'><path d='M4 9h4l5-4v14l-5-4H4z'/><path d='M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11'/></svg></span>Tap to enter</button>
    <div class="intro-end" hidden>
      <div class="intro-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="r-bg"/><circle cx="60" cy="60" r="54" class="r-fg"/></svg>
        <img src="${BRAND_ART}" alt="High End Communities">
        <span class="intro-num">8</span>
      </div>
      ${introFeats()}
    </div>`;
  document.body.appendChild(ov); document.body.style.overflow="hidden";
  const v=ov.querySelector("video"), snd=ov.querySelector(".intro-sound"), gate=ov.querySelector(".intro-gate");
  const music=new Audio("intro-music.m4a"); music.preload="auto";      // the music plays from its own file, with sound from the start
  v.muted=true;                                                       // the picture is silent, so it may always start by itself
  let done=false, counting=false, started=false;
  const SND_ON="<svg viewBox='0 0 24 24' width='18' height='18' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.75' stroke-linejoin='round' stroke-linecap='round'><path d='M4 9h4l5-4v14l-5-4H4z'/><path d='M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11'/></svg>";
  const SND_OFF="<svg viewBox='0 0 24 24' width='18' height='18' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.75' stroke-linejoin='round' stroke-linecap='round'><path d='M4 9h4l5-4v14l-5-4H4z'/><path d='M17 9.5l5 5M22 9.5l-5 5'/></svg>";
  const setSnd=()=>{ snd.innerHTML = music.muted ? SND_OFF : SND_ON; snd.setAttribute("aria-label", music.muted?"Sound on":"Sound off"); };
  const fadeOut=()=>{ const t=setInterval(()=>{ music.volume=Math.max(0,music.volume-0.1); if (music.volume<=0.05){ clearInterval(t); try{ music.pause(); }catch(e){} } },60); };
  const finish=()=>{ if (done) return; done=true; window.__introMuted=null; try{ v.pause(); }catch(e){} fadeOut(); ov.classList.add("out"); setTimeout(()=>{ ov.remove(); document.body.style.overflow=""; },600); };
  const countdown=()=>{                         // the music keeps playing under the countdown
    if (counting) return; counting=true; gate.hidden=true;
    ov.querySelector(".intro-end").hidden=false; ov.classList.add("ending");
    const num=ov.querySelector(".intro-num"); let n=INTRO_COUNT; num.textContent=n;
    const t=setInterval(()=>{ n--; if (n>0){ num.textContent=n; num.classList.remove("pop"); void num.offsetWidth; num.classList.add("pop"); } else { clearInterval(t); finish(); } },1000);
  };
  const start=()=>{                              // picture and music together, from the top
    started=true; gate.hidden=true;
    try{ v.currentTime=0; music.currentTime=0; }catch(e){}
    v.play().catch(()=>countdown());
    music.muted=false; music.volume=1; music.play().catch(()=>{}); setSnd();
  };
  v.addEventListener("timeupdate", ()=>{ if (v.currentTime >= END_AT) countdown(); });
  v.addEventListener("ended", countdown);
  v.addEventListener("error", countdown, true);
  ov.querySelector(".intro-skip").onclick=(e)=>{ e.stopPropagation(); finish(); };
  snd.onclick=(e)=>{ e.stopPropagation(); if (!started){ start(); return; } music.muted=!music.muted; if (!music.muted && music.paused && !done) music.play().catch(()=>{}); setSnd(); };
  gate.onclick=(e)=>{ e.stopPropagation(); start(); };
  // the admin can make the intro start silent (Settings → "Intro starts with the sound off"); visitors tap to hear it
  let touched=false; const startSilent=()=>{ if (!started) start(); if (!touched){ music.muted=true; setSnd(); } };
  snd.addEventListener("click",()=>{ touched=true; });
  window.__introMuted=(m)=>{ if (done) return; if (m) startSilent(); };
  let silent=false; try{ silent = localStorage.getItem("he_intro_muted")==="1"; }catch(e){}
  if (silent) startSilent();
  // otherwise try to start with sound straight away; when the browser asks for a tap first, show "Tap to enter" instead of playing silently
  else music.play().then(()=>{ if (!started) { music.pause(); start(); } }).catch(()=>{ if (!started) gate.hidden=false; });
  setTimeout(()=>{ if (!started && !counting) start(); }, 12000);     // nobody tapped: go ahead (silent if the browser insists)
  setTimeout(()=>{ if (!counting) countdown(); }, 26000);              // never stay stuck
}


/* ===================== Ratings: sellers and businesses (every rating waits for an admin) ===================== */
function starText(avg){ const n=Math.round(Number(avg)||0); return "★★★★★".slice(0,n)+"☆☆☆☆☆".slice(0,5-n); }
function ratingLine(avg, n){
  const d=document.createElement("span"); d.className="rating";
  if (!n){ d.classList.add("none"); d.textContent="No ratings yet"; return d; }
  const st=document.createElement("b"); st.className="stars"; st.setAttribute("aria-hidden","true"); st.setAttribute("data-noi18n",""); st.textContent=starText(avg);
  const v=document.createElement("span"); v.setAttribute("data-noi18n",""); v.textContent=` ${Number(avg).toFixed(1)} `;
  const c=document.createElement("small"); c.textContent=n===1?"(1 rating)":`(${n} ratings)`;
  d.setAttribute("aria-label",`${Number(avg).toFixed(1)} out of 5, ${n} ratings`); d.append(st,v,c); return d;
}
function reviewList(list){
  const box=document.createElement("div"); box.className="reviews";
  (list||[]).forEach(r=>{ const it=document.createElement("div"); it.className="review";
    const h=document.createElement("div"); h.className="rh";
    const st=document.createElement("b"); st.className="stars"; st.setAttribute("data-noi18n",""); st.textContent=starText(r.stars);
    const nm=document.createElement("span"); nm.setAttribute("data-noi18n",""); nm.setAttribute("dir","auto"); nm.textContent=r.name||"";
    const dt=document.createElement("small"); dt.className="muted"; dt.setAttribute("data-noi18n",""); try{ dt.textContent=new Date(r.at).toLocaleDateString(document.documentElement.lang==="ar"?"ar-EG":"en-GB",{day:"numeric",month:"short",year:"numeric"}); }catch(e){}
    h.append(st,nm,dt); it.appendChild(h);
    if (r.comment){ const p=document.createElement("p"); p.setAttribute("dir","auto"); p.setAttribute("data-noi18n",""); p.textContent=r.comment; it.appendChild(p); }
    box.appendChild(it); });
  return box;
}
// opts: {target:"seller", listingId, title, market} or {target:"provider", providerId, title, market}
function openRate(opts){
  let ov=$("#rateModal"); if (ov) ov.remove();
  ov=document.createElement("div"); ov.className="modal rate-modal"; ov.id="rateModal";
  ov.innerHTML=`<div class="card"><h3 id="rateH"></h3><p class="muted" id="rateFor" style="margin:0 0 10px;font-size:14px" dir="auto" data-noi18n></p>
    <div id="rateAsk">
      <div class="starpick" role="radiogroup" aria-label="Stars">${[1,2,3,4,5].map(i=>`<button type="button" role="radio" aria-checked="false" aria-label="${i}" data-s="${i}">☆</button>`).join("")}</div>
      <label for="rateTxt">Your review (optional)</label><textarea id="rateTxt" maxlength="400" rows="3"></textarea>
      <label for="rateName">Your name</label><input id="rateName" maxlength="60" autocomplete="name">
      <label for="ratePhone">Your WhatsApp number</label><input id="ratePhone" type="tel" inputmode="tel">
      <div class="hint">Not shown on the page. Only your first name is shown.</div>
      <div class="actions"><button type="button" class="btn primary" id="rateGo">Send rating</button><button type="button" class="btn ghost" data-close>Close</button></div>
    </div>
    <div id="rateDone" hidden><p>Thank you! Your rating has been sent.</p><div class="actions"><button type="button" class="btn primary" data-close>Done</button></div></div>
    <div class="msg" id="rateMsg"></div></div>`;
  document.body.appendChild(ov);
  $("#rateH").textContent = opts.target==="seller" ? "Rate the seller" : "Rate this business";
  $("#rateFor").textContent = opts.title||"";
  const mk=opts.market||MARKET; $("#ratePhone").placeholder=(MARKET_BY_ID[mk]||MARKET_BY_ID.EG).local;
  try{ const p=localStorage.getItem("mm_phone"); if (p) $("#ratePhone").value=p; const n=localStorage.getItem("mm_name"); if (n) $("#rateName").value=n; }catch(e){}
  let stars=0; const btns=[...ov.querySelectorAll(".starpick button")];
  const paint=()=>btns.forEach(b=>{ const on=+b.dataset.s<=stars; b.textContent=on?"★":"☆"; b.classList.toggle("on",on); b.setAttribute("aria-checked", +b.dataset.s===stars?"true":"false"); });
  btns.forEach(b=>b.onclick=()=>{ stars=+b.dataset.s; paint(); });
  const close=()=>ov.remove(); ov.querySelectorAll("[data-close]").forEach(b=>b.onclick=close); ov.onclick=e=>{ if(e.target===ov) close(); };
  $("#rateGo").onclick=async()=>{
    const ph=anyPhone($("#ratePhone").value, mk), name=$("#rateName").value.trim();
    if (!stars) return showMsg("Tap the stars to choose 1 to 5.","err",$("#rateMsg"));
    if (name.length<2) return showMsg("Write your name.","err",$("#rateMsg"));
    if (!ph) return showMsg(PHONE_HELP,"err",$("#rateMsg"));
    const row={target:opts.target, stars, comment:$("#rateTxt").value.trim()||null, rater_name:name, rater_phone:ph};
    if (opts.target==="seller") row.listing_id=opts.listingId; else row.provider_id=opts.providerId;
    $("#rateGo").disabled=true;
    try{
      const {error}=await sb.from("ratings").insert(row); if (error) throw error;
      try{ localStorage.setItem("mm_phone",ph); localStorage.setItem("mm_name",name); }catch(e){}
      $("#rateAsk").hidden=true; $("#rateDone").hidden=false; showMsg("","info",$("#rateMsg"));
    }catch(e){ showMsg(niceError(e),"err",$("#rateMsg")); }
    finally{ $("#rateGo").disabled=false; }
  };
  ov.hidden=false; setTimeout(()=>btns[0].focus(),50);
}

/* ===================== Menu: About High End + how-to videos ===================== */
const HOWTO_VIDEOS = [
  {file:"videos/howto-moto.mp4",   ar:"الموتوسيكلات", en:"Motorcycles", fr:"Motos"},
  {file:"videos/howto-cars.mp4",   ar:"العربيات",     en:"Cars",        fr:"Voitures"},
  {file:"videos/howto-marine.mp4", ar:"المراكب واليخوت", en:"Boats & yachts", fr:"Bateaux & yachts"},
  {file:"videos/howto-equine.mp4", ar:"الخيل",        en:"Equine",      fr:"Équitation"},
  {file:"videos/howto-boutique.mp4", ar:"البوتيك: الشنط والإكسسوارات الفاخرة", en:"The Boutique", fr:"La Boutique", boutique:true}   // only while the Boutique is switched on
];
function menuTxt(){
  const l = window.HE_LANG;
  if (l==="ar") return {
    menu:"القائمة", about:"عن High End", howto:"طريقة الاستخدام", post:"اعرض منتجك", wanted:"اطلب حاجة مش لاقيها", admin:"كلّم الأدمن", contact:"تواصل معنا", ask:"اسأل المساعد", close:"إغلاق", back:"رجوع",
    aboutTitle:"عن High End Communities",
    aboutLead:"سوق للقطع اللي قيمتها عالية: موتوسيكلات وساعات وعربيات ومراكب وخيل وعربيات الصحرا. البيع من المالك للمشتري مباشرة.",
    points:[
      ["من المالك للمشتري","من غير وسيط ولا عمولة: البايع بياخد سعره كامل، والمشتري بيدفع أقل."],
      ["اعرض بسعرك","السعر المكتوب هو السعر. مريح للبائع والمشتري اللي مش بيحبوا الفصال."],
      ["أول إعلان مجاناً","جرّب من غير أي مخاطرة."],
      ["رقمك محمي","رقمك مش ظاهر على الموقع. المشتري بيكلمك بزرار واتساب أو اتصال، ومحدش يقدر يسحب الأرقام بالجملة."],
      ["ملف PDF واحد بكل الصور","كل الصور في ملف PDF واحد فيه لينكات شغالة، فبتبعت ملف واحد بدل صور كتير وبتوفر باقة الموبايل. ولو اخترت، رقمك بيظهر على ملف الـHD بتاعك إنت بس."],
      ["حمّل الأصل بأعلى جودة","النسخة الأصلية من الإعلان: صورة فخمة تليق بقطع قيمتها عالية."],
      ["اطلب اللي مش لاقيه","واللي عنده هو اللي يكلمك. وممكن نطلبلك قطع من بره."],
      ["تقييمات حقيقية","التقييمات بتتراجع قبل ما تظهر، والمزيفة بتتشال."],
      ["أكتر من دولة و3 لغات","مصر والسعودية والإمارات وغيرهم، بالعربي والإنجليزي والفرنساوي."]
    ],
    howtoLead:"فيديو قصير لكل قسم: إزاي تتفرج وتشتري وتعرض في دقيقة.", soon:"الفيديوهات هتنزل قريب."
  };
  if (l==="fr") return {
    menu:"Menu", about:"À propos", howto:"Mode d'emploi", post:"Publier une annonce", wanted:"Demander un article", admin:"Contacter l'admin", contact:"Nous contacter", ask:"Demander à l'assistant", close:"Fermer", back:"Retour",
    aboutTitle:"À propos de High End Communities",
    aboutLead:"Un marché pour les objets de grande valeur : motos, montres, voitures, bateaux, chevaux et véhicules du désert. Directement du propriétaire à l'acheteur.",
    points:[
      ["Du propriétaire à l'acheteur","Sans intermédiaire ni commission : le vendeur garde tout son prix ; l'acheteur paie moins."],
      ["Votre prix, sans marchandage","Le prix affiché est le prix. Idéal pour ceux qui n'aiment pas négocier."],
      ["Première annonce gratuite","Essayez sans risque."],
      ["Votre numéro protégé","Il n'apparaît pas sur le site : l'acheteur vous contacte par un bouton WhatsApp ou appel, et personne ne peut copier les numéros en masse."],
      ["Un seul PDF avec toutes les photos","Toutes les photos dans un PDF avec des liens actifs : un fichier au lieu de nombreuses photos, moins de données mobiles. Si vous le choisissez, votre numéro figure sur votre propre flyer HD uniquement."],
      ["L'original en haute définition","La copie originale de l'annonce, digne d'objets de grande valeur."],
      ["Demandez ce que vous cherchez","Demandez ce que vous cherchez ; ceux qui l'ont vous contactent."],
      ["Avis vérifiés","Les avis sont contrôlés avant d'apparaître ; les faux sont supprimés."],
      ["Plusieurs pays, 3 langues","Égypte, Arabie saoudite, Émirats et plus, en arabe, anglais et français."]
    ],
    howtoLead:"Une courte vidéo par rubrique : regarder, acheter et publier en une minute.", soon:"Les vidéos arrivent bientôt."
  };
  return {
    menu:"Menu", about:"About High End", howto:"How to use", post:"List an item", wanted:"Ask for an item", admin:"Contact the admin", contact:"Contact us", ask:"Ask the assistant", close:"Close", back:"Back",
    aboutTitle:"About High End Communities",
    aboutLead:"A market for high-value pieces: motorcycles, watches, cars, boats, horses and desert rides. Sold owner to owner.",
    points:[
      ["Owner to buyer","No middleman, no commission: the seller keeps the full price; the buyer pays less."],
      ["Your price, no haggling","The price you list is the price, easy for people who don't like to bargain."],
      ["First listing free","Try it with no risk."],
      ["Your number stays protected","It isn't shown on the site: buyers reach you with a WhatsApp or call button, and nobody can harvest the numbers in bulk."],
      ["One PDF with every photo","All photos in one PDF with live links: one file instead of many photos, so it saves mobile data. If you choose, your number shows on your own HD flyer only."],
      ["Download the HD original","The original copy of the ad, a premium image worthy of high-value pieces."],
      ["Ask for what you can't find","Ask for what you can't find and whoever has it contacts you."],
      ["Real ratings","Ratings are checked before they show; fake ones are removed."],
      ["Several countries, 3 languages","Egypt, Saudi Arabia, the UAE and more, in Arabic, English and French."]
    ],
    howtoLead:"One short video per section: browse, buy and list in a minute.", soon:"The videos are coming soon."
  };
}
const MENU_ICON = {
  info:"<circle cx='12' cy='12' r='9' fill='none'/><path d='M12 11v6M12 7.5v.5' fill='none' stroke-linecap='round'/>",
  play:"<circle cx='12' cy='12' r='9' fill='none'/><path d='M10 8.5l6 3.5-6 3.5z' stroke-linejoin='round'/>",
  plus:"<path d='M12 5v14M5 12h14' fill='none' stroke-linecap='round'/>",
  mail:"<rect x='3.5' y='6' width='17' height='12' rx='1.5' fill='none'/><path d='M4 7l8 6 8-6' fill='none' stroke-linejoin='round'/>",
  wa:"<path d='M5 19l1.2-3.6A7.5 7.5 0 1 1 9 18.6z' fill='none' stroke-linejoin='round'/>",
  spark:"<path d='M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z' fill='none' stroke-linejoin='round'/>"
};
// Contact us: the site's email (forwarded to the owner) and WhatsApp to the admin. The address is put together on click so bots scraping the page don't find it.
const CONTACT_EMAIL = ["info","highendcommunities.com"];   // [name, domain], e.g. ["info","highendcommunities.com"]; empty = email hidden until set
function contactTxt(){ const l=window.HE_LANG;
  if (l==="ar") return {t:"تواصل معنا", lead:"عندك سؤال أو اقتراح أو عايز تعلن معانا؟ ابعتلنا وهنرد عليك في أقرب وقت.", mail:"ابعت إيميل", wa:"واتساب", subj:"High End Communities: استفسار", close:"إغلاق"};
  if (l==="fr") return {t:"Nous contacter", lead:"Une question, une idée ou une publicité à proposer ? Écrivez-nous, nous répondons au plus vite.", mail:"Envoyer un e-mail", wa:"WhatsApp", subj:"High End Communities : demande", close:"Fermer"};
  return {t:"Contact us", lead:"A question, an idea or an ad to place? Write to us and we'll reply as soon as we can.", mail:"Email us", wa:"WhatsApp", subj:"High End Communities: enquiry", close:"Close"};
}
function contactSheet(){
  const t=contactTxt(); document.getElementById("contactSheet")?.remove();
  const ov=document.createElement("div"); ov.className="modal hemenu"; ov.id="contactSheet"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label",t.t); ov.setAttribute("data-noi18n","");
  const c=document.createElement("div"); c.className="card"; ov.appendChild(c);
  const top=document.createElement("div"); top.className="hm-top"; const h=document.createElement("h3"); h.textContent=t.t;
  const x=document.createElement("button"); x.type="button"; x.className="hm-x"; x.setAttribute("aria-label",t.close); x.textContent="×"; top.append(h,x); c.appendChild(top);
  const p=document.createElement("p"); p.className="hm-lead"; p.textContent=t.lead; c.appendChild(p);
  const nav=document.createElement("nav"); nav.className="hm-nav";
  const row=(label,ic,href,extra)=>{ const a=document.createElement("a"); a.href=href; if (/^https:/.test(href)){ a.target="_blank"; a.rel="noopener"; }
    a.innerHTML=`<span class="hm-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${MENU_ICON[ic]}</svg></span>`; const s1=document.createElement("span"); s1.textContent=label; a.appendChild(s1);
    if (extra){ const s2=document.createElement("small"); s2.className="hm-sub"; s2.textContent=extra; s2.dir="ltr"; a.appendChild(s2); } nav.appendChild(a); };
  if (CONTACT_EMAIL[0] && CONTACT_EMAIL[1]){ const addr=CONTACT_EMAIL[0]+"@"+CONTACT_EMAIL[1]; row(t.mail,"mail","mailto:"+addr+"?subject="+encodeURIComponent(t.subj), addr); }
  try{ row(t.wa,"wa",adminHref("")); }catch(e){}
  c.appendChild(nav);
  const close=()=>{ ov.remove(); document.removeEventListener("keydown",esc); }; const esc=e=>{ if (e.key==="Escape") close(); };
  x.onclick=close; ov.onclick=e=>{ if (e.target===ov) close(); }; document.addEventListener("keydown",esc);
  document.body.appendChild(ov); x.focus();
}
function closeHeMenu(){ document.getElementById("heMenu")?.remove(); }
function openHeMenu(view){
  const t = menuTxt(); closeHeMenu();
  const ov=document.createElement("div"); ov.className="modal hemenu"; ov.id="heMenu"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label",t.menu); ov.setAttribute("data-noi18n","");
  const c=document.createElement("div"); c.className="card"; ov.appendChild(c);
  const top=document.createElement("div"); top.className="hm-top";
  const h=document.createElement("h3"); const x=document.createElement("button"); x.type="button"; x.className="hm-x"; x.setAttribute("aria-label",t.close); x.textContent="×"; x.onclick=closeHeMenu;
  top.append(h,x); c.appendChild(top);
  const body=document.createElement("div"); body.className="hm-body"; c.appendChild(body);
  const backBtn=()=>{ const b=document.createElement("button"); b.type="button"; b.className="btn ghost small hm-back"; b.textContent="‹ "+t.back; b.onclick=()=>openHeMenu(); return b; };
  if (view==="about"){
    h.textContent=t.aboutTitle;
    const p=document.createElement("p"); p.className="hm-lead"; p.textContent=t.aboutLead; body.appendChild(p);
    const ul=document.createElement("ul"); ul.className="hm-points";
    t.points.forEach(([a,b])=>{ const li=document.createElement("li"); const s=document.createElement("b"); s.textContent=a; const d=document.createElement("span"); d.textContent=b; li.append(s,d); ul.appendChild(li); });
    body.append(ul, backBtn());
  } else if (view==="howto"){
    h.textContent=t.howto;
    const p=document.createElement("p"); p.className="hm-lead"; p.textContent=t.howtoLead; body.appendChild(p);
    const vids=HOWTO_VIDEOS.filter(v=>!v.boutique || (SITE_ST && SITE_ST.boutique_on));
    const grid=document.createElement("div"); grid.className="hm-videos"; let ok=vids.length;
    const soon=document.createElement("p"); soon.className="hm-lead"; soon.textContent=t.soon; soon.hidden=true;
    vids.forEach(v=>{
      const f=document.createElement("figure"); const vid=document.createElement("video");
      vid.controls=true; vid.preload="metadata"; vid.playsInline=true; vid.src="/"+v.file+"#t=0.5";
      vid.onerror=()=>{ f.remove(); if (--ok<=0) soon.hidden=false; };
      const cap=document.createElement("figcaption"); cap.textContent=v[window.HE_LANG]||v.en; f.append(vid,cap); grid.appendChild(f);
    });
    body.append(grid, soon, backBtn());
  } else {
    h.textContent=t.menu;
    const nav=document.createElement("nav"); nav.className="hm-nav";
    const item=(label,fn,href,ic)=>{ const a=document.createElement(href?"a":"button"); if (href){ a.href=href; if (/^https:/.test(href)){ a.target="_blank"; a.rel="noopener"; } } else { a.type="button"; a.onclick=fn; }
      a.innerHTML=`<span class="hm-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${MENU_ICON[ic]||""}</svg></span>`; const sp=document.createElement("span"); sp.textContent=label; a.appendChild(sp); nav.appendChild(a); };
    item(t.about, ()=>openHeMenu("about"), null, "info");
    item(t.howto, ()=>openHeMenu("howto"), null, "play");
    item(t.post, null, "/post.html", "plus");
    if (typeof ASSIST_ON!=="undefined" && ASSIST_ON) item(t.ask, ()=>{ closeHeMenu(); openAssistant(); }, null, "spark");
    item(t.contact, ()=>{ closeHeMenu(); contactSheet(); }, null, "mail");
    body.appendChild(nav);
  }
  ov.onclick=e=>{ if (e.target===ov) closeHeMenu(); };
  document.addEventListener("keydown", function esc(e){ if (e.key==="Escape"){ closeHeMenu(); document.removeEventListener("keydown",esc); } });
  document.body.appendChild(ov); x.focus();
}
function addHeMenuButton(){
  if (ADMIN_PAGE) return;
  const mast=document.querySelector("header.mast"); if (!mast || document.getElementById("heMenuBtn")) return;
  const b=document.createElement("button"); b.type="button"; b.id="heMenuBtn"; b.className="menubtn"; b.setAttribute("data-noi18n","");
  b.setAttribute("aria-label", menuTxt().menu); b.innerHTML='<span></span><span></span><span></span>';
  b.onclick=()=>openHeMenu(); mast.appendChild(b);
  if (/[?&]menu=(about|howto)/.test(location.search)) openHeMenu(location.search.match(/menu=(about|howto)/)[1]);
}
if (document.readyState==="loading") document.addEventListener("DOMContentLoaded", addHeMenuButton); else addHeMenuButton();


/* ===================== Terms of use: one copy, shown when needed ===================== */
// Sellers accept once (the post form remembers it); buyers see the terms once, the first time they contact a seller.
const TERMS_V = "1";
const TERMS_OL = "<ol><li><b>Listing platform only.</b> High End Communities is a place where members advertise items. We do not own, inspect, verify, value or guarantee any item, and we are not a party to any sale.</li><li><b>No responsibility.</b> High End Communities, its admins and sponsors are not responsible for any product promoted here, its condition, legality, ownership, description or price, or for any loss or dispute arising from a sale.</li><li><b>Due diligence is yours.</b> Buyers must inspect the item, verify the seller's identity, and confirm the seller owns it and can legally sell it.</li><li><b>Check the papers with a lawyer.</b> Before paying, consult a lawyer or the relevant authority for the ownership and transfer papers the item needs, for example: vehicle or motorcycle licence and traffic records; boat registration and marina papers; property title deed, registration and contract; horse passport, pedigree and vet certificate; watch box &amp; papers, or a certificate of authenticity for art.</li><li><b>Seller's responsibility.</b> Sellers confirm they own the item or are authorised to sell it, that the description and photos are true, and that the item is legal to sell.</li><li><b>Payments and meetings</b> are arranged directly between buyer and seller at their own risk. Meet in safe places and never pay before checking the item and its papers.</li><li>Admins may remove any listing at any time.</li></ol>";
function termsSeen(who){ try{ return localStorage.getItem("he_terms_"+who)===TERMS_V; }catch(e){ return false; } }
function termsAccepted(who){ try{ localStorage.setItem("he_terms_"+who, TERMS_V); }catch(e){} }
function termsSheet(opt){
  opt = opt || {};
  document.getElementById("termsSheet")?.remove();
  const ov=document.createElement("div"); ov.className="modal terms-sheet"; ov.id="termsSheet"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true");
  const c=document.createElement("div"); c.className="card"; ov.appendChild(c);
  const h=document.createElement("h3"); h.textContent = opt.title || "Terms of use"; c.appendChild(h);
  if (opt.lead){ const p=document.createElement("p"); p.className="ts-lead"; p.textContent=opt.lead; c.appendChild(p); }
  const body=document.createElement("div"); body.className="ts-body"; body.innerHTML=TERMS_OL; c.appendChild(body);
  const act=document.createElement("div"); act.className="actions";
  const close=()=>{ ov.remove(); document.removeEventListener("keydown",esc); if (opt.back) opt.back.focus?.(); };
  const esc=e=>{ if (e.key==="Escape") close(); };
  if (opt.onOk){
    const ok=document.createElement("button"); ok.type="button"; ok.className="btn primary"; ok.textContent=opt.okText||"I understand, continue";
    ok.onclick=()=>{ close(); opt.onOk(); };
    const no=document.createElement("button"); no.type="button"; no.className="btn ghost"; no.textContent="Cancel"; no.onclick=close;
    act.append(ok,no);
  } else { const x=document.createElement("button"); x.type="button"; x.className="btn primary"; x.textContent="Close"; x.onclick=close; act.appendChild(x); }
  c.appendChild(act);
  ov.onclick=e=>{ if (e.target===ov) close(); };
  document.addEventListener("keydown",esc);
  document.body.appendChild(ov); act.querySelector("button").focus();
}
// any [data-terms] button opens the terms to read
document.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("[data-terms]"); if (!b) return; e.preventDefault(); termsSheet({back:b}); });
// one "Terms of use" link in every footer
function addTermsLink(){
  document.querySelectorAll("footer").forEach(f=>{ if (f.querySelector(".termslink")) return;
    const p=document.createElement("p"); p.className="termslink"; const b=document.createElement("button"); b.type="button"; b.className="linkbtn"; b.setAttribute("data-terms",""); b.textContent="Terms of use"; p.appendChild(b);
    const ct=document.createElement("button"); ct.type="button"; ct.className="linkbtn"; ct.setAttribute("data-noi18n",""); ct.textContent=contactTxt().t; ct.onclick=()=>contactSheet(); p.appendChild(ct);
    const cp=f.querySelector(".copyr"); if (cp) cp.after(p); else f.appendChild(p); });
}
if (document.readyState==="loading") document.addEventListener("DOMContentLoaded", addTermsLink); else addTermsLink();
// post form: ticked and folded away once the seller has accepted before
function sellerTermsUi(){
  const t=document.getElementById("terms"), w=document.getElementById("termsWrap"); if (!t || !w) return;
  const seen = ADMIN_PAGE || termsSeen("seller");
  if (ADMIN_PAGE) return;
  t.checked = seen || t.checked; w.hidden = seen;
  const more=document.getElementById("termsMore"), ok=document.getElementById("termsOk");
  if (more) more.hidden = seen; if (ok) ok.hidden = !seen;
}
if (document.readyState==="loading") document.addEventListener("DOMContentLoaded", sellerTermsUi); else sellerTermsUi();

/* ---------- Group poster: 4:5, shows whole in a WhatsApp chat, product first ---------- */
const GW = 150, GH = 187.5;   // mm → 1080 × 1350 px
async function coverPhoto(im, w, h, k){
  const c = document.createElement("canvas"); c.width = Math.round(w*k); c.height = Math.round(h*k);
  const ctx = c.getContext("2d"); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  const s = Math.max(c.width/im.naturalWidth, c.height/im.naturalHeight), iw = im.naturalWidth*s, ih = im.naturalHeight*s;
  ctx.drawImage(im, (c.width-iw)/2, (c.height-ih)*0.42, iw, ih);   // a touch above centre: products sit high in phone photos
  return loadSrc(c.toDataURL("image/jpeg", 0.9));
}
// the poster goes to a WhatsApp group, so it carries the seller's number (made only from the admin and seller pages; a seller who unticked "show my number" keeps it hidden)
function groupContact(L){ const p = phoneOf(L);
  return (p && !SOCIAL_POST && (ADMIN_PAGE || POST_PAGE) && !(L.f && L.f.show_phone === false)) ? "Call / WhatsApp   "+p : contactBarText(L); }
async function drawGroupPoster(P, L, id, k){
  const logo = await loadSrc(logoFor(L.type));
  const ph = await loadPhotoImgs(posterPhotos(L), 1), n = (L.photos||[]).filter(isPhoto).length;
  const M = 8, W = GW-2*M, HERO = 128;
  P.rect(0,0,GW,GH,PAPER);
  if (ph.length) P.img(await coverPhoto(ph[0], GW, HERO, k), 0, 0, GW, HERO); else P.rect(0,0,GW,HERO,"#e9e4d8");
  // small crest, top left
  const r = Math.min(22/logo.naturalWidth, 22/logo.naturalHeight), lw = logo.naturalWidth*r, lh = logo.naturalHeight*r;
  P.rect(M-1.5, M-1.5, lw+3, lh+3, PAPER, 2.5); P.img(logo, M, M, lw, lh);
  // condition, top right
  if (L.f.condition){ const t = String(L.f.condition).toUpperCase(), o = {size:9,bold:1,color:"#ffffff"}, tw = P.width(t,o)+8;
    P.rect(GW-M-tw, M, tw, 8, "rgba(30,30,30,0.82)", 4); P.text(t, GW-M-tw/2, M+5.6, {...o,align:"center"}); }
  // photo count, bottom right of the photo
  if (n > 1){ const t = n+" photos", o = {size:8.5,bold:1,color:"#ffffff"}, tw = P.width(t,o)+8;
    P.rect(GW-M-tw, HERO-M-8, tw, 8, "rgba(30,30,30,0.72)", 4); P.text(t, GW-M-tw/2, HERO-M-2.4, {...o,align:"center"}); }
  // what it is and what it costs
  const QR = 24, tx = W-QR-6; let y = HERO+9;
  P.text((LABELS[L.type] + (L.f.category?" - "+L.f.category:"")).toUpperCase(), M, y, {size:7.5,bold:1,color:"#77736b"}); y += 8;
  const tl = wrapText(P, titleOf(L), {size:15,bold:1,serif:1}, tx, 2);
  tl.forEach((l,i)=>P.text(l, M, y+i*6.4, {size:15,bold:1,serif:1})); y += (tl.length-1)*6.4 + 11;
  P.text(priceStr(L.f), M, y, {size:24,bold:1,serif:1});
  if (drawQR(P, hdLink(id), GW-M-QR, HERO+6, QR)) P.text("All photos & details", GW-M-QR/2, HERO+6+QR+3.5, {size:5.5,color:"#77736b",align:"center"});
  // contact, anchored to the bottom
  const by = GH-21;
  const bar = (L.f.brand && makeColor(L.f.brand) !== SP_OR) ? makeColor(L.f.brand) : "#2b2b2b";   // the make's colour when it has one
  P.rect(M, by, W, 11, bar, 2);
  P.text(groupContact(L), GW/2, by+7.3, {size:12,bold:1,color:inkOn(bar),align:"center"});
  P.text(baseUrl().replace(/^https?:\/\//,""), GW/2, by+15.5, {size:7,bold:1,color:"#2b2b2b",align:"center"});
  checker(P, 0, GH-2, GW, 1);
}
async function exportGroupPoster(L, id){
  await ensureFonts(); if (!L.photos || !L.photos.length) L.photos = await loadPhotos({id,L});
  const k = 1080*POSTER_X/GW, c = document.createElement("canvas"); c.width = 1080*POSTER_X; c.height = 1350*POSTER_X;
  FLYER_IMAGE = true; try{ await drawGroupPoster(canvasPainter(c.getContext("2d"),k), L, id, k); } finally{ FLYER_IMAGE = false; }
  const blob = await new Promise(r=>c.toBlob(r,"image/jpeg",0.9));
  const file = new File([blob], fileBase(L)+"-group.jpg", {type:"image/jpeg"});
  const data = { files:[file], text: shareText(L,id).trim() };
  // Phones: open the share sheet with the poster and its caption, then pick the WhatsApp group.
  // (WhatsApp lets no website post into a group by itself; this is the shortest way in.)
  if (navigator.canShare && navigator.canShare({files:[file]})){
    try { await navigator.share(data); return; }
    catch(e){
      if (e && e.name === "AbortError") return;   // they closed the share sheet
      if (e && e.name === "NotAllowedError"){ shareAgainSheet(data); return; }   // the tap timed out while the poster was drawn
    }
  }
  await saveFile(file.name, blob, c.toDataURL("image/jpeg",0.9));   // computers: download it
}
function shareAgainSheet(data){
  document.getElementById("shareAgain")?.remove();
  const b = document.createElement("button"); b.type = "button"; b.id = "shareAgain"; b.className = "btn wa share-again";
  b.textContent = (window.HE_LANG==="ar") ? "الصورة جاهزة: شاركها على الواتساب" : (window.HE_LANG==="fr" ? "L'affiche est prête : partager sur WhatsApp" : "Poster ready: share to WhatsApp");
  b.onclick = async () => { b.remove(); try { await navigator.share(data); } catch(e){} };
  document.body.appendChild(b); setTimeout(()=>b.remove(), 30000);
}

/* ---------- Showcase poster (motorcycles & cars): the group poster's second style ----------
   1080 × 1350 (4:5) like the classic one, so WhatsApp shows it whole in the chat; JPEG kept light.
   The make's logo comes from the admin's "Make logos" list; without one the make is set in type. */
const SHOW_TYPES = ["bike","car"];
const POSTER_X = 3;   // group posters render at 3x (3240 x 4050) for sharp WhatsApp HD photos
let SP_S = 1;          // device scale while drawing the showcase poster: shadows and blur do not follow ctx.scale
let _MAKE_LOGOS = null;
function mkKey(s){ return String(s||"").toLowerCase().replace(/[^a-z0-9؀-ۿ]/g,""); }
async function makeLogos(){
  if (_MAKE_LOGOS) return _MAKE_LOGOS;
  try { const {data} = sb ? await sb.from("make_logos").select("key,make,aliases,logo") : {data:null}; _MAKE_LOGOS = data || []; } catch(e){ _MAKE_LOGOS = []; }
  return _MAKE_LOGOS;
}
async function logoForMake(make){
  const k = mkKey(make); if (!k) return null;
  const r = (await makeLogos()).find(x => x.key===k || String(x.aliases||"").split(/[,،\n]/).map(mkKey).filter(Boolean).includes(k));
  return r ? loadSrc(r.logo).catch(()=>null) : null;
}
const SP_OR = "#f47a1f", SP_OR2 = "#ffb000", SP_INK = "#0e0f12";
function spCover(ctx,im,x,y,w,h,fy){ const s=Math.max(w/im.naturalWidth,h/im.naturalHeight), iw=im.naturalWidth*s, ih=im.naturalHeight*s; ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)*fy,iw,ih); }
function spFit(ctx, font, size, min, t, maxW){ let f=size; ctx.font=font(f); while (ctx.measureText(t).width>maxW && f>min){ f-=4; ctx.font=font(f); } return f; }
function spChrome(ctx,t,x,y,f){
  ctx.save(); ctx.font=`${f}px Anton,Impact,sans-serif`; ctx.translate(x,y); ctx.transform(1,0,-0.2,1,0,0); ctx.textAlign="center";
  const g=ctx.createLinearGradient(0,-f*0.8,0,0);
  g.addColorStop(0,"#ffffff"); g.addColorStop(0.35,"#d7dade"); g.addColorStop(0.5,"#7c838c"); g.addColorStop(0.56,"#c5c9ce"); g.addColorStop(1,"#f4f5f6");
  ctx.lineJoin="round"; ctx.shadowColor="rgba(0,0,0,.75)"; ctx.shadowBlur=24*SP_S; ctx.shadowOffsetY=8*SP_S;
  ctx.lineWidth=14; ctx.strokeStyle="#15171b"; ctx.strokeText(t,0,0);
  ctx.shadowColor="transparent"; ctx.lineWidth=4; ctx.strokeStyle="#9aa1a9"; ctx.strokeText(t,0,0);
  ctx.fillStyle=g; ctx.fillText(t,0,0); ctx.restore();
}
function spLined(ctx,t,y,size,color,ls,lineCol){   // centred caps with rules either side
  ctx.save(); ctx.font=`${size}px Anton,Impact,sans-serif`; if ("letterSpacing" in ctx) ctx.letterSpacing=ls+"px";
  const w=Math.min(ctx.measureText(t).width, 900); ctx.fillStyle=color; ctx.textAlign="center"; ctx.shadowColor="rgba(0,0,0,.8)"; ctx.shadowBlur=10*SP_S;
  ctx.fillText(t,540,y,900); ctx.fillStyle=lineCol||color; const lw=540-w/2-110;
  if (lw>30){ ctx.fillRect(80,y-size*0.33,lw,5); ctx.fillRect(540+w/2+30,y-size*0.33,lw,5); } ctx.restore();
}
function spBrush(ctx,x,y,w,h,color){
  ctx.save(); ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(x+20,y);
  for (let i=0;i<=12;i++) ctx.lineTo(x+20+(w-20)*i/12, y+(i%2?6:-4));
  ctx.lineTo(x+w+18,y+h*0.3); ctx.lineTo(x+w-4,y+h*0.55); ctx.lineTo(x+w+10,y+h);
  for (let i=12;i>=0;i--) ctx.lineTo(x+(w-10)*i/12, y+h+(i%2?5:-3));
  ctx.lineTo(x-18,y+h*0.62); ctx.lineTo(x+4,y+h*0.4); ctx.closePath(); ctx.fill(); ctx.restore();
}
function spIcon(ctx,kind,cx,cy,r,col){
  ctx.save(); ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=r*0.18; ctx.lineCap="round";
  const C=rr=>{ ctx.beginPath(); ctx.arc(cx,cy,rr,0,7); ctx.stroke(); };
  if (kind==="wheel"){ C(r); C(r*0.3); for (let i=0;i<6;i++){ const a=i*Math.PI/3; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r*0.3,cy+Math.sin(a)*r*0.3); ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); ctx.stroke(); } }
  else if (kind==="speaker"){ ctx.beginPath(); ctx.moveTo(cx-r*0.9,cy-r*0.3); ctx.lineTo(cx-r*0.4,cy-r*0.3); ctx.lineTo(cx+r*0.1,cy-r*0.8); ctx.lineTo(cx+r*0.1,cy+r*0.8); ctx.lineTo(cx-r*0.4,cy+r*0.3); ctx.lineTo(cx-r*0.9,cy+r*0.3); ctx.closePath(); ctx.fill();
    for (const q of [0.5,0.85]){ ctx.beginPath(); ctx.arc(cx+r*0.15,cy,r*q,-0.8,0.8); ctx.stroke(); } }
  else if (kind==="exhaust"){ ctx.lineWidth=r*0.32; ctx.beginPath(); ctx.moveTo(cx-r,cy-r*0.3); ctx.lineTo(cx+r*0.6,cy-r*0.3); ctx.moveTo(cx-r,cy+r*0.35); ctx.lineTo(cx+r*0.6,cy+r*0.35); ctx.stroke(); ctx.lineWidth=r*0.18; ctx.beginPath(); ctx.ellipse(cx+r*0.75,cy,r*0.25,r*0.7,0,0,7); ctx.stroke(); }
  else if (kind==="bar"){ ctx.beginPath(); ctx.moveTo(cx-r,cy-r*0.5); ctx.quadraticCurveTo(cx-r*0.5,cy+r*0.6,cx,cy+r*0.2); ctx.quadraticCurveTo(cx+r*0.5,cy+r*0.6,cx+r,cy-r*0.5); ctx.stroke(); }
  else if (kind==="phone"){ ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(cx-r*0.45,cy-r*0.85,r*0.9,r*1.7,r*0.18); else ctx.rect(cx-r*0.45,cy-r*0.85,r*0.9,r*1.7); ctx.stroke(); }
  else if (kind==="shield"){ ctx.beginPath(); ctx.moveTo(cx-r,cy+r*0.4); ctx.quadraticCurveTo(cx,cy-r*1.2,cx+r,cy+r*0.4); ctx.lineTo(cx-r,cy+r*0.4); ctx.stroke(); }
  else { ctx.beginPath(); for (let i=0;i<16;i++){ const a=i*Math.PI/8, rr=(i%2)?r*0.72:r; ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); } ctx.closePath(); ctx.stroke(); C(r*0.3); }
  ctx.restore();
}
function spIconFor(t){ t=String(t).toLowerCase();
  if (/rim|wheel|disc|brake|galfer|tire|tyre|جنط|فرامل|كاوتش/.test(t)) return "wheel";
  if (/speaker|audio|sound|stereo|سماع|صوت/.test(t)) return "speaker";
  if (/exhaust|pipe|muffler|شكمان|عادم/.test(t)) return "exhaust";
  if (/handle ?bar|grip|lever|mirror|مقود|جادون|مراي/.test(t)) return "bar";
  if (/phone|holder|gps|carplay|android|شاشة|موبايل/.test(t)) return "phone";
  if (/windshield|guard|crash|fairing|airbrush|paint|ppf|wrap|زجاج|حماية|دهان/.test(t)) return "shield";
  return "gear"; }
function spGauge(ctx,cx,cy,r,col){ ctx.save(); ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=7; ctx.lineCap="round";
  ctx.beginPath(); ctx.arc(cx,cy,r,Math.PI*0.85,Math.PI*2.15); ctx.stroke();
  for (let i=0;i<=6;i++){ const a=Math.PI*0.85+i*(Math.PI*1.3/6); ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r*0.72,cy+Math.sin(a)*r*0.72); ctx.lineTo(cx+Math.cos(a)*r*0.86,cy+Math.sin(a)*r*0.86); ctx.stroke(); }
  ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+r*0.55,cy-r*0.35); ctx.stroke(); ctx.beginPath(); ctx.arc(cx,cy,8,0,7); ctx.fill(); ctx.restore(); }
function spPin(ctx,cx,cy,s,col){ ctx.save(); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(cx,cy-s*0.35,s*0.5,Math.PI*0.85,Math.PI*0.15); ctx.lineTo(cx,cy+s*0.75); ctx.closePath(); ctx.fill(); ctx.fillStyle=SP_INK; ctx.beginPath(); ctx.arc(cx,cy-s*0.35,s*0.2,0,7); ctx.fill(); ctx.restore(); }
function spHandset(ctx,cx,cy,s,col){ ctx.save(); ctx.translate(cx,cy); ctx.rotate(-0.6); ctx.fillStyle=col;
  const rr=(x,y,w,h,r)=>{ ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x,y,w,h,r); else ctx.rect(x,y,w,h); ctx.fill(); };
  rr(-s*0.18,-s*0.75,s*0.36,s*1.5,s*0.18); rr(-s*0.18,-s*0.75,s*0.6,s*0.36,s*0.16); rr(-s*0.18,s*0.39,s*0.6,s*0.36,s*0.16); ctx.restore(); }
function spRound(ctx,x,y,w,h,r){ ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x,y,w,h,r); else ctx.rect(x,y,w,h); }
// social posts keep only short, factual add-ons: no phone numbers, prices, greetings, sales talk or emojis
const SOCIAL_FLUFF = /(بسم الله|ما ?شا+ء? الله|الحمد|للبيع|معروض|نادر|ممتاز|زيرو|وحش|السعر|سعر|للتواصل|تواصل|واتس|اتصال|معاينة|تفاوض|مصاريف|جاهز|سخاء|for sale|rare|mint|beast|price|negotiable|call|whatsapp|contact|dm|inbox)/i;
const SOCIAL_DUP = /^(الموديل|موديل|العداد|عداد|المرور|الرخصة|حالة الرخصة|بيانات|المواصفات|التعديلات|model|mileage|km|license|specs)/i;   // already in the specs, or a heading
function socialAddons(list){
  return list.map(s=>s.replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu,"").replace(/\s*\([^)]*\)/g,"")
      .replace(/\s*(و?نظافة فائقة|و?لمعة مميزة|بحالة الزيرو|مميز[ةه]?)\s*/g," ").replace(/[.:،,\s]+$/,"").replace(/\s+/g," ").trim())
    .filter(s=>s.length>1 && s.length<=40 && !/\d{7,}/.test(s.replace(/[\s\-.]/g,"")) && !SOCIAL_FLUFF.test(s) && !SOCIAL_DUP.test(s));
}
function addonParts(t){ return String(t||"").split(/\n|,(?!\d)|،|•|;|\s[-–]\s/).map(s=>s.replace(/^[\s\-*–]+/,"").trim()).filter(s=>s.length>1); }
// poster title: the model without the make in front ("Kawasaki Concours 14" under "KAWASAKI" reads "CONCOURS 14")
function modelTitle(L){ const f = L.f||{}, b = String(f.brand||"").trim(); let m = String(f.model || titleOf(L)).trim();
  if (b && f.model){ const k = s => s.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g,""), kb = k(b);
    for (let i = 1; i <= m.length; i++){ if (k(m.slice(0,i)) === kb){ const rest = m.slice(i).replace(/^[\s\-–:,.]+/,""); if (rest) m = rest; break; } if (k(m.slice(0,i)).length > kb.length) break; } }
  return m; }
// a seller's own list title ("Key Features & Upgrades:", "Extras") is not an add-on
function isAddonHeading(t){ t = String(t||"").trim();
  if (/:$/.test(t) && t.split(/\s+/).length <= 6) return true;
  return /^(the\s+)?(key\s+|main\s+|other\s+)?(features?|upgrades?|add[\s-]?ons?|extras?|accessories|modifications?|mods|specs?|specifications?|options?)(\s*(&|and|\/|,)\s*(features?|upgrades?|add[\s-]?ons?|extras?|accessories|modifications?|mods|options?))*\s*:?$/i.test(t); }
function spList(L){   // add-ons the seller typed, one per line/comma; without any, the main specs
  let raw = addonParts(L.f.addons).map(t=>t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,"").trim()).filter(t=>t.length>1);
  const stop = raw.findIndex(t=>/:$/.test(t) && /^(condition|notes?|price|contact|location|maintenance|service|history|papers|documents)\b/i.test(t));
  if (stop >= 0) raw = raw.slice(0, stop);   // a later "Condition:" section is not add-ons
  raw = raw.filter(t=>!isAddonHeading(t));
  let a = SOCIAL_POST ? socialAddons(raw) : raw;
  if (a.length) return {head:"ADD-ONS & FEATURES", items:a};
  return {head:"SPECS", items: rows(L).filter(([k])=>!/^(brand|model year|mileage|condition|engine size|original paint|transmission)$/i.test(k)).map(([k,v])=>k+": "+v)};
}
async function drawShowPoster(ctx, L, id){
  const f = L.f||{}, F = s=>`${s}px Anton,Impact,sans-serif`, B = s=>`600 ${s}px Inter,Arial,sans-serif`;
  // the make's colour leads (price strip, rules, icons, footer); a lighter shade of it for the tag strip
  const SP_OR = makeColor(f.brand), SP_OR2 = mixHex(SP_OR, "#ffffff", 0.45), ON = inkOn(SP_OR), GLOW = hexRgb(SP_OR);
  const [photo] = await loadPhotoImgs(posterPhotos(L), 1); const mlogo = await logoForMake(f.brand);
  // background: the seller's first photo over its own blurred copy, faded top and bottom, warm glow
  ctx.fillStyle=SP_INK; ctx.fillRect(0,0,1080,1350);
  let ptop = 120;
  if (photo){
    ctx.save(); ctx.filter=`blur(${28*SP_S}px) brightness(.45)`; spCover(ctx,photo,-60,-60,1200,1470,0.5); ctx.restore();
    const RY=120, RH=780, ar=photo.naturalWidth/photo.naturalHeight;
    if (ar > 1.15*1080/RH){ const h=1080/ar; ptop=RY+RH-h-20; ctx.drawImage(photo,0,ptop,1080,h); } else spCover(ctx,photo,0,RY,1080,RH,0.55);
  }
  let g=ctx.createLinearGradient(0,ptop,0,ptop+170); g.addColorStop(0,"rgba(14,15,18,.95)"); g.addColorStop(1,"rgba(14,15,18,0)"); ctx.fillStyle=g; ctx.fillRect(0,ptop,1080,170);
  g=ctx.createLinearGradient(0,760,0,905); g.addColorStop(0,"rgba(14,15,18,0)"); g.addColorStop(1,"rgba(14,15,18,1)"); ctx.fillStyle=g; ctx.fillRect(0,760,1080,145);
  g=ctx.createRadialGradient(540,-80,40,540,-80,700); g.addColorStop(0,`rgba(${GLOW},.55)`); g.addColorStop(1,`rgba(${GLOW},0)`); ctx.fillStyle=g; ctx.fillRect(0,0,1080,700);
  // the make: its logo when the admin added one, otherwise its name
  if (mlogo){
    const r=Math.min(380/mlogo.naturalWidth, 104/mlogo.naturalHeight), w=mlogo.naturalWidth*r, h=mlogo.naturalHeight*r;
    ctx.save(); ctx.shadowColor="rgba(0,0,0,.7)"; ctx.shadowBlur=18*SP_S; ctx.drawImage(mlogo,540-w/2,20+(104-h)/2,w,h); ctx.restore();
  } else if (f.brand) spLined(ctx, String(f.brand).toUpperCase(), 88, 44, "#ffffff", 10, SP_OR);
  // model in chrome; a long model spills its last words onto a ruled line
  const model = modelTitle(L).toUpperCase(); let title = model, trim = "";
  ctx.font = F(150); if (ctx.measureText(title).width > 960){ const w = model.split(/\s+/); if (w.length>2){ title = w.slice(0,2).join(" "); trim = w.slice(2).join(" "); } }
  const tf = spFit(ctx, F, 150, 64, title, 940); spChrome(ctx, title, 548, 250, tf);
  if (trim) spLined(ctx, trim, 322, 46, "#f2f2f2", 14);
  const eng = f.engine ? fmt(f.engine)+" "+(f.engine_unit==="ci" ? "ci" : "cc") : "";
  const sub = [f.year, eng, L.type==="car" ? f.gearbox : ""].filter(Boolean).join("  •  ");
  if (sub){ ctx.save(); ctx.font=F(38); if ("letterSpacing" in ctx) ctx.letterSpacing="6px"; ctx.textAlign="center"; ctx.fillStyle="#f2f2f2"; ctx.shadowColor="rgba(0,0,0,.85)"; ctx.shadowBlur=10*SP_S; ctx.fillText(sub, 540, trim?380:322); ctx.restore(); }
  // mileage and price
  if (f.mileage !== undefined && f.mileage !== ""){
    ctx.save(); ctx.fillStyle="rgba(14,15,18,.88)"; ctx.strokeStyle="#5b6068"; ctx.lineWidth=3; spRound(ctx,36,906,430,104,52); ctx.fill(); ctx.stroke(); ctx.restore();
    spGauge(ctx,108,968,42,SP_OR);
    const km = fmt(f.mileage)+" "+(f.mileage_unit==="mi"?"mi":"km");
    ctx.save(); ctx.fillStyle="#fff"; spFit(ctx,F,64,36,km,280); ctx.fillText(km,168,982); ctx.restore();
  }
  spBrush(ctx,500,888,548,104,SP_OR);
  const price = priceStr(f);
  ctx.save(); ctx.translate(774,972); ctx.transform(1,0,-0.18,1,0,0); ctx.textAlign="center"; ctx.fillStyle=ON; ctx.shadowColor="rgba(0,0,0,.45)"; ctx.shadowBlur=8*SP_S; ctx.shadowOffsetY=4*SP_S;
  spFit(ctx,F,86,40,price,500); ctx.fillText(price,0,0); ctx.restore();
  const tag = [f.condition, f.paint==="Yes" ? "Original paint" : ""].filter(Boolean).join(" · ").toUpperCase();
  if (tag){ spBrush(ctx,560,1000,420,44,SP_OR2); ctx.save(); ctx.translate(770,1035); ctx.transform(1,0,-0.18,1,0,0); ctx.textAlign="center"; ctx.fillStyle=inkOn(SP_OR2); if ("letterSpacing" in ctx) ctx.letterSpacing="3px"; spFit(ctx,F,36,22,tag,380); ctx.fillText(tag,0,0); ctx.restore(); }
  // add-ons (or specs) panel
  const PX=36, PY=1084, PW=1008, PH=142, list=spList(L);
  if (list.items.length){
    let items=list.items.slice(0,8), more=0; if (list.items.length>8){ items=list.items.slice(0,7); more=list.items.length-7; }
    ctx.save(); ctx.fillStyle="rgba(20,21,25,.92)"; ctx.strokeStyle=SP_OR; ctx.lineWidth=3; spRound(ctx,PX,PY,PW,PH,22); ctx.fill(); ctx.stroke();
    ctx.font=F(30); if ("letterSpacing" in ctx) ctx.letterSpacing="4px"; const hw=ctx.measureText(list.head).width+60;
    ctx.fillStyle=SP_INK; spRound(ctx,540-hw/2,PY-22,hw,44,22); ctx.fill(); ctx.stroke();
    ctx.textAlign="center"; ctx.fillStyle="#fff"; ctx.fillText(list.head,540,PY+11); ctx.restore();
    ctx.save(); ctx.font=B(24); ctx.fillStyle="#eceae6";
    items.forEach((t,i)=>{ const x=PX+28+(i%2)*496, y=PY+44+((i/2)|0)*28;
      spIcon(ctx,spIconFor(t),x+12,y-8,11,SP_OR);
      let s=t; while (s.length>3 && ctx.measureText(s).width>420) s=s.slice(0,-2); if (s!==t) s=s.trim()+"…"; ctx.fillText(s,x+36,y); });
    if (more){ ctx.fillStyle=SP_OR2; ctx.font=`700 24px Inter,Arial,sans-serif`; ctx.fillText("+ "+more+" more · scan the code",PX+28+496+36,PY+44+3*28); }
    ctx.restore();
  }
  // footer: where it is · QR to the full ad · how to reach the seller
  const FY=1240, p=phoneOf(L), showP = p && !SOCIAL_POST && (ADMIN_PAGE||POST_PAGE) && !(f.show_phone===false);
  ctx.fillStyle="#1a1b1f"; ctx.fillRect(0,FY,1080,84); ctx.fillStyle=SP_OR; ctx.fillRect(0,FY,1080,4); ctx.fillRect(0,1322,1080,28);
  ctx.save(); ctx.fillStyle="#111"; ctx.font=`700 20px Inter,Arial,sans-serif`; ctx.textAlign="center";
  ctx.fillText(baseUrl().replace(/^https?:\/\//,"")+"   ·   scan the code for all photos & details",540,1343); ctx.restore();
  spPin(ctx,62,FY+40,46,SP_OR);
  ctx.save(); ctx.fillStyle="#bdbab4"; ctx.font=B(21); ctx.fillText("Location",98,FY+33); ctx.fillStyle="#fff"; spFit(ctx,F,42,26,marketName(marketOf(L)),370); ctx.fillText(marketName(marketOf(L)),98,FY+75); ctx.restore();
  ctx.fillStyle="#fff"; ctx.fillRect(500,FY+2,80,80); drawQR(canvasPainter(ctx,1), hdLink(id), 500, FY+2, 80);
  spHandset(ctx,640,FY+42,44,SP_OR);
  ctx.save(); ctx.fillStyle="#bdbab4"; ctx.font=B(21); ctx.fillText(showP?"Call / WhatsApp":"Contact the seller",676,FY+33);
  const ct = showP ? p : "On the ad (scan)"; ctx.fillStyle="#fff"; spFit(ctx,F,42,24,ct,380); ctx.fillText(ct,676,FY+75); ctx.restore();
}
async function exportShowPoster(L, id){
  if (!SHOW_TYPES.includes(L.type)) return exportGroupPoster(L, id);
  await ensureFonts(); try { await document.fonts.load('40px Anton'); } catch(e){}
  if (!L.photos || !L.photos.length) L.photos = await loadPhotos({id,L});
  const c = document.createElement("canvas"); c.width = 1080*POSTER_X; c.height = 1350*POSTER_X;
  const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.scale(POSTER_X, POSTER_X); SP_S = POSTER_X;
  FLYER_IMAGE = true; try { await drawShowPoster(ctx, L, id); } finally { FLYER_IMAGE = false; SP_S = 1; }
  const blob = await new Promise(r=>c.toBlob(r,"image/jpeg",0.9));
  const file = new File([blob], fileBase(L)+"-showcase.jpg", {type:"image/jpeg"});
  const data = { files:[file], text: shareText(L,id).trim() };
  if (navigator.canShare && navigator.canShare({files:[file]})){
    try { await navigator.share(data); return; }
    catch(e){ if (e && e.name==="AbortError") return; if (e && e.name==="NotAllowedError"){ shareAgainSheet(data); return; } }
  }
  await saveFile(file.name, blob, c.toDataURL("image/jpeg",0.9));
}


/* ---------- Collage poster: the seller's own photos, unfiltered (1 big + 2 small), key facts underneath ----------
   Any category. Same 4:5 size as the other group posters, drawn at POSTER_X. */
function spTile(ctx, im, x, y, w, h, r){
  ctx.save(); spRound(ctx, x, y, w, h, r); ctx.clip();
  if (im) spCover(ctx, im, x, y, w, h, 0.5); else { ctx.fillStyle = "#1c1d22"; ctx.fillRect(x, y, w, h); }
  ctx.restore();
}
// The make's own colour for the collage accents (price tile, rules, icons, strips); other makes keep High End orange
const MAKE_COLORS = {
  "ducati":"#cc0000", "harleydavidson":"#f26f21", "harley":"#f26f21", "bmw":"#1c69d4", "bmwmotorrad":"#1c69d4", "ktm":"#ff6600",
  "honda":"#cc0000", "yamaha":"#0a3d91", "kawasaki":"#69be28", "suzuki":"#0057b8", "indian":"#8b1e2b", "aprilia":"#c8102e",
  "ferrari":"#d40000", "lamborghini":"#ddb321", "audi":"#bb0a30", "landrover":"#005a2b", "rolex":"#006039",
  "triumph":"#2f6f9f", "mvagusta":"#b0122b", "royalenfield":"#b5121b", "canam":"#f5c400", "polaris":"#0072ce", "vespa":"#6fa8a6",
  "mercedesbenz":"#6b7780", "mercedes":"#6b7780", "porsche":"#d5001c", "toyota":"#eb0a1e", "mclaren":"#ff8000", "maserati":"#1f3f7a",
  "jeep":"#4b5320", "tesla":"#cc0000", "mini":"#2b2b2b", "volkswagen":"#1e4fa0", "nissan":"#c3002f", "bentley":"#2b5a3e",
  "omega":"#c8102e", "tissot":"#e2001a", "tagheuer":"#009a44", "breitling":"#f2b200", "cartier":"#b5121b", "seiko":"#1a3d8f",
  "longines":"#2a4f86", "hublot":"#8c8c8c", "gucci":"#1b5e20", "citizen":"#0057a0", "patekphilippe":"#1b3a6b", "audemarspiguet":"#1b1b1b",
  "alpinestars":"#e30613", "dainese":"#e2001a", "agv":"#e30613", "shoei":"#e2001a", "arai":"#c8102e", "michelin":"#27509b", "pirelli":"#ffd100"
};
const MAKE_KEYS = Object.keys(MAKE_COLORS).sort((a,b)=>b.length-a.length);
function makeColor(brand){ const k = mkKey(brand); if (!k) return SP_OR; if (MAKE_COLORS[k]) return MAKE_COLORS[k];
  const hit = MAKE_KEYS.find(m => m.length > 2 && k.startsWith(m)); return hit ? MAKE_COLORS[hit] : SP_OR; }
function hexRgb(hex){ const n=parseInt(hex.slice(1),16); return `${n>>16},${(n>>8)&255},${n&255}`; }
function mixHex(a, b, t){ const A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16), m=s=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);
  return "#"+((1<<24)|(m(16)<<16)|(m(8)<<8)|m(0)).toString(16).slice(1); }
function inkOn(hex){ const n=parseInt(hex.slice(1),16), r=n>>16, g=(n>>8)&255, b=n&255; return (0.299*r+0.587*g+0.114*b) > 165 ? "#111111" : "#ffffff"; }
async function drawCollagePoster(ctx, L, id){
  const f = L.f||{}, F = s=>`${s}px Anton,Impact,sans-serif`, B = s=>`600 ${s}px Inter,Arial,sans-serif`;
  const AC = makeColor(f.brand), ON = inkOn(AC);
  const ph = await loadPhotoImgs(posterPhotos(L), 3);
  ctx.fillStyle = SP_INK; ctx.fillRect(0,0,1080,1350);
  // heading: make, then the model (or the listing title)
  const brand = String(f.brand||"").trim(), title = modelTitle(L);
  if (brand) spLined(ctx, brand.toUpperCase(), 58, 30, "#d9d6cf", 8, AC);
  ctx.save(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; const tf = spFit(ctx, F, 76, 40, title.toUpperCase(), 1000);
  ctx.font = F(tf); ctx.fillText(title.toUpperCase(), 540, brand ? 136 : 110, 1000); ctx.restore();
  // photos: one big on the left, two stacked on the right; fewer photos take the space
  const PY = 160, PH = 830, G = 12;
  if (ph.length >= 3){ spTile(ctx, ph[0], 20, PY, 686, PH, 18); const h2 = (PH-G)/2; spTile(ctx, ph[1], 718, PY, 342, h2, 18); spTile(ctx, ph[2], 718, PY+h2+G, 342, h2, 18); }
  else if (ph.length === 2){ spTile(ctx, ph[0], 20, PY, 686, PH, 18); spTile(ctx, ph[1], 718, PY, 342, PH, 18); }
  else spTile(ctx, ph[0], 20, PY, 1040, PH, 18);
  // fact tiles: price first, then what this listing has (mileage, year, engine, condition)
  const facts = [];
  if (f.mileage !== undefined && f.mileage !== "") facts.push(["Mileage", fmt(f.mileage)+" "+(f.mileage_unit==="mi"?"mi":"km")]);
  if (f.year) facts.push(["Year", String(f.year)]);
  if (f.engine) facts.push(["Engine", fmt(f.engine)+" "+(f.engine_unit==="ci"?"ci":"cc")]);
  if (facts.length < 3 && f.condition) facts.push(["Condition", String(f.condition)]);
  if (facts.length < 3 && L.type==="car" && f.gearbox) facts.push(["Gearbox", String(f.gearbox)]);
  const shown = facts.slice(0,3), TY = 1006, TH = 118;
  const PW = shown.length ? 1040 - shown.length*(196+G) : 1040;
  ctx.save(); ctx.fillStyle = AC; spRound(ctx, 20, TY, PW, TH, 16); ctx.fill();
  ctx.fillStyle = ON==="#ffffff" ? "rgba(255,255,255,.75)" : "rgba(0,0,0,.6)"; ctx.font = B(20); ctx.fillText("PRICE", 44, TY+36);
  const price = priceStr(f); ctx.fillStyle = ON; spFit(ctx, F, 64, 30, price, PW-48); ctx.fillText(price, 44, TY+98); ctx.restore();
  shown.forEach(([k,v], i)=>{
    const x = 20 + PW + G + i*(196+G);
    ctx.save(); ctx.fillStyle = "#1c1d22"; ctx.strokeStyle = "#3a3c43"; ctx.lineWidth = 2; spRound(ctx, x, TY, 196, TH, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#9f9b93"; ctx.font = B(19); ctx.fillText(k.toUpperCase(), x+18, TY+36);
    ctx.fillStyle = "#fff"; spFit(ctx, F, 40, 22, v, 164); ctx.fillText(v, x+18, TY+90); ctx.restore();
  });
  // add-ons the seller wrote, on up to two lines, whole items only; what doesn't fit is counted
  const extras = spList(L); if (extras.head !== "SPECS" && extras.items.length){
    ctx.save(); ctx.font = B(22); ctx.fillStyle = "#d9d6cf"; const SEP = "  ·  ", MAXW = 1040, lines = [[]]; let i = 0;
    for (; i < extras.items.length; i++){ const it = extras.items[i], cur = lines[lines.length-1], test = [...cur, it].join(SEP);
      if (ctx.measureText(test).width <= MAXW || !cur.length){ cur.push(it); continue; }
      if (lines.length === 2) break; lines.push([it]); }
    const count = ()=>lines.reduce((n,l)=>n+l.length,0);
    if (count() < extras.items.length){ const l = lines[lines.length-1], tail = ()=>`${SEP}+${extras.items.length-count()} more`;
      while (l.length > 1 && ctx.measureText(l.join(SEP)+tail()).width > MAXW) l.pop();
      lines[lines.length-1] = [l.join(SEP)+tail()]; }
    lines.forEach((l,k)=>{ let t = l.join(SEP); while (t.length > 3 && ctx.measureText(t).width > MAXW) t = t.slice(0,-2).trim()+"…"; ctx.fillText(t, 20, TY+TH+40+k*36); });
    ctx.restore();
  }
  // footer, as on the showcase poster
  const FY=1240, p=phoneOf(L), showP = p && (ADMIN_PAGE||POST_PAGE) && !(f.show_phone===false);
  ctx.fillStyle="#1a1b1f"; ctx.fillRect(0,FY,1080,84); ctx.fillStyle=AC; ctx.fillRect(0,FY,1080,4); ctx.fillRect(0,1322,1080,28);
  ctx.save(); ctx.fillStyle=ON; ctx.font=`700 20px Inter,Arial,sans-serif`; ctx.textAlign="center";
  ctx.fillText(baseUrl().replace(/^https?:\/\//,"")+"   ·   scan the code for all photos & details",540,1343); ctx.restore();
  spPin(ctx,62,FY+40,46,AC);
  const where = String(f.city||f.location||"").trim() || marketName(marketOf(L));
  ctx.save(); ctx.fillStyle="#bdbab4"; ctx.font=B(21); ctx.fillText("Location",98,FY+33); ctx.fillStyle="#fff"; spFit(ctx,F,42,26,where,370); ctx.fillText(where,98,FY+75); ctx.restore();
  ctx.fillStyle="#fff"; ctx.fillRect(500,FY+2,80,80); drawQR(canvasPainter(ctx,1), hdLink(id), 500, FY+2, 80);
  spHandset(ctx,640,FY+42,44,AC);
  ctx.save(); ctx.fillStyle="#bdbab4"; ctx.font=B(21); ctx.fillText(showP?"Call / WhatsApp":"Contact the seller",676,FY+33);
  const ct = showP ? p : "On the ad (scan)"; ctx.fillStyle="#fff"; spFit(ctx,F,42,24,ct,380); ctx.fillText(ct,676,FY+75); ctx.restore();
}
async function exportCollagePoster(L, id){
  await ensureFonts(); try { await document.fonts.load('40px Anton'); } catch(e){}
  if (!L.photos || !L.photos.length) L.photos = await loadPhotos({id,L});
  const c = document.createElement("canvas"); c.width = 1080*POSTER_X; c.height = 1350*POSTER_X;
  const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.scale(POSTER_X, POSTER_X); SP_S = POSTER_X;
  FLYER_IMAGE = true; try { await drawCollagePoster(ctx, L, id); } finally { FLYER_IMAGE = false; SP_S = 1; }
  const blob = await new Promise(r=>c.toBlob(r,"image/jpeg",0.9));
  const file = new File([blob], fileBase(L)+"-collage.jpg", {type:"image/jpeg"});
  const data = { files:[file], text: shareText(L,id).trim() };
  if (navigator.canShare && navigator.canShare({files:[file]})){
    try { await navigator.share(data); return; }
    catch(e){ if (e && e.name==="AbortError") return; if (e && e.name==="NotAllowedError"){ shareAgainSheet(data); return; } }
  }
  await saveFile(file.name, blob, c.toDataURL("image/jpeg",0.9));
}

/* ---------- Brands and models that sellers typed as "Other", added to the lists by an admin ----------
   Kept in the catalog_extras table (public read, admin write). Cached so the pickers have them at once. */
const EXTRA_DB = {bike:BIKE_DB, car:CAR_DB, watch:WATCH_DB};
function catKnown(t, brand, model){
  const DB = EXTRA_DB[t]; if (!DB) return true;
  const b = Object.keys(DB).find(x=>x.toLowerCase()===String(brand||"").trim().toLowerCase());
  return !!b && (!model || DB[b].some(m=>m.toLowerCase()===String(model).trim().toLowerCase()));
}
function mergeExtras(rows){
  (rows||[]).forEach(r=>{
    const DB = EXTRA_DB[r.type]; if (!DB || !r.brand) return;
    const b = Object.keys(DB).find(x=>x.toLowerCase()===r.brand.toLowerCase()) || r.brand;
    DB[b] = DB[b] || [];
    if (r.model && !DB[b].some(m=>m.toLowerCase()===r.model.toLowerCase())) DB[b].push(r.model);
    if (r.type==="bike" && r.model && r.year_from){ BIKE_YEARS[b] = BIKE_YEARS[b] || {}; BIKE_YEARS[b][r.model] = BIKE_YEARS[b][r.model] || [[r.year_from, r.year_to||null]]; }
  });
}
try { mergeExtras(JSON.parse(localStorage.getItem("he_extras")||"[]")); } catch(e){}
(async()=>{ try {
  if (!sb) return;
  const {data} = await sb.from("catalog_extras").select("type,brand,model,year_from,year_to");
  if (!data) return; try { localStorage.setItem("he_extras", JSON.stringify(data)); } catch(e){}
  const before = JSON.stringify([BIKE_DB, CAR_DB, WATCH_DB]); mergeExtras(data);
  if (before !== JSON.stringify([BIKE_DB, CAR_DB, WATCH_DB])){   // a form already open gets the new entries too
    const pb = document.getElementById("p_brand");
    if (pb){ const DB = EXTRA_DB[type]; const have = new Set([...pb.options].map(o=>o.value)); const other = [...pb.options].find(o=>o.value==="__other");
      Object.keys(DB||{}).sort((a,b)=>a.localeCompare(b)).forEach(b=>{ if (!have.has(b)){ const o=document.createElement("option"); o.value=b; o.textContent=b; pb.insertBefore(o, other||null); } });
      if (window.syncBikePickers) syncBikePickers(); }
  }
} catch(e){} })();

/* ---------- Instagram / Facebook / WhatsApp: the social poster and caption (admin page and poster.html) ---------- */
const SOCIAL_TAGS = {bike:"#motorcycle #bikersofegypt #motorcycleforsale", car:"#carsforsale #egyptcars #luxurycars", watch:"#watches #luxurywatch #watchforsale",
  gear:"#motorcyclegear #ridinggear", acc:"#motorcycleparts #motorcycleaccessories", boat:"#yacht #marine #boatforsale", equine:"#horses #equestrian",
  dune:"#buggy #atv #desert", art:"#art #modernart", estate:"#realestate #egypt", bag:"#luxury #boutique"};
// Short and factual: title, price, key specs, a few clean extras, the link. No seller free text, phone numbers or sales talk.
function socialCaption(L,id){
  const skip = /^(brand|builder \/ brand|add-ons|options & extras|description|notes?|details)$/i;
  const specs = rows(L).filter(([k,v])=>!skip.test(k) && String(v).length<=40 && !/\n/.test(String(v)) && !/\d{7,}/.test(String(v).replace(/[\s\-.]/g,"")))
    .map(([k,v])=>`${k}: ${String(v).replace(/\s*\([^)]*\)/g,"")}`).slice(0,6);
  const extras = socialAddons(addonParts(L.f.addons)).slice(0,6);
  let t = `${titleOf(L)}\n${priceStr(L.f)}\n\n${specs.join("\n")}\n`;
  if (extras.length) t += `Extras: ${extras.join(", ")}\n`;
  t += `\nDetails & seller contact: ${linkFor(id).replace(/^https?:\/\//,"")} (link in bio)\n\n`;
  t += `#highendcommunities #egypt ${SOCIAL_TAGS[L.type]||""}\n\nHigh End Communities lists items only. Check ownership papers before you pay.`;
  return t.replace(/\n{3,}/g,"\n\n").slice(0,2200);
}
// style: "collage" (any category), "showcase" (motorcycles & cars), "classic"; left out, motorcycles and cars get showcase, the rest classic
async function socialPoster(L,id,X=2,q=0.88,style){
  await ensureFonts(); if (!L.photos || !L.photos.length) L.photos = await loadPhotos({id,L});
  const c = document.createElement("canvas"); c.width = 1080*X; c.height = 1350*X;   // 2160 × 2700 (4:5): Instagram's tallest feed size
  SOCIAL_POST = true; FLYER_IMAGE = true;
  try {
    if (style==="collage"){ const ctx=c.getContext("2d"); ctx.imageSmoothingQuality="high"; ctx.scale(X,X); SP_S=X; await drawCollagePoster(ctx,L,id); }
    else if (style!=="classic" && SHOW_TYPES.includes(L.type)){ const ctx=c.getContext("2d"); ctx.imageSmoothingQuality="high"; ctx.scale(X,X); SP_S=X; await drawShowPoster(ctx,L,id); }
    else { const k = 1080*X/GW; await drawGroupPoster(canvasPainter(c.getContext("2d"),k), L, id, k); }
  } finally { SOCIAL_POST = false; FLYER_IMAGE = false; SP_S = 1; }
  return c.toDataURL("image/jpeg", q);
}
