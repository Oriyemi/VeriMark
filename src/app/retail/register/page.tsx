
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, Store } from "lucide-react";
import { auth } from "@/lib/auth";
import RetailRegistrationForm from "./retail-registration-form";

export const instant = false;
export default async function RetailRegisterPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in?callbackURL=/retail/register");
  }

  if (!session.user.emailVerified) {
    return (
      <main className="min-h-screen bg-[#FBE9CF] px-6 py-10 font-[Helvetica,Arial,sans-serif]">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xl font-semibold text-[#40233D]"
          >
            <ShieldCheck size={24} className="text-[#FF5146]" />
            VeriMark
          </Link>

          <section className="mt-12 max-w-2xl rounded-2xl border border-[#40233D]/10 bg-[#FFF9EF] p-8 shadow-[0_12px_35px_rgba(64,35,61,0.10)]">
            <ShieldCheck size={30} className="text-[#FF5146]" />

            <h1 className="mt-5 text-2xl font-semibold text-[#40233D]">
              Verify your email
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#40233D]/65">
              Please verify your email address before registering your retail
              store. This helps us keep the VeriMark platform secure.
            </p>

            <Link
              href="/sign-in"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#40233D] px-6 py-3 text-sm font-semibold text-[#FBE9CF] transition hover:bg-[#58334F]"
            >
              <ArrowLeft size={16} />
              Return to sign in
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBE9CF] px-6 py-8 font-[Helvetica,Arial,sans-serif]">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between border-b border-[#40233D]/10 pb-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-semibold text-[#40233D]"
          >
            <ShieldCheck size={25} className="text-[#FF5146]" />
            VeriMark
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#40233D]/60 transition hover:text-[#FF5146]"
          >
            <ArrowLeft size={16} />
            Back home
          </Link>
        </header>

        <section className="mt-12">
          <div className="mb-10 max-w-2xl">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#40233D] text-[#FF5146] shadow-[0_6px_16px_rgba(64,35,61,0.15)]">
              <Store size={23} />
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#40233D]/50">
              VeriMark Retail
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#40233D] sm:text-5xl">
              Set up your retail store.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-[#40233D]/65">
              Create your retail workspace and bring product verification
              and sales management together in one place.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-[#40233D]/10 bg-[#FFF9EF] p-6 shadow-[0_12px_35px_rgba(64,35,61,0.10)] sm:p-10">
            <div className="mb-9 border-b border-[#40233D]/10 pb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF5146]">
                Get started
              </p>

              <h2 className="mt-2 text-xl font-semibold text-[#40233D]">
                Store information
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#40233D]/55">
                Enter your business details to create your retail workspace.
              </p>
            </div>

            <RetailRegistrationForm defaultEmail={session.user.email} />
          </div>
        </section>

        <footer className="mt-16 border-t border-[#40233D]/10 py-6">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#40233D]/40">
            Verify · Trust · Trade
          </p>
        </footer>
      </div>
    </main>
  );
}
