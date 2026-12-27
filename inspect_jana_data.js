const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });
const mysql = require('mysql2/promise');

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.TIDB_HOST || process.env.DB_HOST,
    port: parseInt(process.env.TIDB_PORT || process.env.DB_PORT || '4000'),
    user: process.env.TIDB_USER || process.env.DB_USER,
    password: process.env.TIDB_PASSWORD || process.env.DB_PASSWORD,
    database: process.env.TIDB_DB || process.env.DB_NAME,
    ssl: { rejectUnauthorized: false }
  });

  const [rows] = await conn.query(`
    SELECT id, slug, name, type_id, service_level, custom_data
    FROM businesses
    WHERE slug NOT LIKE '%chalet%' AND slug NOT LIKE '%villa%' AND slug NOT LIKE '%townhouse%'
    LIMIT 3
  `);

  rows.forEach(r => {
    console.log('\n--- Business:', r.slug, '| Name:', r.name, '| Type:', r.type_id, '---');
    const cd = JSON.parse(r.custom_data || '{}');
    console.log('Top-level keys:', Object.keys(cd));
  });

  // Check website_configs
  const [configs] = await conn.query(`
    SELECT type, updated_at
    FROM website_configs
    WHERE type LIKE 'minisite_%'
    LIMIT 5
  `);
  console.log('\nWebsite configs for minisites:');
  console.table(configs);

  await conn.end();
}

run().catch(console.error);
