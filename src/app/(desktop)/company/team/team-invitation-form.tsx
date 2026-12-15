
"use client";

import { useState } from "react";
import {
  Mail,
  Users,
  Send,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function TeamInvitationForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"manager" | "employee">("employee");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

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
      setSuccess(true);
      setEmail("");
      setRole("employee");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="team-email"
          className="mb-2 block text-sm font-semibold text-[#40233D]"
        >
          Email address
        </label>

        <div className="relative">
          <Mail
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A18D98]"
          />

          <input
            id="team-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-xl border border-[#E9D7C2] bg-white py-3.5 pl-11 pr-4 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AE] focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="team-role"
          className="mb-2 block text-sm font-semibold text-[#40233D]"
        >
          Team role
        </label>

        <div className="relative">
          <Users
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A18D98]"
          />

          <select
            id="team-role"
            value={role}
            onChange={(event) =>
              setRole(event.target.value as "manager" | "employee")
            }
            className="w-full appearance-none rounded-xl border border-[#E9D7C2] bg-white py-3.5 pl-11 pr-10 text-sm text-[#40233D] outline-none transition focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10"
          >
            <option value="employee">Employee</option>
            <option value="manager">Manager</option>
          </select>

          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#806D7A]">
            ▾
          </span>
        </div>

        <p className="mt-2 text-xs leading-5 text-[#A18D98]">
          Choose the level of access this team member should receive.
        </p>
      </div>

      {message && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-xl p-3.5 text-sm ${
            success
              ? "bg-[#E8F0E8] text-[#386342]"
              : "bg-[#FF5146]/10 text-[#B83C34]"
          }`}
        >
          {success ? (
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
          )}
          <p>{message}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#E9443B] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {loading ? (
          <>
            <LoaderCircle size={17} className="animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send size={16} />
            Send invitation
          </>
        )}
      </button>
    </form>
  );
}
