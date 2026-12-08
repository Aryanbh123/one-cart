import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import Footer from "../components/Footer";
import Nav from "../components/Nav";

const BRAND_PILLARS = [
  {
    step: "01",
    title: "Natural Fabrics First",
    detail:
      "Breathable European linens, brushed wool blends, and combed organic cotton selected for long-term wear.",
  },
  {
    step: "02",
    title: "Precision Tailoring",
    detail:
      "Every shoulder seam, drape, and sleeve length is tested across real silhouettes for Men, Women, and Kids.",
  },
  {
    step: "03",
    title: "Honest Pricing",
    detail:
      "Direct-from-atelier sourcing removes middleman markups so elevated outerwear stays accessible.",
  },
  {
    step: "04",
    title: "Built to Re-Wear",
    detail:
      "Timeless slate, ivory, and emerald tones that pair across seasons instead of fading after one trend cycle.",
  },
];

const WHY_CARDS = [
  {
    icon: assets.qualityIcon,
    title: "Verified Quality Assurance",
    description:
      "Each batch undergoes stitching, colorfastness, and fabric-weight inspection before entering our catalog.",
  },
  {
    icon: assets.exchangeIcon,
    title: "Seamless Fit Exchanges",
    description:
      "Unsure between two sizes? Swap effortlessly within 7 days with instant doorstep pickup.",
  },
  {
    icon: assets.supportIcon,
    title: "Personal Styling Support",
    description:
      "Real styling advisors available Monday through Saturday to help with sizing, gifting, and care.",
  },
];

function About() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F1F3F6] text-[#081B20]">
      <Nav />

      <main className="flex-1 w-full">
        {/* Full-Width 50/50 Editorial Split Hero */}
        <section className="bg-[#081B20] border-b border-white/10 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
            <div className="lg:col-span-6 flex flex-col justify-between px-6 py-12 sm:px-10 lg:px-14">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#86D7E5]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" />
                About One Cart
              </span>

              <div className="my-auto py-8 space-y-5 max-w-xl">
                <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#86D7E5]">
                  Minimal Design.
                  <span className="block">Honest Fabrics.</span>
                  <span className="block text-white mt-1">
                    Crafted to Endure.
                  </span>
                </h1>
                <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                  One Cart started with a simple belief: building a great wardrobe should not require chasing fleeting trends. We curate architectural outerwear, fluid linens, and soft everyday knits for Men, Women, and Kids.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/collections"
                    className="rounded-lg bg-[#F97316] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#EA580C] transition"
                  >
                    Explore Collections
                  </Link>
                  <Link
                    to="/contact"
                    className="rounded-lg border border-white/25 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition"
                  >
                    Contact Studio
                  </Link>
                </div>
              </div>

              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                Mumbai Atelier • Serving Across India
              </p>
            </div>

            <div className="lg:col-span-6 relative min-h-[340px] bg-[#F1EFEA]">
              <img
                src={assets.heroLookbook}
                alt="One Cart editorial fashion showcase"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </section>

        <div className="w-full px-3 sm:px-5 lg:px-6 py-4 space-y-4">
          {/* Architectural Pillars */}
          <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              {BRAND_PILLARS.map((item) => (
                <div key={item.step} className="p-6 sm:p-8 space-y-3">
                  <span className="font-mono text-xs font-bold tracking-widest text-[#F97316]">
                    {item.step}
                  </span>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#081B20]">
                    {item.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-500">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Why Shop One Cart */}
          <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D9488]">
                The One Cart Standard
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#081B20] mt-1">
                Why customers choose us
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {WHY_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-slate-200 bg-[#FAF8F5]/60 p-6 space-y-3"
                >
                  <img src={card.icon} alt="" className="h-11 w-11" />
                  <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#081B20]">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="rounded-xl bg-[#081B20] px-6 py-10 sm:px-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#86D7E5]">
                Ready to update your rotation?
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-white">
                Discover our latest wool coats, linen dresses &amp; knitwear.
              </h2>
            </div>
            <Link
              to="/collections"
              className="w-fit rounded-lg bg-[#F97316] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#EA580C] transition shrink-0"
            >
              Shop Now →
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default About;
