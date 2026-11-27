exports.seed = async function (knex) {
  await knex('analyses').del();

  await knex('analyses').insert([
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
        causes: ['Service backend Node/PHP arrêté', 'Mauvaise configuration du proxy inverse Nginx', 'Saturation de la mémoire RAM'],
        verifications: ['Vérifier le statut du service applicatif', 'Consulter les journaux d’erreurs Nginx', 'Vérifier l’utilisation CPU/RAM'],
        justification: 'Une erreur 502 bloque l’accès au service web pour l’ensemble des utilisateurs.'
      }),
      decision_categorie: 'Serveur',
      decision_priorite: 'haute',
      decision_justification: 'Accord complet avec l’IA : diagnostic cohérent avec la grille de priorité haute.',
      date_analyse: '2026-11-01 10:15:00'
    },
    {
      incident_id: 5,
      titre_snapshot: 'Perte de paquets étage 2',
      description_snapshot: 'Déconnexions intermittentes pour 15 employés.',
      equipement_snapshot: 'SW-ETAGE2 (Réseau - Cisco IOS)',
      tech_categorie: 'Réseau',
      tech_priorite: 'haute',
      tech_justification: '15 employés bloqués sur tout l’étage 2.',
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
    }
  ]);
};