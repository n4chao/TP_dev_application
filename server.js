require('dotenv').config();
const express = require('express');
const path = require('path');
const db = require('./db/database');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const CATEGORIES_VALIDES = ['Réseau', 'Serveur', 'Matériel', 'Application', 'Base de données', 'Système'];
const PRIORITES_VALIDES = ['faible', 'moyen', 'haute'];
const STATUTS_VALIDES = ['NOUVEAU', 'EN ANALYSE', 'RÉSOLU'];

// ==================== ROUTES ÉQUIPEMENTS ====================

app.get('/equipements', async (req, res) => {
  try {
    const { search, type } = req.query;
    let query = db('equipements').select('*');
    if (search) {
      query = query.where((b) => {
        b.where('nom', 'like', `%${search}%`)
          .orWhere('local', 'like', `%${search}%`)
          .orWhere('adresse_ip', 'like', `%${search}%`);
      });
    }
    if (type) query = query.where('type', type);
    res.json(await query);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des équipements.' });
  }
});

app.post('/equipements', async (req, res) => {
  const { nom, type, adresse_ip, os, local } = req.body;
  if (!nom || !type || !adresse_ip || !os) {
    return res.status(400).json({ error: 'Les champs nom, type, adresse_ip et os sont obligatoires.' });
  }
  try {
    const [id] = await db('equipements').insert({ nom, type, adresse_ip, os, local });
    res.status(201).json(await db('equipements').where({ id }).first());
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la création de l’équipement.' });
  }
});

app.put('/equipements/:id', async (req, res) => {
  const { nom, type, adresse_ip, os, local } = req.body;
  if (!nom || !type || !adresse_ip || !os) {
    return res.status(400).json({ error: 'Les champs nom, type, adresse_ip et os sont obligatoires.' });
  }
  try {
    const updated = await db('equipements').where({ id: req.params.id }).update({ nom, type, adresse_ip, os, local });
    if (!updated) return res.status(404).json({ error: 'Équipement introuvable.' });
    res.json({ message: 'Équipement mis à jour.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la modification.' });
  }
});

app.delete('/equipements/:id', async (req, res) => {
  try {
    const incidentLie = await db('incidents').where({ equipement_id: req.params.id }).first();
    if (incidentLie) {
      return res.status(400).json({
        error: 'Impossible de supprimer cet équipement car il est référencé par un ou plusieurs incidents.'
      });
    }
    const deleted = await db('equipements').where({ id: req.params.id }).del();
    if (!deleted) return res.status(404).json({ error: 'Équipement introuvable.' });
    res.json({ message: 'Équipement supprimé.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression.' });
  }
});

// ==================== ROUTES INCIDENTS ====================

app.get('/incidents', async (req, res) => {
  try {
    const { statut, priorite, categorie, equipement_id } = req.query;
    let query = db('incidents')
      .join('equipements', 'incidents.equipement_id', 'equipements.id')
      .select('incidents.*', 'equipements.nom as equipement_nom', 'equipements.type as equipement_type', 'equipements.os as equipement_os');

    if (statut) query = query.where('incidents.statut', statut);
    if (priorite) query = query.where('incidents.priorite', priorite);
    if (categorie) query = query.where('incidents.categorie', categorie);
    if (equipement_id) query = query.where('incidents.equipement_id', equipement_id);

    res.json(await query.orderBy('incidents.id', 'desc'));
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération des incidents.' });
  }
});

app.post('/incidents', async (req, res) => {
  const { equipement_id, titre, description, date, categorie, priorite, statut } = req.body;
  const statutFinal = statut || 'NOUVEAU';

  if (!equipement_id || !titre || !description || !date || !categorie || !priorite) {
    return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis.' });
  }
  if (!CATEGORIES_VALIDES.includes(categorie) || !PRIORITES_VALIDES.includes(priorite) || !STATUTS_VALIDES.includes(statutFinal)) {
    return res.status(400).json({ error: 'Catégorie, priorité ou statut invalide.' });
  }

  try {
    const equipementExiste = await db('equipements').where({ id: equipement_id }).first();
    if (!equipementExiste) return res.status(400).json({ error: 'L’équipement associé n’existe pas.' });

    const [id] = await db('incidents').insert({
      equipement_id, titre, description, date, categorie, priorite, statut: statutFinal
    });
    res.status(201).json({ id, message: 'Incident créé.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la création de l’incident.' });
  }
});

