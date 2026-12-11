exports.seed = async function (knex) {
  await knex('analyses').del();

  // Ajout d'un 16e incident volontairement vague pour le Cas 3 (informations insuffisantes)
  const existant = await knex('incidents').where({ id: 16 }).first();
  if (!existant) {
    await knex('incidents').insert({
      id: 16,
      equipement_id: 3,
      titre: 'Lenteur générale du poste',
      description: 'L’ordinateur est lent depuis ce matin.',
      date: '2026-11-09',
      categorie: 'Système',
      priorite: 'faible',
      statut: 'EN ANALYSE'
    });
  }

  await knex('analyses').insert([
    // CAS 1 : Recommandation IA acceptée et justifiée
    {
      incident_id: 1,
      titre_snapshot: 'Serveur Web inaccessible',
      description_snapshot: 'Erreur 502 Bad Gateway sur le portail interne.',
      equipement_snapshot: 'SRV-WEB-01 (Serveur - Ubuntu 22.04)',
      tech_categorie: 'Serveur',
      tech_priorite: 'haute',
      tech_justification: 'Le portail interne est critique et touche tous les employés.',
      ia_categorie: 'Serveur',
      ia_priorite: 'haute',
      reponse_ia_json: JSON.stringify({
        categorie: 'Serveur',
        priorite: 'haute',
        causes: ['Service backend arrêté', 'Erreur de configuration du proxy inverse Nginx', 'Saturation de la mémoire RAM'],
        verifications: ['Vérifier le statut du service applicatif', 'Consulter les journaux d’erreurs Nginx', 'Vérifier l’utilisation CPU/RAM'],
        justification: 'Une erreur 502 bloque l’accès au service web pour l’ensemble des utilisateurs.'
      }),
      decision_categorie: 'Serveur',
      decision_priorite: 'haute',
      decision_justification: 'Accord complet avec l’IA : diagnostic cohérent avec la grille de priorité haute.',
      date_analyse: '2026-11-01 10:15:00'
    },
    // CAS 2 : Recommandation IA corrigée/rejetée
    {
      incident_id: 5,
      titre_snapshot: 'Perte de paquets étage 2',
      description_snapshot: 'Déconnexions intermittentes pour 15 employés.',
      equipement_snapshot: 'SW-ETAGE2 (Réseau - Cisco IOS)',
      tech_categorie: 'Réseau',
      tech_priorite: 'haute',
      tech_justification: '15 employés bloqués simultanément sur l’étage 2.',
      ia_categorie: 'Réseau',
      ia_priorite: 'moyen',
      reponse_ia_json: JSON.stringify({
        categorie: 'Réseau',
        priorite: 'moyen',
        causes: ['Boucle réseau Spanning Tree', 'Port uplink défectueux', 'Congestion temporaire'],
        verifications: ['Vérifier les logs du switch', 'Tester le câble uplink', 'Vérifier le trafic par port'],
        justification: 'Les déconnexions sont intermittentes, ce qui laisse un délai tolérable.'
      }),
      decision_categorie: 'Réseau',
      decision_priorite: 'haute',
      decision_justification: 'Suggestion IA rejetée sur la priorité : selon notre grille, 15 usagers impactés constituent un incident majeur (haute).',
      date_analyse: '2026-11-03 14:30:00'
    },
    // CAS 3 : Informations insuffisantes pour conclure avec confiance
    {
      incident_id: 16,
      titre_snapshot: 'Lenteur générale du poste',
      description_snapshot: 'L’ordinateur est lent depuis ce matin.',
      equipement_snapshot: 'PC-COMPTA-04 (Poste de travail - Windows 11)',
      tech_categorie: 'Système',
      tech_priorite: 'faible',
      tech_justification: 'Un seul poste touché, description trop vague sans code d’erreur.',
      ia_categorie: 'Système',
      ia_priorite: 'moyen',
      reponse_ia_json: JSON.stringify({
        categorie: 'Système',
        priorite: 'moyen',
        causes: ['Mise à jour Windows en arrière-plan', 'Saturation du disque dur ou de la RAM', 'Processus applicatif bloqué'],
        verifications: ['Ouvrir le Gestionnaire des tâches (CPU/RAM/Disque)', 'Vérifier l’espace libre sur C:', 'Vérifier la connectivité réseau'],
        justification: 'Une lenteur soudaine peut ralentir la productivité de l’utilisateur.'
      }),
      decision_categorie: 'Système',
      decision_priorite: 'faible',
      decision_justification: 'Décision provisoire (EN ANALYSE) : informations insuffisantes pour conclure avec confiance. Vérifications requises : relevé Gestionnaire des tâches, espace disque et test réseau avant décision finale.',
      date_analyse: '2026-11-09 09:00:00'
    }
  ]);
};