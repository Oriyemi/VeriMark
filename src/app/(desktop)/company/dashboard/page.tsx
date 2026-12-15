
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import DocumentRequests from "./document-requests";
import {
  Building2,
  FileText,
  Clock3,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

export const instant = false;

type CompanyDashboardData = {
  company_id: string;
  registered_name: string;
  company_code: string;
  industry: string;
  company_status: string;
  role: string;
  application_id: string;
  application_status: string;
  total_requests: number;
  pending_requests: number;
  submitted_requests: number;
  accepted_requests: number;
  rejected_requests: number;
};

export default async function CompanyDashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in?callbackURL=/company/dashboard");
  }

  if (!session.user.emailVerified) {
    redirect("/sign-in");
  }

  const companyResult = await db.query<CompanyDashboardData>(
    `SELECT
       c.id AS company_id,
       c.registered_name,
       c.company_code,
       c.industry,
       c.status AS company_status,
       cm.role,
       cm.joined_at,
       ca.id AS application_id,
       ca.status AS application_status,
       COUNT(dr.id)::int AS total_requests,
       COUNT(dr.id) FILTER (
         WHERE dr.status = 'pending'
       )::int AS pending_requests,
       COUNT(dr.id) FILTER (
         WHERE dr.status = 'submitted'
       )::int AS submitted_requests,
       COUNT(dr.id) FILTER (
         WHERE dr.status = 'accepted'
       )::int AS accepted_requests,
       COUNT(dr.id) FILTER (
         WHERE dr.status = 'rejected'
       )::int AS rejected_requests
     FROM company_members cm
     INNER JOIN companies c
       ON c.id = cm.company_id
     INNER JOIN company_applications ca
       ON ca.id = c.application_id
     LEFT JOIN document_requests dr
       ON dr.application_id = ca.id
     WHERE cm.user_id = $1
       AND cm.status = 'active'
       AND c.status = 'active'
     GROUP BY
       c.id,
       c.registered_name,
       c.company_code,
       c.industry,
       c.status,
       cm.role,
       cm.joined_at,
       ca.id,
       ca.status
     ORDER BY cm.joined_at DESC
     LIMIT 1`,
    [session.user.id],
  );

  const company = companyResult.rows[0];

  if (!company) {
    const applicantResult = await db.query(
      `SELECT id, registered_name, status
       FROM company_applications
       WHERE LOWER(contact_email) = LOWER($1)
         AND status = 'more_info'
       ORDER BY created_at DESC
       LIMIT 1`,
      [session.user.email],
    );

    const application = applicantResult.rows[0];

    if (!application) {
      redirect("/company/apply");
    }

    return (
      <main className="min-h-dvh bg-[#FBE9CF] px-4 py-8 font-[Helvetica,Arial,sans-serif] text-[#40233D] sm:px-8 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-8">
          <header className="rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF] sm:p-9">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#FF9B91]">
              <ShieldCheck size={17} />
              VERIMARK COMPANY PORTAL
            </div>

            <p className="mt-7 text-sm text-[#E5D4DF]">
              Company applicant portal
            </p>

            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome, {application.registered_name}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#E5D4DF]">
              VeriMark Administration requires additional documents before
              your company application can proceed. Submit the requested
              documents below to continue.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF5146] px-4 py-2 text-xs font-semibold text-white">
              <FileText size={14} />
              Additional information required
            </div>
          </header>

          <DocumentRequests />
        </div>
      </main>
    );
  }

  const stats = [
    {
      label: "Total requests",
      value: company.total_requests,
      icon: FileText,
    },
    {
      label: "Awaiting submission",
      value: company.pending_requests + company.rejected_requests,
      icon: Clock3,
    },
    {
      label: "Under review",
      value: company.submitted_requests,
      icon: Building2,
    },
    {
      label: "Accepted",
      value: company.accepted_requests,
      icon: CheckCircle2,
    },
  ];

  return (
    <main className="min-h-dvh bg-[#FBE9CF] px-4 py-8 font-[Helvetica,Arial,sans-serif] text-[#40233D] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Welcome header */}
        <header className="relative overflow-hidden rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF] sm:p-9">
          <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full border border-[#FBE9CF]/10" />
          <div className="absolute -right-5 -top-9 h-36 w-36 rounded-full border border-[#FBE9CF]/10" />

          <div className="relative">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#FF9B91]">
              <ShieldCheck size={17} />
              VERIMARK COMPANY PORTAL
            </div>

            <div className="mt-7 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm text-[#E5D4DF]">
                  Company dashboard
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Welcome, {company.registered_name}
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-[#E5D4DF]">
                  Manage your company verification, monitor document
                  requests and keep track of your company information.
                </p>
              </div>

              <div className="w-fit rounded-xl border border-[#FBE9CF]/20 bg-[#FBE9CF]/10 px-5 py-3">
                <p className="text-xs text-[#E5D4DF]">Company code</p>
                <p className="mt-1 text-lg font-semibold tracking-wide text-[#FBE9CF]">
                  {company.company_code}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <p className="text-xs font-semibold tracking-[0.15em] text-[#A17E8F]">
              AT A GLANCE
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#40233D]">
              Verification overview
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#806D7A]">
                      {stat.label}
                    </p>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
                      <Icon size={19} />
                    </div>
                  </div>

                  <p className="mt-5 text-3xl font-semibold tracking-tight text-[#40233D]">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Company information */}
        <section className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
                <Building2 size={21} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#40233D]">
                  Company information
                </h2>
                <p className="mt-1 text-sm text-[#806D7A]">
                  Your registered company details.
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#E8F0E8] px-3 py-1.5 text-xs font-semibold capitalize text-[#386342]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#53865D]" />
              {company.company_status}
            </span>
          </div>

          <div className="mt-6 grid gap-x-8 gap-y-6 border-t border-[#E9D7C2] pt-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#A18D98]">
                Registered name
              </p>
              <p className="mt-2 font-semibold text-[#40233D]">
                {company.registered_name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#A18D98]">
                Industry
              </p>
              <p className="mt-2 font-semibold capitalize text-[#40233D]">
                {company.industry}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#A18D98]">
                Your company role
              </p>
              <p className="mt-2 font-semibold capitalize text-[#40233D]">
                {company.role}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#A18D98]">
                Account email
              </p>
              <p className="mt-2 break-all font-semibold text-[#40233D]">
                {session.user.email}
              </p>
            </div>
          </div>
        </section>

        {/* Document requests */}
        <DocumentRequests />
      </div>
    </main>
  );
}
