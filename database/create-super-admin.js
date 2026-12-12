
const { Pool } = require("pg");
const readline = require("node:readline/promises");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function createSuperAdmin() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    let client;

    try {
        const email = (await rl.question("Enter your verified VeriMark email: "))
            .trim()
            .toLowerCase();

        client = await pool.connect();
        await client.query("BEGIN");

        const user = await client.query(
            `SELECT id, "emailVerified"
       FROM "user"
       WHERE LOWER(email) = $1
       FOR UPDATE`,
            [email]
        );

        if (user.rowCount === 0) {
            throw new Error("No VeriMark account found with that email.");
        }

        if (!user.rows[0].emailVerified) {
            throw new Error("Your email has not been verified.");
        }

        const existing = await client.query(
            `SELECT user_id FROM admin_users WHERE user_id = $1`,
            [user.rows[0].id]
        );

        if (existing.rowCount > 0) {
            throw new Error("This account already has an admin record.");
        }

        await client.query(
            `INSERT INTO admin_users
        (user_id, admin_role, status, created_by_admin_user_id)
       VALUES ($1, 'super_admin', 'active', NULL)`,
            [user.rows[0].id]
        );

        await client.query("COMMIT");

        console.log("\nSUCCESS! Your Super Admin account has been created.");
        console.log("Display name: VeriMark Super Admin");
        console.log("Role: super_admin");
        console.log("Status: active");
    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("\nCould not create Super Admin:", error.message);
        process.exitCode = 1;
    } finally {
        rl.close();

        if (client) client.release();

        await pool.end();
    }
}

createSuperAdmin();
