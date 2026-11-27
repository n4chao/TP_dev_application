exports.up = function (knex) {
  return knex.schema
    .createTable('equipements', (table) => {
      table.increments('id').primary();
      table.string('nom').notNullable();
      table.string('type').notNullable();
      table.string('adresse_ip').notNullable();
      table.string('os').notNullable();
      table.string('local').nullable();
    })
    .createTable('incidents', (table) => {
      table.increments('id').primary();
      table.integer('equipement_id').unsigned().notNullable()
        .references('id').inTable('equipements').onDelete('RESTRICT');
      table.string('titre').notNullable();
      table.text('description').notNullable();
      table.string('date').notNullable();
      table.string('categorie').notNullable();
      table.string('priorite').notNullable();
      table.string('statut').notNullable().defaultTo('NOUVEAU');
    });
};

exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists('incidents')
    .dropTableIfExists('equipements');
};