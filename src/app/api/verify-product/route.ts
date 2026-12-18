
import { NextRequest, NextResponse } from "next/server";
import {
  verifyCode,
  verifyProductPin,
} from "@/lib/products";

// export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    const payload = body as Record<string, unknown>;

    const code =
      typeof payload.code === "string"
        ? payload.code.trim()
        : "";

    const pin =
      typeof payload.pin === "string"
        ? payload.pin.trim()
        : "";

    if (!code || code.length > 200) {
      return NextResponse.json(
        { error: "A valid QR code is required." },
        { status: 400 },
      );
    }

    const metadata = {
      ipAddress:
        request.headers.get("x-real-ip") ??
        request.headers
          .get("x-forwarded-for")
          ?.split(",")[0]
          ?.trim() ??
        "unknown",
      userAgent:
        request.headers.get("user-agent") ?? "unknown",
    };

    if (!pin) {
      const result = await verifyCode(code, metadata);
      return NextResponse.json(result);
    }

    if (!/^\d{6}$/.test(pin)) {
      return NextResponse.json(
        { error: "Enter a valid six-digit PIN." },
        { status: 400 },
      );
    }

    const result = await verifyProductPin(
      code,
      pin,
      metadata,
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("[verify-product] Verification failed:", error);

    return NextResponse.json(
      { error: "Unable to verify this product right now." },
      { status: 500 },
    );
  }
}