app.put('/incidents/:id', async (req, res) => {
  const { equipement_id, titre, description, date, categorie, priorite, statut } = req.body;
  if (!equipement_id || !titre || !description || !date || !categorie || !priorite || !statut) {
    return res.status(400).json({ error: 'Tous les champs sont obligatoires.' });
  }
  if (!CATEGORIES_VALIDES.includes(categorie) || !PRIORITES_VALIDES.includes(priorite) || !STATUTS_VALIDES.includes(statut)) {
    return res.status(400).json({ error: 'Valeur non autorisée.' });
  }

  try {
    const equipementExiste = await db('equipements').where({ id: equipement_id }).first();
    if (!equipementExiste) return res.status(400).json({ error: 'Équipement introuvable.' });

    const updated = await db('incidents').where({ id: req.params.id }).update({
      equipement_id, titre, description, date, categorie, priorite, statut
    });
    if (!updated) return res.status(404).json({ error: 'Incident introuvable.' });
    res.json({ message: 'Incident mis à jour.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la modification de l’incident.' });
  }
});

// Règle cohérente : bloquer la suppression si l'incident possède déjà un historique d'analyse
app.delete('/incidents/:id', async (req, res) => {
  try {
    const analyseLiee = await db('analyses').where({ incident_id: req.params.id }).first();
    if (analyseLiee) {
      return res.status(400).json({
        error: 'Suppression bloquée : cet incident possède un historique d’analyse IA qui doit être conservé.'
      });
    }

    const deleted = await db('incidents').where({ id: req.params.id }).del();
    if (!deleted) return res.status(404).json({ error: 'Incident introuvable.' });
    res.json({ message: 'Incident supprimé.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression de l’incident.' });
  }
});

// ==================== ROUTES ANALYSE IA & HISTORIQUE ====================

