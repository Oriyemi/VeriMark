
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  ScanLine,
  Fingerprint,
  QrCode,
  Building2,
  Store,
  CheckCircle2,
  LockKeyhole,
  SearchCheck,
  PackageCheck,
  CircleHelp,
} from "lucide-react";

import { auth } from "@/lib/auth";
import CurrentYear from "@/components/currrent-year";

export const instant = false;

const steps = [
  {
    number: "01",
    title: "Scan the product",
    description:
      "Find the VeriMark QR code on the product and scan it with your phone.",
    icon: ScanLine,
  },
  {
    number: "02",
    title: "Verify its identity",
    description:
      "Complete the verification process using the product's unique details.",
    icon: Fingerprint,
  },
  {
    number: "03",
    title: "View your result",
    description:
      "See the verification result and understand the product's status.",
    icon: SearchCheck,
  },
];

const features = [
  {
    title: "Unique product identity",
    description:
      "Every product unit can have its own QR code and verification credentials.",
    icon: Fingerprint,
  },
  {
    title: "Simple verification",
    description:
      "Consumers can scan a product and follow a straightforward verification process.",
    icon: ScanLine,
  },
  {
    title: "Product management",
    description:
      "Approved companies can organise product batches and manage their products.",
    icon: PackageCheck,
  },
  {
    title: "Verification security",
    description:
      "Individual verification details help distinguish genuine product records from copied labels.",
    icon: LockKeyhole,
  },
];

const faqs = [
  {
    question: "What is VeriMark?",
    answer:
      "VeriMark is a product authenticity verification platform. It helps consumers check products and gives approved businesses tools to manage product verification credentials.",
  },
  {
    question: "How do I verify a product?",
    answer:
      "Use your mobile phone to scan the VeriMark QR code attached to the product. Follow the instructions on the verification page to complete the process.",
  },
  {
    question: "Do consumers need an account?",
    answer:
      "No. The public product verification experience is designed for consumers to use on their mobile devices without creating an account.",
  },
  {
    question: "How can my company use VeriMark?",
    answer:
      "Your company can submit an application for approval. Once approved, you can access the company workspace to manage batches and product verification credentials.",
  },
  {
    question: "Does every product have its own QR code?",
    answer:
      "VeriMark supports unique QR codes and verification credentials for individual product units, rather than relying on one shared code for an entire batch.",
  },
];

