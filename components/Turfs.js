"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Calendar,
  Tag,
  Trophy,
  X,
  Flame,
  Clock,
} from "lucide-react";
import Turf from "@/public/images/turfimage.webp";
import { TIME_SLOTS, calculateSlotPrice } from "@/lib/pricing";
import { GOOGLE_MAPS_URL } from "@/components/Map";

const Turfs = () => {
  const [showRates, setShowRates] = useState(false);
  const [rateTab, setRateTab] = useState("regular"); // regular | friday | saturday
  const [arenaPricing, setArenaPricing] = useState(null);
  const [loadingRates, setLoadingRates] = useState(false);

  useEffect(() => {
    if (!showRates || arenaPricing) return;
    const fetchRates = async () => {
      setLoadingRates(true);
      try {
        const res = await fetch(
          `/api/pricing?arena=${encodeURIComponent("Khulna Sports Arena")}`
        );
        const data = await res.json();
        if (res.ok) setArenaPricing(data);
      } catch (err) {
        console.error("Failed to load arena pricing:", err);
      } finally {
        setLoadingRates(false);
      }
    };
    fetchRates();
  }, [showRates, arenaPricing]);

  // Representative date string for calculateSlotPrice per tab
  // 2026-12-07 = Monday (regular), 2026-12-11 = Friday, 2026-12-12 = Saturday
  const getSampleDateForTab = (tab) => {
    if (tab === "friday") return "2026-12-11";
    if (tab === "saturday") return "2026-12-12";
    return "2026-12-07";
  };

  return (
    <section className="our-turfs">
      <div className="ksa-container">
        <div className="our-turfs__header">
          <h2 className="our-turfs__heading">Our Turf Venue</h2>
          <p className="our-turfs__text">
            Experience international-grade artificial turf right in the heart of
            Khulna. Check live slot rates, explore facilities, or book your
            match instantly.
          </p>
        </div>

        {/* Single Centered Flagship Venue Card (Khulna Only) */}
        <div className="our-turfs__single-wrap">
          <article className="venue-card">
            <div className="venue-card__media">
              <Image
                src={Turf}
                alt="Khulna Sports Arena Turf"
                width={900}
                height={520}
                className="venue-card__image"
              />
              <span className="venue-card__badge">
                <Flame size={14} />
                FLAGSHIP ARENA
              </span>
            </div>

            <div className="venue-card__body">
              <h3 className="venue-card__title">KHULNA SPORTS ARENA</h3>

              <div className="venue-card__meta">
                <div className="venue-card__meta-row">
                  <MapPin size={16} className="venue-card__meta-icon" />
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="venue-card__meta-link"
                  >
                    Khulna Sports Arena, Khulna Zero Point
                  </a>
                </div>
                <div className="venue-card__meta-row">
                  <Phone size={16} className="venue-card__meta-icon" />
                  <a href="tel:01355328863" className="venue-card__meta-link">
                    +880 1355-328863
                  </a>
                </div>
              </div>

              <div className="venue-card__divider" />

              <div className="venue-card__formats">
                <span className="venue-card__format-item">
                  <Trophy size={14} className="venue-card__meta-icon" />
                  6-a-side Futsal
                </span>
                <span className="venue-card__format-item">
                  <Trophy size={14} className="venue-card__meta-icon" />
                  7-a-side Futsal
                </span>
                <span className="venue-card__format-item">
                  <Trophy size={14} className="venue-card__meta-icon" />
                  Cricket &amp; Football
                </span>
              </div>

              <div className="venue-card__actions">
                <Link href="/booking" className="venue-card__btn-primary">
                  <Calendar size={16} />
                  <span>Book Now</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setShowRates(true)}
                  className="venue-card__btn-secondary"
                >
                  <Tag size={16} />
                  <span>Rates</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* Live Pricing Modal */}
      {showRates && (
        <div
          className="rates-modal__backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Khulna Sports Arena Slot Rates"
          onClick={() => setShowRates(false)}
        >
          <div
            className="rates-modal__card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rates-modal__header">
              <div>
                <h3 className="rates-modal__title">
                  Khulna Sports Arena — Slot Rates
                </h3>
                <p className="rates-modal__subtitle">
                  90-minute match slots · Transparent BDT pricing
                </p>
              </div>
              <button
                type="button"
                className="rates-modal__close"
                onClick={() => setShowRates(false)}
                aria-label="Close rates modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rates-modal__tabs">
              <button
                type="button"
                className={`rates-modal__tab ${rateTab === "regular" ? "rates-modal__tab--active" : ""}`}
                onClick={() => setRateTab("regular")}
              >
                <span>Weekday</span>
                <small>Sun – Thu</small>
              </button>
              <button
                type="button"
                className={`rates-modal__tab ${rateTab === "friday" ? "rates-modal__tab--active" : ""}`}
                onClick={() => setRateTab("friday")}
              >
                <span>Friday</span>
                <small>Weekend</small>
              </button>
              <button
                type="button"
                className={`rates-modal__tab ${rateTab === "saturday" ? "rates-modal__tab--active" : ""}`}
                onClick={() => setRateTab("saturday")}
              >
                <span>Saturday</span>
                <small>Weekend</small>
              </button>
            </div>

            <div className="rates-modal__table-wrap">
              {loadingRates ? (
                <p className="rates-modal__loading">Loading live rates...</p>
              ) : (
                <table className="rates-modal__table">
                  <thead>
                    <tr>
                      <th>Time Slot</th>
                      <th>Duration</th>
                      <th>Price (BDT)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TIME_SLOTS.map((slot) => {
                      const price = calculateSlotPrice(
                        arenaPricing,
                        getSampleDateForTab(rateTab),
                        slot
                      );
                      return (
                        <tr key={slot}>
                          <td>
                            <span className="rates-modal__slot-cell">
                              <Clock size={14} />
                              {slot}
                            </span>
                          </td>
                          <td>90 mins</td>
                          <td className="rates-modal__price">
                            ৳{price.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="rates-modal__footer">
              <Link
                href="/booking"
                onClick={() => setShowRates(false)}
                className="venue-card__btn-primary"
              >
                <Calendar size={16} />
                <span>Proceed to Book Slot</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Turfs;
