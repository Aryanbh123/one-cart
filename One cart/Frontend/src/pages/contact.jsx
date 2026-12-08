import { useState } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiChevronDown,
  FiClock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSend,
} from "react-icons/fi";
import Footer from "../components/Footer";
import Nav from "../components/Nav";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPICS = [
  "Order & Delivery",
  "Sizing & Styling Advice",
  "Returns & 7-Day Exchange",
  "Wholesale & Press",
];

const FAQS = [
  {
    q: "How long does express shipping take?",
    a: "Orders placed before 2:00 PM IST dispatch the same day and arrive within 2–4 business days across major Indian cities.",
  },
  {
    q: "How do 7-day exchanges work?",
    a: "Keep original tags intact and request a size or color swap within 7 days of delivery. Our courier picks up the item right from your doorstep.",
  },
  {
    q: "Which payment methods are accepted?",
    a: "You can pay securely via UPI, Credit/Debit Cards, Razorpay, or Cash on Delivery (COD).",
  },
];

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: TOPICS[0],
    message: "",
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    if (submitted) setSubmitted(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < 10) {
      setError("Please share at least a short message (10+ characters).");
      return;
    }

    setSubmitted(true);
    setForm({
      name: "",
      email: "",
      topic: TOPICS[0],
      message: "",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F3F6] text-[#081B20]">
      <Nav />

      <main className="flex-1 w-full px-3 sm:px-5 lg:px-6 py-4 space-y-4">
        {/* Main Full-Width Split Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Petrol-Ink Studio Info */}
          <aside className="lg:col-span-5 rounded-xl bg-[#081B20] text-white p-6 sm:p-10 flex flex-col justify-between space-y-8 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#86D7E5]/10 blur-3xl" />

            <div className="relative z-10 space-y-4">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#86D7E5]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" />
                One Cart Studio
              </span>
              <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                Let&apos;s talk style, sizing, or{" "}
                <span className="text-[#86D7E5]">orders.</span>
              </h1>
              <p className="text-sm leading-relaxed text-slate-300">
                Have a question about garment measurements, order tracking, or exchanges? Our Mumbai studio team replies within one business day.
              </p>
            </div>

            <div className="relative z-10 space-y-4 text-sm">
              <div className="flex items-start gap-3.5">
                <span className="h-9 w-9 rounded-xl bg-white/10 text-[#86D7E5] flex items-center justify-center shrink-0">
                  <FiMapPin />
                </span>
                <div>
                  <p className="font-semibold text-white">Flagship Studio</p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    42 Linking Road, Bandra West, Mumbai 400050
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="h-9 w-9 rounded-xl bg-white/10 text-[#86D7E5] flex items-center justify-center shrink-0">
                  <FiMail />
                </span>
                <div>
                  <p className="font-semibold text-white">Email Support</p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    support@onecart.store
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="h-9 w-9 rounded-xl bg-white/10 text-[#86D7E5] flex items-center justify-center shrink-0">
                  <FiPhone />
                </span>
                <div>
                  <p className="font-semibold text-white">Phone Concierge</p>
                  <p className="text-xs text-slate-300 mt-0.5">+91 98765 43210</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="h-9 w-9 rounded-xl bg-white/10 text-[#86D7E5] flex items-center justify-center shrink-0">
                  <FiClock />
                </span>
                <div>
                  <p className="font-semibold text-white">Studio Hours</p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Monday – Saturday, 9:00 AM – 7:00 PM IST
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 rounded-xl bg-white/[0.06] border border-white/10 p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                Careers at One Cart
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Passionate about minimalist fashion &amp; engineering? Write to{" "}
                <span className="text-[#86D7E5] font-medium">
                  careers@onecart.store
                </span>
                .
              </p>
            </div>
          </aside>

          {/* Right Interactive Contact Form */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-10 flex flex-col justify-center">
            <div className="mb-6 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D9488]">
                Direct Inquiry
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[#081B20]">
                Send us a message
              </h2>
              <p className="text-sm text-slate-500">
                Choose a topic below and our concierge team will get right back to you.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                <FiAlertCircle className="shrink-0 text-base" />
                <span>{error}</span>
              </div>
            )}

            {submitted && (
              <div
                role="status"
                className="mb-5 flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800"
              >
                <FiCheckCircle className="shrink-0 text-base text-[#0D9488]" />
                <span>
                  Message received! Our stylists will respond within 24 hours.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-[#081B20] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Aryan Bhute"
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF8F5]/70 px-4 py-2.5 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-[#081B20] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF8F5]/70 px-4 py-2.5 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-sm font-semibold text-[#081B20] mb-1.5"
                >
                  Topic
                </label>
                <select
                  id="contact-topic"
                  name="topic"
                  value={form.topic}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-[#FAF8F5]/70 px-4 py-2.5 text-sm font-medium text-[#081B20] focus:border-[#081B20] focus:bg-white focus:outline-none"
                >
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-[#081B20] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Share your order ID, sizing question, or feedback..."
                  className="w-full rounded-lg border border-slate-200 bg-[#FAF8F5]/70 px-4 py-2.5 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#081B20] px-7 py-3 text-sm font-semibold text-white hover:bg-[#F97316] transition cursor-pointer"
              >
                <FiSend className="text-sm" />
                Send Message
              </button>
            </form>
          </div>
        </section>

        {/* Full-Width FAQ Section */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F97316]">
              Quick Answers
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#081B20] mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-200 bg-[#FAF8F5]/50 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-bold text-sm text-[#081B20] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <FiChevronDown
                      className={`shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#F97316]" : "text-slate-400"
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm leading-relaxed text-slate-600 border-t border-slate-200/70 pt-3 bg-white">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Contact;
