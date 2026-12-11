
const fs = require("node:fs");
const path = require("node:path");
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

const migrationsDirectory = path.join(__dirname, "migrations");

async function runMigrations() {
    const client = await pool.connect();

    try {
        // Create the tracking table if it does not exist.
        await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        migration_name TEXT NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

        // Prevent two migration runners from running simultaneously.
        await client.query(
            "SELECT pg_advisory_lock($1)",
            [728194]
        );

        const files = fs
            .readdirSync(migrationsDirectory)
            .filter((file) => /^\d+_.+\.sql$/.test(file))
            .sort();

        for (const file of files) {
            const existing = await client.query(
                `SELECT id FROM schema_migrations WHERE migration_name = $1`,
                [file]
            );

            if (existing.rowCount > 0) {
                console.log(`Already applied: ${file}`);
                continue;
            }
            const sql = fs
                .readFileSync(path.join(migrationsDirectory, file), "utf8")
                .replace(/^\s*BEGIN\s*;\s*/i, "")
                .replace(/\s*COMMIT\s*;\s*$/i, "");

            console.log(`Applying: ${file}`);

            await client.query("BEGIN");

            try {
                await client.query(sql);

                await client.query(
                    `INSERT INTO schema_migrations (migration_name)
           VALUES ($1)`,
                    [file]
                );

                await client.query("COMMIT");

                console.log(`Applied successfully: ${file}`);
            } catch (error) {
                await client.query("ROLLBACK");
                throw error;
            }
        }

        console.log("All migrations are up to date.");
    } catch (error) {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;
    } finally {
        try {
            await client.query("SELECT pg_advisory_unlock($1)", [728194]);
        } catch {
            // The connection may already be closed.
        }

        client.release();
        await pool.end();
    }
}

runMigrations();