export default async function LandingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    redirect("/post-auth");
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-[#FFFCF7] text-[#40233D]">

      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-[#40233D]/10 bg-[#FFFCF7]/95 backdrop-blur-md">
        <nav className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between px-5 sm:px-8 lg:px-10">

          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#40233D] text-[#FBE9CF]">
              <ShieldCheck size={19} />
            </span>
            <span className="text-[19px] font-extrabold tracking-[-0.8px]">
              VeriMark<span className="text-[#FF5146]">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            <a href="#how-it-works" className="text-[12px] font-semibold text-[#40233D]/70 transition hover:text-[#FF5146]">
              How it works
            </a>
            <a href="#consumers" className="text-[12px] font-semibold text-[#40233D]/70 transition hover:text-[#FF5146]">
              Consumers
            </a>
            <a href="#companies" className="text-[12px] font-semibold text-[#40233D]/70 transition hover:text-[#FF5146]">
              Companies
            </a>
            <a href="#retailers" className="text-[12px] font-semibold text-[#40233D]/70 transition hover:text-[#FF5146]">
              Retailers
            </a>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/sign-in"
              className="hidden text-[12px] font-bold sm:block"
            >
              Sign in
            </Link>
            <Link
              href="/company/apply"
              className="inline-flex items-center gap-2 rounded-full bg-[#FF5146] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#40233D]"
            >
              Get started
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section className="bg-[#FBE9CF]">
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.85fr] lg:px-10 lg:py-24">

          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#40233D]/15 bg-white/40 px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
              <span className="text-[10px] font-bold tracking-[0.8px]">
                PRODUCT AUTHENTICITY PLATFORM
              </span>
            </div>

            <h1 className="max-w-[570px] text-[38px] font-extrabold leading-[1.12] tracking-[-1.9px] sm:text-[46px] lg:text-[52px]">
              Know what&apos;s real.
              <span className="block text-[#FF5146]">
                Verify with confidence.
              </span>
            </h1>

            <p className="mt-5 max-w-[440px] text-[14px] leading-7 text-[#40233D]/70 sm:text-[15px]">
              A simpler way to check product authenticity. Scan a VeriMark
              QR code, complete verification and make more informed
              purchasing decisions.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-full bg-[#40233D] px-5 py-3 text-[12px] font-bold text-[#FBE9CF] transition hover:bg-[#FF5146]"
              >
                See how it works
                <ArrowRight size={15} />
              </a>
              <Link
                href="/company/apply"
                className="inline-flex items-center gap-2 rounded-full border border-[#40233D]/20 px-5 py-3 text-[12px] font-bold transition hover:bg-white/50"
              >
                For businesses
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-[#40233D]/15 pt-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#FF5146]" />
                <span className="text-[11px] font-semibold">Easy to use</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#FF5146]" />
                <span className="text-[11px] font-semibold">Unique product identity</span>
              </div>
            </div>
          </div>

          {/* PRODUCT VISUAL */}
          <div className="mx-auto w-full max-w-[430px]">
            <div className="rounded-[24px] border border-[#40233D]/10 bg-[#FFFCF7] p-5 shadow-[0_18px_55px_rgba(64,35,61,0.10)] sm:p-7">

              <div className="flex items-center justify-between border-b border-[#40233D]/10 pb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#40233D]/45">
                    VeriMark
                  </p>
                  <h2 className="mt-1 text-[15px] font-bold tracking-tight">
                    Product verification
                  </h2>
                </div>
                <ShieldCheck size={22} />
              </div>

              <div className="flex flex-col items-center py-8">
                <div className="relative flex h-[190px] w-[190px] items-center justify-center rounded-[20px] bg-[#FBE9CF]/65">
                  <div className="absolute left-4 top-4 h-7 w-7 rounded-tl-lg border-l-[3px] border-t-[3px] border-[#FF5146]" />
                  <div className="absolute right-4 top-4 h-7 w-7 rounded-tr-lg border-r-[3px] border-t-[3px] border-[#FF5146]" />
                  <div className="absolute bottom-4 left-4 h-7 w-7 rounded-bl-lg border-b-[3px] border-l-[3px] border-[#FF5146]" />
                  <div className="absolute bottom-4 right-4 h-7 w-7 rounded-br-lg border-b-[3px] border-r-[3px] border-[#FF5146]" />
                  <QrCode size={132} strokeWidth={1.4} />
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-full bg-[#40233D] px-4 py-2.5 text-[10px] font-bold text-[#FBE9CF]">
                  <ScanLine size={14} />
                  Scan to verify
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-[#FBE9CF]/65 p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF5146]/10 text-[#FF5146]">
                  <Fingerprint size={19} />
                </div>
                <div>
                  <p className="text-[11px] font-bold">Unique product credentials</p>
                  <p className="mt-1 text-[10px] text-[#40233D]/55">
                    Individual product verification
                  </p>
                </div>
                <ShieldCheck size={18} className="ml-auto text-[#FF5146]" />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-[1240px] gap-7 md:grid-cols-[1fr_0.8fr] md:items-center">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-[#FF5146]">
              Why VeriMark
            </p>
            <h2 className="mt-3 max-w-[520px] text-[29px] font-extrabold leading-[1.2] tracking-[-1px] sm:text-[34px]">
              Trust should be part of every purchase.
            </h2>
          </div>

          <div>
            <p className="text-[13px] leading-7 text-[#40233D]/65 sm:text-[14px]">
              Counterfeit products create uncertainty for consumers and
              challenges for legitimate businesses. VeriMark helps make
              product authenticity easier to check through individual
              product verification.
            </p>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-20 bg-[#40233D] px-5 py-16 text-[#FBE9CF] sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-[1240px]">

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-[#FF8178]">
                How it works
              </p>
              <h2 className="mt-3 max-w-[550px] text-[29px] font-extrabold leading-[1.2] tracking-[-1px] sm:text-[36px]">
                Verification made simple.
              </h2>
            </div>
            <p className="max-w-[340px] text-[12px] leading-6 text-[#FBE9CF]/60">
              Three straightforward steps to help you check a product
              before you trust it.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="rounded-2xl border border-[#FBE9CF]/15 bg-white/[0.035] p-6 transition hover:bg-white/[0.07]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#FF8178]">
                      {step.number}
                    </span>
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-9 text-[17px] font-bold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[12px] leading-6 text-[#FBE9CF]/60">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section className="px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-[1240px]">

          <div className="max-w-[570px]">
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-[#FF5146]">
              The VeriMark platform
            </p>
            <h2 className="mt-3 text-[29px] font-extrabold leading-[1.2] tracking-[-1px] sm:text-[36px]">
              Built around product trust.
            </h2>
            <p className="mt-4 text-[13px] leading-7 text-[#40233D]/65">
              From individual product identities to business batch
              management, VeriMark brings product verification into
              one connected experience.
            </p>
          </div>

          <div className="mt-9 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div key={feature.title} className="border-t border-[#40233D]/15 pt-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBE9CF] text-[#40233D]">
                    <Icon size={18} />
                  </div>
                  <h3 className="mt-5 text-[14px] font-bold">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-[12px] leading-6 text-[#40233D]/60">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* CONSUMERS */}
      <section id="consumers" className="scroll-mt-20 bg-[#FBE9CF] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-2 md:items-center">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-[#FF5146]">
              For consumers
            </p>
            <h2 className="mt-3 max-w-[480px] text-[29px] font-extrabold leading-[1.2] tracking-[-1px] sm:text-[36px]">
              Know more about what you buy.
            </h2>
            <p className="mt-4 max-w-[450px] text-[13px] leading-7 text-[#40233D]/65">
              Checking a product should not be complicated. VeriMark
              gives consumers a mobile-friendly way to scan and verify
              products without creating an account.
            </p>

            <div className="mt-6 space-y-3">
              {[
                "Scan a product using your phone.",
                "Follow the product verification process.",
                "View the product's verification result.",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="shrink-0 text-[#FF5146]" />
                  <span className="text-[12px] font-semibold">{item}</span>
                </div>
              ))}
            </div>

            <a
              href="#how-it-works"
              className="mt-7 inline-flex items-center gap-2 text-[12px] font-bold text-[#FF5146] hover:gap-3"
            >
              Learn how verification works
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="rounded-2xl bg-[#FFFCF7] p-6 sm:p-8">
            <div className="mx-auto max-w-[300px] rounded-[24px] border-[5px] border-[#40233D] bg-white p-4">
              <div className="mx-auto mb-5 h-1 w-12 rounded-full bg-[#40233D]/20" />

              <div className="flex items-center justify-between">
                <span className="text-[12px] font-extrabold">VeriMark</span>
                <ShieldCheck size={18} />
              </div>

              <div className="mt-6 rounded-xl bg-[#FBE9CF]/60 p-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FF5146]/10 text-[#FF5146]">
                  <ScanLine size={23} />
                </div>
                <h3 className="mt-4 text-[15px] font-bold">
                  Verify a product
                </h3>
                <p className="mt-2 text-[11px] leading-5 text-[#40233D]/55">
                  Scan the QR code attached to your product to begin.
                </p>
                <div className="mt-5 rounded-full bg-[#40233D] px-4 py-3 text-[10px] font-bold text-white">
                  Start scanning
                </div>
              </div>

              <p className="mt-5 text-center text-[9px] text-[#40233D]/40">
                Product authenticity verification
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* COMPANIES */}
      <section id="companies" className="scroll-mt-20 px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-2 md:items-center">

          <div className="order-2 rounded-2xl bg-[#FBE9CF] p-6 sm:p-8 md:order-1">
            <div className="rounded-xl bg-[#FFFCF7] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#40233D]/10 pb-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[1.4px] text-[#40233D]/45">
                    Company workspace
                  </p>
                  <h3 className="mt-1 text-[15px] font-bold">
                    Product management
                  </h3>
                </div>
                <Building2 size={21} />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#FBE9CF]/65 p-4">
                  <QrCode size={19} />
                  <p className="mt-4 text-[13px] font-bold">QR codes</p>
                  <p className="mt-1 text-[10px] text-[#40233D]/55">
                    Product identities
                  </p>
                </div>
                <div className="rounded-xl bg-[#FBE9CF]/65 p-4">
                  <Fingerprint size={19} />
                  <p className="mt-4 text-[13px] font-bold">Verification</p>
                  <p className="mt-1 text-[10px] text-[#40233D]/55">
                    Unique credentials
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#40233D] p-4 text-[#FBE9CF]">
                <PackageCheck size={20} />
                <div>
                  <p className="text-[11px] font-bold">Batch management</p>
                  <p className="mt-1 text-[9px] text-[#FBE9CF]/55">
                    Manage your product batches
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 md:order-2">
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-[#FF5146]">
              For companies
            </p>
            <h2 className="mt-3 max-w-[480px] text-[29px] font-extrabold leading-[1.2] tracking-[-1px] sm:text-[36px]">
              Protect your products and your brand.
            </h2>
            <p className="mt-4 max-w-[450px] text-[13px] leading-7 text-[#40233D]/65">
              VeriMark gives approved companies a dedicated workspace
              to manage product batches and generate unique verification
              credentials for individual product units.
            </p>

            <div className="mt-6 space-y-3">
              {[
                "Create and manage product batches.",
                "Generate individual QR codes and PINs.",
                "Manage your company's product records.",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="shrink-0 text-[#FF5146]" />
                  <span className="text-[12px] font-semibold">{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/company/apply"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5146] px-5 py-3 text-[11px] font-bold text-white transition hover:bg-[#40233D]"
              >
                Apply as a company
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 rounded-full border border-[#40233D]/20 px-5 py-3 text-[11px] font-bold transition hover:bg-[#FBE9CF]"
              >
                Company sign in
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* RETAILERS */}
      <section id="retailers" className="scroll-mt-20 bg-[#FBE9CF] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-[1240px] gap-8 md:grid-cols-[1fr_0.75fr] md:items-center">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-[#FF5146]">
              For retailers
            </p>
            <h2 className="mt-3 max-w-[520px] text-[29px] font-extrabold leading-[1.2] tracking-[-1px] sm:text-[36px]">
              Give customers more confidence at the point of purchase.
            </h2>
            <p className="mt-4 max-w-[460px] text-[13px] leading-7 text-[#40233D]/65">
              Help customers make informed decisions by making product
              verification part of their shopping experience.
            </p>
          </div>

          <div className="rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF] sm:p-7">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
              <Store size={20} />
            </div>
            <h3 className="mt-5 text-[17px] font-bold">
              Retailer access
            </h3>
            <p className="mt-2 text-[12px] leading-6 text-[#FBE9CF]/60">
              Explore the available retailer registration and access
              options for your business.
            </p>
            <div className="mt-6 space-y-2">
              <Link
                href="/retail/register"
                className="flex items-center justify-between rounded-full bg-[#FF5146] px-5 py-3 text-[11px] font-bold text-white transition hover:bg-white hover:text-[#40233D]"
              >
                Retailer registration
                <ArrowUpRight size={14} />
              </Link>
              <Link
                href="/retail/pos"
                className="flex items-center justify-between rounded-full border border-[#FBE9CF]/20 px-5 py-3 text-[11px] font-bold transition hover:bg-white/10"
              >
                Retailer access
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-[0.75fr_1fr]">

          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBE9CF]">
              <CircleHelp size={20} />
            </div>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[1.8px] text-[#FF5146]">
              FAQs
            </p>
            <h2 className="mt-3 max-w-[360px] text-[29px] font-extrabold leading-[1.2] tracking-[-1px] sm:text-[34px]">
              Questions about VeriMark?
            </h2>
            <p className="mt-4 max-w-[330px] text-[13px] leading-7 text-[#40233D]/60">
              Find answers to common questions about product verification
              and using the platform.
            </p>
          </div>

          <div className="divide-y divide-[#40233D]/10 border-t border-[#40233D]/10">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13px] font-bold">
                  {faq.question}
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FBE9CF] text-[15px] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-[560px] pt-3 pr-8 text-[12px] leading-6 text-[#40233D]/60">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-16 sm:px-8 lg:px-10 lg:pb-20">
        <div className="mx-auto max-w-[1240px] rounded-[22px] bg-[#40233D] px-6 py-12 text-center text-[#FBE9CF] sm:px-10 sm:py-16">
          <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-[#FF8178]">
            VeriMark
          </p>
          <h2 className="mx-auto mt-3 max-w-[600px] text-[29px] font-extrabold leading-[1.2] tracking-[-1px] sm:text-[38px]">
            Make product authenticity easier to verify.
          </h2>
          <p className="mx-auto mt-4 max-w-[420px] text-[12px] leading-6 text-[#FBE9CF]/60 sm:text-[13px]">
            Build trust in every product with a simpler approach to
            authenticity verification.
          </p>
          <Link
            href="/company/apply"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#FF5146] px-6 py-3 text-[11px] font-bold text-white transition hover:bg-[#FBE9CF] hover:text-[#40233D]"
          >
            Get started with VeriMark
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#40233D]/10 px-5 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1240px]">

          <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">

            <div>
              <Link href="/" className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#40233D] text-[#FBE9CF]">
                  <ShieldCheck size={18} />
                </span>
                <span className="text-[18px] font-extrabold tracking-[-0.7px]">
                  VeriMark<span className="text-[#FF5146]">.</span>
                </span>
              </Link>
              <p className="mt-4 max-w-[260px] text-[11px] leading-6 text-[#40233D]/55">
                Verify the authenticity of what you buy in minutes.
              </p>
            </div>

            <div>
              <h3 className="text-[11px] font-bold">Explore</h3>
              <ul className="mt-4 space-y-3 text-[11px] text-[#40233D]/60">
                <li><a href="#how-it-works" className="hover:text-[#FF5146]">How it works</a></li>
                <li><a href="#consumers" className="hover:text-[#FF5146]">Consumers</a></li>
                <li><a href="#companies" className="hover:text-[#FF5146]">Companies</a></li>
                <li><a href="#retailers" className="hover:text-[#FF5146]">Retailers</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-bold">Businesses</h3>
              <ul className="mt-4 space-y-3 text-[11px] text-[#40233D]/60">
                <li><Link href="/company/apply" className="hover:text-[#FF5146]">Company application</Link></li>
                <li><Link href="/sign-in" className="hover:text-[#FF5146]">Company sign in</Link></li>
                <li><Link href="/retail/register" className="hover:text-[#FF5146]">Retailer registration</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-bold">Platform</h3>
              <ul className="mt-4 space-y-3 text-[11px] text-[#40233D]/60">
                <li><Link href="/admin/sign-in" className="hover:text-[#FF5146]">Administration</Link></li>
              </ul>
            </div>

          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#40233D]/10 pt-5 text-[10px] text-[#40233D]/45 sm:flex-row">
            <p>© <CurrentYear /> VeriMark. All rights reserved.</p>
            <p>Product authenticity. Built on trust.</p>
          </div>

        </div>
      </footer>

    </main>
  );
}
