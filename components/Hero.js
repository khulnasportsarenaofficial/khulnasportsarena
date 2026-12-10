"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MapPin, CalendarDays, Search, Star } from "lucide-react";

import SlideOne from "@/public/images/slideone.webp";
import SlideTwo from "@/public/images/slidetwo.webp";
import SlideThree from "@/public/images/slidethree.webp";

import MessiImg from "@/public/images/players/messi.jpg";
import RonaldoImg from "@/public/images/players/ronaldo.jpg";
import MbappeImg from "@/public/images/players/mbappe.jpg";
import HaalandImg from "@/public/images/players/haaland.jpg";

const HERO_SLIDES = [SlideOne, SlideTwo, SlideThree];

const HERO_PLAYERS = [
  {
    name: "Lionel Messi",
    tag: "Playmaker",
    image: MessiImg,
  },
  {
    name: "Cristiano Ronaldo",
    tag: "Icon",
    image: RonaldoImg,
  },
  {
    name: "Kylian Mbappé",
    tag: "Speedster",
    image: MbappeImg,
  },
  {
    name: "Erling Haaland",
    tag: "Finisher",
    image: HaalandImg,
  },
];

const getTodayDhaka = () => {
  try {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  } catch {
    return new Date().toISOString().split("T")[0];
  }
};

const Hero = () => {
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedDate, setSelectedDate] = useState(() => getTodayDhaka());
  const minDate = getTodayDhaka();

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const targetDate = selectedDate || minDate;
    router.push(`/booking?date=${encodeURIComponent(targetDate)}`);
  };

  return (
    <>
      <section className="hero" id="home-hero">
        <div className="hero__slides" aria-hidden="true">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={idx}
              className={`hero__slide ${idx === activeSlide ? "hero__slide--active" : ""}`}
            >
              <Image
                src={slide}
                alt={`Khulna Sports Arena Turf View ${idx + 1}`}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="hero__slide-img"
              />
            </div>
          ))}
        </div>

        <div className="hero__overlay" aria-hidden="true" />

        {/* Subtle Atmospheric Desktop Flank Silhouettes */}
        <div className="hero__flanks" aria-hidden="true">
          <div className="hero__flank hero__flank--left">
            <Image
              src={MessiImg}
              alt=""
              fill
              sizes="340px"
              className="hero__flank-img"
            />
          </div>
          <div className="hero__flank hero__flank--right">
            <Image
              src={RonaldoImg}
              alt=""
              fill
              sizes="340px"
              className="hero__flank-img"
            />
          </div>
        </div>

        <div className="ksa-container hero__inner">
          <div className="hero__content">
            <h1 className="hero__title">
              <span className="hero__title-main">Welcome TO </span>
              <span className="hero__title-accent">KHULNA SPORTS ARENA</span>
            </h1>

            <p className="hero__lead">
              The Home of Football in Khulna — Premium turf booking platform with
              instant confirmation.
            </p>

            {/* Quick Search Bar: Fixed Khulna Location (non-selectable) + Date Only */}
            <form
              className="hero__search-bar"
              onSubmit={handleSearchSubmit}
              aria-label="Quick Slot Search"
            >
              <div className="hero__search-field hero__search-field--static">
                <span className="hero__search-label">
                  <MapPin size={13} />
                  LOCATION
                </span>
                <span className="hero__search-static-value">KHULNA</span>
              </div>

              <div className="hero__search-field hero__search-field--date">
                <label htmlFor="hero-booking-date" className="hero__search-label">
                  <CalendarDays size={13} />
                  DATE
                </label>
                <input
                  id="hero-booking-date"
                  type="date"
                  className="hero__date-input"
                  min={minDate}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="hero__search-btn">
                <span>Search Slots</span>
                <Search size={16} />
              </button>
            </form>

            {/* Hero Football Legends Showcase Strip */}
            <div className="hero__players-wrap">
              <div className="hero__players-eyebrow">
                <span className="hero__players-line" />
                <span>PLAY LIKE THE LEGENDS</span>
                <span className="hero__players-line" />
              </div>

              <div className="hero__players-grid">
                {HERO_PLAYERS.map((player) => (
                  <div key={player.name} className="hero__player-card">
                    <Image
                      src={player.image}
                      alt={player.name}
                      fill
                      sizes="(max-width: 640px) 45vw, 210px"
                      className="hero__player-img"
                    />
                    <div className="hero__player-fade" />
                    <div className="hero__player-info">
                      <span className="hero__player-tag">{player.tag}</span>
                      <span className="hero__player-name">{player.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Network Stats Banner */}
      <section className="stats-banner" aria-label="Arena Highlights">
        <div className="ksa-container">
          <div className="stats-banner__grid">
            <div className="stats-banner__item">
              <div className="stats-banner__value">KHULNA #1</div>
              <div className="stats-banner__label">PREMIER TURF ARENA</div>
            </div>
            <div className="stats-banner__item">
              <div className="stats-banner__value">2600+</div>
              <div className="stats-banner__label">MATCHES PLAYED</div>
            </div>
            <div className="stats-banner__item">
              <div className="stats-banner__value stats-banner__value--rating">
                <span>4.9</span>
                <Star size={28} fill="#facc15" color="#facc15" />
              </div>
              <div className="stats-banner__label">PLAYER RATING</div>
            </div>
            <div className="stats-banner__item">
              <div className="stats-banner__value">24/7</div>
              <div className="stats-banner__label">INSTANT CONFIRMATION</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
