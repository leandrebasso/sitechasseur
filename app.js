(function () {
  'use strict';

  var STORAGE_KEY = 'sitechasseur_v1';

  var MODELS = {
    plombier: {
      label: 'Plombier', article: 'un plombier', defaultColor: '#123B73',
      services: ['Dépannage', 'Recherche de fuite', 'Débouchage', 'Chauffe-eau', 'Rénovation de salle de bain']
    },
    electricien: {
      label: 'Électricien', article: 'un électricien', defaultColor: '#173F8A',
      services: ['Dépannage électrique', 'Mise aux normes', 'Tableau électrique', 'Prises et éclairage', 'Rénovation électrique']
    },
    restaurant: {
      label: 'Restaurant', article: 'un restaurant', defaultColor: '#8E3B2F',
      services: ['Déjeuner', 'Dîner', 'Réservation de table', 'Groupes et privatisation', 'Plats à emporter']
    },
    coiffeur: {
      label: 'Coiffeur', article: 'un coiffeur', defaultColor: '#5B3A8A',
      services: ['Coupe femme', 'Coupe homme', 'Coloration', 'Mèches et balayage', 'Brushing et soins']
    },
    commerce: {
      label: 'Commerce', article: 'un commerce', defaultColor: '#0D5C63',
      services: ['Accueil et conseil', 'Produits', 'Commandes', 'Retrait en magasin', 'Carte cadeau']
    }
  };
  var MODEL_KEYS = ['plombier', 'electricien', 'restaurant', 'coiffeur', 'commerce'];

  var STATUS = {
    a_verifier: { label: 'À vérifier' },
    sans_site: { label: 'Sans site confirmé' },
    apercu: { label: 'Aperçu créé' },
    contacte: { label: 'Contacté' },
    vendu: { label: 'Vendu' },
    ecarte: { label: 'A déjà un site, écarté' }
  };
  var STATUS_KEYS = ['a_verifier', 'sans_site', 'apercu', 'contacte', 'vendu', 'ecarte'];

  var I = function (inner) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  };
  var ICONS = {
    plombier: I('<path d="M12 3.2c3.2 3.9 5.4 6.8 5.4 9.7A5.4 5.4 0 0 1 12 18.4a5.4 5.4 0 0 1-5.4-5.5c0-2.9 2.2-5.8 5.4-9.7Z"/><path d="M9.6 13.3c.3 1.4 1.2 2.3 2.6 2.6"/>'),
    electricien: I('<path d="M13 2.8 5.8 13h5.1l-1 8.2L18.2 11h-5l.8-8.2Z"/>'),
    restaurant: I('<path d="M7 3v8.2M4.8 3v5.3c0 1.2.8 2.1 2.2 2.1s2.2-.9 2.2-2.1V3M7 11.4V21"/><path d="M16.5 21v-8.3c-1.5-.5-2.4-2-2.4-4 0-2.4 1.1-4.6 2.4-5.4 1.3.8 2.4 3 2.4 5.4 0 2-.9 3.5-2.4 4V21Z"/>'),
    coiffeur: I('<circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.6 8.7 19 17M8.6 15.3 19 7"/>'),
    commerce: I('<path d="M5.5 8.5h13l1 11.5h-15l1-11.5Z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>'),
    phone: I('<path d="M6.6 3.8h2.6l1.3 4-2 1.4a13.4 13.4 0 0 0 6.3 6.3l1.4-2 4 1.3v2.6c0 1-.8 1.8-1.8 1.8A15.8 15.8 0 0 1 4.8 5.6c0-1 .8-1.8 1.8-1.8Z"/>'),
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3.4 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9L6.6 20.2l1-6.1-4.4-4.3 6.1-.9L12 3.4Z"/></svg>',
    close: I('<path d="m6 6 12 12M18 6 6 18"/>'),
    warn: I('<path d="M12 3.6 21 19.4H3L12 3.6Z"/><path d="M12 9.5v4.7M12 16.9v.2"/>')
  };

  var SEED = [
    { id: 'au-pti-bistro', name: "Au p'ti bistro", trade: 'restaurant', model: 'restaurant', city: 'Bayonne', phone: '05 59 59 09 65', address: '9 Quai Amiral Dubourdieu, 64100 Bayonne', hours: '', reviews: 2759, rating: 4.5, score: 10, status: 'a_verifier' },
    { id: 'ur-beroa', name: 'Ur Beroa', trade: 'plombier', model: 'plombier', city: 'Bayonne', phone: '07 86 80 66 42', address: '5 Rue du Canal, 64100 Bayonne', hours: '', reviews: 114, rating: 4.9, score: 10, status: 'ecarte', siteUrl: 'https://raphael-pacou-plomberie.com/', siteNote: 'Site propre trouvé : raphael-pacou-plomberie.com' },
    { id: 'trek-elec', name: 'Trek elec', trade: 'electricien', model: 'electricien', city: 'Bayonne', phone: '07 66 24 46 91', address: 'Av. de Sainte-Croix, 64100 Bayonne', hours: '', reviews: 50, rating: 5, score: 10, status: 'a_verifier' },
    { id: 'bar-du-marche', name: 'Bar du Marché', trade: 'restaurant', model: 'restaurant', city: 'Bayonne', phone: '05 59 59 22 66', address: '39 Rue des Basques, 64100 Bayonne', hours: '', reviews: 895, rating: 4.5, score: 9.5, status: 'a_verifier' },
    { id: 'patxamama', name: 'Patxamama', trade: 'restaurant', model: 'restaurant', city: 'Bayonne', phone: '05 59 59 11 88', address: '7 Rue Port de Castets, 64100 Bayonne', hours: '', reviews: 710, rating: 4.8, score: 9.5, status: 'a_verifier' },
    { id: 'le-bistro-quai', name: "Le Bistro'Quai", trade: 'restaurant', model: 'restaurant', city: 'Bayonne', phone: '05 59 56 91 36', address: '27 Quai Amiral Jaureguiberry, 64100 Bayonne', hours: '', reviews: 699, rating: 4.6, score: 9.5, status: 'a_verifier' },
    { id: 'olivier-barbier', name: 'Olivier Barbier', trade: 'coiffeur', model: 'coiffeur', city: 'Bayonne', phone: '05 59 59 27 42', address: '3 Rue de la Monnaie, 64100 Bayonne', hours: '', reviews: 229, rating: 4.7, score: 9.5, status: 'a_verifier' },
    { id: 'laetitia-otaegui', name: 'Laetitia Otaegui', trade: 'coiffeur', model: 'coiffeur', city: 'Bayonne', phone: '05 59 63 13 50', address: '85 Av. de la Légion Tchèque, 64100 Bayonne', hours: '', reviews: 191, rating: 4.8, score: 9.5, status: 'a_verifier' },
    { id: 'muse', name: 'Muse', trade: 'coiffeur', model: 'coiffeur', city: 'Bayonne', phone: '05 59 52 09 41', address: '37 Rue Port Neuf, 64100 Bayonne', hours: '', reviews: 171, rating: 4.7, score: 9.5, status: 'a_verifier' },
    { id: 'afd-multiservices', name: 'AFD multiservices', trade: 'plombier', model: 'plombier', city: 'Bayonne', phone: '06 58 67 73 32', address: '3 Rue des Mimosas, 64100 Bayonne', hours: '', reviews: 54, rating: 5, score: 9.5, status: 'a_verifier' },
    { id: 'pottolo', name: 'Pottolo', trade: 'restaurant', model: 'restaurant', city: 'Bayonne', phone: '06 60 07 86 04', address: '7 Rue des Tonneliers, 64100 Bayonne', hours: '', reviews: 572, rating: 4.8, score: 9, status: 'a_verifier' },
    { id: 'barberhood', name: 'BARBERHOOD', trade: 'coiffeur', model: 'coiffeur', city: 'Bayonne', phone: '09 88 33 42 22', address: '11 Rue Marengo, 64100 Bayonne', hours: '', reviews: 253, rating: 5, score: 9, status: 'a_verifier' },
    { id: 'new-one-coiffure', name: 'New one coiffure', trade: 'coiffeur', model: 'coiffeur', city: 'Bayonne', phone: '07 66 13 07 57', address: '29 Rue Maubec, 64100 Bayonne', hours: '', reviews: 151, rating: 4.1, score: 9, status: 'a_verifier' },
    { id: 'jacques-fourcade', name: 'Salon Jacques Fourcade', trade: 'coiffeur', model: 'coiffeur', city: 'Bayonne', phone: '05 59 46 18 18', address: '3 Pl. Charles de Gaulle, 64100 Bayonne', hours: '', reviews: 117, rating: 4.9, score: 9, status: 'a_verifier' },
    { id: 'christel-styl', name: 'Christel Styl', trade: 'coiffeur', model: 'coiffeur', city: 'Bayonne', phone: '05 59 52 02 23', address: '16 Av. Maréchal Soult, 64100 Bayonne', hours: '', reviews: 110, rating: 4.8, score: 9, status: 'a_verifier' }
  ];

  var COLOR_PRESETS = ['#123B73', '#2563EB', '#0D5C63', '#8E3B2F', '#5B3A8A', '#1F6B45', '#334155', '#111827'];

  var els = {
    statTotal: document.getElementById('statTotal'),
    statVerified: document.getElementById('statVerified'),
    statPreview: document.getElementById('statPreview'),
    statSold: document.getElementById('statSold'),
    search: document.getElementById('searchInput'),
    filters: document.getElementById('filters'),
    grid: document.getElementById('grid'),
    empty: document.getElementById('empty'),
    editorOverlay: document.getElementById('editorOverlay'),
    editorKicker: document.getElementById('editorKicker'),
    editorTitle: document.getElementById('editorTitle'),
    editorWebCheck: document.getElementById('editorWebCheck'),
    editorBody: document.getElementById('editorBody'),
    backupOverlay: document.getElementById('backupOverlay'),
    toast: document.getElementById('toast')
  };

  var ui = { query: '', filter: 'all', editingId: null, isNew: false, draft: null, generated: null, servicesTouched: false };

  /* ---------- state ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.prospects)) return parsed;
      }
    } catch (e) {}
    return { version: 1, prospects: clone(SEED) };
  }
  var state = loadState();
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { showToast('Sauvegarde impossible dans ce navigateur'); }
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function digits(phone) { return String(phone || '').replace(/\D/g, ''); }
  function phoneDisplay(phone) { return String(phone || '').trim(); }
  function telHref(phone) {
    var d = digits(phone);
    if (d.length === 10 && d.charAt(0) === '0') return 'tel:+33' + d.slice(1);
    if (d.length === 11 && d.indexOf('33') === 0) return 'tel:+' + d;
    return 'tel:' + d;
  }
  function isMobileFr(phone) { var d = digits(phone); return d.length === 10 && d.charAt(0) === '0' && (d.charAt(1) === '6' || d.charAt(1) === '7'); }
  function waLink(phone) { var d = digits(phone); return 'https://wa.me/33' + d.slice(1); }
  function fmtInt(n) { var x = Number(n); return isFinite(x) && x > 0 ? x.toLocaleString('fr-FR') : ''; }
  function fmtRating(r) { var x = Number(r); return isFinite(x) && x > 0 ? x.toFixed(1).replace('.', ',') : ''; }
  function fmtScore(s) { var x = Number(s); if (!isFinite(x) || x <= 0) return ''; return (Math.round(x * 10) / 10).toString().replace('.', ','); }
  function modelLabel(p) { return (MODELS[p.model] || MODELS[p.trade] || MODELS.plombier).label; }
  function getColor(p) {
    var c = p.color || (MODELS[p.model] || MODELS.plombier).defaultColor;
    return /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#123B73';
  }
  function getServices(p) {
    if (Array.isArray(p.services) && p.services.length) return p.services.filter(function (s) { return String(s).trim(); });
    return ((MODELS[p.model] || MODELS.plombier).services || []).slice();
  }
  function appBase() { return location.origin + location.pathname.replace(/[^\/]*$/, ''); }

  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function payloadOf(p) {
    return {
      n: String(p.name || '').trim(),
      m: p.model || 'plombier',
      c: String(p.city || '').trim(),
      p: String(p.phone || '').trim(),
      a: String(p.address || '').trim(),
      h: String(p.hours || '').trim(),
      r: Number(p.reviews) > 0 ? Number(p.reviews) : 0,
      g: Number(p.rating) > 0 ? Number(p.rating) : 0,
      s: getServices(p),
      col: getColor(p)
    };
  }
  function previewUrl(p) { return appBase() + 'preview.html#p=' + b64urlEncode(JSON.stringify(payloadOf(p))); }

  function buildMessage(p, link) {
    var m = MODELS[p.trade] || MODELS[p.model] || MODELS.plombier;
    var rev = Number(p.reviews);
    var city = String(p.city || '').trim();
    var tail = " S'il vous plaît, je peux vous le mettre en ligne proprement avec votre nom de domaine pour 390 €, sans abonnement obligatoire. Vous voulez que je vous explique ?";
    var avisPart = rev > 0 ? "J'ai vu vos " + rev + " avis mais pas de site web" : "J'ai vu que vous n'aviez pas de site web";
    return 'Bonjour, je cherchais ' + m.article + ' à ' + city + ' et je suis tombé sur ' + p.name + '. ' + avisPart + ', alors je vous ai préparé un aperçu gratuit : ' + link + '.' + tail;
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { els.toast.classList.remove('show'); }, 2400);
  }
  function flashButton(btn, text) {
    if (!btn) return;
    if (!btn.dataset.original) btn.dataset.original = btn.innerHTML;
    btn.textContent = text;
    setTimeout(function () { if (btn.dataset.original) { btn.innerHTML = btn.dataset.original; delete btn.dataset.original; } }, 1600);
  }
  function copyText(text, btn) {
    if (!text) { showToast('Rien à copier'); return; }
    function ok() { if (btn) flashButton(btn, 'Copié ✓'); showToast('Copié dans le presse-papiers'); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      var done = false;
      try { done = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (done) ok(); else showToast('Copie impossible : sélectionnez le texte à la main');
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok).catch(fallback);
    } else fallback();
  }
  function slugify(s) { return String(s || 'apercu').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'apercu'; }

  /* ---------- dashboard ---------- */
  function countBy(status) { return state.prospects.filter(function (p) { return p.status === status; }).length; }
  function renderStats() {
    els.statTotal.textContent = state.prospects.length;
    els.statVerified.textContent = countBy('sans_site');
    els.statPreview.textContent = countBy('apercu');
    els.statSold.textContent = countBy('vendu');
  }
  function renderFilters() {
    var html = '<button class="filter' + (ui.filter === 'all' ? ' active' : '') + '" type="button" data-filter="all" role="tab">Tous<span class="count">' + state.prospects.length + '</span></button>';
    STATUS_KEYS.forEach(function (k) {
      var n = countBy(k);
      html += '<button class="filter' + (ui.filter === k ? ' active' : '') + '" type="button" data-filter="' + k + '" role="tab">' + esc(STATUS[k].label) + '<span class="count">' + n + '</span></button>';
    });
    els.filters.innerHTML = html;
  }
  function matches(p) {
    if (ui.filter !== 'all' && p.status !== ui.filter) return false;
    var q = ui.query.trim().toLowerCase();
    if (!q) return true;
    var hay = [p.name, modelLabel(p), p.city, p.phone, p.address].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1 || digits(p.phone).indexOf(digits(q)) !== -1;
  }
  function cardHTML(p) {
    var m = MODELS[p.model] || MODELS.plombier;
    var label = (MODELS[p.trade] || m).label;
    var rev = Number(p.reviews) > 0 ? Number(p.reviews) : 0;
    var rating = fmtRating(p.rating);
    var score = fmtScore(p.score);
    var isExcluded = p.status === 'ecarte';
    var st = STATUS[p.status] ? p.status : 'a_verifier';
    var options = STATUS_KEYS.map(function (k) { return '<option value="' + k + '"' + (k === st ? ' selected' : '') + '>' + esc(STATUS[k].label) + '</option>'; }).join('');
    var reviewLine = rev > 0
      ? '<span class="p-reviews"><span class="star">' + ICONS.star + '</span>' + (rating ? rating + ' · ' : '') + fmtInt(rev) + ' avis</span>'
      : '<span class="p-reviews">Aucun avis renseigné</span>';
    var excludedNote = '';
    if (isExcluded) {
      var link = p.siteUrl ? '<a href="' + esc(p.siteUrl) + '" target="_blank" rel="noopener">' + esc(p.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</a>' : 'site existant';
      excludedNote = '<div class="excluded-note">' + ICONS.warn + '<span>' + esc(p.siteNote || 'A déjà un site web propre') + ' : ' + link + '</span></div>';
    }
    return '<article class="p-card' + (isExcluded ? ' ecarte' : '') + '" data-id="' + esc(p.id) + '">' +
      '<div class="p-head">' +
        '<div class="p-avatar avatar-' + esc(p.model) + '">' + (ICONS[p.model] || ICONS.commerce) + '</div>' +
        '<div class="p-title"><h3>' + esc(p.name) + '</h3><div class="p-meta"><span class="trade-chip">' + esc(label) + '</span><span>' + esc(p.city || '') + '</span></div></div>' +
        (score ? '<div class="p-score' + (Number(p.score) >= 10 ? ' top' : '') + '"><b>' + esc(score) + '</b><small>/10</small></div>' : '') +
      '</div>' +
      '<div class="p-info">' +
        (p.phone ? '<a class="p-phone" href="' + telHref(p.phone) + '">' + ICONS.phone + esc(phoneDisplay(p.phone)) + '</a>' : '<span class="p-reviews">Téléphone non renseigné</span>') +
        reviewLine +
      '</div>' + excludedNote +
      '<div class="p-foot">' +
        '<span class="status-pill status-' + st + '"><span class="dot"></span>' + esc(STATUS[st].label) + '<select data-status aria-label="Statut de ' + esc(p.name) + '">' + options + '</select></span>' +
        '<button class="btn-open" type="button" data-open="' + esc(p.id) + '">' + (isExcluded ? 'Voir la fiche' : 'Ouvrir la fiche') + ' →</button>' +
      '</div>' +
    '</article>';
  }
  function renderGrid() {
    var list = state.prospects.filter(matches);
    list.sort(function (a, b) {
      var sa = Number(a.score); var sb = Number(b.score);
      if (!isFinite(sa) || sa <= 0) sa = -1;
      if (!isFinite(sb) || sb <= 0) sb = -1;
      return sb - sa;
    });
    els.grid.innerHTML = list.map(cardHTML).join('');
    els.empty.hidden = list.length > 0;
  }
  function renderAll() { renderStats(); renderFilters(); renderGrid(); }

  /* ---------- editor ---------- */
  function invalidateGenerated() {
    if (ui.generated) {
      ui.generated = null;
      var slot = document.getElementById('resultSlot');
      if (slot) slot.innerHTML = '';
    }
  }
  function openEditor(id) {
    ui.generated = null;
    if (id) {
      var p = state.prospects.find(function (x) { return x.id === id; });
      if (!p) return;
      ui.isNew = false; ui.editingId = id; ui.draft = clone(p);
      if (!Array.isArray(ui.draft.services) || !ui.draft.services.length) {
        ui.draft.services = ((MODELS[ui.draft.model] || MODELS.plombier).services || []).slice();
        ui.servicesTouched = false;
      } else ui.servicesTouched = true;
      if (!ui.draft.color) ui.draft.color = (MODELS[ui.draft.model] || MODELS.plombier).defaultColor;
    } else {
      ui.isNew = true; ui.editingId = null; ui.servicesTouched = false;
      ui.draft = { id: null, name: '', trade: 'plombier', model: 'plombier', city: 'Bayonne', phone: '', address: '', hours: '', reviews: '', rating: '', score: '', status: 'a_verifier', color: MODELS.plombier.defaultColor, services: MODELS.plombier.services.slice() };
    }
    els.editorOverlay.hidden = false;
    document.body.classList.add('no-scroll');
    renderEditor();
    var ed = els.editorOverlay.querySelector('.editor');
    if (ed) ed.scrollTop = 0;
  }
  function closeEditor() {
    els.editorOverlay.hidden = true;
    document.body.classList.remove('no-scroll');
    ui.editingId = null; ui.draft = null; ui.generated = null; ui.isNew = false;
  }

  function selectOptions(keys, labels, selected) {
    return keys.map(function (k) { return '<option value="' + k + '"' + (k === selected ? ' selected' : '') + '>' + esc(labels[k]) + '</option>'; }).join('');
  }
  function statusLabels() { var o = {}; STATUS_KEYS.forEach(function (k) { o[k] = STATUS[k].label; }); return o; }
  function modelLabels() { var o = {}; MODEL_KEYS.forEach(function (k) { o[k] = MODELS[k].label; }); return o; }

  function resultPanelHTML() {
    if (!ui.generated) return '';
    var p = state.prospects.find(function (x) { return x.id === ui.generated.id; });
    if (!p) return '';
    var url = ui.generated.url;
    var msg = buildMessage(p, url);
    return '<div class="result-panel" id="resultPanel">' +
      '<div class="result-top"><span class="result-badge">✓ Aperçu prêt</span><span class="result-hint">Lien public et message prêts à envoyer</span></div>' +
      '<label class="result-label" for="previewLink">Lien public de l\'aperçu</label>' +
      '<div class="copy-row"><input id="previewLink" readonly value="' + esc(url) + '"><button type="button" class="btn btn-primary btn-sm" data-action="copy-link">Copier le lien</button></div>' +
      '<div class="result-actions">' +
        '<a class="btn btn-soft btn-sm" href="' + esc(url) + '" target="_blank" rel="noopener">Ouvrir l\'aperçu ↗</a>' +
        '<button type="button" class="btn btn-soft btn-sm" data-action="share-link">Partager</button>' +
        '<button type="button" class="btn btn-soft btn-sm" data-action="download-site">Télécharger le site</button>' +
      '</div>' +
      '<label class="result-label" for="prospectMessage">Message de prospection — prix affiché 390 €</label>' +
      '<textarea id="prospectMessage" readonly>' + esc(msg) + '</textarea>' +
      '<button type="button" class="btn btn-primary btn-block" data-action="copy-message">Copier le message</button>' +
    '</div>';
  }

  function renderEditor() {
    var p = ui.draft;
    if (!p) return;
    var m = MODELS[p.model] || MODELS.plombier;
    var color = getColor(p);
    var excluded = p.status === 'ecarte';
    var label = MODELS[p.trade] ? MODELS[p.trade].label : m.label;
    els.editorKicker.textContent = ui.isNew ? 'Nouveau prospect' : 'Fiche prospect';
    els.editorTitle.textContent = ui.isNew ? 'Ajouter un prospect' : (p.name || 'Prospect');
    els.editorWebCheck.href = 'https://www.google.com/search?q=' + encodeURIComponent((p.name || '') + ' ' + (p.city || '') + ' ' + label + ' site web');
    els.editorWebCheck.hidden = ui.isNew;

    var swatches = COLOR_PRESETS.map(function (c) {
      return '<button type="button" class="swatch' + (c.toLowerCase() === color.toLowerCase() ? ' active' : '') + '" style="background:' + c + '" data-action="use-color" data-color="' + c + '" aria-label="Couleur ' + c + '"></button>';
    }).join('');

    var servicesHTML = '';
    if (!excluded) {
      servicesHTML = '<div class="form-section">' +
        '<div class="section-title"><span class="step">3</span> Services affichés sur l\'aperçu</div>' +
        '<div class="services-list">' + (p.services || []).map(function (s, i) {
          return '<div class="service-row"><input type="text" data-service="' + i + '" value="' + esc(s) + '" placeholder="Nom du service" aria-label="Service ' + (i + 1) + '"><button type="button" class="remove-service" data-action="remove-service" data-index="' + i + '" aria-label="Supprimer ce service">×</button></div>';
        }).join('') + '</div>' +
        '<div class="services-actions"><button type="button" class="link-btn" data-action="add-service">+ Ajouter un service</button><button type="button" class="link-btn" data-action="reset-services">Réinitialiser pour « ' + esc(m.label) + ' »</button></div>' +
      '</div>';
    }

    var appearanceHTML = '';
    if (!excluded) {
      appearanceHTML = '<div class="form-section">' +
        '<div class="section-title"><span class="step">2</span> Apparence du site</div>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="f-model">Modèle de site</label><select id="f-model" name="model">' + selectOptions(MODEL_KEYS, modelLabels(), p.model) + '</select><span class="help">Le modèle s\'adapte au métier choisi.</span></div>' +
          '<div class="field"><label>Couleur principale</label><div class="color-row"><input class="color-native" id="f-color" name="color" type="color" value="' + esc(color) + '" aria-label="Couleur principale"><span class="color-code" id="colorValue">' + esc(color.toUpperCase()) + '</span></div><div class="swatches" style="margin-top:8px">' + swatches + '</div></div>' +
        '</div>' +
      '</div>';
    }

    var notice = excluded
      ? '<div class="notice danger">' + ICONS.warn + '<div><strong>Prospect écarté : il a déjà un site.</strong><br>' + esc(p.siteNote || 'Un site web propre a été trouvé pour cette entreprise.') + (p.siteUrl ? ' — <a href="' + esc(p.siteUrl) + '" target="_blank" rel="noopener">' + esc(p.siteUrl.replace(/^https?:\/\//, '')) + '</a>' : '') + '<br>La génération d\'aperçu est désactivée pour ce prospect.</div></div>'
      : '';

    var html = notice +
      '<div class="form-section">' +
        '<div class="section-title"><span class="step">1</span> Informations de l\'entreprise</div>' +
        '<div class="form-grid">' +
          '<div class="field full"><label for="f-name">Nom de l\'entreprise</label><input id="f-name" name="name" type="text" value="' + esc(p.name || '') + '" placeholder="Ex. : Au p\'ti bistro" autocomplete="off"></div>' +
          '<div class="field"><label for="f-trade">Métier</label><select id="f-trade" name="trade">' + selectOptions(MODEL_KEYS, modelLabels(), p.trade) + '</select></div>' +
          '<div class="field"><label for="f-city">Ville</label><input id="f-city" name="city" type="text" value="' + esc(p.city || '') + '" placeholder="Ex. : Bayonne"></div>' +
          '<div class="field"><label for="f-phone">Téléphone</label><input id="f-phone" name="phone" type="tel" value="' + esc(p.phone || '') + '" placeholder="Ex. : 05 59 00 00 00" autocomplete="off"></div>' +
          '<div class="field"><label for="f-status">Statut</label><select id="f-status" name="status">' + selectOptions(STATUS_KEYS, statusLabels(), p.status) + '</select></div>' +
          '<div class="field full"><label for="f-address">Adresse</label><input id="f-address" name="address" type="text" value="' + esc(p.address || '') + '" placeholder="Numéro, rue, code postal, ville"></div>' +
          '<div class="field full"><label for="f-hours">Horaires</label><textarea id="f-hours" name="hours" rows="2" placeholder="Ex. : du lundi au samedi, 8h–19h">' + esc(p.hours || '') + '</textarea><span class="help">Laissez vide pour ne pas afficher d\'horaires sur l\'aperçu.</span></div>' +
          '<div class="field"><label for="f-reviews">Nombre d\'avis Google</label><input id="f-reviews" name="reviews" type="number" min="0" step="1" inputmode="numeric" value="' + esc(p.reviews === null || p.reviews === undefined ? '' : p.reviews) + '" placeholder="Ex. : 114"></div>' +
          '<div class="field"><label for="f-rating">Note Google /5</label><input id="f-rating" name="rating" type="number" min="0" max="5" step="0.1" inputmode="decimal" value="' + esc(p.rating === null || p.rating === undefined ? '' : p.rating) + '" placeholder="Ex. : 4,9"></div>' +
          '<div class="field"><label for="f-score">Note interne /10</label><input id="f-score" name="score" type="number" min="0" max="10" step="0.5" inputmode="decimal" value="' + esc(p.score === null || p.score === undefined ? '' : p.score) + '" placeholder="Ex. : 9,5"></div>' +
        '</div>' +
      '</div>' + appearanceHTML + servicesHTML +
      '<div id="resultSlot">' + resultPanelHTML() + '</div>' +
      '<div id="formError" class="form-error" hidden></div>' +
      '<div class="editor-foot">' +
        (ui.isNew
          ? '<button type="button" class="btn btn-soft" data-action="close-editor">Annuler</button><button type="button" class="btn btn-primary" data-action="save">Ajouter le prospect</button>'
          : (excluded
            ? '<button type="button" class="btn btn-soft" data-action="close-editor">Fermer</button><button type="button" class="btn btn-primary" data-action="save">Enregistrer</button>'
            : '<button type="button" class="btn btn-soft" data-action="save">Enregistrer</button><button type="button" class="btn btn-primary btn-generate" data-action="generate">Générer l\'aperçu →</button>')) +
      '</div>';
    els.editorBody.innerHTML = html;
  }

  function showFormError(msg) {
    var box = document.getElementById('formError');
    if (!box) { showToast(msg); return; }
    box.textContent = msg; box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function clearFormError() { var box = document.getElementById('formError'); if (box) box.hidden = true; }

  function validateDraft(requirePhone) {
    var d = ui.draft;
    if (!d.name || !d.name.trim()) return 'Indiquez le nom de l\'entreprise.';
    if (requirePhone) {
      if (!d.phone || digits(d.phone).length < 8) return 'Indiquez un téléphone valide : il alimente le bouton d\'appel de l\'aperçu.';
      if (!d.city || !d.city.trim()) return 'Indiquez la ville : elle apparaît dans l\'aperçu et le message.';
    }
    return '';
  }

  function commitDraft() {
    var d = ui.draft;
    var existing = ui.editingId ? state.prospects.find(function (x) { return x.id === ui.editingId; }) : null;
    var rec = existing ? existing : { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), createdAt: new Date().toISOString() };
    rec.name = String(d.name || '').trim();
    rec.trade = d.trade || d.model || 'plombier';
    rec.model = d.model || rec.trade;
    rec.city = String(d.city || '').trim();
    rec.phone = String(d.phone || '').trim();
    rec.address = String(d.address || '').trim();
    rec.hours = String(d.hours || '').trim();
    rec.reviews = d.reviews === '' || d.reviews === null || d.reviews === undefined ? null : Number(d.reviews);
    rec.rating = d.rating === '' || d.rating === null || d.rating === undefined ? null : Number(d.rating);
    rec.score = d.score === '' || d.score === null || d.score === undefined ? null : Number(d.score);
    rec.status = d.status || 'a_verifier';
    rec.color = getColor(d);
    rec.services = Array.isArray(d.services) ? d.services.map(function (s) { return String(s).trim(); }).filter(Boolean) : [];
    if (!existing) state.prospects.push(rec);
    return rec;
  }

  function handleSave() {
    clearFormError();
    if (ui.isNew) {
      var err = validateDraft(false); if (err) { showFormError(err); return; }
      var rec = commitDraft();
      persist(); ui.isNew = false; ui.editingId = rec.id; ui.draft = clone(rec); ui.servicesTouched = true;
      renderAll(); renderEditor(); showToast('Prospect ajouté');
      return;
    }
    var err2 = validateDraft(false); if (err2) { showFormError(err2); return; }
    var wasExcluded = ui.draft.status === 'ecarte';
    var updated = commitDraft();
    persist();
    ui.draft = clone(updated);
    renderAll(); renderEditor();
    showToast(wasExcluded && updated.status !== 'ecarte' ? 'Statut mis à jour' : 'Modifications enregistrées');
  }

  function handleGenerate() {
    clearFormError();
    var err = validateDraft(true); if (err) { showFormError(err); return; }
    var rec = commitDraft();
    if (rec.status !== 'contacte' && rec.status !== 'vendu') rec.status = 'apercu';
    rec.services = getServices(rec);
    persist();
    ui.draft = clone(rec); ui.editingId = rec.id; ui.isNew = false; ui.servicesTouched = true;
    ui.generated = { id: rec.id, url: previewUrl(rec) };
    renderAll(); renderEditor();
    var panel = document.getElementById('resultPanel');
    if (panel) setTimeout(function () { panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    showToast('Aperçu généré');
  }

  function handleEditorInput(e) {
    var t = e.target;
    if (t.dataset && t.dataset.service !== undefined) {
      ui.draft.services[Number(t.dataset.service)] = t.value; ui.servicesTouched = true; invalidateGenerated(); return;
    }
    var name = t.name; if (!name) return;
    if (name === 'color') {
      ui.draft.color = t.value; invalidateGenerated();
      var cv = document.getElementById('colorValue'); if (cv) cv.textContent = String(t.value).toUpperCase();
      var sw = els.editorBody.querySelectorAll('.swatch');
      for (var i = 0; i < sw.length; i++) sw[i].classList.toggle('active', sw[i].dataset.color.toLowerCase() === t.value.toLowerCase());
      return;
    }
    if (name === 'trade') {
      var oldDefault = (MODELS[ui.draft.model] || MODELS.plombier).defaultColor;
      ui.draft.trade = t.value; ui.draft.model = t.value;
      if (!ui.servicesTouched) ui.draft.services = (MODELS[t.value].services || []).slice();
      if (!ui.draft.color || ui.draft.color.toLowerCase() === oldDefault.toLowerCase()) ui.draft.color = MODELS[t.value].defaultColor;
      ui.generated = null; renderEditor(); return;
    }
    if (name === 'model') {
      var oldDef = (MODELS[ui.draft.model] || MODELS.plombier).defaultColor;
      ui.draft.model = t.value;
      if (!ui.servicesTouched) ui.draft.services = (MODELS[t.value].services || []).slice();
      if (!ui.draft.color || ui.draft.color.toLowerCase() === oldDef.toLowerCase()) ui.draft.color = MODELS[t.value].defaultColor;
      ui.generated = null; renderEditor(); return;
    }
    ui.draft[name] = t.value;
    invalidateGenerated();
    clearFormError();
  }

  function useColor(color) {
    ui.draft.color = color; invalidateGenerated();
    var inp = document.getElementById('f-color'); if (inp) inp.value = color;
    var cv = document.getElementById('colorValue'); if (cv) cv.textContent = color.toUpperCase();
    var sw = els.editorBody.querySelectorAll('.swatch');
    for (var i = 0; i < sw.length; i++) sw[i].classList.toggle('active', sw[i].dataset.color.toLowerCase() === color.toLowerCase());
  }
  function addService() {
    if ((ui.draft.services || []).length >= 8) { showToast('8 services maximum sur l\'aperçu'); return; }
    ui.draft.services = (ui.draft.services || []).concat(['']); ui.servicesTouched = true; invalidateGenerated(); renderEditor();
    var inputs = els.editorBody.querySelectorAll('[data-service]'); if (inputs.length) inputs[inputs.length - 1].focus();
  }
  function removeService(index) {
    if ((ui.draft.services || []).length <= 1) { showToast('Gardez au moins un service'); return; }
    ui.draft.services.splice(index, 1); ui.servicesTouched = true; invalidateGenerated(); renderEditor();
  }
  function resetServices() { ui.draft.services = ((MODELS[ui.draft.model] || MODELS.plombier).services || []).slice(); ui.servicesTouched = false; invalidateGenerated(); renderEditor(); }

  function downloadStandalone() {
    var p = state.prospects.find(function (x) { return x.id === ui.generated.id; });
    if (!p) return;
    showToast('Préparation du fichier…');
    fetch('preview.html').then(function (r) { if (!r.ok) throw new Error('http'); return r.text(); }).then(function (html) {
      var payload = payloadOf(p);
      var inject = '<script>window.__SITE_DATA__=' + JSON.stringify(payload).replace(/</g, '\\u003c') + ';<\/script>';
      html = html.replace('<!--SITE_DATA-->', inject);
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = 'apercu-' + slugify(p.name) + '.html';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
      showToast('Fichier du site téléchargé');
    }).catch(function () { showToast('Téléchargement impossible pour l\'instant'); });
  }

  function shareLink(btn) {
    var p = state.prospects.find(function (x) { return x.id === ui.generated.id; });
    if (!p) return;
    var url = ui.generated.url; var msg = buildMessage(p, url);
    if (navigator.share) {
      navigator.share({ title: 'Aperçu — ' + p.name, text: msg, url: url }).catch(function () {});
    } else copyText(msg, btn);
  }

  /* ---------- backup ---------- */
  function openBackup() { els.backupOverlay.hidden = false; }
  function closeBackup() { els.backupOverlay.hidden = true; }
  function exportData() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var d = new Date(); var stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sitechasseur-sauvegarde-' + stamp + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    showToast('Sauvegarde exportée');
  }
  function importData(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (!data || !Array.isArray(data.prospects)) throw new Error('format');
        if (!window.confirm('Remplacer les données de cette plateforme par le fichier importé ?')) return;
        state = { version: 1, prospects: data.prospects }; persist(); renderAll(); closeBackup(); showToast('Données importées');
      } catch (e) { showToast('Fichier de sauvegarde non reconnu'); }
    };
    reader.readAsText(file);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var actionEl = e.target.closest ? e.target.closest('[data-action]') : null;
    if (actionEl) {
      var a = actionEl.dataset.action;
      if (a === 'close-editor') { closeEditor(); return; }
      if (a === 'save') { handleSave(); return; }
      if (a === 'generate') { handleGenerate(); return; }
      if (a === 'add-service') { addService(); return; }
      if (a === 'remove-service') { removeService(Number(actionEl.dataset.index)); return; }
      if (a === 'reset-services') { resetServices(); return; }
      if (a === 'use-color') { useColor(actionEl.dataset.color); return; }
      if (a === 'copy-link') { var inp = document.getElementById('previewLink'); copyText(inp ? inp.value : '', actionEl); return; }
      if (a === 'copy-message') { var ta = document.getElementById('prospectMessage'); copyText(ta ? ta.value : '', actionEl); return; }
      if (a === 'download-site') { downloadStandalone(); return; }
      if (a === 'share-link') { shareLink(actionEl); return; }
      if (a === 'close-backup') { closeBackup(); return; }
    }
    var openBtn = e.target.closest ? e.target.closest('[data-open]') : null;
    if (openBtn) { openEditor(openBtn.dataset.open); return; }
    var filterBtn = e.target.closest ? e.target.closest('[data-filter]') : null;
    if (filterBtn) { ui.filter = filterBtn.dataset.filter; renderFilters(); renderGrid(); return; }
    if (e.target === els.editorOverlay) closeEditor();
    if (e.target === els.backupOverlay) closeBackup();
  });
  els.grid.addEventListener('change', function (e) {
    var sel = e.target.closest ? e.target.closest('select[data-status]') : null;
    if (!sel) return;
    var card = sel.closest('.p-card'); if (!card) return;
    var p = state.prospects.find(function (x) { return x.id === card.dataset.id; });
    if (!p) return;
    p.status = sel.value; persist(); renderAll();
    showToast('Statut mis à jour');
  });
  els.editorBody.addEventListener('input', handleEditorInput);
  els.editorBody.addEventListener('change', function (e) {
    var t = e.target;
    if (t.tagName === 'SELECT' && (t.name === 'trade' || t.name === 'model' || t.name === 'status')) handleEditorInput(e);
  });
  els.search.addEventListener('input', function () { ui.query = els.search.value; renderGrid(); });
  document.getElementById('btnAdd').addEventListener('click', function () { openEditor(null); });
  document.getElementById('btnBackup').addEventListener('click', openBackup);
  document.getElementById('btnExport').addEventListener('click', exportData);
  document.getElementById('btnImport').addEventListener('click', function () { document.getElementById('importFile').click(); });
  document.getElementById('importFile').addEventListener('change', function (e) { importData(e.target.files[0]); e.target.value = ''; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!els.editorOverlay.hidden) closeEditor(); if (!els.backupOverlay.hidden) closeBackup(); }
  });
  window.addEventListener('storage', function (e) { if (e.key === STORAGE_KEY) { state = loadState(); renderAll(); } });

  renderAll();
})();
