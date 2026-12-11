let incidentActuel = null;
let derniereAnalyseIA = null;
let chartCategories = null;
let chartAccords = null;

// ==================== NAVIGATION & ALERTES ====================

function switchTab(tab) {
  document.getElementById('section-dashboard').classList.toggle('is-hidden', tab !== 'dashboard');
  document.getElementById('section-incidents').classList.toggle('is-hidden', tab !== 'incidents');
  document.getElementById('section-equipements').classList.toggle('is-hidden', tab !== 'equipements');
  document.getElementById('section-historique').classList.toggle('is-hidden', tab !== 'historique');

  document.getElementById('tab-dashboard').classList.toggle('is-active', tab === 'dashboard');
  document.getElementById('tab-incidents').classList.toggle('is-active', tab === 'incidents');
  document.getElementById('tab-equipements').classList.toggle('is-active', tab === 'equipements');
  document.getElementById('tab-historique').classList.toggle('is-active', tab === 'historique');

  if (tab === 'dashboard') chargerDashboard();
  if (tab === 'historique') chargerHistorique();
}

function showAlert(msg) {
  hideSuccess();
  document.getElementById('alert-msg').textContent = msg;
  document.getElementById('alert-box').classList.remove('is-hidden');
}

function hideAlert() {
  document.getElementById('alert-box').classList.add('is-hidden');
}

function showSuccess(msg) {
  hideAlert();
  document.getElementById('success-msg').textContent = msg;
  document.getElementById('success-box').classList.remove('is-hidden');
}

function hideSuccess() {
  document.getElementById('success-box').classList.add('is-hidden');
}

// ==================== TABLEAU DE BORD ====================

async function chargerDashboard() {
  const res = await fetch('/dashboard');
  const stats = await res.json();

  document.getElementById('stat-total').textContent = stats.totalIncidents;
  document.getElementById('stat-nouveaux').textContent = stats.nouveaux;
  document.getElementById('stat-analyse').textContent = stats.enAnalyse;
  document.getElementById('stat-resolus').textContent = stats.resolus;

  document.getElementById('stat-analyses-total').textContent = stats.totalAnalyses;
  document.getElementById('stat-acc-cat').textContent = stats.accordCategorie;
  document.getElementById('stat-des-cat').textContent = stats.desaccordCategorie;
  document.getElementById('stat-acc-prio').textContent = stats.accordPriorite;
  document.getElementById('stat-des-prio').textContent = stats.desaccordPriorite;

  // Graphique 1 : Répartition par catégorie
  const ctxCat = document.getElementById('chart-categories').getContext('2d');
  if (chartCategories) chartCategories.destroy();
  chartCategories = new Chart(ctxCat, {
    type: 'bar',
    data: {
      labels: Object.keys(stats.parCategorie),
      datasets: [{
        label: 'Nombre d’incidents',
        data: Object.values(stats.parCategorie),
        backgroundColor: '#3273dc'
      }]
    },
    options: { responsive: true, plugins: { legend: { display: false } } }
  });

  // Graphique 2 : Accords vs Désaccords
  const ctxAcc = document.getElementById('chart-accords').getContext('2d');
  if (chartAccords) chartAccords.destroy();
  chartAccords = new Chart(ctxAcc, {
    type: 'bar',
    data: {
      labels: ['Catégorie', 'Priorité'],
      datasets: [
        { label: 'Accords (Identique)', data: [stats.accordCategorie, stats.accordPriorite], backgroundColor: '#48c774' },
        { label: 'Désaccords (Différente)', data: [stats.desaccordCategorie, stats.desaccordPriorite], backgroundColor: '#f14668' }
      ]
    },
    options: { responsive: true }
  });
}

// ==================== GESTION DES ÉQUIPEMENTS ====================

async function chargerEquipements() {
  const search = document.getElementById('recherche-equipement').value;
  const res = await fetch(`/equipements?search=${encodeURIComponent(search)}`);
  const equipements = await res.json();

  const tbody = document.getElementById('liste-equipements');
  const select = document.getElementById('inc-equipement');
  tbody.innerHTML = '';
  select.innerHTML = '';

  equipements.forEach((eq) => {
    tbody.innerHTML += `
      <tr>
        <td>${eq.id}</td>
        <td>${eq.nom}</td>
        <td>${eq.type}</td>
        <td>${eq.adresse_ip}</td>
        <td>${eq.os}</td>
        <td>${eq.local || '-'}</td>
        <td>
          <button class="button is-small is-warning" onclick='editerEquipement(${JSON.stringify(eq)})'>Modifier</button>
          <button class="button is-small is-danger" onclick="supprimerEquipement(${eq.id})">Supprimer</button>
        </td>
      </tr>
    `;
    select.innerHTML += `<option value="${eq.id}">${eq.nom} (${eq.type})</option>`;
  });
}

