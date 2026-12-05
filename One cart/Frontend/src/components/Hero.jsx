import { useContext, useEffect, useState } from "react";
import { assets } from "../assets/assets";
import { userDataContext } from "../context/UserContext";

const HERO_SLIDES = [
  {
    tag: "SEASON SALE • UP TO 30% OFF",
    headlineLine1: "Choose Your Perfect",
    headlineLine2: "Fashion Fit",
    highlight: "Now on Sale!",
    description:
      "Minimal silhouettes, breathable linens, and tailored outerwear designed for effortless everyday wear.",
    ctaLabel: "Shop the Drop",
    category: "All",
    images: {
      tall: assets.catWomen,
      topRight: assets.prodOvershirt,
      bottomRight: assets.prodKnit,
    },
  },
  {
    tag: "MENSWEAR EDIT • 2026",
    headlineLine1: "Sharp Outerwear.",
    headlineLine2: "Built to Layer.",
    highlight: "Explore Menswear",
    description:
      "Structured brushed wool coats and slate-teal overshirts crafted with clean architectural lines.",
    ctaLabel: "Shop Men",
    category: "Men",
    images: {
      tall: assets.authBanner,
      topRight: assets.prodOvershirt,
      bottomRight: assets.heroLookbook,
    },
  },
  {
    tag: "WOMENSWEAR STUDIO",
    headlineLine1: "Effortless Form.",
    headlineLine2: "Pure Linen & Wool.",
    highlight: "Fresh Arrivals",
    description:
      "Tailored double-breasted blazers and fluid linen shirt dresses made to move from desk to dinner.",
    ctaLabel: "Shop Women",
    category: "Women",
    images: {
      tall: assets.prodDress,
      topRight: assets.catWomen,
      bottomRight: assets.heroLookbook,
    },
  },
  {
    tag: "KIDS COLLECTION",
    headlineLine1: "Soft Organic Layers",
    headlineLine2: "Made for Play.",
    highlight: "New Kids Edit",
    description:
      "Cozy cable-knit cardigans and breathable everyday cotton staples built for all-day comfort.",
    ctaLabel: "Shop Kids",
    category: "Kids",
    images: {
      tall: assets.catKids,
      topRight: assets.prodKnit,
      bottomRight: assets.heroLookbook,
    },
  },
];

function Hero({ onExploreCategory }) {
  const { userData } = useContext(userDataContext) || {};
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];
  const firstName = userData?.name ? userData.name.trim().split(" ")[0] : "";

  const handleCtaClick = () => {
    onExploreCategory?.(currentSlide.category);
    const el = document.getElementById("collections");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="w-full bg-[#081B20] overflow-hidden border-b border-white/10">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px] lg:min-h-[600px]">
        {/* Left 50% Bold Minimalist Typography Panel */}
        <div className="lg:col-span-6 flex flex-col justify-between px-6 py-12 sm:px-12 lg:px-16 xl:px-20 bg-[#081B20]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#86D7E5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" />
              {firstName ? `Welcome back, ${firstName}` : currentSlide.tag}
            </span>
            <span className="text-xs font-mono text-slate-400">
              0{slideIndex + 1} / 0{HERO_SLIDES.length}
            </span>
          </div>

          <div className="my-auto py-8 space-y-6 max-w-xl">
            <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl xl:text-[56px] font-bold tracking-tight leading-[1.06] text-[#86D7E5]">
              <span className="block">{currentSlide.headlineLine1}</span>
              <span className="block">{currentSlide.headlineLine2}</span>
              <span className="block text-white mt-1">{currentSlide.highlight}</span>
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-slate-300 max-w-md">
              {currentSlide.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleCtaClick}
                className="rounded-full bg-[#F97316] px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#EA580C] active:scale-[0.98] transition cursor-pointer"
              >
                {currentSlide.ctaLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onExploreCategory?.("All");
                  const el = document.getElementById("categories");
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition cursor-pointer"
              >
                Explore Categories
              </button>
            </div>
          </div>

          {/* Interactive 4-Dot Pagination (Matching Reference Vibe) */}
          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-3" role="tablist" aria-label="Hero slides">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === slideIndex;
                return (
                  <button
                    key={slide.tag}
                    type="button"
                    aria-label={`Show slide ${idx + 1}`}
                    aria-selected={isActive}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-3 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-7 bg-[#F97316]"
                        : "w-3 bg-white/85 hover:bg-[#86D7E5]"
                    }`}
                  />
                );
              })}
            </div>

            <span className="hidden sm:inline text-xs tracking-wider uppercase text-slate-400">
              Men • Women • Kids
            </span>
          </div>
        </div>

        {/* Right 50% Asymmetric 3-Photo Editorial Collage */}
        <div className="lg:col-span-6 grid grid-cols-12 grid-rows-2 gap-1.5 bg-white p-1.5 min-h-[380px] sm:min-h-[460px] lg:min-h-full">
          {/* Tall Vertical Main Image */}
          <div className="col-span-7 row-span-2 relative overflow-hidden bg-[#F1EFEA]">
            <img
              src={currentSlide.images.tall}
              alt={currentSlide.headlineLine2}
              className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>

          {/* Top Right Stack */}
          <div className="col-span-5 row-span-1 relative overflow-hidden bg-[#F1EFEA]">
            <img
              src={currentSlide.images.topRight}
              alt="Featured garment"
              className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>

          {/* Bottom Right Stack */}
          <div className="col-span-5 row-span-1 relative overflow-hidden bg-[#F1EFEA]">
            <img
              src={currentSlide.images.bottomRight}
              alt="Seasonal styling"
              className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
