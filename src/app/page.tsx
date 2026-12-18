
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  ScanLine,
  Building2,
  Store,
  Fingerprint,
  CheckCircle2,
  QrCode,
  LockKeyhole,
  MoveUpRight,
} from "lucide-react";
import CurrentYear from "@/components/currrent-year";
export const instant = false;

const plum = "#40233D";
const cream = "#FBE9CF";
const coral = "#FF5146";

export default async function LandingPage() {
  // Check whether the visitor is already signed in.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Send signed-in users to the correct workspace.
  if (session) {
    redirect("/post-auth");
  }

  // Only signed-out desktop visitors see the landing page.
  return (
    <main
      className="min-h-screen overflow-x-hidden"
      style={{
        backgroundColor: cream,
        color: plum,
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      {/* NAVIGATION */}
      <header className="border-b border-[#40233D]/15">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{ backgroundColor: plum }}
            >
              <ShieldCheck color={cream} size={23} />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              VeriMark<span style={{ color: coral }}>.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm font-medium md:flex">
            <a href="#how-it-works" className="transition hover:opacity-60">
              How it works
            </a>
            <a href="#consumers" className="transition hover:opacity-60">
              Consumers
            </a>
            <a href="#companies" className="transition hover:opacity-60">
              Companies
            </a>
            <a href="#retailers" className="transition hover:opacity-60">
              Retailers
            </a>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/sign-in"
              className="hidden text-sm font-semibold sm:block"
            >
              Sign in
            </Link>
            <Link
              href="/company/apply"
              className="inline-flex items-center rounded-lg px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: coral }}
            >
              Get started <ArrowRight className="ml-2" size={15} />
            </Link>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-20">
        <div>
          <div
            className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium"
            style={{ borderColor: plum + "35" }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: coral }}
            />
            Check if a product is real
          </div>

          <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Know what's real.
            <br />
            <span style={{ color: coral }}>Shop with confidence.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 opacity-75">
            VeriMark helps you check if a product is real.
            Simply scan its QR code and follow the steps
            to see if it is genuine.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#consumers"
              className="inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: coral }}
            >
              Learn how it works
              <ArrowRight className="ml-2" size={17} />
            </Link>

            <Link
              href="#how-it-works"
              className="inline-flex items-center rounded-lg border px-6 py-3 text-sm font-semibold transition hover:bg-[#40233D]/5"
              style={{ borderColor: plum }}
            >
              Discover VeriMark
            </Link>
          </div>
        </div>

        {/* HERO VISUAL */}
        <div className="mx-auto w-full max-w-md">
          <div
            className="rounded-2xl p-6 shadow-lg sm:p-8"
            style={{ backgroundColor: plum }}
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-white">
                VeriMark
              </span>
              <ShieldCheck color={coral} size={25} />
            </div>

            <div
              className="my-7 rounded-xl p-6 text-center"
              style={{ backgroundColor: cream }}
            >
              <div
                className="mx-auto flex aspect-square w-full max-w-48 items-center justify-center rounded-xl border-2"
                style={{ borderColor: plum }}
              >
                <QrCode size={130} strokeWidth={1.5} color={plum} />
              </div>

              <p className="mt-5 text-base font-bold">
                Scan to check your product
              </p>
              <p className="mt-2 text-sm opacity-65">
                A simple way to check if it is real.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-white/60">
                  PRODUCT VERIFICATION
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  Check before you trust.
                </p>
              </div>
              <div
                className="rounded-lg p-3"
                style={{ backgroundColor: coral }}
              >
                <Fingerprint color="white" size={23} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THREE SIMPLE STEPS */}
      <section
        className="px-5 py-12 sm:px-8 lg:px-12"
        style={{ backgroundColor: plum, color: cream }}
      >
        <div className="mx-auto grid max-w-7xl gap-9 md:grid-cols-3">
          {[
            {
              icon: <ScanLine size={26} />,
              title: "Scan",
              description: "Scan the QR code on the product.",
            },
            {
              icon: <LockKeyhole size={26} />,
              title: "Verify",
              description: "Enter the PIN when asked.",
            },
            {
              icon: <CheckCircle2 size={26} />,
              title: "See the result",
              description: "Find out if the product is genuine.",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div style={{ color: coral }}>{item.icon}</div>
              <div>
                <h3 className="text-base font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold" style={{ color: coral }}>
            HOW IT WORKS
          </p>

          <div className="mt-3 grid gap-5 md:grid-cols-2 md:items-end">
            <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
              Checking a product is easy.
            </h2>

            <p className="max-w-lg text-base leading-7 opacity-70 md:justify-self-end">
              You don't need special tools. All you need is
              your phone and the VeriMark QR code on the product.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Find the QR code",
                description:
                  "Look for the VeriMark QR code on the product.",
              },
              {
                number: "02",
                title: "Scan and enter your PIN",
                description:
                  "Scan the code with your phone and enter the PIN when asked.",
              },
              {
                number: "03",
                title: "Check the result",
                description:
                  "See the result and know whether the product passed verification.",
              },
            ].map((item) => (
              <div
                key={item.number}
                className="rounded-xl border p-6 sm:p-8"
                style={{ borderColor: plum + "25" }}
              >
                <span className="text-sm font-bold" style={{ color: coral }}>
                  {item.number}
                </span>
                <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                <p className="mt-3 text-base leading-7 opacity-70">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONSUMERS */}
      <section
        id="consumers"
        className="px-5 py-16 sm:px-8 lg:px-12 lg:py-20"
        style={{ backgroundColor: "#F5DFC3" }}
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-sm font-bold" style={{ color: coral }}>
              FOR CONSUMERS
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              Know what you are buying.
            </h2>

            <p className="mt-5 max-w-lg text-base leading-7 opacity-70">
              Some products are fake. VeriMark helps you check
              a product before you use it. Scan its QR code,
              enter the PIN and view the result.
            </p>

            <a
              href="#how-it-works"
              className="mt-7 inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: coral }}
            >
              How verification works
              <ArrowRight className="ml-2" size={17} />
            </a>
          </div>

          <div
            className="flex min-h-[280px] items-center justify-center rounded-2xl p-8"
            style={{ backgroundColor: plum }}
          >
            <div className="text-center">
              <ScanLine size={85} color={coral} strokeWidth={1.3} />
              <p className="mt-5 text-xl font-bold text-white">
                Scan. Verify. Trust.
              </p>
              <p className="mt-2 text-sm text-white/70">
                Check your products with VeriMark.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COMPANIES */}
      <section id="companies" className="px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-sm font-bold" style={{ color: coral }}>
              FOR COMPANIES
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              Protect your products and your brand.
            </h2>

            <p className="mt-5 text-base leading-7 opacity-70">
              VeriMark helps approved companies create product
              QR codes, manage product batches and let customers
              check their products.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-2">
            <div
              className="rounded-xl p-7 sm:p-9"
              style={{ backgroundColor: plum, color: cream }}
            >
              <Building2 color={coral} size={34} />

              <h3 className="mt-5 text-xl font-bold">
                Register your company
              </h3>

              <p className="mt-3 text-base leading-7 text-white/70">
                Apply to join VeriMark and protect your products.
              </p>

              <Link
                href="/company/apply"
                className="mt-7 inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white"
                style={{ backgroundColor: coral }}
              >
                Apply now <ArrowRight size={16} />
              </Link>
            </div>

            <div
              className="rounded-xl border p-7 sm:p-9"
              style={{ borderColor: plum + "30" }}
            >
              <Fingerprint color={coral} size={34} />

              <h3 className="mt-5 text-xl font-bold">
                Manage your products
              </h3>

              <p className="mt-3 text-base leading-7 opacity-70">
                Sign in to manage your products, batches, QR codes
                and team members.
              </p>

              <Link
                href="/sign-in"
                className="mt-7 inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white"
                style={{ backgroundColor: coral }}
              >
                Company sign in <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* RETAILERS */}
      <section
        id="retailers"
        className="px-5 py-16 sm:px-8 lg:px-12 lg:py-20"
        style={{ backgroundColor: plum, color: cream }}
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-sm font-bold" style={{ color: coral }}>
              FOR RETAILERS
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              Sell products with confidence.
            </h2>

            <p className="mt-5 text-base leading-7 text-white/70">
              Join VeriMark as a retailer. Use our retail tools
              to manage sales and support product verification.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/retail/register"
                className="inline-flex items-center rounded-lg px-5 py-3 text-sm font-semibold text-white"
                style={{ backgroundColor: coral }}
              >
                Register as a retailer
                <ArrowRight className="ml-2" size={16} />
              </Link>

              <Link
                href="/retail/pos"
                className="inline-flex items-center rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
              >
                Retailer POS
                <MoveUpRight className="ml-2" size={16} />
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              className="w-full max-w-sm rounded-2xl p-8 text-center"
              style={{ backgroundColor: cream, color: plum }}
            >
              <Store size={55} className="mx-auto" color={coral} />

              <h3 className="mt-5 text-xl font-bold">
                Welcome to VeriMark
              </h3>

              <p className="mt-3 text-base leading-7 opacity-70">
                Better product checks. Better customer trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 py-16 text-center sm:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-bold" style={{ color: coral }}>
            JOIN VERIMARK
          </p>

          <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
            Help make fake products easier to spot.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-base leading-7 opacity-70">
            VeriMark helps people, companies and retailers
            check products and build trust.
          </p>

          <Link
            href="/company/apply"
            className="mt-8 inline-flex items-center rounded-lg px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: coral }}
          >
            Join VeriMark <ArrowRight className="ml-2" size={17} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="px-5 py-10 sm:px-8 lg:px-12"
        style={{ backgroundColor: plum, color: cream }}
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-9 md:flex-row">
            <div className="max-w-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck color={coral} size={27} />
                <span className="text-2xl font-bold">VeriMark.</span>
              </div>

              <p className="mt-4 text-sm leading-6 text-white/65">
                VeriMark helps people check if products are real.
                We help companies and retailers build trust too.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-10 text-sm">
              <div>
                <h4 className="mb-4 font-bold">Explore</h4>
                <div className="flex flex-col gap-3 text-white/65">
                  <a href="#how-it-works">How it works</a>
                  <a href="#consumers">Consumers</a>
                  <a href="#companies">Companies</a>
                  <a href="#retailers">Retailers</a>
                </div>
              </div>

              <div>
                <h4 className="mb-4 font-bold">Access</h4>
                <div className="flex flex-col gap-3 text-white/65">
                  <Link href="/sign-in">Sign in</Link>
                  <Link href="/company/apply">Company application</Link>
                  <Link href="/retail/register">Retailer registration</Link>
                  <Link href="/admin/sign-in">
                    Platform administration
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-9 border-t border-white/15 pt-6 text-xs text-white/50">
            © <CurrentYear /> VeriMark. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}
