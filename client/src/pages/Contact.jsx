import { useState } from "react";

export default function Contact() {
  const [form, setForm] = useState({ email: "", name: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email || !form.name || !form.message) return;
    setSent(true);
  };

  return (
    <div className="page-centered" data-testid="contact-page">
      <div className="form-card">
        <h2>Contact Us</h2>
        {sent ? (
          <p data-testid="contact-sent">
            Thanks {form.name}, we received your message and will reply to {form.email} soon.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              data-testid="contact-email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange("email")}
            />
            <input
              data-testid="contact-name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange("name")}
            />
            <textarea
              data-testid="contact-message"
              placeholder="Message"
              rows={4}
              value={form.message}
              onChange={handleChange("message")}
            />
            <button data-testid="contact-submit" type="submit">Send message</button>
          </form>
        )}
      </div>
    </div>
  );
}
