exports.seed = async function (knex) {
  await knex('incidents').del();
  await knex('equipements').del();

  await knex('equipements').insert([
    { id: 1, nom: 'SRV-WEB-01', type: 'Serveur', adresse_ip: '192.168.1.10', os: 'Ubuntu 22.04', local: 'Salle Serveur A' },
    { id: 2, nom: 'SRV-DB-01', type: 'Serveur', adresse_ip: '192.168.1.11', os: 'Debian 12', local: 'Salle Serveur A' },
    { id: 3, nom: 'PC-COMPTA-04', type: 'Poste de travail', adresse_ip: '192.168.2.45', os: 'Windows 11', local: 'Bureau 204' },
    { id: 4, nom: 'PC-RH-02', type: 'Poste de travail', adresse_ip: '192.168.2.18', os: 'Windows 11', local: 'Bureau 102' },
    { id: 5, nom: 'SW-ETAGE2', type: 'Réseau', adresse_ip: '192.168.0.2', os: 'Cisco IOS', local: 'Armoire B2' },
    { id: 6, nom: 'IMP-ACCUEIL', type: 'Imprimante', adresse_ip: '192.168.3.50', os: 'Firmware HP', local: 'Accueil' },
    { id: 7, nom: 'MAC-DESIGN-01', type: 'Poste de travail', adresse_ip: '192.168.2.88', os: 'macOS Sonoma', local: 'Studio 301' },
    { id: 8, nom: 'FW-PRINCIPAL', type: 'Réseau', adresse_ip: '10.0.0.1', os: 'pfSense', local: 'Salle Serveur A' }
  ]);

  await knex('incidents').insert([
    { equipement_id: 1, titre: 'Serveur Web inaccessible', description: 'Erreur 502 Bad Gateway sur le portail interne.', date: '2026-11-01', categorie: 'Serveur', priorite: 'haute', statut: 'NOUVEAU' },
    { equipement_id: 2, titre: 'Lenteur requêtes SQL', description: 'Temps de réponse supérieur à 10 secondes.', date: '2026-11-02', categorie: 'Base de données', priorite: 'haute', statut: 'EN ANALYSE' },
    { equipement_id: 3, titre: 'Touche Entrée brisée', description: 'La touche Entrée du clavier ne répond plus.', date: '2026-11-02', categorie: 'Matériel', priorite: 'faible', statut: 'RÉSOLU' },
    { equipement_id: 4, titre: 'Pas de connexion internet', description: 'Câble réseau débranché ou port défectueux.', date: '2026-11-03', categorie: 'Réseau', priorite: 'moyen', statut: 'NOUVEAU' },
    { equipement_id: 5, titre: 'Perte de paquets étage 2', description: 'Déconnexions intermittentes pour 15 employés.', date: '2026-11-03', categorie: 'Réseau', priorite: 'haute', statut: 'EN ANALYSE' },
    { equipement_id: 6, titre: 'Encre noire basse', description: 'Alerte niveau d’encre à 5% sur l’écran.', date: '2026-11-04', categorie: 'Matériel', priorite: 'faible', statut: 'NOUVEAU' },
    { equipement_id: 7, titre: 'Crash logiciel Adobe', description: 'Fermeture soudaine lors de l’exportation PDF.', date: '2026-11-04', categorie: 'Application', priorite: 'moyen', statut: 'RÉSOLU' },
    { equipement_id: 8, titre: 'Blocage VPN externe', description: 'Impossible de se connecter à distance via VPN.', date: '2026-11-05', categorie: 'Réseau', priorite: 'haute', statut: 'NOUVEAU' },
    { equipement_id: 1, titre: 'Certificat SSL expiré', description: 'Avertissement de sécurité dans le navigateur.', date: '2026-11-05', categorie: 'Serveur', priorite: 'haute', statut: 'RÉSOLU' },
    { equipement_id: 3, titre: 'Écran bleu au démarrage', description: 'Erreur critique Windows après mise à jour.', date: '2026-11-06', categorie: 'Système', priorite: 'moyen', statut: 'EN ANALYSE' },
    { equipement_id: 4, titre: 'Accès refusé dossier partagé', description: 'Droits NTFS manquants sur le lecteur Z.', date: '2026-11-06', categorie: 'Application', priorite: 'faible', statut: 'RÉSOLU' },
    { equipement_id: 5, titre: 'Ventilateur bruyant switch', description: 'Bruit anormal provenant de l’armoire B2.', date: '2026-11-07', categorie: 'Matériel', priorite: 'faible', statut: 'NOUVEAU' },
    { equipement_id: 6, titre: 'Bourrage papier bac 2', description: 'Feuille coincée dans le rouleau principal.', date: '2026-11-07', categorie: 'Matériel', priorite: 'faible', statut: 'RÉSOLU' },
    { equipement_id: 2, titre: 'Espace disque saturé', description: 'Partition /var pleine à 99%.', date: '2026-11-08', categorie: 'Serveur', priorite: 'haute', statut: 'NOUVEAU' },
    { equipement_id: 7, titre: 'Synchronisation Cloud bloquée', description: 'Les fichiers ne se téléversent plus.', date: '2026-11-08', categorie: 'Application', priorite: 'moyen', statut: 'EN ANALYSE' }
  ]);
};