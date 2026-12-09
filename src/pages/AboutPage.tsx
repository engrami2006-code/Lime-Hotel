import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { LuxuryImage } from '../components/LuxuryImage';
import { useHotel } from '../context/HotelContext';
import { HOTEL_HERO_IMAGE } from '../data/seedData';

const PILLARS = [
  {
    index: '01',
    title: 'Quiet Architectural Materiality',
    description:
      'Built exclusively with honed Italian travertine, reclaimed Napa Valley oak, and breathable mineral limewash, every room ages gracefully alongside the surrounding forest.',
  },
  {
    index: '02',
    title: 'Botanical Stewardship',
    description:
      'Seventy-eight percent of our estate remains protected coastal redwood and olive woodland, irrigated by closed-loop rainwater harvesting and solar thermal energy.',
  },
  {
    index: '03',
    title: 'Unscripted Hospitality',
    description:
      'With only thirty private residences on eighteen acres, our hosts remember how you take your morning espresso and tailor every excursion without intrusion.',
  },
];

export const AboutPage: React.FC = () => {
  const { navigate } = useHotel();

  return (
    <div className="bg-[#FAF8F4] min-h-screen">
      {/* Editorial Hero */}
      <section className="bg-[#EFECE4] border-b border-[#E2DDD0] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23]">
              Our Philosophy
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#143024] leading-[1.1]">
              Crafted for Stillness, Anchored in Nature
            </h1>
            <p className="text-base text-[#3C423E] leading-relaxed">
              Founded in St. Helena in 2021, LIME HOTEL was conceived as an antidote to hurried
              grand hotels. Our thirty suites and private pavilions are nestled discreetly along a
              forested ridge, inviting guests to slow down to the cadence of vineyard mornings and
              warm mineral waters.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate({ page: 'rooms' })}
                className="px-6 py-3 rounded-lg bg-[#143024] hover:bg-[#1B3F30] text-[#FAF8F4] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Explore Our Suites</span>
                <ArrowRight className="w-4 h-4 text-[#8EC43B]" />
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'contact' })}
                className="px-6 py-3 rounded-lg border border-[#143024] text-[#143024] hover:bg-[#143024] hover:text-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer"
              >
                Speak with Concierge
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#DCD6C8]">
              <LuxuryImage
                src={HOTEL_HERO_IMAGE}
                alt="LIME HOTEL main architectural pavilion and forest reflecting pool"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="max-w-xl mb-12">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23] mb-2">
            Design &amp; Service Standards
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#143024]">
            The Principles Behind Every Stay
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {PILLARS.map((pillar) => (
            <div key={pillar.index} className="pt-6 border-t border-[#DCD6C8] space-y-3">
              <h3 className="font-serif text-2xl font-semibold text-[#143024]">
                {pillar.index}. {pillar.title}
              </h3>
              <p className="text-sm text-[#4B524E] leading-relaxed">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Estate Metrics & Guest Commitment */}
      <section className="bg-[#143024] text-[#FAF8F4] py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#8EC43B]">
              Commitment to Excellence
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
              Bespoke Hospitality in Numbers
            </h2>
            <p className="text-sm text-[#D8DDD8] leading-relaxed">
              Every operational choice prioritizes privacy, acoustic calm, and effortless service.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="border-t border-[#2A5341] pt-4">
              <p className="font-serif text-4xl font-semibold text-[#FAF8F4] tabular-nums">30</p>
              <p className="text-xs text-[#B3C3BA] mt-1">Private Suites &amp; Residences</p>
            </div>
            <div className="border-t border-[#2A5341] pt-4">
              <p className="font-serif text-4xl font-semibold text-[#FAF8F4] tabular-nums">18 ac</p>
              <p className="text-xs text-[#B3C3BA] mt-1">Protected Redwood Estate</p>
            </div>
            <div className="border-t border-[#2A5341] pt-4">
              <p className="font-serif text-4xl font-semibold text-[#FAF8F4] tabular-nums">3 : 1</p>
              <p className="text-xs text-[#B3C3BA] mt-1">Staff-to-Suite Care Ratio</p>
            </div>
          </div>
        </div>
      </section>

      {/* Culinary & Wellness Highlights */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="bg-white rounded-xl border border-[#E6E1D6] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-[#143024]">
              Culinary Provenance
            </h3>
            <p className="text-sm text-[#4B524E] leading-relaxed">
              Our kitchen partners exclusively with Napa and Sonoma biodynamic growers within a
              25-mile radius, baking heirloom sourdough daily and pressing estate olive oil each
              autumn.
            </p>
            <ul className="space-y-2 text-sm text-[#2A302C]">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#6C9B23]" />
                <span>Zero single-use plastics across all residences</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#6C9B23]" />
                <span>100% organic GOTS-certified Belgian bedding</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-[#143024]">
              Private Arrivals &amp; Events
            </h3>
            <p className="text-sm text-[#4B524E] leading-relaxed">
              Whether arranging an intimate executive board retreat or a multi-suite family buyout,
              our estate concierge coordinates bespoke menus, wine tastings, and private transfers.
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'booking' })}
              className="px-5 py-2.5 rounded-lg bg-[#143024] text-[#FAF8F4] text-sm font-medium hover:bg-[#1B3F30] transition-colors cursor-pointer"
            >
              Reserve Your Dates
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
