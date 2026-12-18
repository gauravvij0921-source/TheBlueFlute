import React, { useEffect, useRef, useState } from 'react';
import { TESTIMONIALS } from '../data/catalog';

interface CounterMetric {
  target: number;
  suffix: string;
  label: string;
  context: string;
}

const BRAND_METRICS: CounterMetric[] = [
  {
    target: 50000,
    suffix: '+',
    label: 'Curated Hampers Delivered',
    context: 'Celebration baskets, corporate welcome kits, and festive editions since 2023',
  },
  {
    target: 4280,
    suffix: '+',
    label: 'Native Trees Planted',
    context: 'One sapling planted with partner nurseries for every gifting order fulfilled',
  },
  {
    target: 124,
    suffix: '+',
    label: 'Indian Craft Studios',
    context: 'Chocolatiers, studio potters, weavers, and small-batch makers across 9 regions',
  },
  {
    target: 12000,
    suffix: '+',
    label: 'Pan-India Pin Codes',
    context: 'Single-dashboard multi-address dispatch to offices and remote homes',
  },
];

function AnimatedNumber({
  target,
  suffix,
  active,
}: {
  target: number;
  suffix: string;
  active: boolean;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    const duration = 1200;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [active, target]);

  return (
    <span className="tabular-nums">
      {value.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

export function ImpactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="our-impact"
      ref={sectionRef}
      className="py-16 lg:py-24 bg-[#1E3A5F] text-[#F9F7F2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium tracking-wider text-[#B6CEB8] mb-2">
            The Blue Flute Promise
            <span className="mx-2 text-[#F9F7F2]/35" aria-hidden="true">·</span>
            Crafted with Care
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F9F7F2] tracking-tight text-balance">
            Memorable Unboxing, Rooted in Generosity
          </h2>
          <p className="text-sm sm:text-base text-[#F9F7F2]/80 mt-3 leading-relaxed">
            Every hamper from The Blue Flute celebrates fine Indian craftsmanship and effortless pan-India delivery—and as our quiet thank-you, we plant a native tree for every order you place.
          </p>
        </div>

        {/* Animated 4-Column Counter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-14 border-b border-[#F9F7F2]/15">
          {BRAND_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="p-6 rounded-xl bg-[#25456E] border border-[#F9F7F2]/12 flex flex-col justify-between"
            >
              <p className="font-serif text-4xl font-semibold text-[#F9F7F2] tracking-tight">
                <AnimatedNumber
                  target={metric.target}
                  suffix={metric.suffix}
                  active={visible}
                />
              </p>
              <div className="mt-4">
                <p className="text-sm font-semibold text-[#F9F7F2] tracking-wide">
                  {metric.label}
                </p>
                <p className="text-xs text-[#F9F7F2]/75 mt-1.5 leading-relaxed">
                  {metric.context}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Claim-to-Proof Adjacent Testimonials */}
        <div className="pt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h3 className="font-serif text-2xl font-semibold text-[#F9F7F2]">
              Loved by Hosts, Brands & People Teams
            </h3>
            <p className="text-xs text-[#F9F7F2]/75">
              Verified gifting orders · 2024–2026
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="p-6 rounded-xl bg-[#18304F] border border-[#F9F7F2]/12 flex flex-col justify-between"
              >
                <blockquote className="text-sm text-[#F9F7F2]/90 leading-relaxed">
                  “{item.quote}”
                </blockquote>

                <figcaption className="mt-6 pt-4 border-t border-[#F9F7F2]/12">
                  <p className="text-sm font-semibold text-[#F9F7F2]">
                    {item.author}
                  </p>
                  <p className="text-xs text-[#F9F7F2]/70 mt-0.5">
                    {item.role}, {item.organization}
                  </p>
                  <p className="text-xs text-[#B6CEB8] font-medium mt-2 tabular-nums">
                    {item.outcome}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
