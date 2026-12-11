"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  MapPin,
  CalendarDays,
  RefreshCw,
  Trophy,
  Clock,
  ArrowRight,
  Radio,
  Sun,
  Moon,
} from "lucide-react";
import { calculateSlotPrice, getDayType, isNightSlot } from "@/lib/pricing";

const ARENA_NAME = "Khulna Sports Arena";

const getDhakaDateOffset = (offsetDays = 0) => {
  try {
    const now = new Date();
    const dhakaNow = new Date(
      now.toLocaleString("en-US", { timeZone: "Asia/Dhaka" })
    );
    dhakaNow.setDate(dhakaNow.getDate() + offsetDays);
    const y = dhakaNow.getFullYear();
    const m = String(dhakaNow.getMonth() + 1).padStart(2, "0");
    const d = String(dhakaNow.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  } catch {
    const d = new Date(Date.now() + offsetDays * 86400000);
    return d.toISOString().split("T")[0];
  }
};

const formatDisplaySlot = (slot) => {
  if (!slot) return "";
  return slot
    .replace(/\s+to\s+/i, " – ")
    .replace(/(am|pm)/gi, (match) => ` ${match.toUpperCase()}`);
};

const formatReadableDate = (dateStr) => {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getDayTypeLabel = (dateStr) => {
  const type = getDayType(dateStr);
  if (type === "friday") return "Friday Pricing";
  if (type === "saturday") return "Saturday Pricing";
  return "Regular Pricing (Sun–Thu)";
};

const AvailabilityContent = () => {
  const searchParams = useSearchParams();
  const todayStr = getDhakaDateOffset(0);
  const tomorrowStr = getDhakaDateOffset(1);

  const [selectedDate, setSelectedDate] = useState(() => {
    const dateParam = searchParams.get("date");
    if (
      dateParam &&
      /^\d{4}-\d{2}-\d{2}$/.test(dateParam) &&
      dateParam >= todayStr
    ) {
      return dateParam;
    }
    return todayStr;
  });

  const [slots, setSlots] = useState([]);
  const [arenaPricing, setArenaPricing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  // Sync URL query param if navigated with ?date=
  useEffect(() => {
    const dateParam = searchParams.get("date");
    if (
      dateParam &&
      /^\d{4}-\d{2}-\d{2}$/.test(dateParam) &&
      dateParam >= todayStr
    ) {
      setSelectedDate(dateParam);
    }
  }, [searchParams, todayStr]);

  // Fetch arena pricing once
  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const res = await fetch(
          `/api/pricing?arena=${encodeURIComponent(ARENA_NAME)}`
        );
        const data = await res.json();
        if (res.ok) setArenaPricing(data);
      } catch (err) {
        console.error("Error fetching pricing:", err);
      }
    };
    fetchPricing();
  }, []);

  const fetchAvailability = useCallback(
    async (silent = false) => {
      if (!selectedDate) {
        setSlots([]);
        setError("");
        return;
      }

      if (!silent) setLoading(true);
      setError("");

      try {
        const res = await fetch(
          `/api/bookings/slots?arena=${encodeURIComponent(ARENA_NAME)}&date=${encodeURIComponent(selectedDate)}&t=${Date.now()}`,
          { cache: "no-store" }
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load availability");
        }

        setSlots(data.slots || []);
        setLastUpdated(
          new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            timeZone: "Asia/Dhaka",
          })
        );
      } catch (err) {
        console.error("Error fetching slot availability:", err);
        setError("Could not load live slot availability. Please try again.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [selectedDate]
  );

  useEffect(() => {
    fetchAvailability(false);
  }, [fetchAvailability]);

  // Optional 30-second Auto Refresh
  useEffect(() => {
    if (!autoRefresh || !selectedDate) return;
    const intervalId = setInterval(() => {
      fetchAvailability(true);
    }, 30000);
    return () => clearInterval(intervalId);
  }, [autoRefresh, selectedDate, fetchAvailability]);

  // Normalize each slot into one of 4 display states: available | booked | pending | unavailable
  const normalizedSlots = slots.map((item) => {
    let displayStatus = "available";
    if (item.bookingStatus === "pending") {
      displayStatus = "pending";
    } else if (item.status === "booked") {
      displayStatus = "booked";
    } else if (item.status === "past") {
      displayStatus = "unavailable";
    }

    const price = calculateSlotPrice(arenaPricing, selectedDate, item.slot);

    return {
      ...item,
      displayStatus,
      price,
    };
  });

  const availableCount = normalizedSlots.filter(
    (s) => s.displayStatus === "available"
  ).length;
  const bookedCount = normalizedSlots.filter(
    (s) => s.displayStatus === "booked"
  ).length;
  const pendingCount = normalizedSlots.filter(
    (s) => s.displayStatus === "pending"
  ).length;

  const daySlots = normalizedSlots.filter((s) => !isNightSlot(s.slot));
  const nightSlots = normalizedSlots.filter((s) => isNightSlot(s.slot));

  const renderSlotRow = ({ slot, displayStatus, price }) => {
    const isAvailable = displayStatus === "available";
    const statusLabel =
      displayStatus === "available"
        ? "Available"
        : displayStatus === "booked"
          ? "Booked"
          : displayStatus === "pending"
            ? "Pending"
            : "Unavailable";

    return (
      <tr
        key={slot}
        className={`availability__row availability__row--${displayStatus}`}
      >
        <td data-label="Time Slot" className="availability__cell-time">
          <Clock size={15} className="availability__time-icon" />
          <span>{formatDisplaySlot(slot)}</span>
        </td>

        <td data-label="Price" className="availability__cell-price">
          ৳{price.toLocaleString()}
        </td>

        <td data-label="Status" className="availability__cell-status">
          <span
            className={`availability__badge availability__badge--${displayStatus}`}
          >
            {statusLabel}
          </span>
        </td>

        <td data-label="Action" className="availability__cell-action">
          {isAvailable ? (
            <Link
              href={`/booking?date=${encodeURIComponent(selectedDate)}&slot=${encodeURIComponent(slot)}`}
              className="availability__book-btn"
            >
              <span>Book Now</span>
              <ArrowRight size={15} />
            </Link>
          ) : (
            <span className="availability__unavailable-text">Unavailable</span>
          )}
        </td>
      </tr>
    );
  };

  return (
    <section className="availability">
      <div className="ksa-container">
        {/* Page Header */}
        <div className="availability__header">
          <div>
            <h1 className="availability__title">Live Slot Availability</h1>
            <p className="availability__subtitle">
              Check real-time 90-minute match slots &amp; live pricing at Khulna
              Sports Arena.
            </p>
          </div>
          {lastUpdated && selectedDate && (
            <div className="availability__live-pill">
              <Radio size={15} className="availability__live-icon" />
              <span>Updated {lastUpdated}</span>
            </div>
          )}
        </div>

        {/* 3-Step Control Card */}
        <div className="availability__control-card">
          {/* Step 1: Location */}
          <div className="availability__step">
            <div className="availability__step-header">
              <span className="availability__step-badge">1</span>
              <span className="availability__step-title">SELECT LOCATION</span>
            </div>
            <div className="availability__static-field">
              <MapPin size={18} className="availability__field-icon" />
              <div className="availability__static-text">
                <span className="availability__static-main">KHULNA</span>
                <span className="availability__static-sub">
                  Khulna Sports Arena
                </span>
              </div>
            </div>
          </div>

          {/* Step 2: Sport */}
          <div className="availability__step">
            <div className="availability__step-header">
              <span className="availability__step-badge">2</span>
              <span className="availability__step-title">SELECT SPORT</span>
            </div>
            <div className="availability__sport-grid">
              <div
                className="availability__sport-card availability__sport-card--active"
                aria-current="true"
              >
                <Trophy size={18} className="availability__field-icon" />
                <span>FOOTBALL</span>
              </div>
            </div>
          </div>

          {/* Step 3: Date & Refresh */}
          <div className="availability__step">
            <div className="availability__step-header">
              <span className="availability__step-badge">3</span>
              <span className="availability__step-title">SELECT DATE</span>
            </div>

            <div className="availability__date-row">
              <div className="availability__date-input-wrap">
                <CalendarDays size={18} className="availability__date-icon" />
                <input
                  type="date"
                  id="availability-date"
                  aria-label="Select date"
                  className="availability__date-input"
                  min={todayStr}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="availability__refresh-btn"
                onClick={() => fetchAvailability(false)}
                disabled={loading || !selectedDate}
              >
                <RefreshCw
                  size={16}
                  className={loading ? "availability__spin" : ""}
                />
                <span>Refresh</span>
              </button>
            </div>

            <div className="availability__date-meta">
              <label className="availability__auto-refresh">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
                <span>Auto Refresh (30s)</span>
              </label>

              <div className="availability__quick-dates">
                <button
                  type="button"
                  className={`availability__quick-pill ${
                    selectedDate === todayStr
                      ? "availability__quick-pill--active"
                      : ""
                  }`}
                  onClick={() => setSelectedDate(todayStr)}
                >
                  Today
                </button>
                <button
                  type="button"
                  className={`availability__quick-pill ${
                    selectedDate === tomorrowStr
                      ? "availability__quick-pill--active"
                      : ""
                  }`}
                  onClick={() => setSelectedDate(tomorrowStr)}
                >
                  Tomorrow
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Status Legend & Live Summary Row */}
        <div className="availability__legend-bar">
          <div className="availability__legend">
            <span className="availability__legend-item">
              <i className="availability__swatch availability__swatch--available" />
              Available
            </span>
            <span className="availability__legend-item">
              <i className="availability__swatch availability__swatch--booked" />
              Booked
            </span>
            <span className="availability__legend-item">
              <i className="availability__swatch availability__swatch--pending" />
              Pending
            </span>
            <span className="availability__legend-item">
              <i className="availability__swatch availability__swatch--unavailable" />
              Unavailable
            </span>
          </div>

          {selectedDate && !loading && !error && normalizedSlots.length > 0 && (
            <div className="availability__summary-badges">
              <span className="availability__summary-date">
                {formatReadableDate(selectedDate)} ·{" "}
                {getDayTypeLabel(selectedDate)}
              </span>
              <span className="availability__summary-count">
                <strong>{availableCount}</strong> Available
                {bookedCount > 0 ? ` · ${bookedCount} Booked` : ""}
                {pendingCount > 0 ? ` · ${pendingCount} Pending` : ""}
              </span>
            </div>
          )}
        </div>

        {/* Live Availability Table */}
        <div className="availability__table-card">
          <table className="availability__table">
            <thead>
              <tr>
                <th>Time Slot</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {!selectedDate ? (
                <tr className="availability__state-row">
                  <td colSpan={4}>
                    <div className="availability__empty-state">
                      <CalendarDays size={28} />
                      <p>Select a date to view live slot availability.</p>
                    </div>
                  </td>
                </tr>
              ) : loading ? (
                <tr className="availability__state-row">
                  <td colSpan={4}>
                    <div className="availability__empty-state">
                      <RefreshCw size={26} className="availability__spin" />
                      <p>Loading live slots for {formatReadableDate(selectedDate)}...</p>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr className="availability__state-row">
                  <td colSpan={4}>
                    <div className="availability__empty-state availability__empty-state--error">
                      <p>{error}</p>
                      <button
                        type="button"
                        className="availability__retry-btn"
                        onClick={() => fetchAvailability(false)}
                      >
                        Try Again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {daySlots.length > 0 && (
                    <>
                      <tr className="availability__group-row availability__group-row--day">
                        <td colSpan={4}>
                          <div className="availability__group-banner">
                            <span className="availability__group-title">
                              <Sun size={16} />
                              DAY SLOTS (3:00 AM – 4:30 PM)
                            </span>
                            <span className="availability__group-rate">
                              Sun–Thu ৳2,000 · Fri–Sat ৳2,400
                            </span>
                          </div>
                        </td>
                      </tr>
                      {daySlots.map(renderSlotRow)}
                    </>
                  )}
                  {nightSlots.length > 0 && (
                    <>
                      <tr className="availability__group-row availability__group-row--night">
                        <td colSpan={4}>
                          <div className="availability__group-banner">
                            <span className="availability__group-title">
                              <Moon size={16} />
                              NIGHT SLOTS (4:30 PM – 3:00 AM)
                            </span>
                            <span className="availability__group-rate">
                              Sun–Thu ৳2,700 · Fri–Sat ৳3,000
                            </span>
                          </div>
                        </td>
                      </tr>
                      {nightSlots.map(renderSlotRow)}
                    </>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default function AvailabilityPage() {
  return (
    <Suspense
      fallback={
        <section className="availability">
          <div className="ksa-container">
            <div className="availability__header">
              <h1 className="availability__title">Live Slot Availability</h1>
            </div>
            <div className="availability__table-card">
              <div className="availability__empty-state">
                <p>Loading live slot availability...</p>
              </div>
            </div>
          </div>
        </section>
      }
    >
      <AvailabilityContent />
    </Suspense>
  );
}
