
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import {
  ShieldCheck,
  ArrowLeft,
  Building2,
  FileCheck2,
  Clock3,
  LockKeyhole,
  ArrowUpRight,
} from "lucide-react";

import { auth } from "@/lib/auth";
import CompanyApplicationForm from "./company-application-form";

export const instant = false;

const benefits = [
  {
    icon: FileCheck2,
    title: "Application review",
    description:
      "Our administration team reviews your business information and supporting documents.",
  },
  {
    icon: ShieldCheck,
    title: "Business verification",
    description:
      "We verify company details before granting access to the VeriMark business platform.",
  },
  {
    icon: Clock3,
    title: "Application updates",
    description:
      "You'll be notified when your application needs attention or reaches a decision.",
  },
];

export default async function CompanyApplyPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in?callbackURL=/company/apply");
  }

  if (!session.user.emailVerified) {
    return (
      <main className="min-h-screen bg-[#FBE9CF] font-[Helvetica,Arial,sans-serif]">
        <header className="border-b border-[#E9D7C2] bg-[#FFF9EF]">
          <div className="flex h-[76px] items-center justify-between px-6 sm:px-10 lg:px-14">
            <Link
              href="/"
              className="flex items-center gap-3 text-[#40233D]"
            >
              <ShieldCheck size={25} strokeWidth={2.2} />
              <span className="text-xl font-bold tracking-tight">
                VeriMark
              </span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#806D7A] transition hover:text-[#40233D]"
            >
              <ArrowLeft size={16} />
              Back to home
            </Link>
          </div>
        </header>

        <div className="grid min-h-[calc(100vh-76px)] lg:grid-cols-[0.85fr_1.15fr]">
          <aside className="flex flex-col justify-between bg-[#40233D] px-7 py-12 text-[#FBE9CF] sm:px-12 lg:px-16 lg:py-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FF5146]">
                VeriMark for business
              </p>

              <h1 className="mt-8 max-w-lg font-serif text-4xl leading-[1.15] tracking-tight sm:text-5xl">
                Build trust into every product.
              </h1>

              <p className="mt-6 max-w-md text-sm leading-7 text-[#E3D2DD]">
                Register your company to access the VeriMark
                business platform and manage product authenticity.
              </p>
            </div>

            <div className="mt-14 border-t border-white/15 pt-7">
              <p className="text-xs leading-6 text-[#D7C3D2]">
                A secure platform for businesses committed to
                product authenticity and consumer trust.
              </p>
            </div>
          </aside>

          <section className="flex items-start px-6 py-12 sm:px-12 lg:px-16 lg:py-20">
            <div className="w-full max-w-2xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#40233D] text-[#FBE9CF]">
                <LockKeyhole size={22} />
              </div>

              <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-[#FF5146]">
                Account verification required
              </p>

              <h2 className="mt-3 font-serif text-3xl leading-tight text-[#40233D] sm:text-4xl">
                Verify your email before continuing.
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#806D7A]">
                Your email address must be verified before you
                can submit a company registration application.
                This helps us protect business accounts and
                maintain a trusted verification network.
              </p>

              <div className="mt-9 border-l-2 border-[#FF5146] bg-[#FFF9EF] px-6 py-5">
                <p className="text-sm font-bold text-[#40233D]">
                  What to do next
                </p>
                <p className="mt-2 text-sm leading-6 text-[#806D7A]">
                  Check your inbox for the verification email
                  from VeriMark. Follow its instructions, then
                  return to your company application.
                </p>
              </div>

              <Link
                href="/"
                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#40233D] px-6 py-3.5 text-sm font-bold text-[#FBE9CF] transition hover:bg-[#56334F]"
              >
                Return home
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBE9CF] font-[Helvetica,Arial,sans-serif]">
      {/* Top navigation */}
      <header className="border-b border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex h-[76px] items-center justify-between px-6 sm:px-10 lg:px-14">
          <Link
            href="/"
            className="flex items-center gap-3 text-[#40233D]"
          >
            <ShieldCheck size={25} strokeWidth={2.2} />
            <span className="text-xl font-bold tracking-tight">
              VeriMark
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#806D7A] transition hover:text-[#40233D]"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>
        </div>
      </header>

      {/* Main application layout */}
      <div className="mx-auto grid max-w-[1600px] lg:min-h-[calc(100vh-76px)] lg:grid-cols-[0.82fr_1.18fr]">
        {/* Information panel */}
        <aside className="flex flex-col justify-between bg-[#40233D] px-7 py-12 text-[#FBE9CF] sm:px-12 lg:px-14 lg:py-16 xl:px-20">
          <div>
            <div className="flex items-center gap-2 text-[#FF5146]">
              <Building2 size={17} />
              <span className="text-xs font-bold uppercase tracking-[0.2em]">
                Business registration
              </span>
            </div>

            <h1 className="mt-9 max-w-xl font-serif text-4xl leading-[1.12] tracking-tight sm:text-5xl xl:text-[58px]">
              Bring your business into a more trusted world.
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-7 text-[#E3D2DD]">
              Start your company registration with VeriMark.
              Provide your business details and our administration
              team will review your application.
            </p>

            <div className="mt-12 border-t border-white/15 pt-9">
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#D7C3D2]">
                What happens next
              </p>

              <div className="mt-7 space-y-7">
                {benefits.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.title} className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#FF5146]">
                        <Icon size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[#FBE9CF]">
                          {item.title}
                        </p>
                        <p className="mt-1 max-w-sm text-xs leading-6 text-[#D7C3D2]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-14 border-t border-white/15 pt-6">
            <p className="text-xs leading-6 text-[#D7C3D2]">
              VeriMark Administration
              <span className="mx-2 text-[#FF5146]">/</span>
              Business onboarding
            </p>
          </div>
        </aside>

        {/* Application form panel */}
        <section className="px-6 py-12 sm:px-10 lg:px-12 lg:py-16 xl:px-16">
          <div className="mx-auto w-full max-w-3xl">
            <div className="mb-9 border-b border-[#E9D7C2] pb-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF5146]">
                Company application
              </p>

              <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight text-[#40233D] sm:text-4xl">
                Tell us about your business.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#806D7A]">
                Complete the information below to submit your
                company for review. Please ensure your details
                are accurate and up to date.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-6 shadow-[0_8px_35px_rgba(64,35,61,0.04)] sm:p-9">
              <div className="mb-7 flex items-center justify-between gap-4 border-b border-[#E9D7C2] pb-5">
                <div>
                  <p className="text-sm font-bold text-[#40233D]">
                    Application details
                  </p>
                  <p className="mt-1 text-xs text-[#806D7A]">
                    Complete all required fields.
                  </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
                  <Building2 size={19} />
                </div>
              </div>

              <CompanyApplicationForm
                defaultName={session.user.name}
                defaultEmail={session.user.email}
              />
            </div>

            <div className="mt-6 flex items-start gap-3">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-[#40233D]"
              />
              <p className="text-xs leading-6 text-[#806D7A]">
                Your application information is submitted to
                VeriMark Administration for review. Please
                ensure the information you provide is accurate.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