// 1. Appel réel à l'API Gemini (sans écraser les données de l'incident)
app.post('/incidents/:id/analyse', async (req, res) => {
  const { tech_categorie, tech_priorite, tech_justification } = req.body;

  if (!tech_categorie || !tech_priorite || !tech_justification || !tech_justification.trim()) {
    return res.status(400).json({
      error: 'Veuillez choisir une catégorie, une priorité et rédiger votre justification initiale avant de lancer l’analyse IA.'
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Clé API Gemini manquante dans le fichier .env.' });
  }

  try {
    const incident = await db('incidents')
      .join('equipements', 'incidents.equipement_id', 'equipements.id')
      .where('incidents.id', req.params.id)
      .select('incidents.*', 'equipements.nom as eq_nom', 'equipements.type as eq_type', 'equipements.os as eq_os')
      .first();

    if (!incident) return res.status(404).json({ error: 'Incident introuvable.' });

    const prompt = `Tu es un assistant de support informatique (niveau 2). Analyse cet incident et réponds UNIQUEMENT avec un objet JSON valide sans texte autour ni balises markdown.
Catégories autorisées : ${CATEGORIES_VALIDES.join(', ')}.
Priorités autorisées : faible, moyen, haute (Grille : faible = 1 usager non critique; moyen = plusieurs usagers avec délai tolérable; haute = panne majeure, beaucoup d'usagers ou perte financière).

Contexte de l'incident :
- Titre : ${incident.titre}
- Description : ${incident.description}
- Équipement : ${incident.eq_nom} (Type: ${incident.eq_type}, OS: ${incident.eq_os})

Format JSON strict attendu :
{
  "categorie": "une des catégories autorisées",
  "priorite": "faible | moyen | haute",
  "causes": ["cause 1", "cause 2", "cause 3"],
  "verifications": ["vérification 1", "vérification 2", "vérification 3"],
  "justification": "courte justification technique"
}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // 20 secondes max

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`;

    let response;
    try {
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const errBody = await response.text();
      console.error('Erreur API Gemini :', response.status, errBody);
      return res.status(502).json({
        error: `Erreur Gemini (${response.status}). Vos données sont conservées.`
      });
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    const iaResult = JSON.parse(rawText);

    // Validation stricte de la structure retournée par l'IA
    if (
      !CATEGORIES_VALIDES.includes(iaResult.categorie) ||
      !PRIORITES_VALIDES.includes(iaResult.priorite) ||
      !Array.isArray(iaResult.causes) || iaResult.causes.length < 3 ||
      !Array.isArray(iaResult.verifications) || iaResult.verifications.length < 3 ||
      !iaResult.justification
    ) {
      return res.status(502).json({
        error: 'La réponse reçue de l’IA est incomplète ou invalide. Vos choix initiaux sont conservés.'
      });
    }

    res.json({
      incident_snapshot: {
        titre: incident.titre,
        description: incident.description,
        equipement: `${incident.eq_nom} (${incident.eq_type} - ${incident.eq_os})`
      },
      ia: iaResult
    });
  } catch (err) {
    res.status(500).json({
      error: 'Échec de communication ou d’analyse de la réponse IA. Vos informations saisies sont intactes.'
    });
  }
});

// 2. Enregistrement de la décision finale et sauvegarde dans l'historique
app.post('/incidents/:id/finalize', async (req, res) => {
  const {
    titre_snapshot, description_snapshot, equipement_snapshot,
    tech_categorie, tech_priorite, tech_justification,
    ia_categorie, ia_priorite, reponse_ia_json,
    decision_categorie, decision_priorite, decision_justification,
    nouveau_statut
  } = req.body;

  if (!decision_categorie || !decision_priorite || !decision_justification || !decision_justification.trim()) {
    return res.status(400).json({ error: 'La catégorie finale, la priorité finale et la justification finale sont obligatoires.' });
  }

  try {
    const incident = await db('incidents').where({ id: req.params.id }).first();
    if (!incident) return res.status(404).json({ error: 'Incident introuvable.' });

    const dateAnalyse = new Date().toISOString().replace('T', ' ').substring(0, 19);

    await db('analyses').insert({
      incident_id: req.params.id,
      titre_snapshot,
      description_snapshot,
      equipement_snapshot,
      tech_categorie,
      tech_priorite,
      tech_justification,
      ia_categorie,
      ia_priorite,
      reponse_ia_json: typeof reponse_ia_json === 'string' ? reponse_ia_json : JSON.stringify(reponse_ia_json),
      decision_categorie,
      decision_priorite,
      decision_justification,
      date_analyse: dateAnalyse
    });

    // Met à jour l'incident avec la décision finale retenue
    await db('incidents').where({ id: req.params.id }).update({
      categorie: decision_categorie,
      priorite: decision_priorite,
      statut: nouveau_statut || 'EN ANALYSE'
    });

    res.status(201).json({ message: 'Analyse et décision finale enregistrées dans l’historique.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de l’enregistrement de la décision finale.' });
  }
});

// 3. Consultation de l'historique des analyses
app.get('/analyses', async (req, res) => {
  try {
    const analyses = await db('analyses').select('*').orderBy('id', 'desc');
    res.json(analyses);
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération de l’historique.' });
  }
});

// ==================== ROUTE TABLEAU DE BORD ====================

app.get('/dashboard', async (req, res) => {
  try {
    const incidents = await db('incidents').select('*');
    const analyses = await db('analyses').select('*');

    const totalIncidents = incidents.length;
    const nouveaux = incidents.filter((i) => i.statut === 'NOUVEAU').length;
    const enAnalyse = incidents.filter((i) => i.statut === 'EN ANALYSE').length;
    const resolus = incidents.filter((i) => i.statut === 'RÉSOLU').length;

    // Répartition par catégorie
    const parCategorie = {};
    CATEGORIES_VALIDES.forEach((cat) => {
      parCategorie[cat] = incidents.filter((i) => i.categorie === cat).length;
    });

    // Accords et désaccords technicien vs IA (uniquement sur les analyses enregistrées)
    const totalAnalyses = analyses.length;
    let accordCategorie = 0;
    let desaccordCategorie = 0;
    let accordPriorite = 0;
    let desaccordPriorite = 0;

    analyses.forEach((a) => {
      if (a.tech_categorie === a.ia_categorie) accordCategorie++;
      else desaccordCategorie++;

      if (a.tech_priorite === a.ia_priorite) accordPriorite++;
      else desaccordPriorite++;
    });

    res.json({
      totalIncidents,
      nouveaux,
      enAnalyse,
      resolus,
      parCategorie,
      totalAnalyses,
      accordCategorie,
      desaccordCategorie,
      accordPriorite,
      desaccordPriorite
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors du calcul des statistiques du tableau de bord.' });
  }
});

app.listen(3000, () => {
  console.log('Serveur démarré sur http://localhost:3000');
});