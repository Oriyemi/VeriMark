
import { randomBytes, randomUUID, createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSuperAdminForApi } from "@/lib/admin";
import { db } from "@/lib/db";
import {
  sendCompanyInvitationEmail,
  sendCompanyRejectionEmail,
  sendCompanyDocumentsRequestEmail,
} from "@/lib/email";

export const instant = false;

type ReviewAction = "approve" | "request_more_info" | "reject";

type RequestedDocument = {
  name: string;
  reason: string;
  instructions?: string;
};

function isRequestedDocument(value: unknown): value is RequestedDocument {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const document = value as Record<string, unknown>;

  return (
    typeof document.name === "string" &&
    document.name.trim().length > 0 &&
    typeof document.reason === "string" &&
    document.reason.trim().length > 0 &&
    (document.instructions === undefined ||
      typeof document.instructions === "string")
  );
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let admin: Awaited<ReturnType<typeof getSuperAdminForApi>>;

  try {
    admin = await getSuperAdminForApi(request.headers);
  } catch (error) {
    console.error("Admin API authentication error:", error);

    return NextResponse.json(
      {
        message:
          "Administrator authentication is temporarily unavailable. Please try again.",
      },
      { status: 503 }
    );
  }

  if (!admin.authorized) {
    return NextResponse.json(
      { message: admin.message },
      { status: admin.status }
    );
  }

  const { id } = await params;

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

  const { action, note, documents } = body as {
    action?: unknown;
    note?: unknown;
    documents?: unknown;
  };

  const allowedActions: ReviewAction[] = [
    "approve",
    "request_more_info",
    "reject",
  ];

  if (
    typeof action !== "string" ||
    !allowedActions.includes(action as ReviewAction)
  ) {
    return NextResponse.json(
      { message: "Invalid review action." },
      { status: 400 }
    );
  }

  if (note !== undefined && typeof note !== "string") {
    return NextResponse.json(
      { message: "The review note must be text." },
      { status: 400 }
    );
  }

  const reviewAction = action as ReviewAction;

  if (reviewAction === "request_more_info") {
    if (
      !Array.isArray(documents) ||
      documents.length === 0 ||
      documents.length > 20
    ) {
      return NextResponse.json(
        { message: "Select at least one document to request." },
        { status: 400 }
      );
    }

    if (!documents.every(isRequestedDocument)) {
      return NextResponse.json(
        {
          message:
            "Each requested document must have a name and reason.",
        },
        { status: 400 }
      );
    }
  }

  let client;

  try {
    client = await db.connect();
  } catch (error) {
    console.error(
      "Database connection error during application review:",
      error
    );

    return NextResponse.json(
      { message: "Unable to connect to the database. Please try again." },
      { status: 503 }
    );
  }

  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const applicationResult = await client.query(
      `SELECT *
       FROM company_applications
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (applicationResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Application not found." },
        { status: 404 }
      );
    }

    const application = applicationResult.rows[0];

    if (["approved", "rejected"].includes(application.status)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "This application has already been reviewed." },
        { status: 409 }
      );
    }

    const adminId = admin.user.id;

    const reviewNote =
      typeof note === "string" ? note.trim() || null : null;

    let companyId: string | null = null;
    let invitationEmailSent = false;
    let notificationEmailSent = false;

    // APPROVE APPLICATION
    if (reviewAction === "approve") {
      companyId = randomUUID();

      const companyCode =
        `VM-${randomBytes(5).toString("hex").toUpperCase()}`;

      await client.query(
        `INSERT INTO companies (
          id,
          application_id,
          registered_name,
          registration_number,
          company_code,
          industry,
          phone
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          companyId,
          application.id,
          application.registered_name,
          application.registration_number,
          companyCode,
          application.industry,
          application.phone,
        ]
      );

      // Generate a secure, one-time invitation token.
      const invitationToken = randomBytes(32).toString("hex");

      // Store only its SHA-256 hash in the database.
      const tokenHash = createHash("sha256")
        .update(invitationToken)
        .digest("hex");

      const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      );

      await client.query(
        `INSERT INTO company_invitations (
          id,
          company_id,
          application_id,
          email,
          invitation_type,
          role,
          token_hash,
          created_by_admin_user_id,
          expires_at
        )
        VALUES ($1, $2, $3, $4, 'company_owner', 'owner', $5, $6, $7)`,
        [
          randomUUID(),
          companyId,
          application.id,
          application.contact_email,
          tokenHash,
          adminId,
          expiresAt,
        ]
      );

      const baseUrl = process.env.BETTER_AUTH_URL;

      if (!baseUrl) {
        throw new Error("BETTER_AUTH_URL is not configured.");
      }

      const invitationUrl = new URL(
        "/company/accept-invitation",
        baseUrl
      );

      invitationUrl.searchParams.set("token", invitationToken);

      await sendCompanyInvitationEmail(
        application.contact_email,
        {
          contactName: application.contact_name,
          companyName: application.registered_name,
          invitationUrl: invitationUrl.toString(),
        }
      );

      invitationEmailSent = true;
    }

    // REQUEST ADDITIONAL DOCUMENTS
    if (reviewAction === "request_more_info") {
      for (const document of documents as RequestedDocument[]) {
        await client.query(
          `INSERT INTO document_requests (
            id,
            application_id,
            document_name,
            reason,
            instructions,
            requested_by
          )
          VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            randomUUID(),
            application.id,
            document.name.trim(),
            document.reason.trim(),
            document.instructions?.trim() || null,
            adminId,
          ]
        );
      }
    }

    const newStatus =
      reviewAction === "approve"
        ? "approved"
        : reviewAction === "reject"
          ? "rejected"
          : "more_info";

    // UPDATE APPLICATION STATUS
    await client.query(
      `UPDATE company_applications
       SET
         status = $1,
         reviewed_by_admin_user_id = $2,
         reviewed_at = NOW(),
         internal_notes = CASE
           WHEN $3::text IS NULL THEN internal_notes
           WHEN COALESCE(internal_notes, '') = '' THEN $3
           ELSE internal_notes || E'\\n\\n' || $3
         END,
         updated_at = NOW()
       WHERE id = $4`,
      [newStatus, adminId, reviewNote, id]
    );

    // SAVE AUDIT LOG
    await client.query(
      `INSERT INTO audit_logs (
        id,
        actor_type,
        actor_admin_user_id,
        action,
        entity_type,
        entity_id,
        company_id,
        details
      )
      VALUES ($1, 'platform_admin', $2, $3, 'company_application', $4, $5, $6)`,
      [
        randomUUID(),
        adminId,
        `application.${reviewAction}`,
        id,
        companyId,
        JSON.stringify({
          previous_status: application.status,
          new_status: newStatus,
          note: reviewNote,
          requested_documents:
            reviewAction === "request_more_info" ? documents : [],
        }),
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    // SEND REJECTION EMAIL
    // SEND ADDITIONAL DOCUMENTS REQUEST EMAIL
    try {
      if (reviewAction === "reject") {
        await sendCompanyRejectionEmail(
          application.contact_email,
          {
            contactName: application.contact_name,
            companyName: application.registered_name,
          }
        );

        notificationEmailSent = true;
      }

      if (reviewAction === "request_more_info") {
        await sendCompanyDocumentsRequestEmail(
          application.contact_email,
          {
            contactName: application.contact_name,
            companyName: application.registered_name,
            applicationReference: application.id,
            documents: (documents as RequestedDocument[]).map(
              (document) => ({
                name: document.name.trim(),
                reason: document.reason.trim(),
                instructions:
                  document.instructions?.trim() || undefined,
              })
            ),
          }
        );

        notificationEmailSent = true;
      }
    } catch (emailError) {
      console.error(
        "Application notification email error:",
        emailError
      );
    }

    return NextResponse.json({
      message: "Application review completed successfully.",
      status: newStatus,
      companyId,
      invitationEmailSent,
      notificationEmailSent,
      requestedDocuments:
        reviewAction === "request_more_info"
          ? (documents as RequestedDocument[]).length
          : 0,
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Application review rollback error:",
          rollbackError
        );
      }
    }

    console.error("Application review error:", error);

    return NextResponse.json(
      { message: "Unable to complete the application review." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