document.getElementById('form-equipement').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert();
  const id = document.getElementById('eq-id').value;
  const data = {
    nom: document.getElementById('eq-nom').value,
    type: document.getElementById('eq-type').value,
    adresse_ip: document.getElementById('eq-ip').value,
    os: document.getElementById('eq-os').value,
    local: document.getElementById('eq-local').value
  };

  const res = await fetch(id ? `/equipements/${id}` : '/equipements', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!res.ok) return showAlert((await res.json()).error);
  resetEquipForm();
  chargerEquipements();
});

function editerEquipement(eq) {
  document.getElementById('form-equip-title').textContent = `Modifier l'équipement #${eq.id}`;
  document.getElementById('eq-id').value = eq.id;
  document.getElementById('eq-nom').value = eq.nom;
  document.getElementById('eq-type').value = eq.type;
  document.getElementById('eq-ip').value = eq.adresse_ip;
  document.getElementById('eq-os').value = eq.os;
  document.getElementById('eq-local').value = eq.local || '';
}

function resetEquipForm() {
  document.getElementById('form-equip-title').textContent = 'Ajouter un équipement';
  document.getElementById('form-equipement').reset();
  document.getElementById('eq-id').value = '';
}

async function supprimerEquipement(id) {
  hideAlert();
  const res = await fetch(`/equipements/${id}`, { method: 'DELETE' });
  if (!res.ok) return showAlert((await res.json()).error);
  chargerEquipements();
}

// ==================== GESTION DES INCIDENTS ====================

async function chargerIncidents() {
  const statut = document.getElementById('filtre-statut').value;
  const priorite = document.getElementById('filtre-priorite').value;
  const categorie = document.getElementById('filtre-categorie').value;

  const params = new URLSearchParams({ statut, priorite, categorie });
  const res = await fetch(`/incidents?${params.toString()}`);
  const incidents = await res.json();

  const tbody = document.getElementById('liste-incidents');
  tbody.innerHTML = '';

  incidents.forEach((inc) => {
    tbody.innerHTML += `
      <tr>
        <td>${inc.id}</td>
        <td>${inc.titre}</td>
        <td>${inc.equipement_nom}</td>
        <td>${inc.categorie}</td>
        <td><span class="tag is-info">${inc.priorite}</span></td>
        <td><span class="tag is-dark">${inc.statut}</span></td>
        <td>
          <button class="button is-small is-primary" onclick='ouvrirPanneauIA(${JSON.stringify(inc)})'>Analyser IA</button>
          <button class="button is-small is-info" onclick='exporterIncidentPDF(${JSON.stringify(inc)})'>PDF</button>
          <button class="button is-small is-warning" onclick='editerIncident(${JSON.stringify(inc)})'>Modifier</button>
          <button class="button is-small is-danger" onclick="supprimerIncident(${inc.id})">Supprimer</button>
        </td>
      </tr>
    `;
  });
}

document.getElementById('form-incident').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert();
  const id = document.getElementById('inc-id').value;
  const data = {
    equipement_id: document.getElementById('inc-equipement').value,
    titre: document.getElementById('inc-titre').value,
    description: document.getElementById('inc-description').value,
    date: document.getElementById('inc-date').value,
    categorie: document.getElementById('inc-categorie').value,
    priorite: document.getElementById('inc-priorite').value,
    statut: document.getElementById('inc-statut').value
  };

  const res = await fetch(id ? `/incidents/${id}` : '/incidents', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!res.ok) return showAlert((await res.json()).error);
  resetIncidentForm();
  chargerIncidents();
  chargerDashboard();
});

function editerIncident(inc) {
  document.getElementById('form-incident-title').textContent = `Modifier l'incident #${inc.id}`;
  document.getElementById('inc-id').value = inc.id;
  document.getElementById('inc-equipement').value = inc.equipement_id;
  document.getElementById('inc-titre').value = inc.titre;
  document.getElementById('inc-description').value = inc.description;
  document.getElementById('inc-date').value = inc.date;
  document.getElementById('inc-categorie').value = inc.categorie;
  document.getElementById('inc-priorite').value = inc.priorite;
  document.getElementById('inc-statut').value = inc.statut;
}

