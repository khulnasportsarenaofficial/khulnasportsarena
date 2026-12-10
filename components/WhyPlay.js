import React from "react";
import Link from "next/link";
import { Lightbulb, Video, ShowerHead, ShieldCheck, ArrowRight } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: Lightbulb,
    title: "Pro LED Lighting",
    description:
      "Stadium-grade high-intensity floodlights for crystal-clear night matches.",
  },
  {
    icon: Video,
    title: "Goal Video Recording",
    description:
      "Up to 3 goal highlights recorded per slot so you never miss your best plays.",
  },
  {
    icon: ShowerHead,
    title: "Premium Amenities",
    description:
      "Clean washrooms, showers, changing rooms, and chilled drinking water on-site.",
  },
  {
    icon: ShieldCheck,
    title: "Complete Match Gear",
    description:
      "Goalkeeping gloves, aprons, first aid kit, and football & cricket accessories.",
  },
];

const WhyPlay = () => {
  return (
    <section className="why-play">
      <div className="ksa-container">
        <div className="why-play__header">
          <h2 className="why-play__heading">Why Play at Khulna Sports Arena?</h2>
          <Link href="/facilities" className="why-play__all-link">
            <span>View All Facilities</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="why-play__grid">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="highlight-card">
                <div className="highlight-card__icon-wrap">
                  <Icon size={36} strokeWidth={1.8} />
                </div>
                <h3 className="highlight-card__title">{item.title}</h3>
                <p className="highlight-card__desc">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyPlay;
