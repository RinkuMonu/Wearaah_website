import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiCheckCircle, FiShield, FiFeather, FiArrowRight, FiSmile, FiTarget } from "react-icons/fi";

export default function OurStory() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-white text-neutral-900 font-sans">
      <style>{`
        @keyframes fadeUpIn {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-up {
          animation: fadeUpIn 0.6s ease-out both;
        }
        .animate-fade-up-delay-1 {
          animation: fadeUpIn 0.6s ease-out 0.1s both;
        }
        .animate-fade-up-delay-2 {
          animation: fadeUpIn 0.6s ease-out 0.2s both;
        }
        .animate-fade-up-delay-3 {
          animation: fadeUpIn 0.6s ease-out 0.3s both;
        }
      `}</style>
      {/* ─── 1. HERO HEADER ─── */}
      <section className="bg-neutral-50 border-b border-neutral-200 py-14 sm:py-20 px-6 sm:px-8 text-center">
        <div className="max-w-4xl mx-auto animate-fade-up">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#08266B] bg-[#08266B]/5 px-3 py-1 rounded-full inline-block mb-3">
            Our Brand Story
          </span>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-neutral-900 mt-2 mb-4">
            About Wearaah
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Men's fashion crafted for everyday confidence, modern style, and uncompromising comfort.
          </p>
        </div>
      </section>

      {/* ─── 2. MAIN INTRO STATEMENT ─── */}
      <section className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
        <div className="bg-[#F8F9FA] border border-neutral-200/80 p-8 sm:p-12 rounded-sm shadow-2xs animate-fade-up-delay-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-[#08266B]/30">
          <div className="max-w-3xl mx-auto space-y-6 text-center sm:text-left">
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-neutral-900 border-b border-neutral-200 pb-4">
              Modern Style Meets Daily Comfort
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-neutral-700 leading-relaxed font-normal">
              <p>
                <strong>Wearaah</strong> is a men's fashion brand focused on bringing modern style, comfort and quality together. We believe that everyday fashion should be simple, stylish and comfortable.
              </p>
              <p>
                Our collection is designed for men who appreciate contemporary fashion, timeless styles and everyday essentials.
              </p>
              <p>
                At Wearaah, our aim is to make fashion accessible while maintaining quality, comfort and a great shopping experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. THREE REQUIRED SECTIONS ─── */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
          
          {/* Section 1: Who We Are */}
          <div className="group bg-white border border-neutral-200 p-8 rounded-sm shadow-2xs flex flex-col justify-between hover:border-[#08266B]/40 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-300 animate-fade-up-delay-1">
            <div>
              <div className="w-12 h-12 rounded-full bg-[#08266B]/10 text-[#08266B] flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <FiTarget size={22} />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#08266B]">
                01 • Identity
              </span>
              <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-neutral-900 mt-1 mb-4">
                Who We Are
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed font-normal">
                Wearaah is a dedicated Indian menswear destination created for the contemporary man. We curate wardrobe staples—from versatile shirts and premium casual trousers to engineered denims—designed to look effortless and feel natural in any environment.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-neutral-100 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              Tailored For Modern Men
            </div>
          </div>

          {/* Section 2: Our Fashion Philosophy */}
          <div className="group bg-white border border-neutral-200 p-8 rounded-sm shadow-2xs flex flex-col justify-between hover:border-[#08266B]/40 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-300 animate-fade-up-delay-2">
            <div>
              <div className="w-12 h-12 rounded-full bg-[#08266B]/10 text-[#08266B] flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <FiFeather size={22} />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#08266B]">
                02 • Belief
              </span>
              <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-neutral-900 mt-1 mb-4">
                Our Fashion Philosophy
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed font-normal">
                True style does not have to be complex or uncomfortable. We champion clean silhouettes, neutral palettes, and refined cuts that simplify dressing well. Clothes should empower you to move with freedom, ease, and understated confidence all day long.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-neutral-100 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              Simplicity • Versatility • Ease
            </div>
          </div>

          {/* Section 3: Our Commitment to Quality */}
          <div className="group bg-white border border-neutral-200 p-8 rounded-sm shadow-2xs flex flex-col justify-between hover:border-[#08266B]/40 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-300 animate-fade-up-delay-3">
            <div>
              <div className="w-12 h-12 rounded-full bg-[#08266B]/10 text-[#08266B] flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <FiShield size={22} />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#08266B]">
                03 • Promise
              </span>
              <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-neutral-900 mt-1 mb-4">
                Our Commitment to Quality
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed font-normal">
                Every fabric is thoroughly evaluated for breathability, color retention, and seam durability. From fabric selection through to the final stitch, we ensure high standards of craftsmanship so your garments stay sharp wear after wear.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-neutral-100 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              Tested Fabrics • Precision Stitching
            </div>
          </div>

        </div>
      </section>

      {/* ─── 4. SIMPLE CALL TO ACTION ─── */}
      <section className="bg-neutral-900 text-white py-14 px-6 sm:px-8 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
            Experience Wearaah Today
          </h2>
          <p className="mt-2 text-sm text-neutral-400">
            Discover our collection of modern menswear crafted for your daily wardrobe.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/mens"
              className="px-7 py-3.5 bg-white text-neutral-900 hover:bg-neutral-200 text-xs font-bold uppercase tracking-[0.16em] transition-all flex items-center gap-2"
            >
              <span>Explore Collection</span>
              <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
