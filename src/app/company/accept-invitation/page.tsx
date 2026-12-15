
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import AcceptInvitationContent from "./accept-invitation-content";

export default function AcceptInvitationPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FBE9CF] px-5 py-12 font-[Helvetica,Arial,sans-serif]">
      <div className="w-full max-w-lg">
        <div className="mb-10 flex items-center justify-center gap-2 text-xl font-bold tracking-tight text-[#40233D]">
          <ShieldCheck size={26} />
          VeriMark
        </div>

        <Suspense
          fallback={
            <div className="rounded-3xl border border-[#E9D7C2] bg-[#FFF9EF] px-8 py-12 text-center shadow-sm">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-[#E9D7C2] border-t-[#FF5146]" />
              <p className="mt-5 text-sm font-medium text-[#40233D]">
                Loading invitation...
              </p>
              <p className="mt-2 text-xs text-[#806D7A]">
                Please wait while we retrieve your invitation details.
              </p>
            </div>
          }
        >
          <AcceptInvitationContent />
        </Suspense>
      </div>
    </main>
  );
}
