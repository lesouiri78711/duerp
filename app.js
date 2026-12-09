'use strict';

const KEY = 'duerp_v2';
const G_LAB = {1:'1 · Bénin',2:'2 · Modéré',3:'3 · Grave',4:'4 · Très grave'};
const F_LAB = {1:'1 · Rare',2:'2 · Occasionnel',3:'3 · Fréquent',4:'4 · Permanent'};
const STATUTS = ['À faire','En cours','Réalisé','Non retenu'];
const TABS = [['entreprise','Entreprise'],['unites','Unités & risques'],['actions','Plan d\'actions'],['document','Document']];

let state = {dossiers:[], activeId:null, tab:'entreprise', modal:null};
let app, topbar, modalEl, docEl;

function uid(){ return Math.random().toString(36).slice(2,9); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function today(){ return new Date().toISOString().slice(0,10); }
function frDate(s){ if(!s) return ''; const p=String(s).split('-'); return p.length===3 ? p[2]+'/'+p[1]+'/'+p[0] : s; }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify({dossiers:state.dossiers, activeId:state.activeId})); }catch(e){} }
function load(){ try{ const raw=localStorage.getItem(KEY); if(raw){ const p=JSON.parse(raw); state.dossiers=p.dossiers||[]; state.activeId=p.activeId||null; } }catch(e){} }
function dossier(){ return state.dossiers.find(d=>d.id===state.activeId) || null; }
function crit(r){ return (Number(r.g)||1)*(Number(r.f)||1); }
function niv(c){ if(c>=8) return {l:'Élevé', c:'p1'}; if(c>=4) return {l:'Moyen', c:'p2'}; return {l:'Faible', c:'p3'}; }
function allRisks(d){ const out=[]; (d.units||[]).forEach(u=>{ (u.risques||[]).forEach(r=>out.push({u:u, r:r, c:crit(r)})); }); return out; }
function download(name, content, type){
  const b = new Blob([content], {type: type || 'text/plain;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 3000);
}

/* ---------- données ---------- */
function newDossier(meta){
  const sec = SECTEURS.find(s=>s.id===meta.secteur);
  const d = {
    id: uid(), nom: meta.nom || 'Entreprise', siret:'', secteur: meta.secteur || '',
    activite: sec ? sec.nom : '', effectif: meta.effectif || '', adresse:'',
    responsable:'', referent:'', date: today(), version:'1.0', notes:'',
    units: [], historique: [{date: today(), version:'1.0', note:'Création du document'}]
  };
  if(sec) d.units = sec.units.map(u=>({
    id: uid(), nom: u.nom, desc: u.desc || '', effectif: '',
    risques: u.risques.map(r=>({
      id: uid(), fam: r.fam, sit: r.sit, pop: r.pop || '', g: r.g, f: r.f,
      exist: r.exist || '', act: r.act || '', resp:'', delai:'', cout:'', statut:'À faire'
    }))
  }));
  if(sec && meta.fams && meta.fams.length){
    d.units = d.units.map(function(u){
      u.risques = u.risques.filter(function(r){ return meta.fams.indexOf(r.fam)>=0; });
      return u;
    }).filter(function(u){ return u.risques.length; });
  }
  state.dossiers.unshift(d); state.activeId = d.id; state.tab = 'entreprise';
  save(); render();
}

/* ---------- rendu ---------- */
function render(){
  const d = dossier();
  topbar.innerHTML = d ? barreDossier(d) : barreAccueil();
  app.innerHTML = d ? vueDossier(d) : vueAccueil();
  hydrateMedia();
  if(state.modal) renderModal(); else modalEl.className='modal hidden', modalEl.innerHTML='';
  window.scrollTo(0,0);
}

function barreAccueil(){
  return '<div class="brand"><span class="logo">DU</span><div><strong>DUERP</strong><small>Document unique d\'évaluation des risques</small></div></div>';
}
function barreDossier(d){
  return '<div class="toprow"><button class="iconbtn" data-act="back" aria-label="Retour">←</button>' +
    '<div class="tname"><strong>'+esc(d.nom)+'</strong><small>'+esc(d.activite||'')+'</small></div></div>' +
    '<nav class="tabs">'+TABS.map(t=>'<button class="tab '+(state.tab===t[0]?'on':'')+'" data-act="tab" data-tab="'+t[0]+'">'+t[1]+'</button>').join('')+'</nav>';
}

function vueAccueil(){
  let h = '<section class="hero"><h1>Le document unique, sans prise de tête</h1>'+
    '<p>Choisissez le secteur, l\'application préremplit les risques, les cotations et les actions de prévention. Vous ajustez, vous imprimez, le DUERP est prêt.</p>'+
    '<button class="btn primary" data-act="new-dossier">Créer un dossier</button></section>'+stepsHTML();
  if(!state.dossiers.length){
    h += '<section class="empty"><h2>Aucun dossier pour l\'instant</h2><p>Un dossier = une entreprise. Vous pouvez en créer autant que vous voulez.</p></section>';
  } else {
    h += '<section class="list"><h2>Mes dossiers</h2>' + state.dossiers.map(d=>{
      const rs = allRisks(d); const eleve = rs.filter(x=>x.c>=8).length;
      return '<article class="card" data-act="open-dossier" data-id="'+d.id+'">'+
        '<div class="cardhead"><strong>'+esc(d.nom)+'</strong><span class="badge">v'+esc(d.version)+'</span></div>'+
        '<p class="muted">'+esc(d.activite||'Secteur non défini')+' · '+esc(d.effectif||'effectif ?')+'</p>'+
        '<p class="stats">'+rs.length+' risques · <span class="'+ (eleve?'danger':'ok') +'">'+eleve+' critiques</span> · maj '+frDate(d.date)+'</p>'+
        '<div class="cardactions"><button class="btn small" data-act="open-dossier" data-id="'+d.id+'">Ouvrir</button>'+
        '<button class="btn small ghost" data-act="dup-dossier" data-id="'+d.id+'">Dupliquer</button>'+
        '<button class="btn small danger" data-act="del-dossier" data-id="'+d.id+'">Supprimer</button></div></article>';
    }).join('') + '</section>';
  }
  h += '<p class="legal">Outil de rédaction. Le document produit doit être relu et validé par l\'employeur, et mis à jour au moins une fois par an.</p>';
  return h;
}

function vueDossier(d){
  if(state.tab==='unites') return vueUnites(d);
  if(state.tab==='actions') return vueActions(d);
  if(state.tab==='document') return vueDocument(d);
  return vueEntreprise(d);
}

function champ(label, key, val, opts){
  opts = opts || {};
  const type = opts.type || 'text';
  return '<label class="field"><span>'+label+'</span><input type="'+type+'" data-meta="'+key+'" value="'+esc(val)+'" placeholder="'+esc(opts.ph||'')+'"></label>';
}

function vueEntreprise(d){
  const opts = SECTEURS.map(s=>'<option value="'+s.id+'" '+(d.secteur===s.id?'selected':'')+'>'+esc(s.nom)+'</option>').join('');
  return '<section class="block"><h2>Identité de l\'entreprise</h2>'+
    '<div class="grid2">'+
      champ('Raison sociale','nom',d.nom,{ph:'Garage Martin'})+
      champ('SIRET','siret',d.siret,{ph:'123 456 789 00012'})+
      '<label class="field"><span>Secteur d\'activité</span><select data-meta="secteur">'+opts+'</select></label>'+
      champ('Effectif','effectif',d.effectif,{ph:'6 salariés'})+
      champ('Adresse','adresse',d.adresse,{ph:'12 rue…, 78200 Mantes-la-Jolie'})+
      champ('Responsable / employeur','responsable',d.responsable,{ph:'Nom du gérant'})+
      champ('Référent sécurité','referent',d.referent,{ph:'Nom, fonction'})+
      champ('Date du document','date',d.date,{type:'date'})+
      champ('Version','version',d.version,{ph:'1.0'})+
    '</div>'+
    '<div class="actions-row"><button class="btn" data-act="load-sector">Charger les risques du secteur</button></div>'+
    '<p class="hint">Le chargement ajoute les unités de travail et les risques types du secteur choisi, sans supprimer ce que vous avez déjà saisi.</p>'+
    (d.notes!==undefined ? '<label class="field"><span>Notes internes</span><textarea rows="3" data-meta="notes" placeholder="Contexte, particularités du site…">'+esc(d.notes)+'</textarea></label>' : '')+
    '</section>'+
    '<section class="block"><h2>Ce que contient le document</h2><ul class="check">'+
    '<li>Inventaire des risques par unité de travail</li><li>Cotation gravité × fréquence et hiérarchisation</li>'+
    '<li>Mesures de prévention existantes et actions à mener</li><li>Plan d\'actions avec pilote, délai, coût et statut</li>'+
    '<li>Traçabilité des mises à jour et validation par l\'employeur</li></ul></section>';
}

function vueUnites(d){
  if(!d.units.length){
    return '<section class="empty"><h2>Aucune unité de travail</h2><p>Une unité de travail regroupe des salariés exposés aux mêmes risques : atelier, bureau, chantier, boutique…</p><button class="btn primary" data-act="add-unit">Ajouter une unité</button></section>';
  }
  return d.units.map(u=>{
    const cards = u.risques.map((r,i)=>{
      const c = crit(r), n = niv(c);
      return '<article class="risk" data-uid="'+u.id+'" data-rid="'+r.id+'">'+
        '<header><span class="num">'+(i+1)+'</span><input class="fam" data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="fam" value="'+esc(r.fam)+'" aria-label="Famille de risque">'+
        '<span class="chip '+n.c+'">'+c+' · '+n.l+'</span>'+
        '<button class="iconbtn del" data-act="del-risk" data-uid="'+u.id+'" data-rid="'+r.id+'" aria-label="Supprimer">✕</button></header>'+
        '<label class="field"><span>Situation d\'exposition</span><textarea rows="2" data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="sit">'+esc(r.sit)+'</textarea></label>'+
        '<div class="grid2">'+
          '<label class="field"><span>Gravité</span><select data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="g">'+[1,2,3,4].map(v=>'<option value="'+v+'" '+(Number(r.g)===v?'selected':'')+'>'+G_LAB[v]+'</option>').join('')+'</select></label>'+
          '<label class="field"><span>Fréquence</span><select data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="f">'+[1,2,3,4].map(v=>'<option value="'+v+'" '+(Number(r.f)===v?'selected':'')+'>'+F_LAB[v]+'</option>').join('')+'</select></label>'+
          '</div><details class="more"><summary>Population, suivi, pilote et coût</summary><div class="grid2"><label class="field"><span>Population exposée</span><input data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="pop" value="'+esc(r.pop)+'" placeholder="Tous, mécaniciens…"></label>'+
          '<label class="field"><span>Statut</span><select data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="statut">'+STATUTS.map(s=>'<option '+(r.statut===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
        '</div>'+
        '<label class="field"><span>Mesures de prévention existantes</span><textarea rows="2" data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="exist">'+esc(r.exist)+'</textarea></label>'+
        '<label class="field"><span>Action de prévention à mettre en œuvre</span><textarea rows="2" data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="act">'+esc(r.act)+'</textarea></label>'+
        '<div class="grid3">'+
          '<label class="field"><span>Pilote</span><input data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="resp" value="'+esc(r.resp)+'" placeholder="Nom"></label>'+
          '<label class="field"><span>Délai</span><input type="date" data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="delai" value="'+esc(r.delai)+'"></label>'+
          '<label class="field"><span>Coût estimé</span><input data-unit="'+u.id+'" data-rid="'+r.id+'" data-rkey="cout" value="'+esc(r.cout)+'" placeholder="€ ou h interne"></label>'+
        '</div></details>'+mediaBlock(u,r)+'</article>';
    }).join('');
    return '<section class="unit"><header class="unithead">'+
      '<input class="uname" data-unit="'+u.id+'" data-ukey="nom" value="'+esc(u.nom)+'" aria-label="Nom de l\'unité">'+
      '<button class="iconbtn del" data-act="del-unit" data-uid="'+u.id+'" aria-label="Supprimer l\'unité">✕</button></header>'+
      '<div class="grid2"><label class="field"><span>Description</span><input data-unit="'+u.id+'" data-ukey="desc" value="'+esc(u.desc)+'"></label>'+
      '<label class="field"><span>Effectif concerné</span><input data-unit="'+u.id+'" data-ukey="effectif" value="'+esc(u.effectif)+'" placeholder="2 personnes"></label></div>'+
      cards +
      '<div class="actions-row"><button class="btn small" data-act="add-risk" data-uid="'+u.id+'">+ Risque</button>'+
      '<button class="btn small ghost" data-act="lib" data-uid="'+u.id+'">+ Depuis la bibliothèque</button></div></section>';
  }).join('') + '<div class="actions-row center"><button class="btn primary" data-act="add-unit">Ajouter une unité de travail</button></div>';
}

function vueActions(d){
  const rows = allRisks(d).filter(x=>x.r.act).sort((a,b)=>b.c-a.c);
  if(!rows.length) return '<section class="empty"><h2>Aucune action</h2><p>Les actions de prévention saisies dans les unités apparaissent ici, classées par criticité.</p></section>';
  return '<section class="block"><h2>Plan d\'actions priorisé</h2><p class="hint">'+rows.filter(x=>x.c>=8).length+' risques critiques (criticité ≥ 8) à traiter en priorité.</p>'+
    '<div class="tablewrap"><table class="grid"><thead><tr><th>Priorité</th><th>Unité</th><th>Risque / action</th><th>Pilote</th><th>Délai</th><th>Statut</th></tr></thead><tbody>'+
    rows.map(x=>{ const n=niv(x.c); return '<tr><td><span class="chip '+n.c+'">'+x.c+'</span></td><td>'+esc(x.u.nom)+'</td>'+
      '<td><strong>'+esc(x.r.fam)+'</strong><br><small>'+esc(x.r.act)+'</small></td>'+
      '<td>'+esc(x.r.resp||'—')+'</td><td>'+frDate(x.r.delai)+'</td><td>'+esc(x.r.statut)+'</td></tr>'; }).join('')+
    '</tbody></table></div></section>';
}

function matrice(d){
  const m=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
  allRisks(d).forEach(x=>{ const g=Math.min(4,Math.max(1,Number(x.r.g)||1)), f=Math.min(4,Math.max(1,Number(x.r.f)||1)); m[g-1][f-1]++; });
  let h='<table class="matrix"><thead><tr><th>Gravité \\ Fréquence</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody>';
  for(let g=4;g>=1;g--){ h+='<tr><th>'+G_LAB[g]+'</th>'; for(let f=1;f<=4;f++){ const c=g*f, n=niv(c); h+='<td class="'+n.c+'">'+m[g-1][f-1]+'</td>'; } h+='</tr>'; }
  return h+'</tbody></table>';
}

function docHTML(d){
  const rs = allRisks(d);
  const dates = (d.historique||[]).map(h=>'<tr><td>'+frDate(h.date)+'</td><td>v'+esc(h.version)+'</td><td>'+esc(h.note)+'</td></tr>').join('');
  const unites = d.units.map(u=>{
    const lignes = u.risques.map((r,i)=>{
      const c=crit(r);
      return '<tr><td class="c">'+(i+1)+'</td><td>'+esc(r.fam)+'</td><td>'+esc(r.sit)+'</td><td class="c">'+r.g+'</td><td class="c">'+r.f+'</td><td class="c b">'+c+'</td><td>'+esc(r.exist)+'</td><td>'+esc(r.act)+'</td><td>'+esc(r.resp)+'</td><td class="c">'+frDate(r.delai)+'</td><td class="c">'+esc(r.statut)+'</td></tr>';
    }).join('');
    return '<h3>'+esc(u.nom)+'</h3><p class="usub">'+esc(u.desc||'')+(u.effectif?' — effectif : '+esc(u.effectif):'')+'</p>'+
      '<table class="doc-table"><thead><tr><th>N°</th><th>Danger</th><th>Situation d\'exposition</th><th>G</th><th>F</th><th>C</th><th>Prévention existante</th><th>Action à mener</th><th>Pilote</th><th>Délai</th><th>Statut</th></tr></thead><tbody>'+(lignes||'<tr><td colspan="11">Aucun risque identifié pour cette unité.</td></tr>')+'</tbody></table>'+mediaGallery(u);
  }).join('');
  const plan = rs.filter(x=>x.r.act).sort((a,b)=>b.c-a.c).map((x,i)=>{
    const n=niv(x.c);
    return '<tr><td class="c">'+(i+1)+'</td><td>'+esc(x.u.nom)+'</td><td>'+esc(x.r.fam)+'</td><td>'+esc(x.r.act)+'</td><td>'+esc(x.r.resp)+'</td><td class="c">'+frDate(x.r.delai)+'</td><td class="c">'+esc(x.r.cout)+'</td><td class="c">'+esc(x.r.statut)+'</td><td class="c b">'+x.c+'</td></tr>';
  }).join('');
  return '<div class="page cover">'+
    '<div class="cover-top">Document unique d\'évaluation<br>des risques professionnels</div>'+
    '<h1>'+esc(d.nom||'Entreprise')+'</h1>'+
    '<p class="cover-act">'+esc(d.activite||'')+'</p>'+
    '<table class="cover-tab">'+
      '<tr><th>SIRET</th><td>'+esc(d.siret||'—')+'</td></tr>'+
      '<tr><th>Adresse</th><td>'+esc(d.adresse||'—')+'</td></tr>'+
      '<tr><th>Effectif</th><td>'+esc(d.effectif||'—')+'</td></tr>'+
      '<tr><th>Responsable</th><td>'+esc(d.responsable||'—')+'</td></tr>'+
      '<tr><th>Référent sécurité</th><td>'+esc(d.referent||'—')+'</td></tr>'+
      '<tr><th>Version</th><td>'+esc(d.version)+'</td></tr>'+
      '<tr><th>Date</th><td>'+frDate(d.date)+'</td></tr>'+
    '</table>'+
    '<p class="cover-foot">Document à conserver 40 ans. À mettre à jour au moins une fois par an et à chaque modification importante des conditions de travail.</p>'+
  '</div>'+
  '<div class="page">'+
    '<h2>1. Cadre et méthode</h2>'+
    '<p>Le présent document unique recense l\'ensemble des risques professionnels auxquels sont exposés les salariés de l\'entreprise, conformément aux articles L4121-1 à L4121-5 et R4121-1 à R4121-4 du Code du travail. Il constitue la base du plan de prévention des risques.</p>'+
    '<p>La démarche retenue est la suivante : découpage de l\'entreprise en unités de travail, identification des dangers par unité, cotation de chaque risque selon sa gravité (G, de 1 à 4) et sa fréquence d\'exposition (F, de 1 à 4), puis calcul de la criticité (C = G × F). Les risques dont la criticité atteint 8 sont considérés comme prioritaires et doivent faire l\'objet d\'actions dans les meilleurs délais.</p>'+
    '<p><strong>Échelle de gravité :</strong> 1 = bénin (soin léger) · 2 = modéré (arrêt de travail inférieur à 7 jours) · 3 = grave (arrêt long, invalidité) · 4 = très grave (décès, incapacité permanente).</p>'+
    '<p><strong>Échelle de fréquence :</strong> 1 = rare (annuel) · 2 = occasionnel (mensuel) · 3 = fréquent (hebdomadaire) · 4 = permanent (quotidien).</p>'+
    '<p><strong>Valeur réglementaire :</strong> pour les entreprises d\'au moins 150 salariés, le DUERP doit être déposé sur le portail numérique national. Le document, ses versions successives et les résultats des analyses doivent être conservés pendant 40 ans et tenus à disposition des salariés, du CSE, du médecin du travail et de l\'inspection du travail.</p>'+
    '<h2>2. Unités de travail</h2><ul class="doclist">'+d.units.map(u=>'<li><strong>'+esc(u.nom)+'</strong>'+(u.desc?' — '+esc(u.desc):'')+(u.effectif?' ('+esc(u.effectif)+')':'')+'</li>').join('')+'</ul>'+
    '<h2>3. Matrice de criticité</h2>'+matrice(d)+
    '<p class="legend"><span class="chip p1">Élevé</span> priorité 1, action immédiate · <span class="chip p2">Moyen</span> priorité 2, action planifiée · <span class="chip p3">Faible</span> priorité 3, surveillance.</p>'+
  '</div>'+
  '<div class="page"><h2>4. Évaluation des risques par unité de travail</h2>'+unites+'</div>'+
  '<div class="page"><h2>5. Plan d\'actions de prévention</h2><table class="doc-table small"><thead><tr><th>N°</th><th>Unité</th><th>Danger</th><th>Action</th><th>Pilote</th><th>Délai</th><th>Coût</th><th>Statut</th><th>C</th></tr></thead><tbody>'+(plan||'<tr><td colspan="9">Aucune action définie à ce jour.</td></tr>')+'</tbody></table>'+
    '<h2>6. Suivi et mises à jour</h2><table class="doc-table small"><thead><tr><th>Date</th><th>Version</th><th>Objet de la mise à jour</th></tr></thead><tbody>'+(dates||'<tr><td colspan="3">—</td></tr>')+'</tbody></table>'+
    '<h2>7. Validation</h2><p>Le présent document a été établi et validé par l\'employeur. Il est tenu à la disposition des salariés et de leurs représentants.</p>'+
    '<table class="sign"><tr><th>Nom et fonction</th><td>'+esc(d.responsable||'')+'</td></tr><tr><th>Date</th><td>'+frDate(d.date)+'</td></tr><tr><th>Signature</th><td class="sig"></td></tr></table>'+
    '<p class="footnote">Document généré avec DUERP. Il ne dispense pas de l\'intervention d\'un préventeur pour les situations complexes (amiante, ATEX, machines, travail en hauteur) ni de la consultation du CSE lorsqu\'il existe.</p>'+
  '</div>';
}

function vueDocument(d){
  return '<section class="block"><div class="actions-row">'+
    '<button class="btn primary" data-act="print">Imprimer / PDF</button>'+
    '<button class="btn" data-act="save-version">Enregistrer une mise à jour</button>'+
    '<button class="btn ghost" data-act="export-json">Sauvegarde (.json)</button>'+
    '<button class="btn ghost" data-act="export-csv">Tableau (.csv)</button>'+
    '<label class="btn ghost filebtn">Importer<input type="file" accept=".json" data-act="import-file"></label>'+
    '</div><p class="hint">« Imprimer / PDF » ouvre l\'impression du navigateur : choisissez « Enregistrer au format PDF » pour obtenir le document final.</p>'+
    '<div class="preview-wrap"><div class="doc preview">'+docHTML(d)+'</div></div></section>';
}

/* ---------- modales ---------- */
function renderModal(){
  modalEl.className='modal';
  if(state.modal.type==='new'){ renderNewSheet(); return; }
  if(state.modal.type==='familles'){ renderFamSheet(); return; }
  if(state.modal.type==='__old'){
    const opts = SECTEURS.map(s=>'<option value="'+s.id+'">'+esc(s.nom)+'</option>').join('');
    modalEl.innerHTML = '<div class="sheet"><h3>Nouveau dossier</h3>'+
      '<label class="field"><span>Nom de l\'entreprise</span><input id="m-nom" placeholder="Garage Martin"></label>'+
      '<label class="field"><span>Secteur d\'activité</span><select id="m-sec">'+opts+'</select></label>'+
      '<label class="field"><span>Effectif</span><input id="m-eff" placeholder="6 salariés"></label>'+
      '<div class="actions-row"><button class="btn primary" data-act="create">Créer le dossier</button><button class="btn ghost" data-act="close-modal">Annuler</button></div></div>';
  }
  if(state.modal.type==='lib'){
    const d = dossier(); const u = d.units.find(x=>x.id===state.modal.uid);
    const sec = SECTEURS.find(s=>s.id===d.secteur);
    const seen = {}; const items = [];
    (sec?sec.units:[]).forEach(su=>su.risques.forEach(r=>{ const k=r.fam+'|'+r.sit; if(!seen[k]){seen[k]=1; items.push(r);} }));
    RISQUES_COMMUNS.forEach(r=>{ const k=r.fam+'|'+r.sit; if(!seen[k]){seen[k]=1; items.push(r);} });
    modalEl.innerHTML = '<div class="sheet"><h3>Bibliothèque de risques</h3>'+
      '<label class="field"><span>Ajouter à l\'unité</span><select id="m-unit">'+d.units.map(x=>'<option value="'+x.id+'" '+(x.id===u.id?'selected':'')+'>'+esc(x.nom)+'</option>').join('')+'</select></label>'+
      '<div class="lib">'+libGroups(items)+'</div>'+
      '<div class="actions-row"><button class="btn primary" data-act="lib-add">Ajouter la sélection</button><button class="btn ghost" data-act="close-modal">Fermer</button></div></div>';
    window.__lib = items;
  }
}
function closeModal(){ state.modal=null; modalEl.className='modal hidden'; modalEl.innerHTML=''; }

/* ---------- actions ---------- */
document.addEventListener('click', function(e){
  const el = e.target.closest('[data-act]');
  if(!el) return;
  const act = el.dataset.act;
  const d = dossier();
  if(act==='new-dossier'){ state.modal={type:'new'}; renderModal(); return; }
  if(act==='close-modal'){ closeModal(); return; }
  if(act==='next'){
    const nom=(document.getElementById('m-nom').value||'').trim();
    if(!nom){ document.getElementById('m-nom').focus(); return; }
    state.modal={type:'new', step:2, nom:nom, secteur:document.getElementById('m-sec').value, effectif:(document.getElementById('m-eff').value||'').trim()};
    renderModal(); return;
  }
  if(act==='back-step'){
    state.modal={type:'new', step:1, nom:state.modal.nom||'', secteur:state.modal.secteur||'', effectif:state.modal.effectif||''};
    renderModal(); return;
  }
  if(act==='fam-toggle'){
    const on=el.dataset.on==='1';
    Array.prototype.forEach.call(modalEl.querySelectorAll('.famchk'),function(c){ c.checked=on; });
    return;
  }
  if(act==='fam-apply'){
    const fams=Array.prototype.slice.call(modalEl.querySelectorAll('.famchk')).filter(function(c){return c.checked;}).map(function(c){return c.value;});
    if(!fams.length){ alert('Cochez au moins un type de risque.'); return; }
    const sec=SECTEURS.find(function(s){return s.id===d.secteur;});
    mergeFams(d, sec, fams);
    closeModal(); save(); state.tab='unites'; render(); return;
  }
  if(act==='create' && state.modal && state.modal.type==='new'){
    const fams=Array.prototype.slice.call(modalEl.querySelectorAll('.famchk')).filter(function(c){return c.checked;}).map(function(c){return c.value;});
    if(!fams.length){ alert('Cochez au moins un type de risque.'); return; }
    newDossier({nom:state.modal.nom, secteur:state.modal.secteur, effectif:state.modal.effectif, fams:fams});
    closeModal(); state.tab='unites'; render(); return;
  }
  if(act==='create'){
    const nom = document.getElementById('m-nom').value.trim();
    if(!nom){ document.getElementById('m-nom').focus(); return; }
    newDossier({nom:nom, secteur:document.getElementById('m-sec').value, effectif:document.getElementById('m-eff').value.trim()});
    closeModal(); render(); return;
  }
  if(act==='open-dossier'){ state.activeId=el.dataset.id; state.tab='entreprise'; save(); render(); return; }
  if(act==='del-dossier'){
    if(confirm('Supprimer définitivement ce dossier ?')){ state.dossiers=state.dossiers.filter(x=>x.id!==el.dataset.id); if(state.activeId===el.dataset.id) state.activeId=null; save(); render(); }
    return;
  }
  if(act==='dup-dossier'){
    const src=state.dossiers.find(x=>x.id===el.dataset.id); if(!src) return;
    const copy=JSON.parse(JSON.stringify(src)); copy.id=uid(); copy.nom=src.nom+' (copie)'; copy.date=today();
    state.dossiers.unshift(copy); save(); render(); return;
  }
  if(act==='back'){ state.activeId=null; save(); render(); return; }
  if(act==='tab'){ state.tab=el.dataset.tab; render(); return; }
  if(!d) return;
  if(act==='load-sector'){
    const sc=SECTEURS.find(function(s){return s.id===d.secteur;});
    if(!sc){ alert('Choisissez d\'abord un secteur.'); return; }
    state.modal={type:'familles'}; renderModal(); return;
  }
  if(act==='load-sector'){
    const sec=SECTEURS.find(s=>s.id===d.secteur);
    if(!sec){ alert('Choisissez d\'abord un secteur.'); return; }
    d.activite=sec.nom;
    sec.units.forEach(su=>{
      const u={id:uid(),nom:su.nom,desc:su.desc||'',effectif:'',risques:su.risques.map(r=>({id:uid(),fam:r.fam,sit:r.sit,pop:'',g:r.g,f:r.f,exist:r.exist,act:r.act,resp:'',delai:'',cout:'',statut:'À faire'}))};
      d.units.push(u);
    });
    save(); render(); return;
  }
  if(act==='add-unit'){ d.units.push({id:uid(),nom:'Nouvelle unité de travail',desc:'',effectif:'',risques:[]}); save(); state.tab='unites'; render(); return; }
  if(act==='del-unit'){ const u=d.units.find(x=>x.id===el.dataset.uid); if(u && confirm('Supprimer l\'unité « '+u.nom+' » et ses risques ?')){ d.units=d.units.filter(x=>x.id!==u.id); save(); render(); } return; }
  if(act==='add-risk'){
    const u=d.units.find(x=>x.id===el.dataset.uid); if(!u) return;
    u.risques.push({id:uid(),fam:'Nouveau risque',sit:'',pop:'',g:2,f:2,exist:'',act:'',resp:'',delai:'',cout:'',statut:'À faire'});
    save(); render(); return;
  }
  if(act==='del-risk'){ const u=d.units.find(x=>x.id===el.dataset.uid); if(!u) return; u.risques=u.risques.filter(r=>r.id!==el.dataset.rid); save(); render(); return; }
  if(act==='lib'){ state.modal={type:'lib', uid:el.dataset.uid}; renderModal(); return; }
  if(act==='lib-add'){
    const target = d.units.find(x=>x.id===document.getElementById('m-unit').value);
    const boxes = Array.prototype.slice.call(modalEl.querySelectorAll('.libchk'));
    const src = window.__lib || [];
    let n=0;
    boxes.forEach(b=>{ if(b.checked){ const r=src[Number(b.value)]; target.risques.push({id:uid(),fam:r.fam,sit:r.sit,pop:'',g:r.g,f:r.f,exist:r.exist,act:r.act,resp:'',delai:'',cout:'',statut:'À faire'}); n++; } });
    if(n) state.tab='unites';
    closeModal(); save(); render();
    return;
  }
  if(act==='add-media'){ pickMedia(el.dataset.kind, el.dataset.uid, el.dataset.rid); return; }
  if(act==='view-media'){ openViewer(el.dataset.mid); return; }
  if(act==='del-media'){
    const mid=el.dataset.mid;
    d.units.forEach(function(u){ u.risques.forEach(function(r){ r.media=(r.media||[]).filter(function(m){ return m.id!==mid; }); }); });
    mediaRemove(mid).then(function(){ save(); render(); });
    return;
  }
  if(act==='print'){ docEl.innerHTML=docHTML(d); hydrateDocMedia(d); document.body.classList.add('printing'); setTimeout(function(){ window.print(); }, 600); return; }
  if(act==='save-version'){
    const note = prompt('Objet de la mise à jour ?', 'Mise à jour annuelle');
    if(note===null) return;
    const parts = String(d.version||'1.0').split('.');
    d.version = parts[0]+'.'+((Number(parts[1])||0)+1);
    d.date = today();
    d.historique = d.historique || [];
    d.historique.push({date:d.date, version:d.version, note:note||'Mise à jour'});
    save(); render(); return;
  }
  if(act==='export-json'){ download('DUERP_'+d.nom.replace(/[^a-z0-9]+/gi,'_')+'.json', JSON.stringify(d,null,2), 'application/json'); return; }
  if(act==='export-csv'){
    const head=['Unité','Population','Danger','Situation','G','F','Criticité','Prévention existante','Action','Pilote','Délai','Coût','Statut'];
    const lines=[head];
    allRisks(d).forEach(function(x){
      lines.push([x.u.nom,x.r.pop||'',x.r.fam,x.r.sit,x.r.g,x.r.f,x.c,x.r.exist,x.r.act,x.r.resp,x.r.delai,x.r.cout,x.r.statut]);
    });
    const csv='\ufeff'+lines.map(function(l){ return l.map(function(v){ return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'; }).join(';'); }).join('\r\n');
    download('DUERP_'+d.nom.replace(/[^a-z0-9]+/gi,'_')+'.csv', csv, 'text/csv;charset=utf-8'); return;
  }
});

function applyField(t){
  const d=dossier(); if(!d) return false;
  if(t.dataset && t.dataset.meta){
    d[t.dataset.meta]=t.value;
    if(t.dataset.meta==='secteur'){ const sc=SECTEURS.find(x=>x.id===t.value); if(sc) d.activite=sc.nom; }
    save(); return true;
  }
  if(t.dataset && t.dataset.unit){
    const u=d.units.find(x=>x.id===t.dataset.unit); if(!u) return false;
    if(t.dataset.ukey){ u[t.dataset.ukey]=t.value; save(); return true; }
    if(t.dataset.rid){
      const r=u.risques.find(x=>x.id===t.dataset.rid); if(!r) return false;
      r[t.dataset.rkey]=t.value;
      if(t.dataset.rkey==='g' || t.dataset.rkey==='f') refreshChip(t);
      save(); return true;
    }
  }
  return false;
}

document.addEventListener('input', function(e){
  const t=e.target;
  if(t.dataset && t.dataset.act==='import-file') return;
  applyField(t);
});

document.addEventListener('change', function(e){
  const t=e.target;
  if(t.dataset && t.dataset.act==='import-file' && t.files && t.files[0]){
    const fr=new FileReader();
    fr.onload=function(){
      try{
        const obj=JSON.parse(fr.result);
        if(!obj || !obj.units) throw 0;
        obj.id=uid(); obj.nom=(obj.nom||'Dossier')+' (importé)';
        state.dossiers.unshift(obj); state.activeId=obj.id; state.tab='entreprise'; save(); render();
      }catch(err){ alert('Fichier non reconnu.'); }
    };
    fr.readAsText(t.files[0]);
    return;
  }
  if(t.tagName==='SELECT') applyField(t);
});

function refreshChip(input){
  const card=input.closest('.risk'); if(!card) return;
  const g=Number(card.querySelector('[data-rkey="g"]').value)||1;
  const f=Number(card.querySelector('[data-rkey="f"]').value)||1;
  const c=g*f, n=niv(c), chip=card.querySelector('.chip');
  if(chip){ chip.textContent=c+' · '+n.l; chip.className='chip '+n.c; }
}

window.addEventListener('afterprint', function(){ document.body.classList.remove('printing'); });

/* ---------- démarrage ---------- */
function init(){
  app=document.getElementById('app'); topbar=document.getElementById('topbar');
  modalEl=document.getElementById('modal'); docEl=document.getElementById('doc');
  load();
  if(state.activeId && !dossier()) state.activeId=null;
  render();
  if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(function(){}); }
}
document.addEventListener('DOMContentLoaded', init);


/* ---------- photos et vidéos ---------- */
const MEDIA_DB='duerp_media', MEDIA_STORE='blobs';
let mediaDB=null; const mediaURLs={};

function openMedia(){
  if(mediaDB) return Promise.resolve(mediaDB);
  if(!('indexedDB' in window)) return Promise.resolve(null);
  return new Promise(function(res){
    const req=indexedDB.open(MEDIA_DB,1);
    req.onupgradeneeded=function(){ const db=req.result; if(!db.objectStoreNames.contains(MEDIA_STORE)) db.createObjectStore(MEDIA_STORE); };
    req.onsuccess=function(){ mediaDB=req.result; res(mediaDB); };
    req.onerror=function(){ res(null); };
  });
}
function mediaPut(id,blob){
  return openMedia().then(function(db){
    if(!db) return false;
    return new Promise(function(res){
      const tx=db.transaction(MEDIA_STORE,'readwrite');
      tx.objectStore(MEDIA_STORE).put(blob,id);
      tx.oncomplete=function(){ res(true); };
      tx.onerror=function(){ res(false); };
    });
  });
}
function mediaGet(id){
  return openMedia().then(function(db){
    if(!db) return null;
    return new Promise(function(res){
      const tx=db.transaction(MEDIA_STORE,'readonly');
      const rq=tx.objectStore(MEDIA_STORE).get(id);
      rq.onsuccess=function(){ res(rq.result||null); };
      rq.onerror=function(){ res(null); };
    });
  });
}
function mediaRemove(id){
  if(mediaURLs[id]){ try{ URL.revokeObjectURL(mediaURLs[id]); }catch(e){} delete mediaURLs[id]; }
  return openMedia().then(function(db){
    if(!db) return false;
    return new Promise(function(res){
      const tx=db.transaction(MEDIA_STORE,'readwrite');
      tx.objectStore(MEDIA_STORE).delete(id);
      tx.oncomplete=function(){ res(true); };
      tx.onerror=function(){ res(false); };
    });
  });
}
function mediaURL(m){ return mediaURLs[m.id] || ''; }

function mediaBlock(u,r){
  const list=r.media||[];
  let h='<div class="media-block"><div class="media-head"><span class="media-title">Photos et vidéos</span>'+
    '<button class="btn tiny" data-act="add-media" data-kind="image" data-uid="'+u.id+'" data-rid="'+r.id+'">Photo</button>'+
    '<button class="btn tiny" data-act="add-media" data-kind="video" data-uid="'+u.id+'" data-rid="'+r.id+'">Vidéo</button></div>'+
    '<div class="thumbs" data-media-for="'+r.id+'">';
  if(list.length){ list.forEach(function(m){ h+=thumbShell(m); }); }
  else { h+='<p class="hint tiny">Aucun élément. Photographiez la situation ou filmez le poste pour appuyer l\'évaluation.</p>'; }
  return h+'</div></div>';
}
function thumbShell(m){
  return '<figure class="thumb" data-thumb="'+m.id+'">'+
    '<button class="thumb-open" data-act="view-media" data-mid="'+m.id+'" aria-label="Ouvrir">'+
    (m.kind==='video' ? '<span class="play">▶</span>' : '<img alt="" data-img="'+m.id+'" src="'+(mediaURL(m)||'')+'">')+
    '</button>'+
    '<button class="thumb-del" data-act="del-media" data-mid="'+m.id+'" aria-label="Retirer">✕</button>'+
    '<figcaption>'+esc(m.name||'')+'</figcaption></figure>';
}
function hydrateMedia(){
  const d=dossier(); if(!d) return;
  hydrateDocMedia(d);
}
function hydrateDocMedia(d){
  if(!d) return;
  d.units.forEach(function(u){
    u.risques.forEach(function(r){
      (r.media||[]).forEach(function(m){
        if(m.kind==='video') return;
        const apply=function(url){
          const imgs=document.querySelectorAll('img[data-img="'+m.id+'"]');
          Array.prototype.forEach.call(imgs,function(img){ img.src=url; });
        };
        if(mediaURLs[m.id]){ apply(mediaURLs[m.id]); return; }
        mediaGet(m.id).then(function(blob){
          if(!blob) return;
          mediaURLs[m.id]=URL.createObjectURL(blob);
          apply(mediaURLs[m.id]);
        });
      });
    });
  });
}
function mediaGallery(u){
  const items=[];
  u.risques.forEach(function(r,i){
    (r.media||[]).forEach(function(m){ items.push({m:m, n:i+1, fam:r.fam}); });
  });
  if(!items.length) return '';
  let h='<div class="doc-media"><h4>Photos et vidéos</h4><div class="doc-media-grid">';
  items.forEach(function(it){
    if(it.m.kind==='video'){
      h+='<figure class="doc-thumb vid"><div class="vlabel">Vidéo</div><figcaption>Risque '+it.n+' — '+esc(it.fam)+'<br><small>'+esc(it.m.name||'')+' (à visionner dans l\'application)</small></figcaption></figure>';
    } else {
      h+='<figure class="doc-thumb"><img alt="" data-img="'+it.m.id+'" src="'+(mediaURL(it.m)||'')+'"><figcaption>Risque '+it.n+' — '+esc(it.fam)+'</figcaption></figure>';
    }
  });
  return h+'</div></div>';
}
function pickMedia(kind, uidv, rid){
  const inp=document.createElement('input');
  inp.type='file';
  inp.accept = kind==='video' ? 'video/*' : 'image/*';
  if(kind!=='video') inp.setAttribute('capture','environment');
  inp.style.display='none';
  document.body.appendChild(inp);
  inp.addEventListener('change',function(){
    const f=inp.files && inp.files[0];
    inp.remove();
    if(!f) return;
    const d=dossier(); if(!d) return;
    const u=d.units.find(function(x){ return x.id===uidv; }); if(!u) return;
    const r=u.risques.find(function(x){ return x.id===rid; }); if(!r) return;
    const max = kind==='video' ? 60*1024*1024 : 12*1024*1024;
    if(f.size>max){
      alert(kind==='video' ? 'Vidéo trop lourde : 60 Mo maximum. Filmez une séquence courte, quinze à trente secondes suffisent.' : 'Photo trop lourde : 12 Mo maximum.');
      return;
    }
    const id='m'+uid();
    mediaPut(id,f).then(function(ok){
      if(!ok){ alert('Le stockage local est indisponible dans ce navigateur : l\'élément ne peut pas être conservé sur cet appareil.'); return; }
      mediaURLs[id]=URL.createObjectURL(f);
      r.media=r.media||[];
      r.media.push({id:id, kind:kind, name:f.name||(kind==='video'?'Vidéo':'Photo'), type:f.type||''});
      save(); render();
    });
  });
  inp.click();
}
function openViewer(mid){
  const d=dossier(); if(!d) return;
  let found=null;
  d.units.forEach(function(u){ u.risques.forEach(function(r){ (r.media||[]).forEach(function(m){ if(m.id===mid) found=m; }); }); });
  if(!found) return;
  const v=document.createElement('div');
  v.className='viewer';
  v.innerHTML='<button class="viewer-close" aria-label="Fermer">✕</button>'+
    (found.kind==='video' ? '<video controls autoplay playsinline src="'+(mediaURL(found)||'')+'"></video>' : '<img alt="" src="'+(mediaURL(found)||'')+'">');
  v.addEventListener('click',function(e){ if(e.target===v || e.target.classList.contains('viewer-close')) v.remove(); });
  document.body.appendChild(v);
  if(!mediaURL(found)){
    mediaGet(found.id).then(function(b){
      if(!b) return;
      const url=URL.createObjectURL(b); mediaURLs[found.id]=url;
      const media=v.querySelector('video, img'); if(media) media.src=url;
    });
  }
}


/* ---------- parcours guidé ---------- */
function stepsHTML(){
  return '<section class="steps">'+
    '<div><b>1</b><span>Choisissez le secteur</span></div>'+
    '<div><b>2</b><span>Cochez les types de risques</span></div>'+
    '<div><b>3</b><span>Ajustez la cotation et ajoutez photos ou vidéos</span></div>'+
    '<div><b>4</b><span>Imprimez le document</span></div></section>';
}
function famStats(sec){
  const counts={};
  if(sec){ sec.units.forEach(function(u){ u.risques.forEach(function(r){ counts[r.fam]=(counts[r.fam]||0)+1; }); }); }
  RISQUES_COMMUNS.forEach(function(r){ counts[r.fam]=(counts[r.fam]||0)+1; });
  return Object.keys(counts).map(function(k){ return {fam:k, n:counts[k]}; }).sort(function(a,b){ return b.n-a.n || a.fam.localeCompare(b.fam); });
}
function famListHTML(selected){
  return famStats(selected).map(function(f){
    return '<label class="famitem"><input type="checkbox" class="famchk" value="'+esc(f.fam)+'" checked><span>'+esc(f.fam)+'</span><small>'+f.n+' risque'+(f.n>1?'s':'')+'</small></label>';
  }).join('');
}
function renderNewSheet(){
  const m=state.modal||{};
  if(m.step!==2){
    const opts=SECTEURS.map(function(s){ return '<option value="'+s.id+'" '+(m.secteur===s.id?'selected':'')+'>'+esc(s.nom)+'</option>'; }).join('');
    modalEl.innerHTML='<div class="sheet"><h3>Nouveau dossier</h3>'+
      '<p class="hint">Étape 1 sur 2 — l\'entreprise.</p>'+
      '<label class="field"><span>Nom de l\'entreprise</span><input id="m-nom" placeholder="Garage Martin" value="'+esc(m.nom||'')+'"></label>'+
      '<label class="field"><span>Secteur d\'activité</span><select id="m-sec">'+opts+'</select></label>'+
      '<label class="field"><span>Effectif</span><input id="m-eff" placeholder="6 salariés" value="'+esc(m.effectif||'')+'"></label>'+
      '<div class="actions-row"><button class="btn primary" data-act="next">Suivant</button><button class="btn ghost" data-act="close-modal">Annuler</button></div></div>';
    return;
  }
  const sec=SECTEURS.find(function(s){ return s.id===m.secteur; });
  modalEl.innerHTML='<div class="sheet"><h3>Types de risques</h3>'+
    '<p class="hint">Étape 2 sur 2 — cochez les familles à préremplir pour '+esc(m.nom||'votre entreprise')+'. Tout est coché par défaut ; décochez ce qui ne concerne pas l\'activité.</p>'+
    '<div class="famlist">'+famListHTML(sec)+'</div>'+
    '<div class="actions-row"><button class="btn tiny" data-act="fam-toggle" data-on="1">Tout cocher</button><button class="btn tiny" data-act="fam-toggle" data-on="0">Tout décocher</button></div>'+
    '<div class="actions-row"><button class="btn primary" data-act="create">Créer le dossier</button><button class="btn ghost" data-act="back-step">Retour</button></div></div>';
}
function renderFamSheet(){
  const d=dossier(); if(!d) return;
  const sec=SECTEURS.find(function(s){ return s.id===d.secteur; });
  if(!sec){ closeModal(); alert('Choisissez d\'abord un secteur.'); return; }
  modalEl.innerHTML='<div class="sheet"><h3>Ajouter des risques</h3>'+
    '<p class="hint">Cochez les familles à ajouter au dossier depuis la bibliothèque du secteur « '+esc(sec.nom)+' ». Les doublons sont ignorés.</p>'+
    '<div class="famlist">'+famListHTML(sec)+'</div>'+
    '<div class="actions-row"><button class="btn tiny" data-act="fam-toggle" data-on="1">Tout cocher</button><button class="btn tiny" data-act="fam-toggle" data-on="0">Tout décocher</button></div>'+
    '<div class="actions-row"><button class="btn primary" data-act="fam-apply">Ajouter la sélection</button><button class="btn ghost" data-act="close-modal">Fermer</button></div></div>';
}
function mergeFams(d, sec, fams){
  if(!sec || !fams || !fams.length) return 0;
  let added=0;
  sec.units.forEach(function(su){
    const sel=su.risques.filter(function(r){ return fams.indexOf(r.fam)>=0; });
    if(!sel.length) return;
    let u=d.units.find(function(x){ return x.nom===su.nom; });
    if(!u){ u={id:uid(), nom:su.nom, desc:su.desc||'', effectif:'', risques:[]}; d.units.push(u); }
    sel.forEach(function(r){
      const deja=u.risques.some(function(x){ return x.fam===r.fam && x.sit===r.sit; });
      if(deja) return;
      u.risques.push({id:uid(), fam:r.fam, sit:r.sit, pop:'', g:r.g, f:r.f, exist:r.exist, act:r.act, resp:'', delai:'', cout:'', statut:'À faire'});
      added++;
    });
  });
  return added;
}
function libGroups(items){
  const order=[], groups={};
  items.forEach(function(r,i){
    if(!groups[r.fam]){ groups[r.fam]=[]; order.push(r.fam); }
    groups[r.fam].push([i,r]);
  });
  return order.map(function(fam){
    return '<div class="libgroup"><h4>'+esc(fam)+'</h4>'+
      groups[fam].map(function(pair){
        const i=pair[0], r=pair[1];
        return '<label class="libitem"><input type="checkbox" class="libchk" value="'+i+'"><span><strong>'+esc(r.fam)+'</strong><br><small>'+esc(r.sit)+'</small></span></label>';
      }).join('')+'</div>';
  }).join('');
}
