import { createHash, randomBytes, randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendEmployeeInvitationEmail } from "@/lib/email";

export const instant = false;

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session || !session.user.emailVerified) {
      return NextResponse.json(
        { message: "You must sign in with a verified email." },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const { email, role } = body as {
      email?: unknown;
      role?: unknown;
    };

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      !["manager", "employee"].includes(role as string)
    ) {
      return NextResponse.json(
        { message: "Enter a valid email and invitation role." },
        { status: 400 }
      );
    }

    if (normalizedEmail === session.user.email.toLowerCase()) {
      return NextResponse.json(
        { message: "You cannot invite your own email address." },
        { status: 400 }
      );
    }

    const client = await db.connect();
    let transactionStarted = false;

    try {
      await client.query("BEGIN");
      transactionStarted = true;

      const membershipResult = await client.query(
        `SELECT
           cm.company_id,
           cm.role,
           c.registered_name
         FROM company_members cm
         INNER JOIN companies c ON c.id = cm.company_id
         WHERE cm.user_id = $1
           AND cm.role = 'owner'
           AND cm.status = 'active'
           AND c.status = 'active'
         ORDER BY cm.joined_at DESC
         LIMIT 1
         FOR UPDATE OF cm`,
        [session.user.id]
      );

      const membership = membershipResult.rows[0];

      if (!membership) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          { message: "Only company owners can invite team members." },
          { status: 403 }
        );
      }

      const existingMember = await client.query(
        `SELECT cm.id
         FROM company_members cm
         INNER JOIN "user" u ON u.id = cm.user_id
         WHERE cm.company_id = $1
           AND LOWER(u.email) = $2`,
        [membership.company_id, normalizedEmail]
      );

      if (existingMember.rowCount) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          { message: "This person is already a company member." },
          { status: 409 }
        );
      }

      const existingInvitation = await client.query(
        `SELECT id
         FROM company_invitations
         WHERE company_id = $1
           AND LOWER(email) = $2
           AND accepted_at IS NULL
           AND revoked_at IS NULL
           AND expires_at > NOW()`,
        [membership.company_id, normalizedEmail]
      );

      if (existingInvitation.rowCount) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          { message: "An active invitation already exists for this email." },
          { status: 409 }
        );
      }

      const invitationToken = randomBytes(32).toString("hex");

      const tokenHash = createHash("sha256")
        .update(invitationToken)
        .digest("hex");

      const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      );

      const invitationId = randomUUID();

      await client.query(
        `INSERT INTO company_invitations (
           id,
           company_id,
           application_id,
           email,
           invitation_type,
           role,
           token_hash,
           invited_by_user_id,
           created_by_admin_user_id,
           expires_at
         )
         VALUES ($1, $2, NULL, $3, 'employee', $4, $5, $6, NULL, $7)`,
        [
          invitationId,
          membership.company_id,
          normalizedEmail,
          role,
          tokenHash,
          session.user.id,
          expiresAt,
        ]
      );

      await client.query(
        `INSERT INTO audit_logs (
           id,
           actor_type,
           actor_user_id,
           company_id,
           action,
           entity_type,
           entity_id,
           details
         )
         VALUES (
           $1, 'company_user', $2, $3,
           'invitation.created', 'company_invitation', $4, $5
         )`,
        [
          randomUUID(),
          session.user.id,
          membership.company_id,
          invitationId,
          JSON.stringify({ email: normalizedEmail, role }),
        ]
      );

      await client.query("COMMIT");
      transactionStarted = false;

      const baseUrl = process.env.BETTER_AUTH_URL;

      if (!baseUrl) {
        throw new Error("BETTER_AUTH_URL is not configured.");
      }

      const invitationUrl = new URL(
        "/company/accept-invitation",
        baseUrl
      );

      invitationUrl.searchParams.set("token", invitationToken);

      await sendEmployeeInvitationEmail(normalizedEmail, {
        contactName: normalizedEmail.split("@")[0],
        companyName: membership.registered_name,
        role: role as "manager" | "employee",
        invitationUrl: invitationUrl.toString(),
      });

      return NextResponse.json(
        { message: "Team invitation sent successfully." },
        { status: 201 }
      );
    } catch (error) {
      if (transactionStarted) {
        await client.query("ROLLBACK").catch(console.error);
      }

      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Company invitation error:", error);

    return NextResponse.json(
      { message: "Unable to send the company invitation." },
      { status: 500 }
    );
  }
}