/**
 * Script de migracion — Alteraciones al esquema pienda_empleo
 * Ejecutar con: node src/db-migrate.js
 */
require('dotenv').config();
const pool = require('./db');

const migrations = [
  {
    name: 'vacantes.activa DEFAULT TRUE',
    sql: `ALTER TABLE pienda_empleo.vacantes ALTER COLUMN activa SET DEFAULT TRUE;`,
  },
  {
    name: 'vacantes.cupos_disponibles INT DEFAULT 1',
    sql: `ALTER TABLE pienda_empleo.vacantes
          ADD COLUMN IF NOT EXISTS cupos_disponibles INT DEFAULT 1;`,
  },
  {
    name: 'index idx_vacantes_empleador_activa',
    sql: `CREATE INDEX IF NOT EXISTS idx_vacantes_empleador_activa
          ON pienda_empleo.vacantes (id_empleador, activa);`,
  },
  {
    name: 'vacantes.coordenadas_local DROP NOT NULL (PostGIS opcional)',
    sql: `ALTER TABLE pienda_empleo.vacantes
          ALTER COLUMN coordenadas_local DROP NOT NULL;`,
  },
];

async function runMigrations() {
  const client = await pool.connect();
  console.log('🔄 Ejecutando migraciones...\n');
  try {
    for (const m of migrations) {
      try {
        await client.query(m.sql);
        console.log(`  ✅ ${m.name}`);
      } catch (err) {
        console.error(`  ❌ ${m.name}: ${err.message}`);
      }
    }
    console.log('\n✅ Migraciones completadas.');
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations().catch(console.error);