function resetIncidentForm() {
  document.getElementById('form-incident-title').textContent = 'Ajouter un incident';
  document.getElementById('form-incident').reset();
  document.getElementById('inc-id').value = '';
}

async function supprimerIncident(id) {
  hideAlert();
  const res = await fetch(`/incidents/${id}`, { method: 'DELETE' });
  if (!res.ok) return showAlert((await res.json()).error);
  chargerIncidents();
  chargerDashboard();
}

// ==================== DÉFI B : EXPORTATION RAPPORT PDF ====================

async function exporterIncidentPDF(inc) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Récupérer la dernière analyse si disponible
  const res = await fetch('/analyses');
  const analyses = await res.json();
  const analyse = analyses.find((a) => a.incident_id === inc.id);

  doc.setFontSize(18);
  doc.setTextColor(30, 58, 138);
  doc.text(`AI INCIDENT LAB — Rapport d'incident #${inc.id}`, 14, 20);

  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  let y = 35;

  const lignes = [
    `Titre : ${inc.titre}`,
    `Date : ${inc.date}`,
    `Équipement : ${inc.equipement_nom} (${inc.equipement_type || ''} - ${inc.equipement_os || ''})`,
    `Catégorie actuelle : ${inc.categorie} | Priorité : ${inc.priorite} | Statut : ${inc.statut}`,
    `Description : ${inc.description}`
  ];

  lignes.forEach((txt) => {
    const split = doc.splitTextToSize(txt, 180);
    doc.text(split, 14, y);
    y += split.length * 7;
  });

  if (analyse) {
    const ia = JSON.parse(analyse.reponse_ia_json);
    y += 6;
    doc.setFontSize(13);
    doc.setTextColor(30, 58, 138);
    doc.text(`Dernière analyse IA (${analyse.date_analyse})`, 14, y);
    y += 8;

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    const detailsIA = [
      `Choix initial technicien : ${analyse.tech_categorie} / ${analyse.tech_priorite}`,
      `Justification initiale : ${analyse.tech_justification}`,
      `Suggestion IA : ${analyse.ia_categorie} / ${analyse.ia_priorite}`,
      `Justification IA : ${ia.justification}`,
      `Causes possibles : ${ia.causes.join(' ; ')}`,
      `Vérifications recommandées : ${ia.verifications.join(' ; ')}`,
      `DÉCISION FINALE : ${analyse.decision_categorie} / ${analyse.decision_priorite}`,
      `Justification finale : ${analyse.decision_justification}`
    ];

    detailsIA.forEach((txt) => {
      const split = doc.splitTextToSize(txt, 180);
      doc.text(split, 14, y);
      y += split.length * 6 + 2;
    });
  } else {
    y += 6;
    doc.setFontSize(10);
    doc.text('Aucune analyse IA enregistrée pour cet incident.', 14, y);
  }

  doc.save(`rapport_incident_${inc.id}.pdf`);
}

// ==================== ANALYSE IA & COMPARAISON ====================

function ouvrirPanneauIA(inc) {
  hideAlert();
  hideSuccess();
  incidentActuel = inc;
  derniereAnalyseIA = null;

  document.getElementById('ia-incident-titre').textContent = `Fiche de l'incident #${inc.id} : ${inc.titre}`;
  document.getElementById('ia-incident-desc').textContent = `Équipement : ${inc.equipement_nom} | Description : ${inc.description}`;

  document.getElementById('tech-categorie').value = inc.categorie;
  document.getElementById('tech-priorite').value = inc.priorite;
  document.getElementById('tech-justification').value = '';
  document.getElementById('dec-justification').value = '';

  document.getElementById('zone-resultat-ia').classList.add('is-hidden');
  document.getElementById('panneau-ia').classList.remove('is-hidden');
  document.getElementById('panneau-ia').scrollIntoView({ behavior: 'smooth' });
}

function fermerPanneauIA() {
  document.getElementById('panneau-ia').classList.add('is-hidden');
}

