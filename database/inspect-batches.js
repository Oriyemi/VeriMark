
const { Pool } = require("pg");

const db = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function inspectBatches() {
    try {
        const result = await db.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name = 'batches'
      ORDER BY ordinal_position
    `);

        console.table(result.rows);
    } catch (error) {
        console.error(error);
    } finally {
        await db.end();
    }
}

inspectBatches();
