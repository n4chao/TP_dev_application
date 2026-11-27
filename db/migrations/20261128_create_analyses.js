exports.up = function (knex) {
  return knex.schema.createTable('analyses', (table) => {
    table.increments('id').primary();
    table.integer('incident_id').unsigned().notNullable()
      .references('id').inTable('incidents').onDelete('RESTRICT');
    // Snapshot du contexte soumis à l'IA
    table.string('titre_snapshot').notNullable();
    table.text('description_snapshot').notNullable();
    table.string('equipement_snapshot').notNullable();
    // Choix initiaux du technicien
    table.string('tech_categorie').notNullable();
    table.string('tech_priorite').notNullable();
    table.text('tech_justification').notNullable();
    // Réponse structurée de l'IA
    table.string('ia_categorie').notNullable();
    table.string('ia_priorite').notNullable();
    table.text('reponse_ia_json').notNullable();
    // Décision finale
    table.string('decision_categorie').notNullable();
    table.string('decision_priorite').notNullable();
    table.text('decision_justification').notNullable();
    table.string('date_analyse').notNullable();
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('analyses');
};