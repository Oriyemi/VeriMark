"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  ScanLine,
  X,
  AlertTriangle,
  ShieldCheck,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";
import BottomNav from "@/components/bottom-nav";
import { formatDate, type ProductRecord } from "@/lib/product-display";

type VerificationStatus =
  | "loading"
  | "pin_required"
  | "verified"
  | "unverified"
  | "invalid_pin"
  | "suspicious"
  | "revoked"
  | "error";

function isVerificationStatus(value: unknown): value is VerificationStatus {
  return [
    "pin_required",
    "verified",
    "unverified",
    "invalid_pin",
    "suspicious",
    "revoked",
  ].includes(String(value));
}

export default function ResultPage() {
  const [code, setCode] = useState("");
  const [status, setStatus] =
    useState<VerificationStatus>("loading");
  const [record, setRecord] = useState<ProductRecord | null>(null);
  const [pin, setPin] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const savedCode = sessionStorage.getItem("verimark_pending_qr");

    if (!savedCode) {
      window.location.replace("/scan");
      return;
    }

    setCode(savedCode);

    async function checkQr() {
      try {
        const response = await fetch("/api/verify-product", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ code: savedCode }),
        });

        const result = await response.json();

        if (!response.ok) {
          setStatus("error");
          setMessage(
            result.error ?? "Unable to check this QR code.",
          );
          return;
        }

        setRecord(result.record ?? null);
        setStatus(
          isVerificationStatus(result.status)
            ? result.status
            : "unverified",
        );
      } catch {
        setStatus("error");
        setMessage("Unable to connect. Please try again.");
      }
    }

    void checkQr();
  }, []);

  async function handlePinSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!code || !/^\d{6}$/.test(pin) || submitting) {
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/verify-product", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          pin,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error ?? "Unable to verify the PIN. Please try again.",
        );
        return;
      }

      setRecord(result.record ?? record);

      const nextStatus = isVerificationStatus(result.status)
        ? result.status
        : "error";

      setStatus(nextStatus);

      if (nextStatus === "invalid_pin") {
        setPin("");
        setMessage("Incorrect PIN. Please check the code and try again.");
      } else if (nextStatus === "suspicious") {
        setPin("");
        setMessage(
          "Too many incorrect attempts. Verification has been temporarily restricted.",
        );
      } else if (nextStatus === "revoked") {
        setMessage("This product is no longer valid for verification.");
      } else if (nextStatus === "verified") {
        sessionStorage.removeItem("verimark_pending_qr");
        setMessage("");
      } else if (nextStatus === "error") {
        setMessage("Verification could not be completed.");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const verified = status === "verified";

  const needsPin =
    status === "pin_required" || status === "invalid_pin";

  const unsuccessful = [
    "unverified",
    "suspicious",
    "revoked",
    "error",
  ].includes(status);

  const heading =
    status === "loading"
      ? "Checking product"
      : verified
        ? "Genuine product"
        : needsPin
          ? "Verify your product"
          : status === "suspicious"
            ? "Verification restricted"
            : status === "revoked"
              ? "Product not valid"
              : status === "error"
                ? "Verification unavailable"
                : "Could not verify";

  const description =
    status === "loading"
      ? "Please wait while we check this product."
      : verified
        ? "The QR code and product PIN have both been verified against the manufacturer's record."
        : needsPin
          ? "Your QR code matches a product record. Enter the six-digit PIN printed on the product to complete verification."
          : status === "suspicious"
            ? "Too many incorrect PIN attempts were recorded for this product."
            : status === "revoked"
              ? "This product exists in our records but is no longer active."
              : status === "error"
                ? "We could not complete the verification. Please try again."
                : "No active manufacturer record matches this QR code.";

  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl bg-[#FBE9CF] pb-32 font-[Helvetica,Arial,sans-serif]">
      <section
        className={`relative overflow-hidden px-5 pb-9 pt-[max(1.5rem,env(safe-area-inset-top))] ${
          verified || needsPin ? "bg-[#40233D]" : "bg-[#FF5146]"
        }`}
      >
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#FBE9CF]">
            <ShieldCheck size={19} />
            <span className="text-sm font-semibold tracking-wide">
              VeriMark
            </span>
          </div>

          <Link
            href="/scan"
            aria-label="Close result"
            onClick={() =>
              sessionStorage.removeItem("verimark_pending_qr")
            }
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <X size={18} />
          </Link>
        </header>

        <div className="mt-12 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
              Scan result
            </p>

            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
              {heading}
            </h1>

            <p className="mt-3 max-w-[19rem] text-sm leading-6 text-white/85">
              {description}
            </p>
          </div>

          <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full bg-[#FBE9CF] text-[#40233D] ring-4 ring-white/20">
            {status === "loading" ? (
              <LoaderCircle size={36} className="animate-spin" />
            ) : verified ? (
              <Check size={38} strokeWidth={3} />
            ) : needsPin ? (
              <LockKeyhole size={34} />
            ) : (
              <AlertTriangle size={36} strokeWidth={2.5} />
            )}
          </div>
        </div>

        <div className="mt-9 flex items-center gap-2 border-t border-white/20 pt-4">
          <span
            className={`h-2 w-2 rounded-full ${
              verified
                ? "bg-green-300"
                : needsPin
                  ? "bg-[#FBE9CF]"
                  : "bg-white"
            }`}
          />

          <p className="text-xs font-medium text-white/80">
            {verified
              ? "QR code and PIN verified"
              : needsPin
                ? "QR code matched — PIN required"
                : status === "loading"
                  ? "Checking QR code"
                  : "Verification unsuccessful"}
          </p>
        </div>
      </section>

      {needsPin && (
        <section className="px-5 pt-7">
          <form
            onSubmit={handlePinSubmit}
            className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5"
          >
            <div className="flex items-center gap-2">
              <LockKeyhole size={19} className="text-[#40233D]" />
              <h2 className="text-sm font-bold text-[#40233D]">
                Enter product PIN
              </h2>
            </div>

            <p className="mt-2 text-sm leading-6 text-[#806D7A]">
              Find the six-digit PIN on the product label and enter it below.
            </p>

            <label
              htmlFor="product-pin"
              className="mt-5 block text-xs font-bold uppercase tracking-wider text-[#806D7A]"
            >
              Six-digit PIN
            </label>

            <input
              id="product-pin"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={pin}
              onChange={(event) =>
                setPin(
                  event.target.value.replace(/\D/g, "").slice(0, 6),
                )
              }
              placeholder="000000"
              disabled={submitting}
              className="mt-2 h-14 w-full rounded-xl border border-[#E9D7C2] bg-white px-4 text-center text-2xl font-bold tracking-[0.5em] text-[#40233D] outline-none transition focus:border-[#40233D] focus:ring-2 focus:ring-[#40233D]/10 disabled:opacity-50"
              required
            />

            {message && (
              <p className="mt-3 text-sm leading-5 text-[#D9443B]">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={pin.length !== 6 || submitting}
              className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#40233D] text-sm font-bold text-[#FBE9CF] transition hover:bg-[#56334F] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Verifying PIN...
                </>
              ) : (
                "Verify product"
              )}
            </button>
          </form>
        </section>
      )}

      {record && (
        <>
          <section className="px-5 pt-7">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#806D7A]">
                Product information
              </h2>

              {verified && (
                <span className="rounded-full bg-[#40233D] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FBE9CF]">
                  Verified
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F5EBDD]">
                {record.image ? (
                  <Image
                    src={record.image}
                    alt={record.product}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center px-2 text-center text-[11px] text-[#9B8792]">
                    No image
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-lg font-semibold leading-tight text-[#40233D]">
                  {record.name}
                </h3>

                <p className="mt-1 text-sm leading-5 text-[#806D7A]">
                  {record.product}
                </p>
              </div>
            </div>
          </section>

          <section className="px-5 pt-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#806D7A]">
              Product details
            </h2>

            <dl className="mt-4 divide-y divide-[#E9D7C2] rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] px-4">
              <Row label="Serial number" value={record.serialNo} />
              <Row label="Manufactured" value={formatDate(record.mfgDate)} />
              <Row label="Expires" value={formatDate(record.expDate)} />
              <Row
                label="Scanned on"
                value={new Date().toLocaleDateString("en-GB")}
              />
            </dl>
          </section>
        </>
      )}

      {unsuccessful && (
        <section className="mx-5 mt-7 rounded-2xl border border-[#F3B8AE] bg-[#FFF0EC] p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-[#D9443B]" />
            <h3 className="text-sm font-bold text-[#40233D]">
              Before you buy or use it
            </h3>
          </div>

          <ul className="mt-4 space-y-3 text-sm leading-6 text-[#725B63]">
            <li className="flex gap-2">
              <span className="font-bold text-[#FF5146]">01.</span>
              Check that the QR code was scanned correctly.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-[#FF5146]">02.</span>
              Ask the seller where they sourced the product.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-[#FF5146]">03.</span>
              Contact the manufacturer if the product details are recognised.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-[#FF5146]">04.</span>
              If the packaging looks tampered with, do not use the product.
            </li>
          </ul>
        </section>
      )}

      <div className="px-5 pt-8">
        <Link
          href="/scan"
          onClick={() =>
            sessionStorage.removeItem("verimark_pending_qr")
          }
          className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#40233D] text-sm font-bold text-[#FBE9CF] transition hover:bg-[#56334F] active:scale-[0.98]"
        >
          <ScanLine size={19} />
          Scan another product
        </Link>

        <p className="mt-4 text-center text-xs leading-5 text-[#806D7A]">
          Thank you for choosing to verify before you buy.
        </p>
      </div>

      <BottomNav />
    </main>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-5 py-4">
      <dt className="shrink-0 text-sm text-[#806D7A]">{label}</dt>
      <dd className="break-all text-right text-sm font-semibold tabular-nums text-[#40233D]">
        {value}
      </dd>
    </div>
  );
}