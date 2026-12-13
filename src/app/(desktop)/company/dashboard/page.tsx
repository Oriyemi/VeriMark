
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import DocumentRequests from "./document-requests";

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
  [session.user.id]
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
      [session.user.email]
    );

    const application = applicantResult.rows[0];

    if (!application) {
      redirect("/company/apply");
    }

    return (
      <main className="min-h-dvh bg-[#F6F7FB] px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-7xl space-y-8">
          <header>
            <p className="text-sm font-medium text-[#64748B]">
              Company applicant portal
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#0F172A]">
              Welcome, {application.registered_name}
            </h1>

            <p className="mt-2 text-sm text-[#64748B]">
              VeriMark Administration requires additional documents before
              your company application can proceed.
            </p>
          </header>

          <DocumentRequests />
        </div>
      </main>
    );
  }

  const stats = [
    { label: "Total requests", value: company.total_requests },
    {
      label: "Awaiting submission",
      value: company.pending_requests + company.rejected_requests,
    },
    { label: "Under review", value: company.submitted_requests },
    { label: "Accepted", value: company.accepted_requests },
  ];

  return (
    <main className="min-h-dvh bg-[#F6F7FB] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#64748B]">
              Company portal
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#0F172A]">
              Welcome, {company.registered_name}
            </h1>

            <p className="mt-2 text-sm text-[#64748B]">
              Manage your company verification and outstanding document
              requests.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-3">
            <p className="text-xs text-[#64748B]">Company code</p>
            <p className="mt-1 font-semibold text-[#0F172A]">
              {company.company_code}
            </p>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6"
            >
              <p className="text-sm text-[#64748B]">{stat.label}</p>
              <p className="mt-3 text-3xl font-bold text-[#0F172A]">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Company information
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Your registered company details.
              </p>
            </div>

            <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium capitalize text-emerald-700">
              {company.company_status}
            </span>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#64748B]">Registered name</p>
              <p className="mt-1 font-medium text-[#0F172A]">
                {company.registered_name}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#64748B]">Industry</p>
              <p className="mt-1 font-medium capitalize text-[#0F172A]">
                {company.industry}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#64748B]">Your company role</p>
              <p className="mt-1 font-medium capitalize text-[#0F172A]">
                {company.role}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#64748B]">Account email</p>
              <p className="mt-1 font-medium text-[#0F172A]">
                {session.user.email}
              </p>
            </div>
          </div>
        </section>

        <DocumentRequests />
      </div>
    </main>
  );
}
