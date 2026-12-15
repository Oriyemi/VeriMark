
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;

    setLoading(true);
    setMessage("");
    setSuccess(false);

    const formData = new FormData(form);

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
      form.reset();
    } catch {
      setMessage("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#E5D5C5] bg-[#FFFCF6] px-4 py-3.5 text-sm text-[#40233D] outline-none transition placeholder:text-[#AD9B9F] focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#40233D]";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-[#E9D9C8] pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF5146]">
          Application details
        </p>
        <p className="mt-2 text-sm leading-6 text-[#806D7A]">
          Complete the required information below. Make sure your details
          match your official company registration documents.
        </p>
      </div>

      <div>
        <label htmlFor="registeredName" className={labelClass}>
          Registered company name <span className="text-[#FF5146]">*</span>
        </label>
        <input
          id="registeredName"
          name="registeredName"
          required
          maxLength={255}
          className={inputClass}
          placeholder="Your registered business name"
        />
      </div>

      <div>
        <label htmlFor="registrationNumber" className={labelClass}>
          CAC registration number <span className="text-[#FF5146]">*</span>
        </label>
        <input
          id="registrationNumber"
          name="registrationNumber"
          required
          maxLength={100}
          className={inputClass}
          placeholder="Enter your CAC registration number"
        />
      </div>

      <div>
        <label htmlFor="industry" className={labelClass}>
          Industry <span className="text-[#FF5146]">*</span>
        </label>
        <select
          id="industry"
          name="industry"
          required
          defaultValue=""
          className={`${inputClass} appearance-none`}
        >
          <option value="" disabled>
            Select your industry
          </option>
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

      <div className="border-t border-[#E9D9C8] pt-6">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-[#FF5146]">
          Contact information
        </p>

        <div className="space-y-6">
          <div>
            <label htmlFor="contactName" className={labelClass}>
              Contact person's full name <span className="text-[#FF5146]">*</span>
            </label>
            <input
              id="contactName"
              name="contactName"
              required
              maxLength={255}
              defaultValue={defaultName}
              className={inputClass}
              placeholder="Full name"
            />
          </div>

          <div>
            <label htmlFor="contactEmail" className={labelClass}>
              Company email address <span className="text-[#FF5146]">*</span>
            </label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              required
              maxLength={255}
              defaultValue={defaultEmail}
              className={`${inputClass} bg-[#F4EADD]`}
            />
            <p className="mt-2 text-xs leading-5 text-[#806D7A]">
              This must match your verified VeriMark account email.
            </p>
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              maxLength={30}
              className={inputClass}
              placeholder="Enter your phone number"
            />
          </div>
        </div>
      </div>

      {message && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl p-4 text-sm leading-6 ${
            success
              ? "border border-[#B8D8C0] bg-[#EDF7EF] text-[#28613B]"
              : "border border-[#F2C5BD] bg-[#FFF0EC] text-[#A33B32]"
          }`}
        >
          {success && <CheckCircle2 size={19} className="mt-0.5 shrink-0" />}
          <p>{message}</p>
        </div>
      )}

      <div className="border-t border-[#E9D9C8] pt-6">
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#FF5146] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#E9443B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Submitting application..." : "Submit application"}
          {!loading && <ArrowRight size={18} />}
        </button>

        <p className="mt-4 text-center text-xs leading-5 text-[#806D7A]">
          By submitting, you confirm that the information provided is
          accurate and complete.
        </p>
      </div>
    </form>
  );
}
