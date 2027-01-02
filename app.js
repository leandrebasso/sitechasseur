(function () {
  'use strict';

  var STORAGE_KEY = 'sitechasseur_v1';
  var K_GOOGLE = 'sitechasseur_key_google_places';
  var K_GROQ = 'sitechasseur_key_groq';
  var K_USAGE = 'sitechasseur_groq_usage';
  var GROQ_MODEL = 'openai/gpt-oss-120b';
  var DAILY_LIMIT = 100;
  var PLACES_MAX = 60;
  var PLACES_PAGE = 20;

  var MODELS = {
    plombier: { label: 'Plombier', article: 'un', defaultColor: '#A2472A', services: ['Dépannage', 'Recherche de fuite', 'Débouchage', 'Chauffe-eau', 'Rénovation de salle de bain'] },
    electricien: { label: 'Électricien', article: 'un', defaultColor: '#B36B12', services: ['Dépannage électrique', 'Mise aux normes', 'Tableau électrique', 'Prises et éclairage', 'Rénovation électrique'] },
    restaurant: { label: 'Restaurant', article: 'un', defaultColor: '#7E2F2C', services: ['Déjeuner', 'Dîner', 'Réservation de table', 'Groupes et privatisation', 'Plats à emporter'] },
    coiffeur: { label: 'Coiffeur', article: 'un', defaultColor: '#4E5B44', services: ['Coupe femme', 'Coupe homme', 'Coloration', 'Mèches et balayage', 'Brushing et soins'] },
    commerce: { label: 'Commerce', article: 'un', defaultColor: '#2E5A4C', services: ['Accueil et conseil', 'Produits', 'Commandes', 'Retrait en magasin', 'Carte cadeau'] }
  };
  var MODEL_KEYS = ['plombier', 'electricien', 'restaurant', 'coiffeur', 'commerce'];
  var OLD_DEFAULTS = { plombier: '#123B73', electricien: '#173F8A', restaurant: '#8E3B2F', coiffeur: '#5B3A8A', commerce: '#0D5C63' };
  var COLOR_PRESETS = ['#A2472A', '#B36B12', '#7E2F2C', '#4E5B44', '#2E5A4C', '#1C1B18', '#6D4C2F', '#8C6A1F'];
  var VARIANT_NAMES = ['Affiche', 'Bloc', 'Atelier'];

  var STATUS = {
    a_verifier: { label: 'À vérifier' },
    sans_site: { label: 'Sans site confirmé' },
    apercu: { label: 'Aperçu créé' },
    contacte: { label: 'Contacté' },
    vendu: { label: 'Vendu' },
    ecarte: { label: 'A déjà un site, écarté' }
  };
  var STATUS_KEYS = ['a_verifier', 'sans_site', 'apercu', 'contacte', 'vendu', 'ecarte'];

  var WARN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6 21 19.4H3L12 3.6Z"/><path d="M12 9.5v4.7M12 16.9v.2"/></svg>';

  var SEED = [
    { id: 'au-pti-bistro', name: "Au p'ti bistro", trade: 'restaurant', model: 'restaurant', city: 'Bayonne', phone: '05 59 59 09 65', address: '9 Quai Amiral Dubourdieu, 64100 Bayonne', hours: '', reviews: 2759, rating: 4.5, score: 10, status: 'a_verifier' },
    { id: 'ur-beroa', name: 'Ur Beroa', trade: 'plombier', model: 'plombier', city: 'Bayonne', phone: '07 86 80 66 42', address: '5 Rue du Canal, 64100 Bayonne', hours: '', reviews: 114, rating: 4.9, score: 10, status: 'ecarte', siteUrl: 'https://raphael-pacou-plomberie.com/', siteNote: 'Site propre trouvé' },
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

  /* ---------- state ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function normalizeProspect(p) {
    if (!MODELS[p.model]) p.model = MODELS[p.trade] ? p.trade : 'plombier';
    if (!p.trade || !MODELS[p.trade]) p.trade = p.model;
    if (!p.color || !/^#[0-9a-fA-F]{6}$/.test(p.color)) p.color = MODELS[p.model].defaultColor;
    var old = OLD_DEFAULTS[p.model];
    if (old && p.color.toLowerCase() === old.toLowerCase()) p.color = MODELS[p.model].defaultColor;
    if (p.services && !Array.isArray(p.services)) p.services = [];
    return p;
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.prospects)) {
          parsed.version = 2;
          parsed.prospects.forEach(normalizeProspect);
          return parsed;
        }
      }
    } catch (e) {}
    return { version: 2, prospects: clone(SEED) };
  }
  var state = loadState();
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { showToast('Sauvegarde impossible dans ce navigateur'); }
  }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function digits(phone) { return String(phone || '').replace(/\D/g, ''); }
  function telHref(phone) { var d = digits(phone); if (d.length === 10 && d.charAt(0) === '0') return 'tel:+33' + d.slice(1); if (d.length === 11 && d.indexOf('33') === 0) return 'tel:+'; return 'tel:' + d; }
  function isMobileFr(phone) { var d = digits(phone); return d.length === 10 && d.charAt(0) === '0' && (d.charAt(1) === '6' || d.charAt(1) === '7'); }
  function fmtInt(n) { var x = Number(n); return isFinite(x) && x > 0 ? x.toLocaleString('fr-FR') : ''; }
  function fmtRating(r) { var x = Number(r); return isFinite(x) && x > 0 ? x.toFixed(1).replace('.', ',') : ''; }
  function fmtScore(s) { var x = Number(s); if (!isFinite(x) || x <= 0) return ''; return (Math.round(x * 10) / 10).toString().replace('.', ','); }
  function capFirst(s) { s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function normName(s) { return norm(s).replace(/[^a-z0-9]+/g, ''); }
  function slugify(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'apercu'; }
  function hashStr(s) { var n = 5381; s = norm(s); for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0; return n; }
  function modelOf(p) { return MODELS[p && p.model] ? p.model : (MODELS[p && p.trade] ? p.trade : 'plombier'); }
  function tradeLabel(p) { if (p && p.tradeLabel) return String(p.tradeLabel).trim(); var m = MODELS[modelOf(p)]; return m ? m.label : capFirst(p && p.trade); }
  function getColor(p) { var c = p.color || MODELS[modelOf(p)].defaultColor; return /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#A2472A'; }
  function getServices(p) { if (Array.isArray(p.services) && p.services.length) return p.services.map(function (s) { return String(s).trim(); }).filter(Boolean); return (MODELS[modelOf(p)].services || []).slice(); }
  function variantOf(p) { var v = p.variant; if (v === 0 || v === 1 || v === 2 || v === '0' || v === '1' || v === '2') return Number(v); return hashStr(p.name) % 3; }
  function articleFor(label) { var l = norm(label).trim(); if (/(ie|rie|ria|ence|tion|sion|ee|ole)$/.test(l)) return 'une'; return 'un'; }
  function appBase() { return location.origin + location.pathname.replace(/[^\/]*$/, ''); }
  function b64urlEncode(str) { var bytes = new TextEncoder().encode(str), bin = ''; for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

  function readKey(name) { try { return String(localStorage.getItem(name) || '').trim(); } catch (e) { return ''; } }
  function writeKey(name, value) { try { localStorage.setItem(name, value); return true; } catch (e) { return false; } }
  function removeKey(name) { try { localStorage.removeItem(name); } catch (e) {} }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function getUsage() { try { var u = JSON.parse(localStorage.getItem(K_USAGE) || 'null'); if (u && u.date === todayKey() && isFinite(u.count)) return u; } catch (e) {} return { date: todayKey(), count: 0 }; }
  function bumpUsage() { var u = getUsage(); u.count++; try { localStorage.setItem(K_USAGE, JSON.stringify(u)); } catch (e) {} renderSettingsState(); return u; }

  function aiFingerprint(p) {
    return JSON.stringify([String(p.name || ''), modelOf(p), tradeLabel(p), String(p.city || ''), String(p.phone || ''), String(p.address || ''), String(p.hours || ''), Number(p.reviews) || 0, Number(p.rating) || 0, getServices(p)]);
  }
  function getAi(p) { return (p && p.aiCopy && p.aiFp === aiFingerprint(p)) ? p.aiCopy : null; }
  function aiHasTexts(p) { var ai = getAi(p); return !!(ai && (ai.title || ai.description || (ai.services && ai.services.length))); }
  function messageIsAi(p, link) { var ai = getAi(p); if (!ai || !ai.message) return false; var m = ai.message.split('{{LIEN}}').join(link || 'LIEN'); return m.indexOf(link || 'LIEN') !== -1 && /390\s*€/.test(m); }

  function payloadOf(p) {
    var ai = getAi(p);
    var services = (ai && ai.services && ai.services.length) ? ai.services : getServices(p);
    var payload = {
      n: String(p.name || '').trim(), m: modelOf(p), k: tradeLabel(p), c: String(p.city || '').trim(), p: String(p.phone || '').trim(),
      a: String(p.address || '').trim(), h: String(p.hours || '').trim(), r: Number(p.reviews) > 0 ? Number(p.reviews) : 0,
      g: Number(p.rating) > 0 ? Number(p.rating) : 0, s: services, col: getColor(p), v: variantOf(p)
    };
    if (ai && ai.title) payload.t = ai.title;
    if (ai && ai.description) payload.d = ai.description;
    if (typeof p.lat === 'number' && isFinite(p.lat) && typeof p.lng === 'number' && isFinite(p.lng)) { payload.lat = p.lat; payload.lng = p.lng; }
    return payload;
  }
  function previewUrl(p) { return appBase() + 'preview.html#p=' + b64urlEncode(JSON.stringify(payloadOf(p))); }

  function defaultMessage(p, link) {
    var label = tradeLabel(p);
    var rev = Number(p.reviews);
    var city = String(p.city || '').trim();
    var art = articleFor(label);
    var tail = " S’il vous plaît, je peux vous le mettre en ligne proprement avec votre nom de domaine pour 390 €, sans abonnement obligatoire. Vous voulez que je vous explique ?";
    var avisPart = rev > 0 ? ("J’ai vu vos " + rev + " avis mais pas de site web") : "Je n’ai pas trouvé de site web pour vous";
    return 'Bonjour, je cherchais ' + art + ' ' + label.toLowerCase() + ' à ' + city + ' et je suis tombé sur ' + p.name + '. ' + avisPart + ', alors je vous ai préparé un aperçu gratuit : ' + link + '.' + tail;
  }
  function buildMessage(p, link) {
    var ai = getAi(p);
    if (ai && ai.message) {
      var m = ai.message.split('{{LIEN}}').join(link);
      if (m.indexOf(link) !== -1 && /390\s*€/.test(m)) return m;
    }
    return defaultMessage(p, link);
  }

  var els = {
    statTotal: document.getElementById('statTotal'), statVerified: document.getElementById('statVerified'), statPreview: document.getElementById('statPreview'), statSold: document.getElementById('statSold'),
    boardTitle: document.getElementById('boardTitle'), listTitle: document.getElementById('listTitle'), listCount: document.getElementById('listCount'),
    searchForm: document.getElementById('searchForm'), searchCity: document.getElementById('searchCity'), searchTrade: document.getElementById('searchTrade'), btnSearch: document.getElementById('btnSearch'),
    keyNotice: document.getElementById('keyNotice'), searchStatus: document.getElementById('searchStatus'),
    searchInput: document.getElementById('searchInput'), filters: document.getElementById('filters'), grid: document.getElementById('grid'), empty: document.getElementById('empty'),
    viewBoard: document.getElementById('viewBoard'), viewSettings: document.getElementById('viewSettings'),
    editorOverlay: document.getElementById('editorOverlay'), editorKicker: document.getElementById('editorKicker'), editorTitle: document.getElementById('editorTitle'), editorWebCheck: document.getElementById('editorWebCheck'), editorBody: document.getElementById('editorBody'),
    backupOverlay: document.getElementById('backupOverlay'), toast: document.getElementById('toast'),
    googleForm: document.getElementById('googleForm'), googleKey: document.getElementById('googleKey'), toggleGoogle: document.getElementById('toggleGoogle'), eraseGoogle: document.getElementById('eraseGoogle'), googleState: document.getElementById('googleState'),
    groqForm: document.getElementById('groqForm'), groqKey: document.getElementById('groqKey'), toggleGroq: document.getElementById('toggleGroq'), eraseGroq: document.getElementById('eraseGroq'), groqState: document.getElementById('groqState'), groqUsage: document.getElementById('groqUsage'),
    importFile: document.getElementById('importFile')
  };
  var ui = { query: '', filter: 'all', editingId: null, isNew: false, draft: null, generated: null, servicesTouched: false, generating: false, searching: false, search: null, view: 'board' };

  function showToast(msg) { els.toast.textContent = msg; els.toast.classList.add('show'); clearTimeout(showToast._t); showToast._t = setTimeout(function () { els.toast.classList.remove('show'); }, 2600); }
  function flashButton(btn, text) { if (!btn) return; if (!btn.dataset.original) btn.dataset.original = btn.innerHTML; btn.textContent = text; setTimeout(function () { if (btn.dataset.original) { btn.innerHTML = btn.dataset.original; delete btn.dataset.original; } }, 1600); }
  function copyText(text, btn) {
    if (!text) { showToast('Rien à copier'); return; }
    function ok() { if (btn) flashButton(btn, 'Copié'); showToast('Copié dans le presse-papiers'); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select(); var done = false;
      try { done = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (done) ok(); else showToast('Copie impossible : sélectionnez le texte à la main');
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok).catch(fallback); else fallback();
  }

  /* ---------- tableau de bord ---------- */
  function countBy(status) { return state.prospects.filter(function (p) { return p.status === status; }).length; }
  function renderStats() {
    els.statTotal.textContent = state.prospects.length; els.statVerified.textContent = countBy('sans_site'); els.statPreview.textContent = countBy('apercu'); els.statSold.textContent = countBy('vendu');
  }
  function renderBoardMeta() {
    var cities = [];
    state.prospects.forEach(function (p) { var c = String(p.city || '').trim(); if (c && cities.indexOf(c.toLowerCase()) === -1) cities.push(c.toLowerCase()); });
    els.boardTitle.textContent = (state.prospects.length > 0 && cities.length === 1) ? 'Prospects à ' + capFirst(cities[0]) : 'Prospects';
    els.listTitle.textContent = 'Prospects';
  }
  function renderFilters() {
    var html = '<button class="filter' + (ui.filter === 'all' ? ' active' : '') + '" type="button" data-filter="all" role="tab">Tous<span class="count">' + state.prospects.length + '</span></button>';
    STATUS_KEYS.forEach(function (k) { html += '<button class="filter' + (ui.filter === k ? ' active' : '') + '" type="button" data-filter="' + k + '" role="tab">' + esc(STATUS[k].label) + '<span class="count">' + countBy(k) + '</span></button>'; });
    els.filters.innerHTML = html;
  }
  function matches(p) {
    if (ui.filter !== 'all' && p.status !== ui.filter) return false;
    var q = ui.query.trim().toLowerCase(); if (!q) return true;
    var hay = [p.name, tradeLabel(p), p.city, p.phone, p.address, p.aiReason].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1 || (digits(q) && digits(p.phone).indexOf(digits(q)) !== -1);
  }
  function flagLabel(f) { if (f === 'franchise') return 'Franchise possible'; if (f === 'chaine') return 'Chaîne possible'; if (f === 'douteuse') return 'Entreprise à vérifier'; return 'À vérifier'; }
  function cardHTML(p) {
    var st = STATUS[p.status] ? p.status : 'a_verifier';
    var label = tradeLabel(p);
    var rev = Number(p.reviews) > 0 ? Number(p.reviews) : 0;
    var rating = fmtRating(p.rating);
    var score = fmtScore(p.score);
    var isExcluded = p.status === 'ecarte';
    var options = STATUS_KEYS.map(function (k) { return '<option value="' + k + '"' + (k === st ? ' selected' : '') + '>' + esc(STATUS[k].label) + '</option>'; }).join('');
    var reviewLine = rev > 0 ? ((rating ? rating + '/5 · ' : '') + fmtInt(rev) + ' avis') : 'Aucun avis renseigné';
    var excludedNote = '';
    if (isExcluded) {
      var link = p.siteUrl ? '<a href="' + esc(p.siteUrl) + '" target="_blank" rel="noopener">' + esc(p.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</a>' : 'site existant';
      excludedNote = '<div class="excluded-note">' + esc(p.siteNote || 'A déjà un site web propre') + ' : ' + link + '</div>';
    }
    var flag = p.aiFlag ? '<p class="p-flag">Drapeau Groq : ' + esc(flagLabel(p.aiFlag)) + '. À confirmer avant de contacter.</p>' : '';
    var reason = p.aiReason ? '<p class="p-reason">Groq : ' + esc(p.aiReason) + '</p>' : '';
    return '<article class="p-card' + (isExcluded ? ' ecarte' : '') + '" data-id="' + esc(p.id) + '">' +
      '<div class="p-head"><div class="p-title"><h3>' + esc(p.name) + '</h3><div class="p-meta">' + esc(label) + (p.city ? '<i>·</i>' + esc(p.city) : '') + '</div></div>' + (score ? '<div class="p-score"><b>' + esc(score) + '</b><small>/10</small></div>' : '') + '</div>' +
      '<div class="p-info">' + (p.phone ? '<a class="p-phone" href="' + telHref(p.phone) + '">' + esc(p.phone) + '</a>' : '<span class="p-reviews">Téléphone non renseigné</span>') + '<span class="p-reviews">' + esc(reviewLine) + '</span></div>' +
      reason + flag + excludedNote +
      '<div class="p-foot"><label class="status status-' + st + '"><span class="sq"></span><select data-status aria-label="Statut de ' + esc(p.name) + '">' + options + '</select></label><button class="btn-open" type="button" data-open="' + esc(p.id) + '">' + (isExcluded ? 'Voir la fiche' : 'Ouvrir la fiche') + ' →</button></div>' +
    '</article>';
  }
  function renderGrid() {
    var total = state.prospects.length;
    var list = state.prospects.filter(matches);
    list.sort(function (a, b) {
      var sa = Number(a.score), sb = Number(b.score); if (!isFinite(sa) || sa <= 0) sa = -1; if (!isFinite(sb) || sb <= 0) sb = -1;
      if (sb !== sa) return sb - sa;
      return (Number(b.reviews) || 0) - (Number(a.reviews) || 0);
    });
    els.grid.innerHTML = list.map(cardHTML).join('');
    els.empty.hidden = list.length > 0;
    els.listCount.textContent = list.length === total ? (total + (total > 1 ? ' fiches' : ' fiche')) : (list.length + ' affichée' + (list.length > 1 ? 's' : '') + ' sur ' + total);
  }
  function renderKeyNotice() {
    if (!els.keyNotice) return;
    var g = readKey(K_GOOGLE), q = readKey(K_GROQ);
    if (!g) els.keyNotice.innerHTML = 'Aucune clé Google Places enregistrée. <a href="#reglages">Ajoutez-la dans Réglages</a> pour lancer une recherche.';
    else if (!q) els.keyNotice.textContent = 'Clé Google Places enregistrée. Groq n’est pas configuré : les prospects seront ajoutés sans note et les aperçus utiliseront les textes par défaut.';
    else els.keyNotice.textContent = 'Google Places et Groq sont configurés dans ce navigateur.';
  }
  function renderSearchStatus() {
    var box = els.searchStatus; if (!box) return;
    var s = ui.search;
    if (!s) { box.hidden = true; box.innerHTML = ''; box.className = 'search-status'; return; }
    box.hidden = false; box.className = 'search-status' + (s.phase === 'error' ? ' error' : '');
    if (s.phase === 'running') { box.innerHTML = '<div class="st-title">Recherche en cours</div><div>' + esc(s.message || '…') + '</div>'; return; }
    if (s.phase === 'error') { box.innerHTML = '<div class="st-title">Recherche interrompue</div><div>' + esc(s.message || '') + '</div>' + (s.detail ? '<div class="st-detail">' + esc(s.detail) + '</div>' : '') + (s.hint ? '<div class="st-detail">' + esc(s.hint) + '</div>' : ''); return; }
    var m = s.summary || {};
    if (!m.raw) { box.innerHTML = '<div class="st-title">Résultat</div><div>Aucune fiche Google trouvée pour cette recherche. Essayez un autre métier ou une autre ville.</div>'; return; }
    var html = '<div class="st-title">Recherche terminée</div><div class="summary">' +
      '<div class="sum-item"><b>' + m.added + '</b><span>prospect' + (m.added > 1 ? 's' : '') + ' ajouté' + (m.added > 1 ? 's' : '') + '</span></div>' +
      '<div class="sum-item"><b>' + m.withSite + '</b><span>écarté' + (m.withSite > 1 ? 's' : '') + ' : site propre</span></div>' +
      '<div class="sum-item"><b>' + m.dups + '</b><span>doublon' + (m.dups > 1 ? 's' : '') + ' ignoré' + (m.dups > 1 ? 's' : '') + '</span></div></div>' +
      '<div class="st-detail">' + m.raw + ' fiche' + (m.raw > 1 ? 's' : '') + ' Google examinée' + (m.raw > 1 ? 's' : '') + ' (maximum 60)' + (m.capped ? ' — plafond atteint' : '') + '.</div>';
    if (m.added === 0) html += '<p class="st-note">Aucun nouveau prospect : les entreprises sans site trouvées sont déjà dans la liste.</p>';
    else if (m.groq) {
      if (m.groq.status === 'ok') html += '<p class="st-note ia">Groq a noté les ' + m.added + ' prospects en une seule requête (' + GROQ_MODEL + ').</p>';
      else if (m.groq.status === 'partial') html += '<p class="st-note ia">Groq a noté ' + m.groq.scored + ' prospects sur ' + m.added + ' en une seule requête ; les autres restent sans note.</p>';
      else if (m.groq.status === 'off') html += '<p class="st-note no">Groq n’est pas configuré : prospects ajoutés sans note. Ajoutez la clé dans Réglages.</p>';
      else html += '<p class="st-note no">Notes Groq indisponibles : ' + esc(m.groq.message || 'erreur') + '. Les prospects sont ajoutés sans note ; la plateforme reste utilisable.</p>';
    }
    box.innerHTML = html;
  }
  function renderAll() { renderStats(); renderBoardMeta(); renderFilters(); renderGrid(); renderKeyNotice(); }

  /* ---------- fiche prospect ---------- */
  function invalidateGenerated() { if (ui.generated) { ui.generated = null; var slot = document.getElementById('resultSlot'); if (slot) slot.innerHTML = ''; if (ui.draft) ui.draft.aiDirty = true; } }
  function openEditor(id) {
    ui.generated = null; ui.generating = false;
    if (id) {
      var p = state.prospects.find(function (x) { return x.id === id; }); if (!p) return;
      ui.isNew = false; ui.editingId = id; ui.draft = clone(p);
      if (!Array.isArray(ui.draft.services) || !ui.draft.services.length) { ui.draft.services = (MODELS[modelOf(ui.draft)].services || []).slice(); ui.servicesTouched = false; } else ui.servicesTouched = true;
      if (!ui.draft.color) ui.draft.color = MODELS[modelOf(ui.draft)].defaultColor;
    } else {
      ui.isNew = true; ui.editingId = null; ui.servicesTouched = false;
      ui.draft = { id: null, name: '', trade: 'plombier', tradeLabel: '', model: 'plombier', variant: null, city: 'Bayonne', phone: '', address: '', hours: '', reviews: '', rating: '', score: '', status: 'a_verifier', color: MODELS.plombier.defaultColor, services: MODELS.plombier.services.slice() };
    }
    els.editorOverlay.hidden = false; document.body.style.overflow = 'hidden'; renderEditor(); els.editorBody.scrollTop = 0;
  }
  function closeEditor() { if (ui.generating) { showToast('Patientez : la génération est en cours'); return; } els.editorOverlay.hidden = true; document.body.style.overflow = ''; ui.editingId = null; ui.draft = null; ui.generated = null; ui.isNew = false; }
  function selectOptions(keys, labels, selected) { return keys.map(function (k) { return '<option value="' + k + '"' + (k === selected ? ' selected' : '') + '>' + esc(labels[k]) + '</option>'; }).join(''); }
  function statusLabels() { var o = {}; STATUS_KEYS.forEach(function (k) { o[k] = STATUS[k].label; }); return o; }
  function modelLabels() { var o = {}; MODEL_KEYS.forEach(function (k) { o[k] = MODELS[k].label; }); return o; }
  function fmtDateTime(iso) { try { var d = new Date(iso); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

  function resultPanelHTML() {
    if (!ui.generated) return '';
    var p = state.prospects.find(function (x) { return x.id === ui.generated.id; }); if (!p) return '';
    var url = ui.generated.url; var msg = buildMessage(p, url); var ai = getAi(p);
    var copySrc = aiHasTexts(p) ? ('Textes du site écrits par Groq' + (ai.at ? ' le ' + fmtDateTime(ai.at) : '') + '.') : (readKey(K_GROQ) ? 'Textes par défaut : Groq n’a pas été utilisé pour cet aperçu.' : 'Textes par défaut : aucune clé Groq enregistrée.');
    var msgSrc = messageIsAi(p, url) ? 'Message personnalisé par Groq, avec un détail réel de la fiche.' : 'Message standard avec le nom et les avis.';
    return '<div class="result-panel" id="resultPanel">' +
      '<div class="result-top"><span class="result-badge">Aperçu prêt</span><span class="result-hint">Lien public et message prêts à envoyer</span></div>' +
      '<label class="result-label" for="previewLink">Lien public de l’aperçu</label>' +
      '<div class="copy-row"><input id="previewLink" readonly value="' + esc(url) + '"><button type="button" class="btn btn-solid btn-sm" data-action="copy-link">Copier le lien</button></div>' +
      '<div class="result-actions"><a class="btn btn-soft btn-sm" href="' + esc(url) + '" target="_blank" rel="noopener">Ouvrir l’aperçu ↗</a><button type="button" class="btn btn-soft btn-sm" data-action="share-link">Partager</button><button type="button" class="btn btn-soft btn-sm" data-action="download-site">Télécharger le site</button>' + (readKey(K_GROQ) ? '<button type="button" class="btn btn-text btn-sm" data-action="regen-copy">Régénérer les textes (1 requête Groq)</button>' : '') + '</div>' +
      '<p class="src-note"><b>Textes :</b> ' + esc(copySrc) + '</p>' + (ui.generated.note ? '<p class="gen-note">' + esc(ui.generated.note) + '</p>' : '') +
      '<label class="result-label" for="prospectMessage">Message de prospection — prix 390 €</label>' +
      '<textarea id="prospectMessage" readonly>' + esc(msg) + '</textarea>' +
      '<button type="button" class="btn btn-solid btn-block" data-action="copy-message">Copier le message</button>' +
      '<p class="src-note"><b>Message :</b> ' + esc(msgSrc) + '</p>' +
    '</div>';
  }

  function renderEditor() {
    var p = ui.draft; if (!p) return;
    var m = MODELS[modelOf(p)]; var color = getColor(p); var excluded = p.status === 'ecarte'; var label = tradeLabel(p);
    els.editorKicker.textContent = ui.isNew ? 'Nouveau prospect' : 'Fiche prospect';
    els.editorTitle.textContent = ui.isNew ? 'Ajouter un prospect' : (p.name || 'Prospect');
    els.editorWebCheck.href = 'https://www.google.com/search?q=' + encodeURIComponent((p.name || '') + ' ' + (p.city || '') + ' ' + label + ' site web');
    els.editorWebCheck.hidden = ui.isNew;

    var swatches = COLOR_PRESETS.map(function (c) { return '<button type="button" class="swatch' + (c.toLowerCase() === color.toLowerCase() ? ' active' : '') + '" style="background:' + c + '" data-action="use-color" data-color="' + c + '" aria-label="Couleur ' + c + '"></button>'; }).join('');
    var pv = p.variant; var autoName = VARIANT_NAMES[hashStr(p.name || '') % 3];
    var variantOpts = '<option value=""' + ((pv === null || pv === undefined || pv === '') ? ' selected' : '') + '>Auto — ' + autoName + ' (selon le nom)</option>' + [0, 1, 2].map(function (v) { return '<option value="' + v + '"' + ((pv === v || pv === String(v)) ? ' selected' : '') + '>' + VARIANT_NAMES[v] + '</option>'; }).join('');

    var servicesHTML = '';
    if (!excluded) {
      servicesHTML = '<div class="form-section"><div class="section-title"><span class="step">3</span> Services affichés sur l’aperçu</div>' +
        '<div class="services-list">' + (p.services || []).map(function (s, i) { return '<div class="service-row"><input type="text" data-service="' + i + '" value="' + esc(s) + '" placeholder="Nom du service" aria-label="Service ' + (i + 1) + '"><button type="button" class="remove-service" data-action="remove-service" data-index="' + i + '" aria-label="Supprimer ce service">×</button></div>'; }).join('') + '</div>' +
        '<button type="button" class="link-btn" data-action="add-service">+ Ajouter un service</button><button type="button" class="link-btn" data-action="reset-services">Réinitialiser pour « ' + esc(m.label) + ' »</button>' +
        '<span class="help">Ces services servent de base à Groq ; sans Groq, ils s’affichent tels quels.</span></div>';
    }
    var appearanceHTML = '';
    if (!excluded) {
      appearanceHTML = '<div class="form-section"><div class="section-title"><span class="step">2</span> Apparence du site</div><div class="form-grid">' +
        '<div class="field"><label for="f-model">Modèle de site</label><select id="f-model" name="model">' + selectOptions(MODEL_KEYS, modelLabels(), modelOf(p)) + '</select><span class="help">Typographie et mise en page adaptées au métier.</span></div>' +
        '<div class="field"><label for="f-variant">Variante graphique</label><select id="f-variant" name="variant">' + variantOpts + '</select><span class="help">Trois variantes par métier. Auto choisit selon le nom.</span></div>' +
        '<div class="field full"><label>Couleur principale</label><div class="color-row"><input class="color-native" id="f-color" name="color" type="color" value="' + esc(color) + '" aria-label="Couleur principale"><span class="color-code" id="colorValue">' + esc(color.toUpperCase()) + '</span></div><div class="swatches">' + swatches + '</div><span class="help">Une seule couleur d’accent : le reste est encre et papier.</span></div>' +
      '</div></div>';
    }
    var notice = excluded ? '<div class="notice danger">' + WARN + '<div><strong>Prospect écarté : il a déjà un site.</strong><br>' + esc(p.siteNote || 'Un site web propre a été trouvé pour cette entreprise.') + (p.siteUrl ? ' — <a href="' + esc(p.siteUrl) + '" target="_blank" rel="noopener">' + esc(p.siteUrl.replace(/^https?:\/\//, '')) + '</a>' : '') + '<br>La génération d’aperçu est désactivée pour ce prospect.</div></div>' : '';
    var html = notice +
      '<div class="form-section"><div class="section-title"><span class="step">1</span> Informations de l’entreprise</div><div class="form-grid">' +
        '<div class="field full"><label for="f-name">Nom de l’entreprise</label><input id="f-name" name="name" type="text" value="' + esc(p.name || '') + '" placeholder="Ex. : Au p’ti bistro" autocomplete="off"></div>' +
        '<div class="field"><label for="f-tradeLabel">Métier affiché</label><input id="f-tradeLabel" name="tradeLabel" type="text" value="' + esc(label) + '" placeholder="Ex. : Plombier"></div>' +
        '<div class="field"><label for="f-city">Ville</label><input id="f-city" name="city" type="text" value="' + esc(p.city || '') + '" placeholder="Ex. : Bayonne"></div>' +
        '<div class="field"><label for="f-phone">Téléphone</label><input id="f-phone" name="phone" type="tel" value="' + esc(p.phone || '') + '" placeholder="Ex. : 05 59 00 00 00" autocomplete="off"></div>' +
        '<div class="field"><label for="f-status">Statut</label><select id="f-status" name="status">' + selectOptions(STATUS_KEYS, statusLabels(), p.status || 'a_verifier') + '</select></div>' +
        '<div class="field full"><label for="f-address">Adresse</label><input id="f-address" name="address" type="text" value="' + esc(p.address || '') + '" placeholder="Numéro, rue, code postal, ville"></div>' +
        '<div class="field full"><label for="f-hours">Horaires</label><textarea id="f-hours" name="hours" rows="3" placeholder="Ex. : lundi : 08:00–19:00 …">' + esc(p.hours || '') + '</textarea><span class="help">Laissez vide pour ne rien afficher. Les horaires Google arrivent sur plusieurs lignes.</span></div>' +
        '<div class="field"><label for="f-reviews">Nombre d’avis Google</label><input id="f-reviews" name="reviews" type="number" min="0" step="1" inputmode="numeric" value="' + esc(p.reviews === null || p.reviews === undefined ? '' : p.reviews) + '" placeholder="Ex. : 114"></div>' +
        '<div class="field"><label for="f-rating">Note Google /5</label><input id="f-rating" name="rating" type="number" min="0" max="5" step="0.1" inputmode="decimal" value="' + esc(p.rating === null || p.rating === undefined ? '' : p.rating) + '" placeholder="Ex. : 4,9"></div>' +
        '<div class="field"><label for="f-score">Note interne /10</label><input id="f-score" name="score" type="number" min="0" max="10" step="0.5" inputmode="decimal" value="' + esc(p.score === null || p.score === undefined ? '' : p.score) + '" placeholder="Ex. : 9,5"></div>' +
      '</div></div>' + appearanceHTML + servicesHTML +
      '<p id="genStatus" class="gen-status" hidden></p><div id="resultSlot">' + resultPanelHTML() + '</div><div id="formError" class="form-error" hidden></div>' +
      '<div class="editor-foot">' + (ui.isNew ? '<button type="button" class="btn btn-soft" data-action="close-editor">Annuler</button><button type="button" class="btn btn-solid" data-action="save">Ajouter le prospect</button>' : (excluded ? '<button type="button" class="btn btn-soft" data-action="close-editor">Fermer</button><button type="button" class="btn btn-solid" data-action="save">Enregistrer</button>' : '<button type="button" class="btn btn-soft" data-action="save">Enregistrer</button><button type="button" class="btn btn-solid btn-generate" data-action="generate">Générer l’aperçu →</button>')) + '</div>';
    els.editorBody.innerHTML = html;
  }

  function showFormError(msg) { var box = document.getElementById('formError'); if (!box) { showToast(msg); return; } box.textContent = msg; box.hidden = false; try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
  function clearFormError() { var box = document.getElementById('formError'); if (box) box.hidden = true; }
  function validateDraft(requirePhone) {
    var d = ui.draft; if (!d.name || !d.name.trim()) return 'Indiquez le nom de l’entreprise.';
    if (requirePhone) {
      if (!d.phone || digits(d.phone).length < 8) return 'Indiquez un téléphone valide : il alimente le bouton d’appel de l’aperçu.';
      if (!d.city || !d.city.trim()) return 'Indiquez la ville : elle apparaît dans l’aperçu et le message.';
    }
    return '';
  }
  function commitDraft() {
    var d = ui.draft; var existing = ui.editingId ? state.prospects.find(function (x) { return x.id === ui.editingId; }) : null;
    var rec = existing ? existing : { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), createdAt: new Date().toISOString() };
    var oldAddress = existing ? String(existing.address || '') : ''; var oldCity = existing ? String(existing.city || '') : '';
    rec.name = String(d.name || '').trim();
    rec.tradeLabel = String(d.tradeLabel || '').trim() || (MODELS[modelOf(d)] || MODELS.plombier).label;
    rec.model = modelOf(d); rec.trade = rec.model;
    rec.city = String(d.city || '').trim(); rec.phone = String(d.phone || '').trim();
    rec.address = String(d.address || '').trim(); rec.hours = String(d.hours || '').trim();
    rec.reviews = d.reviews === '' || d.reviews === null || d.reviews === undefined ? null : Number(d.reviews);
    rec.rating = d.rating === '' || d.rating === null || d.rating === undefined ? null : Number(d.rating);
    rec.score = d.score === '' || d.score === null || d.score === undefined ? null : Number(d.score);
    rec.status = d.status || 'a_verifier'; rec.color = getColor(d);
    rec.variant = (d.variant === 0 || d.variant === 1 || d.variant === 2 || d.variant === '0' || d.variant === '1' || d.variant === '2') ? Number(d.variant) : null;
    rec.services = Array.isArray(d.services) ? d.services.map(function (s) { return String(s).trim(); }).filter(Boolean) : [];
    if (existing && (oldAddress !== rec.address || oldCity !== rec.city)) { delete rec.lat; delete rec.lng; }
    if (!existing) state.prospects.push(rec);
    return rec;
  }
  function handleSave() {
    if (ui.generating) return;
    clearFormError();
    if (ui.isNew) {
      var err = validateDraft(false); if (err) { showFormError(err); return; }
      var rec = commitDraft(); persist(); ui.isNew = false; ui.editingId = rec.id; ui.draft = clone(rec); ui.servicesTouched = true; renderAll(); renderEditor(); showToast('Prospect ajouté'); return;
    }
    var err2 = validateDraft(false); if (err2) { showFormError(err2); return; }
    var wasExcluded = ui.draft.status === 'ecarte'; var updated = commitDraft(); persist(); ui.draft = clone(updated); renderAll(); renderEditor();
    showToast(wasExcluded && updated.status !== 'ecarte' ? 'Statut mis à jour' : 'Modifications enregistrées');
  }

  function handleEditorInput(e) {
    if (ui.generating) return;
    var t = e.target;
    if (t.dataset && t.dataset.service !== undefined) { ui.draft.services[Number(t.dataset.service)] = t.value; ui.servicesTouched = true; invalidateGenerated(); return; }
    var name = t.name; if (!name) return;
    if (name === 'color') {
      ui.draft.color = t.value; invalidateGenerated();
      var cv = document.getElementById('colorValue'); if (cv) cv.textContent = String(t.value).toUpperCase();
      var sw = els.editorBody.querySelectorAll('.swatch'); for (var i = 0; i < sw.length; i++) sw[i].classList.toggle('active', sw[i].dataset.color.toLowerCase() === t.value.toLowerCase());
      return;
    }
    if (name === 'model') {
      var oldModel = modelOf(ui.draft); var oldDefault = MODELS[oldModel].defaultColor; var oldLabel = MODELS[oldModel].label;
      ui.draft.model = t.value; ui.draft.trade = t.value;
      if (!ui.draft.tradeLabel || ui.draft.tradeLabel === oldLabel) ui.draft.tradeLabel = MODELS[t.value].label;
      if (!ui.servicesTouched) ui.draft.services = (MODELS[t.value].services || []).slice();
      if (!ui.draft.color || ui.draft.color.toLowerCase() === oldDefault.toLowerCase()) ui.draft.color = MODELS[t.value].defaultColor;
      ui.generated = null; renderEditor(); return;
    }
    if (name === 'variant') { ui.draft.variant = t.value === '' ? null : Number(t.value); invalidateGenerated(); return; }
    ui.draft[name] = t.value; invalidateGenerated(); clearFormError();
  }
  function useColor(color) { if (ui.generating) return; ui.draft.color = color; invalidateGenerated(); var inp = document.getElementById('f-color'); if (inp) inp.value = color; var cv = document.getElementById('colorValue'); if (cv) cv.textContent = color.toUpperCase(); var sw = els.editorBody.querySelectorAll('.swatch'); for (var i = 0; i < sw.length; i++) sw[i].classList.toggle('active', sw[i].dataset.color.toLowerCase() === color.toLowerCase()); }
  function addService() { if (ui.generating) return; if ((ui.draft.services || []).length >= 8) { showToast('8 services maximum sur l’aperçu'); return; } ui.draft.services = (ui.draft.services || []).concat(['']); ui.servicesTouched = true; invalidateGenerated(); renderEditor(); var inputs = els.editorBody.querySelectorAll('[data-service]'); if (inputs.length) inputs[inputs.length - 1].focus(); }
  function removeService(index) { if (ui.generating) return; if ((ui.draft.services || []).length <= 1) { showToast('Gardez au moins un service'); return; } ui.draft.services.splice(index, 1); ui.servicesTouched = true; invalidateGenerated(); renderEditor(); }
  function resetServices() { if (ui.generating) return; ui.draft.services = (MODELS[modelOf(ui.draft)].services || []).slice(); ui.servicesTouched = false; invalidateGenerated(); renderEditor(); }

  /* ---------- cerveau Groq ---------- */
  function extractJson(text) {
    try { return JSON.parse(text); } catch (e) {}
    var tick = String.fromCharCode(96);
    var t = String(text || '').trim();
    t = t.replace(new RegExp('^' + tick + '{3}(json)?\\s*', 'i'), '').replace(new RegExp(tick + '{3}$', 'i'), '').trim();
    try { return JSON.parse(t); } catch (e) {}
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a > -1 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) {} }
    var err = new Error('parse'); err.code = 'parse'; throw err;
  }
  async function groqChat(userContent, opts) {
    var key = readKey(K_GROQ); if (!key) { var e1 = new Error('no_key'); e1.code = 'no_key'; throw e1; }
    var usage = getUsage(); if (usage.count >= DAILY_LIMIT) { var e2 = new Error('local_quota'); e2.code = 'local_quota'; throw e2; }
    bumpUsage();
    var body = { model: GROQ_MODEL, messages: [{ role: 'user', content: userContent }], temperature: (opts && opts.temperature != null) ? opts.temperature : 0.3, max_completion_tokens: (opts && opts.max) ? opts.max : 2000, response_format: { type: 'json_object' } };
    if (opts && opts.reasoning) body.reasoning_effort = opts.reasoning;
    var res;
    try { res = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key }, body: JSON.stringify(body) }); }
    catch (e) { var e3 = new Error('network'); e3.code = 'network'; throw e3; }
    var text = await res.text(); var data = null; try { data = JSON.parse(text); } catch (e) {}
    if (!res.ok) { var e4 = new Error('http'); e4.code = 'http'; e4.status = res.status; e4.providerMessage = (data && data.error && data.error.message) || text.slice(0, 300); throw e4; }
    var content = (data && data.choices && data.choices[0] && data.choices[0].message) ? data.choices[0].message.content : '';
    if (!content) { var e5 = new Error('parse'); e5.code = 'parse'; throw e5; }
    return extractJson(content);
  }
  function groqUserMessage(err) {
    if (!err) return 'erreur inconnue';
    if (err.code === 'no_key') return 'aucune clé Groq enregistrée';
    if (err.code === 'local_quota') return 'le compteur local de 100 requêtes par jour est atteint';
    if (err.code === 'network') return 'impossible de joindre Groq depuis ce navigateur';
    if (err.code === 'parse') return 'réponse de Groq illisible ou tronquée';
    if (err.code === 'http') {
      if (err.status === 401) return 'clé Groq refusée';
      if (err.status === 429) return 'limite Groq atteinte (100 requêtes par jour ou débit)';
      if (err.status === 413) return 'requête trop longue pour Groq';
      return 'Groq a renvoyé une erreur ' + err.status + (err.providerMessage ? ' : ' + String(err.providerMessage).slice(0, 160) : '');
    }
    return String(err.message || 'erreur Groq');
  }

  function cleanReason(s) { return String(s || '').replace(/[.!;:]+$/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 5).join(' '); }
  function parseFlag(r) {
    var raw = r ? r.drapeau : false; var on = raw === true || raw === 'true' || raw === 1 || raw === '1';
    if (!on) return '';
    var t = norm(r.type_drapeau || '');
    if (t.indexOf('franchise') !== -1) return 'franchise';
    if (t.indexOf('chaine') !== -1) return 'chaine';
    return 'douteuse';
  }

  async function groqScore(list) {
    var payload = list.map(function (p, i) { return { id: 'p' + (i + 1), nom: p.name, metier: tradeLabel(p), tel: p.phone || '', mobile: isMobileFr(p.phone), adresse: p.address || '', note_google: Number(p.rating) > 0 ? Number(p.rating) : null, avis: Number(p.reviews) || 0, horaires: p.hours || '' }; });
    var lines = [
      'Tu es analyste de prospection pour une agence qui propose un site vitrine à 390 € à des entreprises locales françaises.',
      'Note chaque entreprise sur 10 selon sa valeur commerciale comme prospect, avec une décimale au maximum.',
      'Règles de notation :',
      '- Un artisan avec un téléphone mobile (06 ou 07) et 50 à 300 avis vaut plus qu’un restaurant à 2 000 avis déjà plein.',
      '- Un numéro fixe seul vaut moins qu’un mobile. Le champ mobile est fourni.',
      '- Une entreprise ouverte à l’année vaut plus qu’une entreprise saisonnière (horaires avec fermeture longue ou activité de saison).',
      '- Un établissement très connu avec des milliers d’avis, déjà installé, est moins prioritaire qu’un artisan sérieux mais discret.',
      '- Mets drapeau à true si c’est une franchise, une chaîne ou une entreprise douteuse. type_drapeau vaut alors "franchise", "chaine" ou "douteuse", sinon chaîne vide.',
      '- La raison fait 5 mots maximum en français, sans ponctuation finale, et justifie la note avec les faits fournis.',
      '- Réponds pour CHAQUE entreprise, une entrée par id, sans en omettre aucune.',
      'Entreprises (JSON) : ' + JSON.stringify({ entreprises: payload }),
      'Réponds uniquement en JSON valide, au format : {"resultats":[{"id":"p1","note":8.5,"raison":"Mobile, 120 avis, ouvert hiver","drapeau":false,"type_drapeau":""}]}'
    ];
    var out = await groqChat(lines.join('\n'), { temperature: 0.3, max: Math.min(12000, Math.max(3000, list.length * 150)), reasoning: 'low' });
    var arr = (out && Array.isArray(out.resultats)) ? out.resultats : (Array.isArray(out) ? out : null);
    if (!arr || !arr.length) { var e = new Error('parse'); e.code = 'parse'; throw e; }
    var byId = {}; var anyId = false; arr.forEach(function (r) { if (r && r.id != null) { byId[String(r.id)] = r; anyId = true; } });
    var scored = 0;
    list.forEach(function (p, i) {
      var r = byId['p' + (i + 1)] || (!anyId ? arr[i] : null); if (!r) return;
      var note = Number(r.note); if (!isFinite(note)) return;
      note = Math.max(0, Math.min(10, Math.round(note * 10) / 10));
      p.score = note; p.aiReason = cleanReason(r.raison); p.aiFlag = parseFlag(r); p.aiAt = new Date().toISOString(); p.aiSource = 'groq';
      scored++;
    });
    if (!scored) { var e2 = new Error('parse'); e2.code = 'parse'; throw e2; }
    return { scored: scored, total: list.length };
  }

  function containsForbidden(text, allow390) {
    var t = String(text || '');
    if (allow390) t = t.replace(/390\s*€/g, ' ').replace(/390\s*euros?/gi, ' ').replace(/prix de 390/gi, ' ');
    var re = /(€|\beuros?\b|\bcertifi\w*|\bRGE\b|\bqualifi\w*|\bgaranti\w*|\bt[ée]moignage\w*|\b24\s*h\s*\/\s*24\b|\b7\s*j\s*\/\s*7\b|\bdevis gratuit\b|\bintervention en \d+|\bdepuis \d+ ans\b|\b\d+\s*ans d.exp[ée]rience\b)/i;
    return re.test(t);
  }

  function sanitizeCopy(out, p) {
    out = out || {};
    var base = getServices(p);
    var title = String(out.titre || '').replace(/\s+/g, ' ').trim();
    if (title.length < 4 || title.length > 64 || title.split(/\s+/).length > 9 || containsForbidden(title, false) || /bienvenue|partenaire de confiance/i.test(title)) title = '';
    var desc = String(out.presentation || '').replace(/\s+/g, ' ').trim();
    if (desc.length < 20 || desc.length > 260 || containsForbidden(desc, false) || /bienvenue chez|partenaire de confiance/i.test(desc)) desc = '';
    var baseTokens = {}; base.forEach(function (s) { norm(s).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length >= 4) baseTokens[w] = 1; }); });
    var sIn = Array.isArray(out.services) ? out.services : [];
    var services = [];
    sIn.forEach(function (s) {
      var v = String(s || '').replace(/\s+/g, ' ').trim(); if (v.length < 2 || v.length > 48 || services.length >= 5 || containsForbidden(v, false)) return;
      var toks = norm(v).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; });
      var overlap = toks.some(function (w) { return baseTokens[w]; });
      if (overlap) services.push(capFirst(v));
    });
    if (services.length < 2) services = [];

    var msg = String(out.message_whatsapp || '').replace(/\s+/g, ' ').trim();
    if (msg) {
      if (/\{\{LIEN\}\}/.test(msg)) { /* ok */ }
      else if (/\[LIEN\]|\(lien\)|\{lien\}/i.test(msg)) msg = msg.replace(/\[LIEN\]|\(lien\)|\{lien\}/gi, '{{LIEN}}');
      else msg = msg + ' Aperçu : {{LIEN}}';
      if (!/390\s*€/.test(msg)) { if (/390\s*euros?/i.test(msg)) msg = msg.replace(/390\s*euros?/gi, '390 €'); else msg = msg + ' Je peux vous le mettre en ligne proprement avec votre nom de domaine pour 390 €, sans abonnement obligatoire.'; }
      var hay = norm(msg);
      var nameTokens = norm(p.name).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 3; });
      var mentions = (p.city && hay.indexOf(norm(p.city)) !== -1) || nameTokens.some(function (w) { return hay.indexOf(w) !== -1; });
      var detail = false;
      if (Number(p.reviews) > 0) { var rn = String(Number(p.reviews)); if (msg.replace(/\s/g, '').indexOf(rn) !== -1) detail = true; }
      if (!detail && Number(p.rating) > 0) { var rt = fmtRating(p.rating); if (msg.indexOf(rt) !== -1 || msg.indexOf(String(p.rating)) !== -1) detail = true; }
      if (!detail && p.address) { var streetToks = norm(String(p.address).split(',')[0]).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; }); if (streetToks.some(function (w) { return hay.indexOf(w) !== -1; })) detail = true; }
      if (!detail && p.hours) { var dayToks = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche', 'ferme', 'ouvert']; if (dayToks.some(function (w) { return hay.indexOf(w) !== -1; })) detail = true; }
      var ok = msg.length >= 90 && msg.length <= 800 && /bonjour/i.test(msg) && mentions && detail && !/https?:\/\//i.test(msg) && !containsForbidden(msg, true) && /390\s*€/.test(msg) && msg.indexOf('{{LIEN}}') !== -1;
      if (!ok) msg = '';
    }
    if (!title && !desc && !services.length && !msg) return null;
    return { title: title, description: desc, services: services, message: msg, at: new Date().toISOString(), partial: (!title || !desc || !services.length || !msg) };
  }

  async function groqWrite(p) {
    var fiche = { nom: p.name, metier: tradeLabel(p), ville: p.city || '', adresse: p.address || '', telephone: p.phone || '', horaires: p.hours || '', note_google_sur_5: Number(p.rating) > 0 ? Number(p.rating) : null, nombre_avis: Number(p.reviews) || 0, services_de_base: getServices(p) };
    var lines = [
      'Tu écris en français les textes d’un site vitrine local pour une entreprise dont voici les données réelles de la fiche Google :',
      JSON.stringify(fiche),
      'Écris uniquement à partir de ces faits, avec un ton direct et concret, sans clichés.',
      '1. "titre" : titre d’accueil du site, 2 à 6 mots, concret, sans point d’exclamation, sans "Bienvenue", sans "partenaire de confiance". Il peut citer le métier et la ville.',
      '2. "presentation" : 1 à 2 phrases, 160 caractères maximum, qui dit ce qui est proposé et où, sans superlatifs creux.',
      '3. "services" : 3 à 5 services courts (40 caractères maximum chacun), repris des services_de_base, sans rien ajouter qui ne figure pas dans la fiche.',
      '4. "message_whatsapp" : message de prospection en français, 50 à 80 mots, à la première personne, naturel et court. Il commence par "Bonjour,", cite le nom de l’entreprise et au moins un détail réel de la fiche (nombre d’avis, note, rue ou horaires). Il dit qu’un aperçu de site est prêt et place le lien avec le marqueur {{LIEN}} recopié exactement et une seule fois. Il mentionne le prix de 390 € et "sans abonnement obligatoire". Il finit par une question. Pas d’emoji.',
      'Interdits absolus : inventer un prix autre que 390 € dans le message, une certification, un label, une garantie, un délai d’intervention, une ancienneté, un nombre de salariés, un témoignage ou une réalisation. Si une information n’est pas dans la fiche, ne l’écris pas.',
      'Réponds uniquement en JSON valide : {"titre":"...","presentation":"...","services":["...","..."],"message_whatsapp":"..."}'
    ];
    var out = await groqChat(lines.join('\n'), { temperature: 0.45, max: 2400, reasoning: 'low' });
    return sanitizeCopy(out, p);
  }

  /* ---------- aperçu : localisation, textes, fichier ---------- */
  function hasCoords(p) { return typeof p.lat === 'number' && isFinite(p.lat) && p.lat !== 0 && typeof p.lng === 'number' && isFinite(p.lng); }
  function geocode(p) {
    return new Promise(function (resolve) {
      var q = [p.address, p.city, 'France'].filter(Boolean).join(', '); if (!q) { resolve(null); return; }
      var ctrl = ('AbortController' in window) ? new AbortController() : null;
      var done = false;
      function finish(v) { if (!done) { done = true; resolve(v); } }
      var to = setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (e) {} } finish(null); }, 4500);
      fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=fr&q=' + encodeURIComponent(q), { headers: { 'Accept': 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { clearTimeout(to); if (Array.isArray(d) && d[0]) { var lat = parseFloat(d[0].lat), lng = parseFloat(d[0].lon); if (isFinite(lat) && isFinite(lng)) { finish({ lat: lat, lng: lng }); return; } } finish(null); })
        .catch(function () { clearTimeout(to); finish(null); });
    });
  }
  function setGenStatus(text, isError) { var s = document.getElementById('genStatus'); if (!s) return; if (!text) { s.hidden = true; s.textContent = ''; s.classList.remove('error'); return; } s.hidden = false; s.textContent = text; s.classList.toggle('error', !!isError); }
  function setGenBusy(on) { var btn = els.editorBody.querySelector('[data-action="generate"]'); if (btn) { btn.disabled = !!on; if (on) btn.textContent = 'Génération…'; } }

  async function handleGenerate(force) {
    if (ui.generating) return;
    clearFormError();
    var err = validateDraft(true); if (err) { showFormError(err); return; }
    var rec = commitDraft();
    if (rec.status !== 'contacte' && rec.status !== 'vendu') rec.status = 'apercu';
    rec.services = getServices(rec);
    ui.editingId = rec.id; ui.isNew = false;
    persist();
    ui.generating = true; setGenBusy(true); setGenStatus('Préparation de l’aperçu…');
    var notice = ''; var keepId = rec.id;
    try {
      if (!hasCoords(rec)) { setGenStatus('Localisation de l’adresse pour la carte…'); var geo = await geocode(rec); if (geo) { rec.lat = geo.lat; rec.lng = geo.lng; persist(); } }
      var ai = getAi(rec); var key = readKey(K_GROQ);
      if (key && (force || !ai)) {
        setGenStatus('Groq écrit les textes du site et le message (une seule requête)…');
        try {
          var copy = await groqWrite(rec);
          if (copy) { rec.aiCopy = copy; rec.aiFp = aiFingerprint(rec); persist(); notice = copy.partial ? 'Groq a répondu partiellement : certains textes sont restés par défaut.' : ''; }
          else { notice = 'La réponse de Groq n’a pas passé les contrôles (prix, certifications ou faits inventés) : textes par défaut.'; }
        } catch (e) {
          notice = 'Groq indisponible : ' + groqUserMessage(e) + (getAi(rec) ? '. L’aperçu garde les textes précédents.' : '. L’aperçu utilise les textes par défaut.');
        }
      }
      persist();
    } catch (e) {
      notice = 'La génération a rencontré un problème : ' + (e && e.message ? e.message : 'erreur inconnue') + '.';
    } finally {
      ui.generating = false; setGenBusy(false); setGenStatus('');
    }
    if (ui.editingId === keepId) {
      ui.draft = clone(rec);
      ui.generated = { id: rec.id, url: previewUrl(rec), note: notice };
      renderAll(); renderEditor();
      var panel = document.getElementById('resultPanel');
      if (panel) setTimeout(function () { try { panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }, 80);
      showToast('Aperçu généré');
    }
  }

  function downloadStandalone() {
    var p = state.prospects.find(function (x) { return x.id === ui.generated.id; }); if (!p) return;
    showToast('Préparation du fichier…');
    fetch('preview.html').then(function (r) { if (!r.ok) throw new Error('http'); return r.text(); }).then(function (html) {
      var payload = payloadOf(p);
      var inject = '<script>window.__SITE_DATA__=' + JSON.stringify(payload).replace(/</g, '\\u003c') + ';<\/script>';
      html = html.replace('<!--SITE_DATA-->', inject);
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = 'apercu-' + slugify(p.name) + '.html';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
      showToast('Fichier du site téléchargé');
    }).catch(function () { showToast('Téléchargement impossible pour l’instant'); });
  }
  function shareLink(btn) {
    var p = state.prospects.find(function (x) { return x.id === ui.generated.id; }); if (!p) return;
    var url = ui.generated.url; var msg = buildMessage(p, url);
    if (navigator.share) navigator.share({ title: 'Aperçu — ' + p.name, text: msg, url: url }).catch(function () {}); else copyText(msg, btn);
  }

  /* ---------- sauvegarde ---------- */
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
        var data = JSON.parse(String(reader.result)); if (!data || !Array.isArray(data.prospects)) throw new Error('format');
        if (!window.confirm('Remplacer les prospects de cet appareil par le fichier importé ?')) return;
        state = { version: 2, prospects: data.prospects.map(function (p) { return normalizeProspect(p); }) };
        persist(); renderAll(); closeBackup(); showToast('Données importées');
      } catch (e) { showToast('Fichier de sauvegarde non reconnu'); }
    };
    reader.readAsText(file);
  }

  /* ---------- recherche Google Places ---------- */
  function hostOf(url) {
    var s = String(url || '').trim(); if (!s) return '';
    try { var u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : 'https://' + s); return u.hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { return s.toLowerCase().replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, ''); }
  }
  function isSocialOrBooking(url) {
    var h = hostOf(url); if (!h) return false;
    return ['facebook.com', 'fb.com', 'instagram.com', 'planity.com'].some(function (d) { return h === d || h.slice(-(d.length + 1)) === '.' + d; });
  }
  function hasProperWebsite(url) { if (!String(url || '').trim()) return false; return !isSocialOrBooking(url); }

  function mapPlace(pl) {
    var name = (pl && pl.displayName && pl.displayName.text) ? String(pl.displayName.text).trim() : '';
    var hours = '';
    if (pl && pl.regularOpeningHours && Array.isArray(pl.regularOpeningHours.weekdayDescriptions)) hours = pl.regularOpeningHours.weekdayDescriptions.join('\n');
    var loc = (pl && pl.location) || {};
    return { placeId: (pl && pl.id) || '', name: name, phone: (pl && pl.nationalPhoneNumber) || '', address: (pl && pl.formattedAddress) || '', rating: Number(pl && pl.rating) > 0 ? Number(pl.rating) : null, reviews: Number(pl && pl.userRatingCount) > 0 ? Number(pl.userRatingCount) : null, hours: hours, website: (pl && pl.websiteUri) || '', lat: typeof loc.latitude === 'number' ? loc.latitude : null, lng: typeof loc.longitude === 'number' ? loc.longitude : null };
  }
  function placesError(status, data) {
    var msg = (data && data.error && data.error.message) ? String(data.error.message) : ('Erreur HTTP ' + status);
    var hint = '';
    if (status === 403 || status === 401) hint = 'Vérifiez dans Réglages que Places API (New) est activée, que la facturation Google Cloud est active et que la clé autorise le site https://leandrebasso.github.io/sitechasseur/*.';
    else if (status === 429) hint = 'Quota Google atteint pour aujourd’hui. Réessayez plus tard.';
    else if (status === 400) hint = 'Vérifiez la clé et que c’est bien Places API (New) qui est activée (pas l’ancienne Places API).';
    return { userMessage: 'Google a refusé la requête (' + status + ').', detail: msg, hint: hint };
  }
  async function placesSearch(key, city, trade, onProgress) {
    var FIELD_MASK = ['places.id', 'places.displayName', 'places.formattedAddress', 'places.nationalPhoneNumber', 'places.websiteUri', 'places.rating', 'places.userRatingCount', 'places.regularOpeningHours', 'places.location', 'nextPageToken'].join(',');
    var query = trade + ' ' + city + ', France';
    var items = [], token = '', pages = 0, capped = false;
    while (pages < 3) {
      onProgress('Google Places : page ' + (pages + 1) + ' sur 3…');
      var body = { textQuery: query, languageCode: 'fr', regionCode: 'FR', pageSize: PLACES_PAGE };
      if (token) body.pageToken = token;
      var res;
      try { res = await fetch('https://places.googleapis.com/v1/places:searchText', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELD_MASK }, body: JSON.stringify(body) }); }
      catch (e) { throw { userMessage: 'Impossible de joindre Google Places depuis ce navigateur.', detail: 'Vérifiez la connexion, puis la restriction HTTP de la clé : elle doit autoriser https://leandrebasso.github.io/sitechasseur/*.' }; }
      var data = {}; try { data = await res.json(); } catch (e) {}
      if (!res.ok) throw placesError(res.status, data);
      var places = Array.isArray(data.places) ? data.places : [];
      places.forEach(function (pl) { var it = mapPlace(pl); if (it.name) items.push(it); });
      pages++;
      token = data.nextPageToken || '';
      if (!token) break;
      if (items.length >= PLACES_MAX) { capped = true; break; }
      if (!places.length) break;
    }
    if (pages >= 3 && token) capped = true;
    if (items.length > PLACES_MAX) { items = items.slice(0, PLACES_MAX); capped = true; }
    return { items: items, raw: items.length, capped: capped };
  }

  function dedupePhone(phone) { var d = digits(phone); return d.length >= 9 ? d.slice(-9) : ''; }
  function makeDedupeIndex() {
    var idx = { placeIds: {}, phones: {}, names: {} };
    state.prospects.forEach(function (p) {
      if (p.placeId) idx.placeIds[p.placeId] = 1;
      var ph = dedupePhone(p.phone); if (ph) idx.phones[ph] = 1;
      var nn = normName(p.name); if (nn) idx.names[nn + '|' + norm(p.city)] = 1;
    });
    return idx;
  }
  function isDup(it, city, idx) {
    if (it.placeId && idx.placeIds[it.placeId]) return true;
    var ph = dedupePhone(it.phone); if (ph && idx.phones[ph]) return true;
    var nn = normName(it.name); if (nn && idx.names[nn + '|' + norm(city)]) return true;
    return false;
  }
  function addToIndex(it, city, idx) {
    if (it.placeId) idx.placeIds[it.placeId] = 1;
    var ph = dedupePhone(it.phone); if (ph) idx.phones[ph] = 1;
    var nn = normName(it.name); if (nn) idx.names[nn + '|' + norm(city)] = 1;
  }
  function guessModel(trade) {
    var t = norm(trade);
    if (/plomb|chauffag|sanitaire|fuite|debouch/.test(t)) return 'plombier';
    if (/electr|elec\b/.test(t)) return 'electricien';
    if (/resto|restaurant|pizz|brasser|bistrot|bistro|bar\b|cafe|traiteur|creper|burger|sushi|grill/.test(t)) return 'restaurant';
    if (/coiff|barbier/.test(t)) return 'coiffeur';
    return 'commerce';
  }
  function makeProspectFromPlace(it, city, label, model) {
    var base = 'gp-' + hashStr((it.placeId || it.name) + '|' + (it.phone || '')).toString(36); var id = base; var n = 1;
    while (state.prospects.some(function (p) { return p.id === id; })) { id = base + '-' + (++n); }
    var rec = { id: id, name: it.name, trade: model, tradeLabel: label, model: model, city: city, phone: it.phone, address: it.address, hours: it.hours, reviews: it.reviews, rating: it.rating, score: null, status: 'a_verifier', color: MODELS[model].defaultColor, services: MODELS[model].services.slice(), source: 'google_places', createdAt: new Date().toISOString() };
    if (it.placeId) rec.placeId = it.placeId;
    if (typeof it.lat === 'number' && typeof it.lng === 'number') { rec.lat = it.lat; rec.lng = it.lng; }
    return rec;
  }

  async function handleSearch(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (ui.searching) return;
    var city = String(els.searchCity.value || '').trim(); var trade = String(els.searchTrade.value || '').trim();
    if (!city || !trade) { ui.search = { phase: 'error', message: 'Indiquez une ville et un métier.', detail: '' }; renderSearchStatus(); return; }
    var gkey = readKey(K_GOOGLE);
    if (!gkey) { ui.search = { phase: 'error', message: 'Aucune clé Google Places enregistrée.', detail: 'Ajoutez votre clé dans Réglages, puis relancez la recherche.' }; renderSearchStatus(); return; }
    ui.searching = true; els.btnSearch.disabled = true; els.btnSearch.textContent = 'Recherche…';
    ui.search = { phase: 'running', message: 'Google Places : interrogation…' }; renderSearchStatus();
    try {
      var res = await placesSearch(gkey, city, trade, function (msg) { ui.search = { phase: 'running', message: msg }; renderSearchStatus(); });
      var kept = [], withSite = 0;
      res.items.forEach(function (it) { if (hasProperWebsite(it.website)) withSite++; else kept.push(it); });
      var idx = makeDedupeIndex(); var fresh = []; var dups = 0;
      kept.forEach(function (it) { if (isDup(it, city, idx)) { dups++; return; } fresh.push(it); addToIndex(it, city, idx); });
      var label = capFirst(trade); var model = guessModel(trade); var added = [];
      fresh.forEach(function (it) { var rec = makeProspectFromPlace(it, city, label, model); state.prospects.push(rec); added.push(rec); });
      if (added.length) { persist(); renderAll(); }
      var summary = { raw: res.raw, withSite: withSite, dups: dups, added: added.length, capped: res.capped, groq: null };
      if (added.length && readKey(K_GROQ)) {
        ui.search = { phase: 'running', message: 'Groq analyse les ' + added.length + ' prospects en une seule requête…' }; renderSearchStatus();
        try {
          var gr = await groqScore(added);
          summary.groq = { status: gr.scored === added.length ? 'ok' : 'partial', scored: gr.scored };
          persist(); renderAll();
        } catch (e) { summary.groq = { status: 'error', message: groqUserMessage(e) }; }
      } else if (added.length) summary.groq = { status: 'off' };
      ui.search = { phase: 'done', summary: summary }; renderSearchStatus();
      if (added.length) showToast(added.length + ' prospect' + (added.length > 1 ? 's' : '') + ' ajouté' + (added.length > 1 ? 's' : ''));
    } catch (err) {
      ui.search = { phase: 'error', message: (err && err.userMessage) ? err.userMessage : 'La recherche a échoué.', detail: (err && err.detail) || '', hint: (err && err.hint) || '' }; renderSearchStatus();
    } finally { ui.searching = false; els.btnSearch.disabled = false; els.btnSearch.textContent = 'Rechercher'; }
    renderKeyNotice();
  }

  /* ---------- réglages ---------- */
  function syncKeyInputs() { if (els.googleKey) els.googleKey.value = readKey(K_GOOGLE); if (els.groqKey) els.groqKey.value = readKey(K_GROQ); }
  function setKeyState(el, key) { if (!el) return; if (key) { el.textContent = 'Clé enregistrée · se termine par ' + key.slice(-4); el.classList.remove('off'); } else { el.textContent = 'Aucune clé enregistrée'; el.classList.add('off'); } }
  function renderSettingsState() {
    if (!els.googleState) return;
    setKeyState(els.googleState, readKey(K_GOOGLE)); setKeyState(els.groqState, readKey(K_GROQ));
    if (els.groqUsage) els.groqUsage.textContent = getUsage().count;
  }
  function saveKey(which, ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var input = which === 'google' ? els.googleKey : els.groqKey; var key = String(input.value || '').trim();
    if (!key) { showToast('Collez une clé avant d’enregistrer'); return; }
    var ok = which === 'google' ? writeKey(K_GOOGLE, key) : writeKey(K_GROQ, key);
    if (!ok) { showToast('Sauvegarde impossible dans ce navigateur'); return; }
    input.value = key; renderSettingsState(); renderKeyNotice();
    showToast(which === 'google' ? 'Clé Google Places enregistrée' : 'Clé Groq enregistrée');
  }
  function eraseKey(which) {
    var label = which === 'google' ? 'Google Places' : 'Groq';
    if (!window.confirm('Effacer la clé ' + label + ' enregistrée dans ce navigateur ?')) return;
    removeKey(which === 'google' ? K_GOOGLE : K_GROQ);
    if (which === 'google') els.googleKey.value = ''; else els.groqKey.value = '';
    renderSettingsState(); renderKeyNotice(); showToast('Clé ' + label + ' effacée');
  }
  function toggleKey(input, btn) { if (!input || !btn) return; var show = input.type === 'password'; input.type = show ? 'text' : 'password'; btn.textContent = show ? 'Masquer' : 'Afficher'; }

  /* ---------- navigation et événements ---------- */
  function route() {
    var h = String(location.hash || '').replace(/^#\/?/, '').toLowerCase();
    var view = h.indexOf('reglages') === 0 ? 'settings' : 'board'; ui.view = view;
    els.viewBoard.hidden = view !== 'board'; els.viewSettings.hidden = view !== 'settings';
    var links = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < links.length; i++) { var k = links[i].getAttribute('data-nav'); if (k === view) links[i].setAttribute('aria-current', 'page'); else links[i].removeAttribute('aria-current'); }
    if (view === 'settings') { syncKeyInputs(); renderSettingsState(); }
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    var actionEl = e.target.closest ? e.target.closest('[data-action]') : null;
    if (actionEl) {
      var a = actionEl.dataset.action;
      if (a === 'close-editor') { closeEditor(); return; }
      if (a === 'save') { handleSave(); return; }
      if (a === 'generate') { handleGenerate(false); return; }
      if (a === 'regen-copy') { handleGenerate(true); return; }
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
    var sel = e.target.closest ? e.target.closest('select[data-status]') : null; if (!sel) return;
    var card = sel.closest('.p-card'); if (!card) return;
    var p = state.prospects.find(function (x) { return x.id === card.dataset.id; }); if (!p) return;
    p.status = sel.value; persist(); renderAll(); showToast('Statut mis à jour');
  });
  els.editorBody.addEventListener('input', handleEditorInput);
  els.editorBody.addEventListener('change', function (e) { var t = e.target; if (t.tagName === 'SELECT' && (t.name === 'model' || t.name === 'variant' || t.name === 'status')) handleEditorInput(e); });
  els.searchInput.addEventListener('input', function () { ui.query = els.searchInput.value; renderGrid(); });
  document.getElementById('btnAdd').addEventListener('click', function () { openEditor(null); });
  document.getElementById('btnBackup').addEventListener('click', openBackup);
  document.getElementById('btnExport').addEventListener('click', exportData);
  document.getElementById('settingsExport').addEventListener('click', exportData);
  document.getElementById('btnImport').addEventListener('click', function () { els.importFile.click(); });
  document.getElementById('settingsImport').addEventListener('click', function () { els.importFile.click(); });
  els.importFile.addEventListener('change', function (e) { importData(e.target.files[0]); e.target.value = ''; });
  els.searchForm.addEventListener('submit', handleSearch);
  els.googleForm.addEventListener('submit', function (e) { saveKey('google', e); });
  els.groqForm.addEventListener('submit', function (e) { saveKey('groq', e); });
  els.toggleGoogle.addEventListener('click', function () { toggleKey(els.googleKey, els.toggleGoogle); });
  els.toggleGroq.addEventListener('click', function () { toggleKey(els.groqKey, els.toggleGroq); });
  els.eraseGoogle.addEventListener('click', function () { eraseKey('google'); });
  els.eraseGroq.addEventListener('click', function () { eraseKey('groq'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!els.backupOverlay.hidden) closeBackup(); else if (!els.editorOverlay.hidden) closeEditor(); }
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) { state = loadState(); renderAll(); }
    if (e.key === K_GOOGLE || e.key === K_GROQ || e.key === K_USAGE) { renderSettingsState(); renderKeyNotice(); if (ui.view === 'settings' && document.activeElement !== els.googleKey && document.activeElement !== els.groqKey) syncKeyInputs(); }
  });

  route(); syncKeyInputs(); renderSettingsState(); renderAll();
})();
