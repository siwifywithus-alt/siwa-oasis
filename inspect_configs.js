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

  const [configs] = await conn.query("SELECT type, config FROM website_configs WHERE type LIKE 'minisite_%' LIMIT 3");
  configs.forEach(c => {
    console.log('\n=== CONFIG TYPE:', c.type, '===');
    const cfg = typeof c.config === 'string' ? JSON.parse(c.config) : c.config;
    console.log('Mode:', cfg?.mode);
    console.log('Components:', cfg?.components?.map(x => ({ id: x.id, type: x.type, title: x.props?.title || x.props?.title_ar })));
    console.log('Site settings:', cfg?.site_settings);
  });

  // Check section definitions
  const [sections] = await conn.query("SELECT id, name, name_ar, target_type FROM sections LIMIT 8");
  console.log('\n=== SECTIONS IN DB ===');
  console.table(sections);

  await conn.end();
}

run().catch(console.error);
