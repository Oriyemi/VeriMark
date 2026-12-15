
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  companyId: string;
  status: string;
};

export default function CompanyStatusButton({
  companyId,
  status,
}: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function updateStatus() {
    const newStatus = status === "active" ? "suspended" : "active";

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus} this company?`
    );

    if (!confirmed) return;

    setLoading(true);

    try {
      const response = await fetch(
        `/api/admin/companies/${companyId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to update company.");
        return;
      }

      router.refresh();
    } catch {
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const isActive = status === "active";

  return (
    <button
      onClick={updateStatus}
      disabled={loading}
      className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
        isActive
          ? "bg-[#FF5146] text-white hover:bg-[#e8443a]"
          : "bg-[#40233D] text-[#FBE9CF] hover:bg-[#58334f]"
      }`}
    >
      {loading
        ? "Updating..."
        : isActive
          ? "Suspend company"
          : "Activate company"}
    </button>
  );
}
