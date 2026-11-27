const express = require('express');
const db = require('./db/database');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const CATEGORIES_VALIDES = ['Réseau', 'Serveur', 'Matériel', 'Application', 'Base de données', 'Système'];
const PRIORITES_VALIDES = ['faible', 'moyen', 'haute'];
const STATUTS_VALIDES = ['NOUVEAU', 'EN ANALYSE', 'RÉSOLU'];

// ==================== ROUTES ÉQUIPEMENTS ====================

app.get('/equipements', async (req, res) => {
  try {
    const { search, type } = req.query;
    let query = db('equipements').select('*');

    if (search) {
      query = query.where((builder) => {
        builder.where('nom', 'like', `%${search}%`)
          .orWhere('local', 'like', `%${search}%`)
          .orWhere('adresse_ip', 'like', `%${search}%`);
      });
    }
    if (type) {
      query = query.where('type', type);
    }

    const equipements = await query;
    res.json(equipements);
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
    const nouvelEquipement = await db('equipements').where({ id }).first();
    res.status(201).json(nouvelEquipement);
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
    // Vérification obligatoire : bloquer si lié à un incident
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
      .select('incidents.*', 'equipements.nom as equipement_nom');

    if (statut) query = query.where('incidents.statut', statut);
    if (priorite) query = query.where('incidents.priorite', priorite);
    if (categorie) query = query.where('incidents.categorie', categorie);
    if (equipement_id) query = query.where('incidents.equipement_id', equipement_id);

    const incidents = await query.orderBy('incidents.id', 'desc');
    res.json(incidents);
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
  if (!CATEGORIES_VALIDES.includes(categorie)) {
    return res.status(400).json({ error: 'Catégorie invalide.' });
  }
  if (!PRIORITES_VALIDES.includes(priorite)) {
    return res.status(400).json({ error: 'Priorité invalide.' });
  }
  if (!STATUTS_VALIDES.includes(statutFinal)) {
    return res.status(400).json({ error: 'Statut invalide.' });
  }

  try {
    const equipementExiste = await db('equipements').where({ id: equipement_id }).first();
    if (!equipementExiste) {
      return res.status(400).json({ error: 'L’équipement associé n’existe pas.' });
    }

    const [id] = await db('incidents').insert({
      equipement_id,
      titre,
      description,
      date,
      categorie,
      priorite,
      statut: statutFinal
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
    return res.status(400).json({ error: 'Valeur de catégorie, priorité ou statut non autorisée.' });
  }

  try {
    const equipementExiste = await db('equipements').where({ id: equipement_id }).first();
    if (!equipementExiste) {
      return res.status(400).json({ error: 'Équipement introuvable.' });
    }

    const updated = await db('incidents').where({ id: req.params.id }).update({
      equipement_id, titre, description, date, categorie, priorite, statut
    });
    if (!updated) return res.status(404).json({ error: 'Incident introuvable.' });
    res.json({ message: 'Incident mis à jour.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la modification de l’incident.' });
  }
});

app.delete('/incidents/:id', async (req, res) => {
  try {
    const deleted = await db('incidents').where({ id: req.params.id }).del();
    if (!deleted) return res.status(404).json({ error: 'Incident introuvable.' });
    res.json({ message: 'Incident supprimé.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression de l’incident.' });
  }
});

app.listen(3000, () => {
  console.log('Serveur démarré sur http://localhost:3000');
});