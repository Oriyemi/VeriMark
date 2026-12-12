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

  return (
    <button
      onClick={updateStatus}
      disabled={loading}
      className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
        status === "active"
          ? "bg-red-50 text-red-700 hover:bg-red-100"
          : "bg-green-50 text-green-700 hover:bg-green-100"
      }`}
    >
      {loading
        ? "Updating..."
        : status === "active"
          ? "Suspend"
          : "Activate"}
    </button>
  );
}