async function demanderAnalyseIA() {
  hideAlert();
  const tech_categorie = document.getElementById('tech-categorie').value;
  const tech_priorite = document.getElementById('tech-priorite').value;
  const tech_justification = document.getElementById('tech-justification').value;

  const btn = document.getElementById('btn-lancer-ia');
  btn.classList.add('is-loading');

  try {
    const res = await fetch(`/incidents/${incidentActuel.id}/analyse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tech_categorie, tech_priorite, tech_justification })
    });

    const data = await res.json();
    if (!res.ok) return showAlert(data.error);

    derniereAnalyseIA = data;
    const ia = data.ia;

    document.getElementById('comp-tech-cat').textContent = tech_categorie;
    document.getElementById('comp-ia-cat').textContent = ia.categorie;
    document.getElementById('comp-res-cat').innerHTML =
      tech_categorie === ia.categorie
        ? '<span class="tag is-success">Identique</span>'
        : '<span class="tag is-warning">Différente</span>';

    document.getElementById('comp-tech-prio').textContent = tech_priorite;
    document.getElementById('comp-ia-prio').textContent = ia.priorite;
    document.getElementById('comp-res-prio').innerHTML =
      tech_priorite === ia.priorite
        ? '<span class="tag is-success">Identique</span>'
        : '<span class="tag is-warning">Différente</span>';

    document.getElementById('ia-justification').textContent = ia.justification;
    document.getElementById('ia-causes').innerHTML = ia.causes.map((c) => `<li>${c}</li>`).join('');
    document.getElementById('ia-verifications').innerHTML = ia.verifications.map((v) => `<li>${v}</li>`).join('');

    document.getElementById('dec-categorie').value = tech_categorie;
    document.getElementById('dec-priorite').value = tech_priorite;

    document.getElementById('zone-resultat-ia').classList.remove('is-hidden');
  } catch (err) {
    showAlert('Erreur réseau lors de la requête vers le serveur.');
  } finally {
    btn.classList.remove('is-loading');
  }
}

async function enregistrerDecisionFinale() {
  hideAlert();
  if (!derniereAnalyseIA) return;

  const payload = {
    titre_snapshot: derniereAnalyseIA.incident_snapshot.titre,
    description_snapshot: derniereAnalyseIA.incident_snapshot.description,
    equipement_snapshot: derniereAnalyseIA.incident_snapshot.equipement,
    tech_categorie: document.getElementById('tech-categorie').value,
    tech_priorite: document.getElementById('tech-priorite').value,
    tech_justification: document.getElementById('tech-justification').value,
    ia_categorie: derniereAnalyseIA.ia.categorie,
    ia_priorite: derniereAnalyseIA.ia.priorite,
    reponse_ia_json: derniereAnalyseIA.ia,
    decision_categorie: document.getElementById('dec-categorie').value,
    decision_priorite: document.getElementById('dec-priorite').value,
    decision_justification: document.getElementById('dec-justification').value,
    nouveau_statut: document.getElementById('dec-statut').value
  };

  const res = await fetch(`/incidents/${incidentActuel.id}/finalize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) return showAlert(data.error);

  showSuccess(data.message);
  fermerPanneauIA();
  chargerIncidents();
  chargerDashboard();
}

// ==================== HISTORIQUE DES ANALYSES ====================

async function chargerHistorique() {
  const res = await fetch('/analyses');
  const analyses = await res.json();
  const container = document.getElementById('liste-historique');
  container.innerHTML = '';

  if (analyses.length === 0) {
    container.innerHTML = '<p>Aucune analyse enregistrée pour le moment.</p>';
    return;
  }

  analyses.forEach((a) => {
    const ia = JSON.parse(a.reponse_ia_json);
    const accordCat = a.tech_categorie === a.ia_categorie ? 'Identique' : 'Différente';
    const accordPrio = a.tech_priorite === a.ia_priorite ? 'Identique' : 'Différente';

    container.innerHTML += `
      <div class="box">
        <p class="has-text-weight-bold">
          Incident #${a.incident_id} : ${a.titre_snapshot}
          <span class="tag is-light is-pulled-right">${a.date_analyse}</span>
        </p>
        <p class="is-size-7 mb-2"><strong>Contexte soumis :</strong> ${a.equipement_snapshot} — ${a.description_snapshot}</p>
        <div class="columns is-size-7">
          <div class="column">
            <strong>Choix initial technicien :</strong> ${a.tech_categorie} / ${a.tech_priorite}<br>
            <em>« ${a.tech_justification} »</em>
          </div>
          <div class="column">
            <strong>Suggestion IA :</strong> ${a.ia_categorie} / ${a.ia_priorite} (Cat: ${accordCat}, Prio: ${accordPrio})<br>
            <em>« ${ia.justification} »</em>
          </div>
          <div class="column">
            <strong>Décision finale :</strong> ${a.decision_categorie} / ${a.decision_priorite}<br>
            <em>« ${a.decision_justification} »</em>
          </div>
        </div>
      </div>
    `;
  });
}

// Initialisation
chargerDashboard();
chargerEquipements();
chargerIncidents();