
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RetailRegistrationForm({
  defaultEmail,
}: {
  defaultEmail: string;
}) {
  const router = useRouter();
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
      storeName: formData.get("storeName"),
      registrationNumber: formData.get("registrationNumber"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      address: formData.get("address"),
    };

    try {
      const response = await fetch("/api/retail/stores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Unable to register your store.");
        return;
      }

      setSuccess(true);
      setMessage(result.message || "Your store was registered successfully.");

      router.push("/retail/pos");
      router.refresh();
    } catch {
      setMessage("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#40233D]/20 bg-[#FFF9EF] px-4 py-3.5 text-sm text-[#40233D] outline-none placeholder:text-[#40233D]/35 transition focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/15";

  const labelClass =
    "mb-2 block text-sm font-medium text-[#40233D]";

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5 font-[Helvetica,Arial,sans-serif]">

      <div>
        <label htmlFor="storeName" className={labelClass}>
          Store name <span className="text-[#FF5146]">*</span>
        </label>
        <input
          id="storeName"
          name="storeName"
          required
          maxLength={255}
          placeholder="Enter your supermarket or shop name"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="registrationNumber" className={labelClass}>
          Business registration number
        </label>
        <input
          id="registrationNumber"
          name="registrationNumber"
          maxLength={100}
          placeholder="CAC number (optional)"
          className={inputClass}
        />
        <p className="mt-1.5 text-xs text-[#40233D]/50">
          You can leave this blank if your business is not registered.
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
          placeholder="Enter store phone number"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Store email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          maxLength={255}
          defaultValue={defaultEmail}
          placeholder="store@example.com"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="address" className={labelClass}>
          Store address
        </label>
        <textarea
          id="address"
          name="address"
          maxLength={500}
          rows={3}
          placeholder="Enter the physical address of your store"
          className={`${inputClass} resize-none`}
        />
      </div>

      {message && (
        <p
          role="alert"
          className={`rounded-xl border p-3 text-sm ${
            success
              ? "border-[#40233D]/15 bg-[#40233D]/5 text-[#40233D]"
              : "border-[#FF5146]/30 bg-[#FF5146]/10 text-[#40233D]"
          }`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-[#40233D] px-5 py-4 text-sm font-semibold text-[#FBE9CF] transition hover:bg-[#58334F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Registering store..." : "Register store"}
      </button>

      <p className="text-center text-xs text-[#40233D]/45">
        Verify · Trust · Trade
      </p>
    </form>
  );
}
