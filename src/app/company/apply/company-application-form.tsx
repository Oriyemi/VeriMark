
"use client";

import { useState } from "react";

export default function CompanyApplicationForm({
  defaultName,
  defaultEmail,
}: {
  defaultName: string;
  defaultEmail: string;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    const formData = new FormData(event.currentTarget);

    const payload = {
      registeredName: formData.get("registeredName"),
      registrationNumber: formData.get("registrationNumber"),
      industry: formData.get("industry"),
      contactName: formData.get("contactName"),
      contactEmail: formData.get("contactEmail"),
      phone: formData.get("phone"),
    };

    try {
      const response = await fetch("/api/company/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Unable to submit your application.");
        return;
      }

      setSuccess(true);
      setMessage(result.message);
      event.currentTarget.reset();
    } catch {
      setMessage("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <p className="text-sm text-slate-500">
        Complete the required information below.
      </p>

      <div>
        <label htmlFor="registeredName" className="mb-2 block text-sm font-medium text-slate-700">
          Registered company name
        </label>
        <input
          id="registeredName"
          name="registeredName"
          required
          maxLength={255}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
          placeholder="Your registered business name"
        />
      </div>

      <div>
        <label htmlFor="registrationNumber" className="mb-2 block text-sm font-medium text-slate-700">
          CAC registration number
        </label>
        <input
          id="registrationNumber"
          name="registrationNumber"
          required
          maxLength={100}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
          placeholder="Enter your CAC registration number"
        />
      </div>

      <div>
        <label htmlFor="industry" className="mb-2 block text-sm font-medium text-slate-700">
          Industry
        </label>
        <select
          id="industry"
          name="industry"
          required
          defaultValue=""
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
        >
          <option value="" disabled>Select your industry</option>
          <option value="Agriculture">Agriculture</option>
          <option value="Food and beverages">Food and beverages</option>
          <option value="Manufacturing">Manufacturing</option>
          <option value="Pharmaceuticals">Pharmaceuticals</option>
          <option value="Cosmetics">Cosmetics</option>
          <option value="Electronics">Electronics</option>
          <option value="Retail">Retail</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div>
        <label htmlFor="contactName" className="mb-2 block text-sm font-medium text-slate-700">
          Contact person's full name
        </label>
        <input
          id="contactName"
          name="contactName"
          required
          maxLength={255}
          defaultValue={defaultName}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
        />
      </div>

      <div>
        <label htmlFor="contactEmail" className="mb-2 block text-sm font-medium text-slate-700">
          Company email address
        </label>
        <input
          id="contactEmail"
          name="contactEmail"
          type="email"
          required
          maxLength={255}
          defaultValue={defaultEmail}
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 outline-none"
        />
        <p className="mt-1 text-xs text-slate-500">
          This must match your verified VeriMark account email.
        </p>
      </div>

      <div>
        <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-700">
          Phone number
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          maxLength={30}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
          placeholder="Enter your phone number"
        />
      </div>

      {message && (
        <p
          role="alert"
          className={`rounded-lg p-3 text-sm ${
            success
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Submitting..." : "Submit application"}
      </button>
    </form>
  );
}
