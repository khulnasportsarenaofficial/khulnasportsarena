"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MapPin,
  CalendarDays,
  Clock,
  CheckCircle2,
  User,
  Phone,
  Tag,
  CreditCard,
  ShieldCheck,
  Mail,
  Sparkles,
} from "lucide-react";

import bkashLogo from "@/public/images/bkash-logo.webp";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { calculateSlotPrice, TIME_SLOTS } from "@/lib/pricing";

const getDurationMins = (slot) => {
  if (!slot) return 60;
  const parts = slot.split(" to ");
  if (parts.length !== 2) return 60;

  const parseTime = (str) => {
    const match = str.match(/(\d+):(\d+)(am|pm)/i);
    if (!match) return null;
    let hour = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3].toLowerCase();

    if (period === "pm" && hour !== 12) hour += 12;
    if (period === "am" && hour === 12) hour = 0;
    return hour * 60 + minutes;
  };

  const startMins = parseTime(parts[0]);
  const endMins = parseTime(parts[1]);

  if (startMins === null || endMins === null) return 60;

  let diff = endMins - startMins;
  if (diff <= 0) {
    diff += 24 * 60;
  }

  return diff;
};

const getTodayDhakaStr = () => {
  try {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  } catch {
    return new Date().toISOString().split("T")[0];
  }
};

const BookingContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  // Handle bKash payment redirect status
  useEffect(() => {
    const status = searchParams.get("status");
    const message = searchParams.get("message");

    if (status === "failed") {
      const isCancel =
        message === "Payment+cancel" || message === "Payment cancel";
      const isFailure =
        message === "Payment+failure" || message === "Payment failure";

      if (isCancel) {
        toast.error("❌ Payment Cancelled. Please try again.", {
          duration: 5000,
        });
      } else if (isFailure) {
        Swal.fire({
          icon: "error",
          title: "Payment Failed",
          text: "Your bKash payment failed (wrong OTP or session expired). Please try again.",
          confirmButtonColor: "#e2136e",
        });
      } else {
        toast.error(`Payment failed: ${message || "Unknown error"}`, {
          duration: 5000,
        });
      }

      // Clean URL without reloading
      router.replace("/booking", { scroll: false });
    }

    if (status === "success") {
      Swal.fire({
        icon: "success",
        title: "✅ Payment Successful!",
        text: "Your bKash payment was completed and booking is confirmed.",
        timer: 3000,
        showConfirmButton: false,
      });
      router.replace("/booking", { scroll: false });
    }
  }, [searchParams, router]);

  const [formData, setFormData] = useState({
    arenaName: "Khulna Sports Arena",
    bookingDate: "",
    timeSlot: "",
    notes: "",
    paymentType: "advance",
    bookingForName: "",
    bookingForPhone: "",
    advanceAmount: 500,
    couponCode: "",
    cashAmount: "",
  });

  // Pre-fill date & optional slot from Hero Quick Search Bar (?date=YYYY-MM-DD) or Availability page (?date=...&slot=...)
  useEffect(() => {
    const dateParam = searchParams.get("date");
    const slotParam = searchParams.get("slot");
    const todayStr = getTodayDhakaStr();
    const validSlot =
      slotParam && TIME_SLOTS.includes(slotParam) ? slotParam : "";

    if (
      dateParam &&
      /^\d{4}-\d{2}-\d{2}$/.test(dateParam) &&
      dateParam >= todayStr
    ) {
      setFormData((prev) => ({
        ...prev,
        bookingDate: dateParam,
        timeSlot: validSlot,
      }));
    } else if (!formData.bookingDate) {
      setFormData((prev) => ({
        ...prev,
        bookingDate: todayStr,
        ...(validSlot ? { timeSlot: validSlot } : {}),
      }));
    } else if (validSlot) {
      setFormData((prev) => ({ ...prev, timeSlot: validSlot }));
    }
  }, [searchParams]);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [slots, setSlots] = useState([]);

  const [couponData, setCouponData] = useState(null);
  const [verifyingCoupon, setVerifyingCoupon] = useState(false);

  const [arenaPricing, setArenaPricing] = useState(null);

  useEffect(() => {
    const fetchPricing = async () => {
      if (!formData.arenaName) return;
      try {
        const res = await fetch(
          `/api/pricing?arena=${encodeURIComponent(formData.arenaName)}`
        );
        const data = await res.json();
        if (res.ok) setArenaPricing(data);
      } catch (err) {
        console.error("Error fetching pricing:", err);
      }
    };
    fetchPricing();
  }, [formData.arenaName]);

  const getPrice = () => {
    if (!arenaPricing) return 0;
    return calculateSlotPrice(
      arenaPricing,
      formData.bookingDate,
      formData.timeSlot
    );
  };

  const currentPrice = getPrice();
  const discountAmount = couponData?.discountAmount || 0;
  const finalPrice = Math.max(0, currentPrice - discountAmount);

  const role = session?.user?.role;

  const allowedCODRoles = [
    "SUPER_ADMIN",
    "GENERAL_ADMIN",
    "MANAGER",
    "VIEWER",
  ];

  const canUseCOD = allowedCODRoles.includes(role);

  const canEnterCashAmount = [
    "SUPER_ADMIN",
    "GENERAL_ADMIN",
    "MANAGER",
    "VIEWER",
  ].includes(role);

  const isStaff = role && role !== "REGULAR_CUSTOMER";
  const isGuest = !session;

  const MIN_ADVANCE = 500;
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      advanceAmount: 500,
    }));
  }, []);

  useEffect(() => {
    if (!canUseCOD && formData.paymentType === "cod") {
      setFormData((prev) => ({
        ...prev,
        paymentType: "advance",
      }));
    }
  }, [canUseCOD, formData.paymentType]);

  // Auto-apply Special Customer Discount if user is SPECIAL_CUSTOMER
  useEffect(() => {
    const fetchSpecialCustomerDiscount = async () => {
      if (session?.user?.role === "SPECIAL_CUSTOMER") {
        try {
          const res = await fetch("/api/coupons/special");
          const data = await res.json();
          if (res.ok && data.valid && data.discount) {
            const disc = data.discount;
            let calculatedDiscount = 0;
            if (currentPrice > 0) {
              if (disc.type === "fixed") {
                calculatedDiscount = disc.discount;
              } else if (disc.type === "percentage") {
                calculatedDiscount = Math.round(
                  (currentPrice * disc.discount) / 100
                );
              }
            } else {
              calculatedDiscount = disc.discount;
            }

            setCouponData({
              code: "SPECIAL_CUSTOMER_DISCOUNT",
              discount: disc.discount,
              type: disc.type,
              description: "Special Customer Discount (Auto-Applied)",
              discountAmount: calculatedDiscount,
              isSpecialCustomer: true,
            });
          } else {
            setCouponData(null);
          }
        } catch (err) {
          console.error("Error fetching special customer discount:", err);
          setCouponData(null);
        }
      }
    };

    fetchSpecialCustomerDiscount();
  }, [session?.user?.role, currentPrice]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "bookingDate" ? { timeSlot: "" } : {}),
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSlotCardClick = (slot, status) => {
    if (status !== "available") {
      toast.error(
        status === "booked"
          ? "এই স্লটটি ইতিমধ্যে বুক হয়ে গেছে"
          : "এই স্লটের সময় অতিক্রান্ত হয়ে গেছে"
      );
      return;
    }
    setFormData((prev) => ({ ...prev, timeSlot: slot }));
    if (errors.timeSlot) setErrors((prev) => ({ ...prev, timeSlot: "" }));
  };

  const handlePaymentChange = (e) => {
    const selectedType = e.target.value;
    setFormData((prev) => ({
      ...prev,
      paymentType: selectedType,
      advanceAmount:
        selectedType === "advance"
          ? prev.advanceAmount && prev.advanceAmount >= 500
            ? prev.advanceAmount
            : 500
          : prev.advanceAmount,
    }));
    if (errors.paymentType)
      setErrors((prev) => ({ ...prev, paymentType: "" }));
  };

  const handleApplyCoupon = async () => {
    if (!formData.couponCode) {
      toast.error("Please enter a coupon code");
      return;
    }

    if (!formData.arenaName) {
      toast.error("Please select an arena first");
      return;
    }

    setVerifyingCoupon(true);

    try {
      const response = await fetch(
        `/api/coupons?code=${formData.couponCode}&amount=${currentPrice}`
      );
      const data = await response.json();

      if (response.ok && data.valid) {
        setCouponData(data.coupon);
        toast.success(
          `Coupon applied! You saved ৳${data.coupon.discountAmount}`
        );
      } else {
        toast.error(data.message || "Invalid coupon");
        setCouponData(null);
      }
    } catch (error) {
      toast.error("Failed to verify coupon");
      setCouponData(null);
    } finally {
      setVerifyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponData(null);
    setFormData((prev) => ({ ...prev, couponCode: "" }));
    toast.success("Coupon removed");
  };

  const fetchSlots = async () => {
    if (!formData.arenaName || !formData.bookingDate) {
      setSlots([]);
      return;
    }

    setSlotsLoading(true);
    try {
      const res = await fetch(
        `/api/bookings/slots?arena=${encodeURIComponent(formData.arenaName)}&date=${formData.bookingDate}`
      );
      const data = await res.json();

      if (res.ok) {
        const fetchedSlots = data.slots || [];
        setSlots(fetchedSlots);
        setFormData((prev) => {
          if (!prev.timeSlot) return prev;
          const matched = fetchedSlots.find((s) => s.slot === prev.timeSlot);
          if (matched && matched.status !== "available") {
            return { ...prev, timeSlot: "" };
          }
          return prev;
        });
      }
    } catch (err) {
      console.error("Error fetching slots:", err);
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, [formData.arenaName, formData.bookingDate]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.arenaName) newErrors.arenaName = "Please select an arena";
    if (!formData.bookingDate) newErrors.bookingDate = "Please select a date";
    else {
      const dhakaTodayStr = getTodayDhakaStr();
      if (formData.bookingDate < dhakaTodayStr)
        newErrors.bookingDate = "Cannot book for past dates";
    }
    if (!formData.timeSlot) newErrors.timeSlot = "Please select a time slot";
    if (!formData.paymentType)
      newErrors.paymentType = "Please select a payment option";

    if (isStaff || isGuest) {
      if (!formData.bookingForName)
        newErrors.bookingForName = "Customer name is required";
      if (!formData.bookingForPhone)
        newErrors.bookingForPhone = "Customer phone is required";
    }

    if (
      formData.paymentType === "advance" &&
      formData.advanceAmount < MIN_ADVANCE
    ) {
      newErrors.advanceAmount = `Advance amount must be at least ${MIN_ADVANCE} TK`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!validateForm()) return;

    const isBkashAdvance = formData.paymentType === "advance";
    const paymentLabel = isBkashAdvance
      ? "Pay Advance with bKash"
      : "Cash on Booking (ক্যাশ বুকিং)";
    const displayAmount = isBkashAdvance
      ? formData.advanceAmount
      : canEnterCashAmount && formData.cashAmount
        ? Number(formData.cashAmount)
        : finalPrice;
    const amountLabel = isBkashAdvance
      ? "Advance Payment (bKash):"
      : canEnterCashAmount
        ? "Cash Amount Received:"
        : "Total Payable at Venue:";
    const remainingDue = isBkashAdvance
      ? Math.max(0, finalPrice - formData.advanceAmount)
      : 0;

    const result = await Swal.fire({
      title: "Confirm Your Booking",
      html: `
        <div style="text-align: left; padding: 10px;">
          <p class="sweet-alert-content"><strong>Arena:</strong> ${formData.arenaName}</p>
          <p class="sweet-alert-content"><strong>Date:</strong> ${new Date(formData.bookingDate).toLocaleDateString()} (${new Date(formData.bookingDate).toLocaleDateString("en-US", { weekday: "long" })})</p>
          <p class="sweet-alert-content"><strong>Time Slot:</strong> ${formData.timeSlot}</p>
          <p class="sweet-alert-content"><strong>Payment:</strong> ${paymentLabel}</p>
          <p class="sweet-alert-content" style="margin-top: 10px; border-top: 1px solid #eee; padding-top: 10px;">
            <strong>${amountLabel}</strong>
            <span style="color: #28a745; font-size: 1.2rem; font-weight: bold;">
              ৳${displayAmount.toLocaleString()}
            </span>
          </p>
          ${
            isBkashAdvance && remainingDue > 0
              ? `
          <p class="sweet-alert-content" style="font-size: 13px; color: #e65c00; margin-top: 6px;">
            ⚠️ Remaining due at venue: <strong>৳${remainingDue.toLocaleString()}</strong>
          </p>`
              : ""
          }
          ${
            isBkashAdvance
              ? `
          <p class="sweet-alert-content" style="font-size: 13px; color: #555; margin-top: 6px;">
            You will be redirected to bKash to complete the payment.
          </p>`
              : ""
          }
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: isBkashAdvance
        ? "Proceed to bKash →"
        : "Yes, Confirm Booking",
      cancelButtonText: "Cancel",
      confirmButtonColor: isBkashAdvance ? "#e2136e" : "#19b82e",
      cancelButtonColor: "#6c757d",
    });

    if (!result.isConfirmed) return;

    setLoading(true);

    try {
      const bookingData = {
        arenaName: formData.arenaName,
        bookingDate: formData.bookingDate,
        timeSlot: formData.timeSlot,
        notes: formData.notes,
        paymentType: formData.paymentType || "cod",

        cashAmount: Number(formData.cashAmount || 0),

        paidAmount:
          formData.paymentType === "cod"
            ? Number(formData.cashAmount || 0)
            : formData.advanceAmount,

        totalAmount:
          formData.paymentType === "advance"
            ? formData.advanceAmount
            : formData.paymentType === "cod"
              ? Number(formData.cashAmount || 0)
              : finalPrice,

        finalPrice: finalPrice,
        originalAmount: currentPrice,
        couponCode: couponData?.code || null,
        discountAmount: discountAmount,
        bookingByRole: session?.user?.role || "GUEST",
        ...((isStaff || isGuest) && {
          bookingForName: formData.bookingForName,
          bookingForPhone: formData.bookingForPhone,
          transactionId: formData.transactionId,
        }),
        ...(!isStaff &&
          !isGuest && {
            bookingForName: session?.user?.name,
            bookingForPhone: session?.user?.phone,
          }),
      };

      // Cash on Booking (COD) flow
      if (formData.paymentType === "cod" || !formData.paymentType) {
        try {
          const response = await fetch("/api/bookings", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              ...bookingData,
              paymentType: "cod",
              paymentMethod: "COD",
            }),
          });

          const data = await response.json();

          if (!response.ok) {
            toast.error(data.error || "Booking failed");
            return;
          }

          Swal.fire({
            icon: "success",
            title: "Booking Confirmed!",
            text: "Your booking has been successfully placed.",
            timer: 2000,
            showConfirmButton: false,
          });

          const redirectPath = isGuest ? "/?status=success" : "/dashboard";
          setTimeout(() => router.push(redirectPath), 2000);
          return;
        } catch (err) {
          console.error("COD ERROR:", err);
          toast.error("COD booking failed");
          return;
        }
      }

      // bKash Advance payment flow
      if (formData.paymentType === "advance") {
        const response = await fetch("/api/bkash/create-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: formData.advanceAmount,
            bookingData: bookingData,
          }),
        });

        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "bKash initialization failed");

        if (data.bkashURL) {
          window.location.href = data.bkashURL;
          return;
        }
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error(
        error.message || "Failed to create booking. Please try again.",
        { duration: 3000 }
      );
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => getTodayDhakaStr();

  const isSubmitDisabled =
    loading ||
    !formData.arenaName ||
    !formData.bookingDate ||
    !formData.timeSlot ||
    !formData.paymentType ||
    ((isStaff || isGuest) &&
      (!formData.bookingForName || !formData.bookingForPhone));

  const getButtonTooltip = () => {
    if (loading) return "Processing...";
    if (!formData.arenaName) return "Please select an arena";
    if (!formData.bookingDate) return "Please select a date";
    if (!formData.timeSlot) return "Please select a time slot";
    if (!formData.paymentType) return "Please select a payment option";
    if (isStaff || isGuest) {
      if (!formData.bookingForName || !formData.bookingForPhone)
        return "Enter customer name & phone";
    }
    return "Confirm your booking";
  };

  // Visual step completion state (Date -> Time Slot -> Details & Confirm)
  const step1Done = Boolean(formData.bookingDate);
  const step2Done = Boolean(formData.timeSlot);
  const step3Ready =
    step1Done &&
    step2Done &&
    (!(isStaff || isGuest) ||
      (Boolean(formData.bookingForName) && Boolean(formData.bookingForPhone)));

  return (
    <section className="booking">
      <div className="ksa-container">
        {/* Page Header + Fixed Khulna Location Pill */}
        <div className="booking__hero-header">
          <div>
            <h1 className="booking__page-title">Book Your Slot</h1>
            <p className="booking__page-subtitle">
              Select your preferred date &amp; time slot at Khulna Sports Arena
              for instant confirmation.
            </p>
          </div>
          <div className="booking__location-badge">
            <MapPin size={16} />
            <span>Khulna Sports Arena · Khulna</span>
          </div>
        </div>

        {/* 3-Step Visual Progress Bar (Reference Style: Date -> Slot -> Confirm) */}
        <div className="booking__stepper" aria-label="Booking Steps">
          <div
            className={`booking__step ${step1Done ? "booking__step--active" : ""}`}
          >
            <span className="booking__step-circle">1</span>
            <span className="booking__step-label">Select Date</span>
          </div>
          <div
            className={`booking__step-line ${step1Done ? "booking__step-line--active" : ""}`}
          />
          <div
            className={`booking__step ${step2Done ? "booking__step--active" : ""}`}
          >
            <span className="booking__step-circle">2</span>
            <span className="booking__step-label">Choose Time Slot</span>
          </div>
          <div
            className={`booking__step-line ${step2Done ? "booking__step-line--active" : ""}`}
          />
          <div
            className={`booking__step ${step3Ready ? "booking__step--active" : ""}`}
          >
            <span className="booking__step-circle">3</span>
            <span className="booking__step-label">Details &amp; Confirm</span>
          </div>
        </div>

        <div className="booking__content">
          {/* Left Column: Date, Visual Slot Cards, Details & Payment */}
          <div className="booking__info-wrap">
            {session?.user && (
              <div className="booking__user-banner">
                <div className="booking__user-avatar">
                  <User size={20} />
                </div>
                <div className="booking__user-meta">
                  <span className="booking__user-name">
                    {session.user.name}
                  </span>
                  <span className="booking__user-phone">
                    {session.user.phone || session.user.email}
                  </span>
                </div>
                <span className="booking__user-role">
                  {session.user.role?.replace(/_/g, " ")}
                </span>
              </div>
            )}

            <form className="booking__form-wrap" onSubmit={handleSubmit}>
              {/* Step 1: Date Selection Only (No Location/Sport Dropdown) */}
              <div className="booking__section-block">
                <div className="booking__section-head">
                  <CalendarDays size={18} className="booking__section-icon" />
                  <h2 className="booking__form-heading">
                    1. Select Date (তারিখ নির্বাচন করুন)
                  </h2>
                </div>

                <div className="booking__form-input-wrap">
                  <input
                    className="booking__form-input booking__form-input--date"
                    type="date"
                    name="bookingDate"
                    id="bookingDate"
                    min={getMinDate()}
                    value={formData.bookingDate}
                    onChange={handleChange}
                  />
                  {errors.bookingDate && (
                    <span className="booking__error-msg">
                      {errors.bookingDate}
                    </span>
                  )}
                </div>
              </div>

              {/* Step 2: Visual Slot Cards Grid (Reference Style) */}
              <div className="booking__section-block">
                <div className="booking__section-head booking__section-head--between">
                  <div className="booking__section-head-left">
                    <Clock size={18} className="booking__section-icon" />
                    <h2 className="booking__form-heading">
                      2. Choose Time Slot (সময় নির্বাচন করুন)
                    </h2>
                  </div>

                  <div className="booking__legend">
                    <span className="booking__legend-item">
                      <i className="booking__dot booking__dot--available" />
                      Available
                    </span>
                    <span className="booking__legend-item">
                      <i className="booking__dot booking__dot--selected" />
                      Selected
                    </span>
                    <span className="booking__legend-item">
                      <i className="booking__dot booking__dot--booked" />
                      Booked
                    </span>
                  </div>
                </div>

                {!formData.bookingDate ? (
                  <p className="booking__slot-hint">
                    Please select a date above to view live slot availability.
                  </p>
                ) : slotsLoading ? (
                  <p className="booking__slot-hint">Loading live slots...</p>
                ) : (
                  <div className="booking__slots-grid">
                    {slots.map(({ slot, status }) => {
                      const slotPrice = calculateSlotPrice(
                        arenaPricing,
                        formData.bookingDate,
                        slot
                      );
                      const isSelected = formData.timeSlot === slot;
                      const cardClass = [
                        "booking__slot-card",
                        status === "available"
                          ? "booking__slot-card--available"
                          : "",
                        isSelected ? "booking__slot-card--selected" : "",
                        status === "booked" ? "booking__slot-card--booked" : "",
                        status === "past" ? "booking__slot-card--past" : "",
                      ]
                        .filter(Boolean)
                        .join(" ");

                      return (
                        <button
                          key={slot}
                          type="button"
                          className={cardClass}
                          disabled={status !== "available"}
                          onClick={() => handleSlotCardClick(slot, status)}
                        >
                          <span className="booking__slot-time">{slot}</span>
                          {status === "available" ? (
                            <>
                              <span className="booking__slot-price">
                                ৳{slotPrice.toLocaleString()}
                              </span>
                              <span className="booking__slot-status">
                                {isSelected ? "Selected" : "Available"}
                              </span>
                            </>
                          ) : status === "booked" ? (
                            <span className="booking__slot-status booking__slot-status--booked">
                              স্লট টি খালি নেই
                            </span>
                          ) : (
                            <span className="booking__slot-status booking__slot-status--past">
                              সময় অতিক্রান্ত
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {errors.timeSlot && (
                  <span className="booking__error-msg">{errors.timeSlot}</span>
                )}
              </div>

              {/* Step 3: Customer Details, Coupon & Notes */}
              <div className="booking__section-block">
                <div className="booking__section-head">
                  <CheckCircle2 size={18} className="booking__section-icon" />
                  <h2 className="booking__form-heading">
                    3. Booking Details &amp; Payment (বিস্তারিত ও পেমেন্ট)
                  </h2>
                </div>

                {(isStaff || isGuest) && (
                  <div className="booking__fields-grid">
                    <div className="booking__form-input-wrap">
                      <label className="booking__form-label">
                        Customer Name (কাস্টমার নাম){" "}
                        <span className="booking__form-label-requierd">*</span>
                      </label>
                      <input
                        type="text"
                        name="bookingForName"
                        className="booking__form-input"
                        placeholder="Enter full name"
                        value={formData.bookingForName}
                        onChange={handleChange}
                        required
                      />
                      {errors.bookingForName && (
                        <span className="booking__error-msg">
                          {errors.bookingForName}
                        </span>
                      )}
                    </div>

                    <div className="booking__form-input-wrap">
                      <label className="booking__form-label">
                        Phone Number (ফোন নাম্বার){" "}
                        <span className="booking__form-label-requierd">*</span>
                      </label>
                      <input
                        type="text"
                        name="bookingForPhone"
                        className="booking__form-input"
                        placeholder="01XXXXXXXXX"
                        value={formData.bookingForPhone}
                        onChange={handleChange}
                        required
                      />
                      {errors.bookingForPhone && (
                        <span className="booking__error-msg">
                          {errors.bookingForPhone}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {formData.paymentType === "cod" && canEnterCashAmount && (
                  <div className="booking__form-input-wrap">
                    <label className="booking__form-label">
                      Enter Cash Amount (ক্যাশ এমাউন্ট দিন)
                    </label>
                    <input
                      type="number"
                      name="cashAmount"
                      className="booking__form-input"
                      value={formData.cashAmount || ""}
                      onChange={handleChange}
                      placeholder="Enter cash amount"
                    />
                  </div>
                )}

                {/* Advance Amount for bKash */}
                {formData.paymentType === "advance" && (
                  <div className="booking__form-input-wrap">
                    <label className="booking__form-label">
                      Advance Amount (min {MIN_ADVANCE} TK)
                    </label>
                    <input
                      type="number"
                      min={MIN_ADVANCE}
                      className="booking__form-input"
                      value={formData.advanceAmount}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        setFormData((prev) => ({
                          ...prev,
                          advanceAmount: value,
                        }));
                        if (
                          formData.paymentType === "advance" &&
                          value < MIN_ADVANCE
                        ) {
                          setErrors((prev) => ({
                            ...prev,
                            advanceAmount: `Advance amount must be at least ${MIN_ADVANCE} TK`,
                          }));
                        } else {
                          setErrors((prev) => ({ ...prev, advanceAmount: "" }));
                        }
                      }}
                    />
                    {errors.advanceAmount && (
                      <span className="booking__error-msg">
                        {errors.advanceAmount}
                      </span>
                    )}
                  </div>
                )}

                {/* Coupon Code / Special Customer Discount */}
                {session?.user?.role === "SPECIAL_CUSTOMER" ? (
                  couponData &&
                  couponData.isSpecialCustomer &&
                  couponData.discountAmount > 0 ? (
                    <div className="booking__form-input-wrap">
                      <div className="booking__special-discount">
                        <div className="booking__special-discount-title">
                          <Sparkles size={16} />
                          <span>Special Customer Discount Auto-Applied</span>
                        </div>
                        <p className="booking__special-discount-text">
                          You automatically get{" "}
                          <strong>৳{couponData.discountAmount} OFF</strong> on
                          this booking!
                        </p>
                      </div>
                    </div>
                  ) : null
                ) : (
                  <div className="booking__form-input-wrap">
                    <label className="booking__form-label" htmlFor="couponCode">
                      Coupon Code (কুপন কোড) (Optional)
                    </label>
                    <div className="booking__coupon-row">
                      <input
                        type="text"
                        name="couponCode"
                        id="couponCode"
                        value={formData.couponCode}
                        onChange={handleChange}
                        className="booking__form-input booking__form-input--upper"
                        placeholder="Enter coupon code"
                        disabled={!!couponData}
                      />
                      {!couponData ? (
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={verifyingCoupon || !formData.couponCode}
                          className="booking__coupon-btn"
                        >
                          <Tag size={15} />
                          <span>
                            {verifyingCoupon ? "Verifying..." : "Apply"}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="booking__coupon-btn booking__coupon-btn--remove"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {couponData && (
                      <div className="booking__coupon-applied">
                        <strong>✓ Coupon Applied:</strong>{" "}
                        {couponData.description} — Saved{" "}
                        <strong>৳{couponData.discountAmount}</strong>
                      </div>
                    )}
                  </div>
                )}

                {/* Notes */}
                <div className="booking__form-input-wrap">
                  <label className="booking__form-label" htmlFor="notes">
                    Notes (নোট) (Optional)
                  </label>
                  <textarea
                    className="booking__form-input"
                    rows="3"
                    name="notes"
                    id="notes"
                    placeholder="Specify number of players or any specific requirements"
                    value={formData.notes}
                    onChange={handleChange}
                  />
                </div>

                {/* Payment Options */}
                <div className="booking__payment-wrap">
                  <div className="booking__payment-header">
                    <div className="booking__section-head-left">
                      <CreditCard size={18} className="booking__section-icon" />
                      <h3 className="booking__payment-heading">
                        Payment Method (পেমেন্ট)
                      </h3>
                    </div>

                    <div className="booking__payment-amount-wrap">
                      {couponData ? (
                        <>
                          <span className="booking__payment-strike">
                            BDT {currentPrice.toLocaleString()}
                          </span>
                          <span className="booking__payment-final">
                            BDT {finalPrice.toLocaleString()}
                          </span>
                        </>
                      ) : (
                        <span className="booking__payment-final">
                          BDT {currentPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="booking__payment-option-wrap">
                    {/* Pay Advance with bKash */}
                    <label
                      htmlFor="advancepay"
                      className={`booking__payment-option ${
                        formData.paymentType === "advance"
                          ? "booking__payment-option--active"
                          : ""
                      }`}
                    >
                      <div className="booking__payment-option-left">
                        <input
                          className="booking__payment-input"
                          id="advancepay"
                          name="payment"
                          type="radio"
                          value="advance"
                          checked={formData.paymentType === "advance"}
                          onChange={handlePaymentChange}
                        />
                        <span className="booking__payment-label">
                          Pay Advance with bKash (Minimum: {MIN_ADVANCE} TK)
                        </span>
                      </div>
                      <div className="booking__payment-option-logo-wrap">
                        <Image
                          className="booking__payment-option-logo"
                          src={bkashLogo}
                          alt="bKash Logo"
                        />
                      </div>
                    </label>

                    {/* Cash on Booking Option (Only for Staff/Admin) */}
                    {canUseCOD && (
                      <label
                        htmlFor="codpay"
                        className={`booking__payment-option ${
                          formData.paymentType === "cod"
                            ? "booking__payment-option--active"
                            : ""
                        }`}
                      >
                        <div className="booking__payment-option-left">
                          <input
                            className="booking__payment-input"
                            id="codpay"
                            name="payment"
                            type="radio"
                            value="cod"
                            checked={formData.paymentType === "cod"}
                            onChange={handlePaymentChange}
                          />
                          <span className="booking__payment-label">
                            Cash on Booking (ক্যাশ বুকিং)
                          </span>
                        </div>
                      </label>
                    )}

                    {errors.paymentType && (
                      <span className="booking__error-msg">
                        {errors.paymentType}
                      </span>
                    )}

                    <p className="booking__payment-agree-text">
                      By making this booking you agree to our{" "}
                      <Link href="/terms-and-conditions">
                        Terms and Conditions
                      </Link>{" "}
                      and{" "}
                      <Link href="/refund-and-cancellation">
                        Refund Policy
                      </Link>
                      .
                    </p>

                    <div className="booking__payment-button-wrap">
                      <button
                        type="submit"
                        className="booking__submit-btn"
                        disabled={isSubmitDisabled}
                        title={getButtonTooltip()}
                      >
                        <ShieldCheck size={18} />
                        <span>
                          {loading ? "PROCESSING..." : "CONFIRM BOOKING"}
                        </span>
                      </button>
                    </div>

                    {submitError && (
                      <div className="booking__error-msg">{submitError}</div>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Right Column: Sticky Glassmorphic Booking Summary */}
          <aside className="booking__summary-wrap">
            <div className="booking__summary-sticky">
              <div className="booking__summary-card">
                <h3 className="booking__summary-heading">Booking Summary</h3>

                <div className="booking__summary-info-wrap">
                  <h4 className="booking__summary-user-name">
                    {session?.user?.name ||
                      formData.bookingForName ||
                      "Guest Player"}
                  </h4>
                  <p className="booking__summary-user-contact">
                    {session?.user?.phone ||
                      formData.bookingForPhone ||
                      "Enter phone in details"}
                  </p>
                </div>

                <div className="booking__summary-slot-info">
                  <div className="booking__summary-row">
                    <span>Venue</span>
                    <strong>{formData.arenaName}</strong>
                  </div>
                  <div className="booking__summary-row">
                    <span>Location</span>
                    <strong>Khulna</strong>
                  </div>
                  <div className="booking__summary-row">
                    <span>Date</span>
                    <strong>
                      {formData.bookingDate
                        ? new Date(
                            formData.bookingDate + "T00:00:00"
                          ).toDateString()
                        : "Not selected"}
                    </strong>
                  </div>
                  <div className="booking__summary-row">
                    <span>Time Slot</span>
                    <strong>{formData.timeSlot || "Not selected"}</strong>
                  </div>
                  <div className="booking__summary-row">
                    <span>Duration</span>
                    <strong>{getDurationMins(formData.timeSlot)} mins</strong>
                  </div>

                  {couponData && (
                    <div className="booking__summary-coupon">
                      <strong>Coupon: {couponData.code}</strong>
                      <span>-৳{discountAmount}</span>
                    </div>
                  )}
                </div>

                <div className="booking__summary-amount-wrap">
                  <div>
                    <p className="booking__summary-amount-text">
                      Total Payable
                    </p>
                    {couponData && (
                      <span className="booking__summary-strike">
                        BDT {currentPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="booking__summary-amount">
                    BDT{" "}
                    {canEnterCashAmount && formData.cashAmount
                      ? Number(formData.cashAmount).toLocaleString()
                      : finalPrice.toLocaleString()}
                  </p>
                </div>

                <div className="booking__summary-help-wrap">
                  <p className="booking__summary-help-title">Need help?</p>
                  <p className="booking__summary-help-text">
                    Contact Khulna Sports Arena for instant booking support.
                  </p>
                  <div className="booking__summary-help-row">
                    <Phone size={14} />
                    <Link
                      href="tel:01355328863"
                      className="booking__summary-help-link"
                    >
                      +880 1355-328863
                    </Link>
                  </div>
                  <div className="booking__summary-help-row">
                    <Mail size={14} />
                    <Link
                      href="mailto:khulnasportsarenaofficial@gmail.com"
                      className="booking__summary-help-link"
                    >
                      khulnasportsarenaofficial@gmail.com
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

const Booking = () => (
  <Suspense fallback={null}>
    <BookingContent />
  </Suspense>
);

export default Booking;
