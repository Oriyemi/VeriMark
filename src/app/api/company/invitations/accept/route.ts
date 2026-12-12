
import { createHash, randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  // Require a signed-in user.
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json(
      { message: "Please sign in first." },
      { status: 401 }
    );
  }

  if (!session.user.emailVerified) {
    return NextResponse.json(
      { message: "Please verify your email address first." },
      { status: 403 }
    );
  }

  // Validate invitation token.
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request." },
      { status: 400 }
    );
  }

  const token =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as { token?: unknown }).token
      : undefined;

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/i.test(token)
  ) {
    return NextResponse.json(
      { message: "Invalid invitation token." },
      { status: 400 }
    );
  }

  const tokenHash = createHash("sha256")
    .update(token)
    .digest("hex");

  const client = await db.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    // Lock the invitation so it cannot be accepted twice.
   const result = await client.query(
  `SELECT
     ci.*,
     c.status AS company_status
   FROM company_invitations ci
   INNER JOIN companies c ON c.id = ci.company_id
   WHERE ci.token_hash = $1
   FOR UPDATE OF ci, c`,
  [tokenHash]
);

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Invitation not found or invalid." },
        { status: 404 }
      );
    }

    const invitation = result.rows[0];
    if (invitation.company_status !== "active") {
  await client.query("ROLLBACK");
  transactionStarted = false;

  return NextResponse.json(
    { message: "This company is not currently active." },
    { status: 403 }
  );
}
    if (
      invitation.accepted_at ||
      invitation.revoked_at ||
      new Date(invitation.expires_at).getTime() <= Date.now()
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "This invitation has expired or is no longer available." },
        { status: 410 }
      );
    }

    // The signed-in account must match the invited email.
    if (
      invitation.email.trim().toLowerCase() !==
      session.user.email.trim().toLowerCase()
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        {
          message:
            "Sign in with the email address that received this invitation.",
        },
        { status: 403 }
      );
    }

    // Add the invited user to the company.
    await client.query(
      `INSERT INTO company_members (
        id,
        company_id,
        user_id,
        role,
        status
      )
      VALUES ($1, $2, $3, $4, 'active')`,
      [
        randomUUID(),
        invitation.company_id,
        session.user.id,
        invitation.role,
      ]
    );

    // Mark the invitation as accepted.
    await client.query(
      `UPDATE company_invitations
       SET
         accepted_at = NOW(),
         accepted_by_user_id = $1
       WHERE id = $2`,
      [session.user.id, invitation.id]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      message: "Company invitation accepted successfully.",
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Invitation rollback error:", rollbackError);
      }
    }

    console.error("Invitation acceptance error:", error);

    return NextResponse.json(
      { message: "Unable to accept this invitation." },
      { status: 409 }
    );
  } finally {
    client.release();
  }
}
