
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

function isVerificationStatus(
  value: unknown,
): value is VerificationStatus {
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
          result.error ??
            "Unable to verify the PIN. Please try again.",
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
        setMessage(
          "Incorrect PIN. Please check the code and try again.",
        );
      } else if (nextStatus === "suspicious") {
        setPin("");
        setMessage(
          "Too many incorrect attempts. Verification has been temporarily restricted.",
        );
      } else if (nextStatus === "revoked") {
        setMessage(
          "This product is no longer valid for verification.",
        );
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
    <main className="relative mx-auto min-h-dvh w-full max-w-xl overflow-x-clip bg-[#FBE9CF] pb-32 font-[Helvetica,Arial,sans-serif] text-[#40233D]">

      {/* RESULT HEADER */}
      <section
        className={`relative overflow-hidden px-5 pb-9 pt-[max(1.5rem,env(safe-area-inset-top))] ${
          verified || needsPin
            ? "bg-[#40233D]"
            : "bg-[#FF5146]"
        }`}
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 text-[#FBE9CF]">
            <ShieldCheck size={19} className="shrink-0" />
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
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <X size={18} />
          </Link>
        </header>

        <div className="mt-10 flex min-w-0 items-center justify-between gap-3 sm:mt-12 sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
              Scan result
            </p>

            <h1 className="mt-3 break-words text-[clamp(1.65rem,7vw,2.25rem)] font-semibold leading-tight tracking-tight text-white">
              {heading}
            </h1>

            <p className="mt-3 max-w-[19rem] text-sm leading-6 text-white/85">
              {description}
            </p>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FBE9CF] text-[#40233D] ring-4 ring-white/20 sm:h-[76px] sm:w-[76px]">
            {status === "loading" ? (
              <LoaderCircle
                size={30}
                className="animate-spin sm:h-9 sm:w-9"
              />
            ) : verified ? (
              <Check size={32} strokeWidth={3} className="sm:h-10 sm:w-10" />
            ) : needsPin ? (
              <LockKeyhole size={28} className="sm:h-[34px] sm:w-[34px]" />
            ) : (
              <AlertTriangle
                size={30}
                strokeWidth={2.5}
                className="sm:h-9 sm:w-9"
              />
            )}
          </div>
        </div>

        <div className="mt-8 flex min-w-0 items-center gap-2 border-t border-white/20 pt-4 sm:mt-9">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              verified
                ? "bg-green-300"
                : needsPin
                  ? "bg-[#FBE9CF]"
                  : "bg-white"
            }`}
          />

          <p className="min-w-0 text-xs font-medium leading-5 text-white/80">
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

      {/* PIN VERIFICATION */}
      {needsPin && (
        <section className="px-4 pt-7 sm:px-5">
          <form
            onSubmit={handlePinSubmit}
            className="min-w-0 rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-4 sm:p-5"
          >
            <div className="flex items-center gap-2">
              <LockKeyhole
                size={19}
                className="shrink-0 text-[#40233D]"
              />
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
              className="mt-2 h-14 w-full min-w-0 rounded-xl border border-[#E9D7C2] bg-white px-3 text-center text-2xl font-bold tracking-[0.5em] text-[#40233D] outline-none transition focus:border-[#40233D] focus:ring-2 focus:ring-[#40233D]/10 disabled:opacity-50"
              required
            />

            {message && (
              <p
                role="alert"
                className="mt-3 break-words text-sm leading-5 text-[#D9443B]"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={pin.length !== 6 || submitting}
              className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#40233D] px-3 text-sm font-bold text-[#FBE9CF] transition hover:bg-[#56334F] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="shrink-0 animate-spin"
                  />
                  Verifying PIN...
                </>
              ) : (
                "Verify product"
              )}
            </button>
          </form>
        </section>
      )}

      {/* PRODUCT INFORMATION */}
      {record && (
        <>
          <section className="px-4 pt-7 sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#806D7A]">
                Product information
              </h2>

              {verified && (
                <span className="shrink-0 rounded-full bg-[#40233D] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FBE9CF]">
                  Verified
                </span>
              )}
            </div>

            <div className="mt-4 flex min-w-0 items-center gap-3 rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-3 sm:gap-4 sm:p-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F5EBDD] sm:h-20 sm:w-20">
                {record.image ? (
                  <Image
                    src={record.image}
                    alt={record.product}
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center px-2 text-center text-[11px] text-[#9B8792]">
                    No image
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="break-words text-base font-semibold leading-tight text-[#40233D] sm:text-lg">
                  {record.name}
                </h3>

                <p className="mt-1 break-words text-sm leading-5 text-[#806D7A]">
                  {record.product}
                </p>
              </div>
            </div>
          </section>

          {/* PRODUCT DETAILS */}
          <section className="px-4 pt-8 sm:px-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#806D7A]">
              Product details
            </h2>

            <dl className="mt-4 divide-y divide-[#E9D7C2] rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] px-3 sm:px-4">
              <Row
                label="Serial number"
                value={record.serialNo}
              />
              <Row
                label="Manufactured"
                value={formatDate(record.mfgDate)}
              />
              <Row
                label="Expires"
                value={formatDate(record.expDate)}
              />
              <Row
                label="Scanned on"
                value={new Date().toLocaleDateString("en-GB")}
              />
            </dl>
          </section>
        </>
      )}

      {/* UNSUCCESSFUL VERIFICATION */}
      {unsuccessful && (
        <section className="mx-4 mt-7 rounded-2xl border border-[#F3B8AE] bg-[#FFF0EC] p-4 sm:mx-5 sm:p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle
              size={18}
              className="shrink-0 text-[#D9443B]"
            />
            <h3 className="text-sm font-bold text-[#40233D]">
              Before you buy or use it
            </h3>
          </div>

          <ul className="mt-4 space-y-3 text-sm leading-6 text-[#725B63]">
            <li className="flex gap-2">
              <span className="shrink-0 font-bold text-[#FF5146]">
                01.
              </span>
              <span>Check that the QR code was scanned correctly.</span>
            </li>

            <li className="flex gap-2">
              <span className="shrink-0 font-bold text-[#FF5146]">
                02.
              </span>
              <span>
                Ask the seller where they sourced the product.
              </span>
            </li>

            <li className="flex gap-2">
              <span className="shrink-0 font-bold text-[#FF5146]">
                03.
              </span>
              <span>
                Contact the manufacturer if the product details are recognised.
              </span>
            </li>

            <li className="flex gap-2">
              <span className="shrink-0 font-bold text-[#FF5146]">
                04.
              </span>
              <span>
                If the packaging looks tampered with, do not use the product.
              </span>
            </li>
          </ul>
        </section>
      )}

      {/* SCAN AGAIN */}
      <div className="px-4 pt-8 sm:px-5">
        <Link
          href="/scan"
          onClick={() =>
            sessionStorage.removeItem("verimark_pending_qr")
          }
          className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#40233D] px-4 py-3 text-center text-sm font-bold text-[#FBE9CF] transition hover:bg-[#56334F] active:scale-[0.98]"
        >
          <ScanLine size={19} className="shrink-0" />
          Scan another product
        </Link>

        <p className="mt-4 px-2 text-center text-xs leading-5 text-[#806D7A]">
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
    <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-3 py-4">
      <dt className="min-w-0 text-sm leading-5 text-[#806D7A]">
        {label}
      </dt>

      <dd className="min-w-0 break-all text-right text-sm font-semibold leading-5 tabular-nums text-[#40233D]">
        {value}
      </dd>
    </div>
  );
}
