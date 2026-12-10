import React from "react";
import Link from "next/link";
import {
  HeartPulse,
  Droplets,
  Video,
  Hand,
  Shirt,
  DoorOpen,
  ShowerHead,
  Trophy,
  Calendar,
  ShieldAlert,
} from "lucide-react";

const FACILITIES_LIST = [
  {
    icon: HeartPulse,
    title: "First Aid",
    description:
      "On-site medical first aid kit ready for immediate care during any match.",
  },
  {
    icon: Droplets,
    title: "Cold Water",
    description:
      "Chilled purified drinking water available on-site to keep players hydrated.",
  },
  {
    icon: Video,
    title: "Goal Video Recording",
    description:
      "Capture up to 3 unforgettable goal highlights recorded per booking slot.",
  },
  {
    icon: Hand,
    title: "Goalkeeping Gloves",
    description:
      "Quality goalkeeping gloves available so your keeper is always match-ready.",
  },
  {
    icon: Shirt,
    title: "Match Aprons",
    description:
      "Clean team bibs and aprons provided to easily distinguish squads on the pitch.",
  },
  {
    icon: DoorOpen,
    title: "Changing Room",
    description:
      "Dedicated, spacious changing rooms for teams before and after games.",
  },
  {
    icon: ShowerHead,
    title: "Washroom & Shower",
    description:
      "Clean, well-maintained washrooms and shower facilities for all players.",
  },
  {
    icon: Trophy,
    title: "Cricket & Football Gear",
    description:
      "Complete football and cricket accessories available right at the arena.",
  },
];

const Facilites = () => {
  return (
    <section className="our-facilities">
      <div className="ksa-container">
        <div className="our-facilities__header">
          <h1 className="our-facilities__heading">Our Facilities</h1>
          <p className="our-facilities__subtitle">
            Everything your squad needs for a pro-level match experience at
            Khulna Sports Arena.
          </p>
        </div>

        <div className="our-facilities__grid">
          {FACILITIES_LIST.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="facility-card">
                <div className="facility-card__icon">
                  <Icon size={34} strokeWidth={1.8} />
                </div>
                <h3 className="facility-card__title">{item.title}</h3>
                <p className="facility-card__desc">{item.description}</p>
              </div>
            );
          })}
        </div>

        <div className="our-facilities__rules">
          <div className="our-facilities__rules-head">
            <ShieldAlert size={20} className="our-facilities__rules-icon" />
            <h2 className="our-facilities__rules-title">
              Rules &amp; Regulations
            </h2>
          </div>
          <p className="our-facilities__rules-text">
            Please maintain cleanliness inside the arena. No smoking allowed on
            the turf. Arrive 10 minutes before your slot time and wear proper
            turf footwear.
          </p>
        </div>

        <div className="our-facilities__cta-wrap">
          <Link href="/booking" className="our-facilities__cta">
            <Calendar size={16} />
            <span>Book Your Slot Now</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Facilites;
