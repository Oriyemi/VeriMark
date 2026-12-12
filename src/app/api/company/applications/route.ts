
import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json(
        { message: "You must sign in before applying." },
        { status: 401 }
      );
    }

    if (!session.user.emailVerified) {
      return NextResponse.json(
        { message: "Verify your email before submitting an application." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const registeredName =
      typeof body.registeredName === "string"
        ? body.registeredName.trim()
        : "";

    const registrationNumber =
      typeof body.registrationNumber === "string"
        ? body.registrationNumber.trim()
        : "";

    const industry =
      typeof body.industry === "string"
        ? body.industry.trim()
        : "";

    const contactName =
      typeof body.contactName === "string"
        ? body.contactName.trim()
        : "";

    const contactEmail =
      typeof body.contactEmail === "string"
        ? body.contactEmail.trim().toLowerCase()
        : "";

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim()
        : "";

    if (
      !registeredName ||
      !registrationNumber ||
      !industry ||
      !contactName ||
      !contactEmail
    ) {
      return NextResponse.json(
        { message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (
      registeredName.length > 255 ||
      registrationNumber.length > 100 ||
      industry.length > 100 ||
      contactName.length > 255 ||
      contactEmail.length > 255 ||
      phone.length > 30
    ) {
      return NextResponse.json(
        { message: "One or more fields exceed the allowed length." },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(contactEmail)) {
      return NextResponse.json(
        { message: "Enter a valid company email address." },
        { status: 400 }
      );
    }

    // The owner invitation is sent to this email after approval.
    // It must match the signed-in account used to accept the invitation.
    if (contactEmail !== session.user.email.toLowerCase()) {
      return NextResponse.json(
        {
          message:
            "Use the email address associated with your signed-in account.",
        },
        { status: 400 }
      );
    }

    const applicationId = randomUUID();

    const result = await db.query(
      `INSERT INTO company_applications (
        id,
        applicant_user_id,
        registered_name,
        registration_number,
        industry,
        contact_name,
        contact_email,
        phone
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, status, created_at`,
      [
        applicationId,
        session.user.id,
        registeredName,
        registrationNumber,
        industry,
        contactName,
        contactEmail,
        phone || null,
      ]
    );

    return NextResponse.json(
      {
        message: "Your company application was submitted successfully.",
        application: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const dbError = error as { code?: string };

    if (dbError.code === "23505") {
      return NextResponse.json(
        {
          message:
            "You already have a pending company application.",
        },
        { status: 409 }
      );
    }

    console.error("Company application submission error:", error);

    return NextResponse.json(
      { message: "Unable to submit your application." },
      { status: 500 }
    );
  }
}
