"use client";

import { useState } from "react";

const SERVICE_OPTIONS = [
  "Driveways",
  "Garage Floors",
  "Basement Floors",
  "Patios",
  "Sidewalks",
  "Broom Finish",
  "Exposed Concrete",
  "Stamped Concrete",
];

export default function ContactForm() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setStatus("");
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      company_name: formData.get("company_name"),
      contact_name: formData.get("contact_name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      message: formData.get("message"),
      services: selectedServices.join(", "),
    };

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    setSending(false);
    if (!res.ok) {
      setStatus(data?.error || 'Something went wrong.');
      return;
    }
    form.reset();
    setSelectedServices([]);
    setStatus('Quote request sent successfully.');
  }

  function toggleService(service: string) {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service],
    );
  }

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <input name="company_name" placeholder="Company name" required />
      <input name="contact_name" placeholder="Contact person" required />
      <input name="email" type="email" placeholder="Email" required />
      <input name="phone" placeholder="Phone" required />

      <fieldset className="service-fieldset">
        <legend>What services do you need? (select all that apply)</legend>
        <div className="service-checkboxes">
          {SERVICE_OPTIONS.map((service) => (
            <label key={service} className="checkbox-label">
              <input
                type="checkbox"
                value={service}
                checked={selectedServices.includes(service)}
                onChange={() => toggleService(service)}
              />
              {service}
            </label>
          ))}
        </div>
      </fieldset>

      <textarea name="message" placeholder="Tell us about your project, timeline, and location" rows={5} />
      <button className="btn btn-primary" type="submit" disabled={sending}>{sending ? 'Sending...' : 'Request a Free Quote'}</button>
      {status ? <p className="form-status">{status}</p> : null}
    </form>
  );
}
