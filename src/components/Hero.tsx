import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND_IMAGES } from '../data/catalog';
import { SafeImage } from './BrandMark';

interface HeroProps {
  onBuildHamper: () => void;
  onExploreGifts: () => void;
  onShopFestiveBasket: () => void;
}

export function Hero({
  onBuildHamper,
  onExploreGifts,
  onShopFestiveBasket,
}: HeroProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#E4DFD3] bg-[#F9F7F2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-4">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-wider text-[#C86D51]">
                The Blue Flute
                <span className="mx-2 text-[#2B2B2B]/30" aria-hidden="true">·</span>
                Curated &amp; Corporate Gifting
                <span className="mx-2 text-[#2B2B2B]/30" aria-hidden="true">·</span>
                Hampers ₹1,000 Onwards
              </p>

              <h1 className="font-serif text-[clamp(2.35rem,4vw,3.65rem)] font-semibold leading-[1.08] tracking-tight text-[#1E3A5F] text-balance">
                Thoughtful Gifting, Crafted to Delight.
              </h1>

              <p className="text-base lg:text-[17px] leading-relaxed text-[#5E5B55] max-w-md">
                The Blue Flute crafts curated festive baskets, custom gift boxes, and elevated corporate hampers starting at ₹1,000 onwards—with a tree planted for every order.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={onBuildHamper}
                  className="px-6 py-3.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center gap-2 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Build Your Own Box
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onExploreGifts}
                  className="px-6 py-3.5 rounded-lg border border-[#1E3A5F]/35 hover:border-[#1E3A5F] hover:bg-[#1E3A5F]/5 text-[#1E3A5F] text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Curated Hampers
                </button>
              </div>
            </div>

            {/* Quiet unboxed gifting proof row */}
            <div className="mt-10 pt-6 border-t border-[#E4DFD3] grid grid-cols-3 gap-4">
              <div>
                <p className="font-serif text-xl font-semibold text-[#1E3A5F] tabular-nums">
                  ₹1,000+
                </p>
                <p className="text-xs text-[#5E5B55] mt-0.5 leading-snug">
                  Curated hampers onwards
                </p>
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-[#1E3A5F] tabular-nums">
                  12,000+
                </p>
                <p className="text-xs text-[#5E5B55] mt-0.5 leading-snug">
                  Pin codes delivered pan-India
                </p>
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-[#1E3A5F] tabular-nums">
                  1 Order
                </p>
                <p className="text-xs text-[#5E5B55] mt-0.5 leading-snug">
                  Plants a native tree
                </p>
              </div>
            </div>
          </div>

          {/* Right Lifestyle Editorial Banner — Festive Luxury Christmas Basket */}
          <div className="lg:col-span-7 flex">
            <div className="relative w-full min-h-[340px] sm:min-h-[440px] lg:min-h-[540px] rounded-2xl overflow-hidden bg-[#EFECE3]">
              <SafeImage
                src={BRAND_IMAGES.christmasFestive}
                alt="The Blue Flute Festive Luxury Christmas Hamper featuring a woven Santa rope basket filled with rich plum cake, box of 9 artisanal chocolates, tiramisu almonds, rose cashews, festive cookies, cheese straws, hot chocolate bomb in a festive ceramic mug, ceramic aroma diffuser with wax melts, and small Christmas tree"
                className="w-full h-full object-cover object-center"
                fallbackTitle="The Festive Luxury Christmas Hamper"
                priority
              />
              {/* Measured contrast scrim for quiet editorial caption */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#18232E]/90 via-[#18232E]/50 to-transparent p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#F9F7F2]/85 tracking-wide tabular-nums">
                    Featured Festive Basket
                    <span className="mx-2 text-[#F9F7F2]/40" aria-hidden="true">·</span>
                    ₹1,000 onwards
                    <span className="mx-2 text-[#F9F7F2]/40" aria-hidden="true">·</span>
                    Shown Basket ₹5,500
                  </p>
                  <p className="font-serif text-lg sm:text-xl text-[#F9F7F2] mt-1">
                    The Festive Luxury Christmas Hamper — 11 Handpicked Indulgences.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onShopFestiveBasket}
                  className="text-xs font-medium text-[#F9F7F2] border-b border-[#F9F7F2]/70 hover:border-[#F9F7F2] pb-0.5 self-start sm:self-end whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Shop this basket
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
