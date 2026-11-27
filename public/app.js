// Navigation par onglets
function switchTab(tab) {
  document.getElementById('section-incidents').classList.toggle('is-hidden', tab !== 'incidents');
  document.getElementById('section-equipements').classList.toggle('is-hidden', tab !== 'equipements');
  document.getElementById('tab-incidents').classList.toggle('is-active', tab === 'incidents');
  document.getElementById('tab-equipements').classList.toggle('is-active', tab === 'equipements');
}

function showAlert(msg) {
  document.getElementById('alert-msg').textContent = msg;
  document.getElementById('alert-box').classList.remove('is-hidden');
}

function hideAlert() {
  document.getElementById('alert-box').classList.add('is-hidden');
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

  const url = id ? `/equipements/${id}` : '/equipements';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!res.ok) {
    const err = await res.json();
    return showAlert(err.error);
  }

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
  if (!res.ok) {
    const err = await res.json();
    return showAlert(err.error);
  }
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

  const url = id ? `/incidents/${id}` : '/incidents';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!res.ok) {
    const err = await res.json();
    return showAlert(err.error);
  }

  resetIncidentForm();
  chargerIncidents();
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
  if (!res.ok) {
    const err = await res.json();
    return showAlert(err.error);
  }
  chargerIncidents();
}

// Initialisation au chargement
chargerEquipements();
chargerIncidents();