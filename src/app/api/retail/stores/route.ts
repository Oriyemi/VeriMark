import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { PoolClient } from "pg";
export async function POST(request: NextRequest) {
 let client: PoolClient | undefined;

  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json(
        { message: "Please sign in before registering your store." },
        { status: 401 }
      );
    }

    if (!session.user.emailVerified) {
      return NextResponse.json(
        { message: "Verify your email before registering your store." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const storeName =
      typeof body.storeName === "string" ? body.storeName.trim() : "";

    const registrationNumber =
      typeof body.registrationNumber === "string"
        ? body.registrationNumber.trim()
        : "";

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const address =
      typeof body.address === "string" ? body.address.trim() : "";

    if (!storeName) {
      return NextResponse.json(
        { message: "Enter your store name." },
        { status: 400 }
      );
    }

    if (
      storeName.length > 255 ||
      registrationNumber.length > 100 ||
      phone.length > 30 ||
      email.length > 255 ||
      address.length > 500
    ) {
      return NextResponse.json(
        { message: "One or more fields exceed the allowed length." },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Enter a valid store email address." },
        { status: 400 }
      );
    }

    const storeId = randomUUID();
    const memberId = randomUUID();
    const storeCode = `RET-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;

    client = await db.connect();

    await client.query("BEGIN");

    await client.query(
      `INSERT INTO retail_stores (
        id,
        store_name,
        store_code,
        registration_number,
        phone,
        email,
        address,
        created_by_user_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        storeId,
        storeName,
        storeCode,
        registrationNumber || null,
        phone || null,
        email || null,
        address || null,
        session.user.id,
      ]
    );

    await client.query(
      `INSERT INTO retail_store_members (
        id,
        store_id,
        user_id,
        role,
        status
      )
      VALUES ($1, $2, $3, 'owner', 'active')`,
      [memberId, storeId, session.user.id]
    );

    await client.query("COMMIT");

    return NextResponse.json(
      {
        message: "Your store was registered successfully.",
        store: {
          id: storeId,
          name: storeName,
          code: storeCode,
          role: "owner",
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    const dbError = error as { code?: string };

    if (dbError.code === "23505") {
      return NextResponse.json(
        { message: "This store registration number is already in use." },
        { status: 409 }
      );
    }

    console.error("Retail store registration error:", error);

    return NextResponse.json(
      { message: "Unable to register your store. Please try again." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}