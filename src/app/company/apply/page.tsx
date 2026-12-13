
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import { auth } from "@/lib/auth";
import CompanyApplicationForm from "./company-application-form";

// export const dynamic = "force-dynamic";
export const instant = false;

export default async function CompanyApplyPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in?callbackURL=/company/apply");
  }

  if (!session.user.emailVerified) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">
            Verify your email
          </h1>

          <p className="mt-3 text-slate-600">
            Please verify your account email before applying to register
            your company.
          </p>

          <Link
            href="/"
            className="mt-6 inline-block text-sm font-medium text-blue-700"
          >
            Return home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-xl font-bold text-slate-900">
          VeriMark
        </Link>

        <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-slate-900">
            Register your company
          </h1>

          <p className="mt-2 text-slate-600">
            Submit your company details for verification and approval
            by VeriMark Administration.
          </p>

          <CompanyApplicationForm
            defaultName={session.user.name}
            defaultEmail={session.user.email}
          />
        </div>
      </div>
    </main>
  );
}
