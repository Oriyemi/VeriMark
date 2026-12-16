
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

const plum = "#40233D";
const cream = "#FBE9CF";
const coral = "#FF5146";

export default function LandingPage() {
  return (
    <main
      className="min-h-screen overflow-hidden"
      style={{
        backgroundColor: cream,
        color: plum,
        fontFamily: "Helvetica, Arial, sans-serif",
      }}
    >
      {/* NAVIGATION */}
      <header className="relative z-20 border-b border-[#40233D]/15">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 lg:px-16">
          <Link href="/" className="flex items-center gap-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: plum }}
            >
              <ShieldCheck color={cream} size={25} />
            </div>
            <span
              className="text-2xl font-bold tracking-tight"
              style={{ color: plum }}
            >
              VeriMark<span style={{ color: coral }}>.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-sm font-medium md:flex">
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
              className="rounded-full px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:opacity-90"
              style={{ backgroundColor: coral }}
            >
              Get started <ArrowRight className="ml-1 inline" size={15} />
            </Link>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-16 lg:py-28">
        <div className="relative z-10">
          <div
            className="mb-7 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.15em]"
            style={{ borderColor: plum + "35" }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: coral }}
            />
            Product authenticity, reimagined
          </div>

          <h1
            className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-[76px]"
            style={{
              color: plum,
              fontFamily: "var(--font-apoc, Georgia, serif)",
            }}
          >
            Know what's real.
            <br />
            <span style={{ color: coral }}>Trust every</span>
            <br />
            purchase.
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 opacity-75 md:text-lg">
            Counterfeit products shouldn't be a guessing game.
            VeriMark helps consumers, businesses and retailers
            verify product authenticity with confidence.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
  href="#consumers"
  className="inline-flex items-center rounded-full px-7 py-4 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1"
  style={{ backgroundColor: coral }}
>
  Learn how to verify
  <ArrowRight className="ml-2" size={17} />
</Link>

            <Link
              href="#how-it-works"
              className="rounded-full border px-7 py-4 text-sm font-bold transition hover:bg-[#40233D]/5"
              style={{ borderColor: plum }}
            >
              Discover VeriMark
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold"
                  style={{
                    backgroundColor: item === 2 ? coral : plum,
                    borderColor: cream,
                    color: cream,
                  }}
                >
                  {item === 1 ? "V" : item === 2 ? "✓" : "M"}
                </div>
              ))}
            </div>
            <p className="text-xs font-medium opacity-65">
              Built for trust, transparency and authenticity.
            </p>
          </div>
        </div>

        {/* HERO VISUAL */}
        <div className="relative mx-auto w-full max-w-[550px]">
          <div
            className="absolute -right-10 -top-10 h-64 w-64 rounded-full opacity-30 blur-3xl"
            style={{ backgroundColor: coral }}
          />

          <div
            className="relative rounded-[35px] p-6 shadow-2xl md:p-10"
            style={{ backgroundColor: plum }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">
                VeriMark Identity
              </span>
              <ShieldCheck color={coral} size={25} />
            </div>

            <div
              className="my-10 rounded-3xl p-7 text-center"
              style={{ backgroundColor: cream }}
            >
              <div
                className="mx-auto flex h-48 w-48 items-center justify-center rounded-2xl border-4"
                style={{ borderColor: plum }}
              >
                <QrCode size={145} strokeWidth={1.5} color={plum} />
              </div>
              <p className="mt-5 text-sm font-bold" style={{ color: plum }}>
                Every product has a story.
              </p>
              <p className="mt-1 text-xs opacity-65" style={{ color: plum }}>
                Make sure yours is authentic.
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-white/50">VERIFICATION SYSTEM</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  Authenticity you can trust.
                </p>
              </div>
              <div
                className="rounded-full p-3"
                style={{ backgroundColor: coral }}
              >
                <Fingerprint color="white" size={23} />
              </div>
            </div>
          </div>

          <div
            className="absolute -bottom-6 -left-6 hidden rounded-2xl p-4 shadow-xl sm:block"
            style={{ backgroundColor: cream }}
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 color={coral} size={25} />
              <div>
                <p className="text-xs font-bold">Secure verification</p>
                <p className="text-[10px] opacity-60">
                  A smarter way to verify.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION STRIP */}
      <section
        className="px-6 py-12 lg:px-16"
        style={{ backgroundColor: plum, color: cream }}
      >
        <div className="mx-auto grid max-w-[1280px] gap-8 md:grid-cols-3">
          {[
            {
              icon: <ScanLine size={27} />,
              title: "Scan",
              description: "Scan a product's unique QR code.",
            },
            {
              icon: <LockKeyhole size={27} />,
              title: "Authenticate",
              description: "Confirm the product's identity securely.",
            },
            {
              icon: <CheckCircle2 size={27} />,
              title: "Trust",
              description: "Make informed purchasing decisions.",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div style={{ color: coral }}>{item.icon}</div>
              <div>
                <h3 className="font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-6 py-24 lg:px-16">
        <div className="mx-auto max-w-[1280px]">
          <p
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: coral }}
          >
            Simple. Secure. Reliable.
          </p>

          <div className="mt-4 grid gap-6 md:grid-cols-2 md:items-end">
            <h2
              className="text-4xl font-bold leading-tight md:text-5xl"
              style={{ fontFamily: "var(--font-apoc, Georgia, serif)" }}
            >
              Authenticity shouldn't be complicated.
            </h2>
            <p className="max-w-md text-sm leading-7 opacity-70 md:justify-self-end">
              VeriMark connects products to their verified identities,
              helping people make better decisions at every stage
              of the buying journey.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Find the QR code",
                description:
                  "Locate the unique VeriMark QR code attached to the product.",
              },
              {
                number: "02",
                title: "Scan and verify",
                description:
                  "Use your phone to scan and follow the verification instructions.",
              },
              {
                number: "03",
                title: "Know the result",
                description:
                  "View the product's verification result before making a decision.",
              },
            ].map((item) => (
              <div
                key={item.number}
                className="rounded-3xl border p-8 transition hover:-translate-y-1 hover:shadow-lg"
                style={{ borderColor: plum + "25" }}
              >
                <span
                  className="text-sm font-bold"
                  style={{ color: coral }}
                >
                  {item.number}
                </span>
                <h3 className="mt-7 text-xl font-bold">{item.title}</h3>
                <p className="mt-4 text-sm leading-7 opacity-65">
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
        className="px-6 py-20 lg:px-16"
        style={{ backgroundColor: "#F5DFC3" }}
      >
        <div className="mx-auto grid max-w-[1280px] items-center gap-12 md:grid-cols-2">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[0.2em]"
              style={{ color: coral }}
            >
              For consumers
            </p>
            <h2
              className="mt-5 text-4xl font-bold leading-tight md:text-5xl"
              style={{ fontFamily: "var(--font-apoc, Georgia, serif)" }}
            >
              Shop with confidence. Every time.
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-8 opacity-70">
              Don't leave product authenticity to chance.
              Verify products using their unique VeriMark
              identity and make more confident decisions.
            </p>
            <a
  href="#how-it-works"
  className="mt-8 inline-flex items-center rounded-full px-7 py-4 text-sm font-bold text-white transition hover:-translate-y-1"
  style={{ backgroundColor: coral }}
>
  How verification works <ArrowRight className="ml-2" size={17} />
</a>
          </div>

          <div
            className="flex min-h-[300px] items-center justify-center rounded-[35px] p-10"
            style={{ backgroundColor: plum }}
          >
            <div className="text-center">
              <ScanLine size={100} color={coral} strokeWidth={1.2} />
              <p className="mt-6 text-xl font-bold text-white">
                Your product. Your confidence.
              </p>
              <p className="mt-2 text-sm text-white/60">
                Verification at your fingertips.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COMPANIES */}
      <section id="companies" className="px-6 py-24 lg:px-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="max-w-2xl">
            <p
              className="text-xs font-bold uppercase tracking-[0.2em]"
              style={{ color: coral }}
            >
              For businesses
            </p>
            <h2
              className="mt-5 text-4xl font-bold md:text-5xl"
              style={{ fontFamily: "var(--font-apoc, Georgia, serif)" }}
            >
              Protect your brand. Build lasting trust.
            </h2>
            <p className="mt-5 text-sm leading-8 opacity-70">
              VeriMark gives approved companies tools to manage
              product batches, generate unique product identities
              and help customers verify their products.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div
              className="rounded-3xl p-8 md:p-10"
              style={{ backgroundColor: plum, color: cream }}
            >
              <Building2 color={coral} size={38} />
              <h3 className="mt-7 text-2xl font-bold">
                Register your company
              </h3>
              <p className="mt-4 text-sm leading-7 text-white/65">
                Apply to join VeriMark and bring your products
                into a trusted verification ecosystem.
              </p>
              <Link
                href="/company/apply"
                className="mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
                style={{ backgroundColor: coral }}
              >
                Apply now <ArrowRight size={16} />
              </Link>
            </div>

            <div
              className="rounded-3xl border p-8 md:p-10"
              style={{ borderColor: plum + "30" }}
            >
              <Fingerprint color={coral} size={38} />
              <h3 className="mt-7 text-2xl font-bold">
                Manage your products
              </h3>
              <p className="mt-4 text-sm leading-7 opacity-65">
                Access your company dashboard to manage batches,
                product identities, QR codes and your team.
              </p>
              <Link
                href="/sign-in"
                className="mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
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
        className="px-6 py-20 lg:px-16"
        style={{ backgroundColor: plum, color: cream }}
      >
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 md:grid-cols-2">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[0.2em]"
              style={{ color: coral }}
            >
              For retailers
            </p>
            <h2
              className="mt-5 text-4xl font-bold md:text-5xl"
              style={{ fontFamily: "var(--font-apoc, Georgia, serif)" }}
            >
              Bring product confidence to your store.
            </h2>
            <p className="mt-5 text-sm leading-8 text-white/65">
              Join the VeriMark retail network and use dedicated
              retail tools to support product authenticity
              verification.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/retail/register"
                className="rounded-full px-6 py-4 text-sm font-bold text-white"
                style={{ backgroundColor: coral }}
              >
                Register as a retailer <ArrowRight className="ml-2 inline" size={16} />
              </Link>
              <Link
                href="/retail/pos"
                className="rounded-full border border-white/30 px-6 py-4 text-sm font-bold transition hover:bg-white/10"
              >
                Retailer POS <MoveUpRight className="ml-2 inline" size={16} />
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              className="w-full max-w-sm rounded-[30px] p-10 text-center"
              style={{ backgroundColor: cream, color: plum }}
            >
              <Store size={65} className="mx-auto" color={coral} />
              <h3 className="mt-6 text-2xl font-bold">
                Retail with confidence.
              </h3>
              <p className="mt-3 text-sm leading-7 opacity-65">
                Better product visibility. Better customer trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 py-24 text-center lg:px-16">
        <div className="mx-auto max-w-3xl">
          <p
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: coral }}
          >
            The future of product trust
          </p>
          <h2
            className="mt-5 text-4xl font-bold leading-tight md:text-6xl"
            style={{ fontFamily: "var(--font-apoc, Georgia, serif)" }}
          >
            Make authenticity the standard.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-8 opacity-70">
            Whether you're a consumer, manufacturer or retailer,
            VeriMark helps make product authenticity easier to verify.
          </p>
          <Link
            href="/company/apply"
            className="mt-9 inline-flex items-center rounded-full px-8 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1"
            style={{ backgroundColor: coral }}
          >
            Join VeriMark <ArrowRight className="ml-2" size={17} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="px-6 py-12 lg:px-16"
        style={{ backgroundColor: plum, color: cream }}
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="max-w-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck color={coral} size={28} />
                <span className="text-2xl font-bold">VeriMark.</span>
              </div>
              <p className="mt-5 text-sm leading-7 text-white/55">
                Helping consumers and businesses build a world
                where product authenticity can be trusted.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-12 text-sm">
              <div>
                <h4 className="mb-5 font-bold">Explore</h4>
                <div className="flex flex-col gap-4 text-white/60">
                  <a href="#how-it-works">How it works</a>
                  <a href="#consumers">Consumers</a>
                  <a href="#companies">Companies</a>
                  <a href="#retailers">Retailers</a>
                </div>
              </div>

              <div>
                <h4 className="mb-5 font-bold">Access</h4>
                <div className="flex flex-col gap-4 text-white/60">
                  <Link href="/sign-in">Sign in</Link>
                  <Link href="/company/apply">Company application</Link>
                  <Link href="/retail/register">Retailer registration</Link>
                  <Link href="/admin/sign-in">Platform administration ↗</Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/15 pt-7 text-xs text-white/40 sm:flex-row">
            <p>
  © <CurrentYear /> VeriMark. All rights reserved.
</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
