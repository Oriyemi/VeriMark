"use client";

import { useState } from "react";

export default function TeamInvitationForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"manager" | "employee">("employee");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/company/invitations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to send invitation.");
        return;
      }

      setMessage("Invitation sent successfully.");
      setEmail("");
      setRole("employee");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6"
    >
      <div>
        <h2 className="font-semibold text-[#0F172A]">
          Invite a team member
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Send an invitation to join your company.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-[#334155]">
          Email address
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          className="w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#64748B]"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-[#334155]">
          Team role
        </label>
        <select
          value={role}
          onChange={(event) =>
            setRole(event.target.value as "manager" | "employee")
          }
          className="w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#64748B]"
        >
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
        </select>
      </div>

      {message && (
        <p className="text-sm text-[#334155]" role="status">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? "Sending..." : "Send invitation"}
      </button>
    </form>
  );
}