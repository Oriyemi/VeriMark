
import { Suspense } from "react";
import AcceptInvitationContent from "./accept-invitation-content";

export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={<p>Loading invitation...</p>}>
      <AcceptInvitationContent />
    </Suspense>
  );
}
