export const DAY_TIME_SLOTS = [
  "03:00am to 04:30am",
  "04:30am to 06:00am",
  "06:00am to 07:30am",
  "07:30am to 09:00am",
  "09:00am to 10:30am",
  "10:30am to 12:00pm",
  "12:00pm to 01:30pm",
  "01:30pm to 03:00pm",
  "03:00pm to 04:30pm",
];

export const NIGHT_TIME_SLOTS = [
  "04:30pm to 06:00pm",
  "06:00pm to 07:30pm",
  "07:30pm to 09:00pm",
  "09:00pm to 10:30pm",
  "10:30pm to 12:00am",
  "12:00am to 01:30am",
  "01:30am to 03:00am",
];

export const TIME_SLOTS = [...DAY_TIME_SLOTS, ...NIGHT_TIME_SLOTS];

export function isNightSlot(timeSlot) {
  return NIGHT_TIME_SLOTS.includes(timeSlot);
}

/**
 * Official Khulna Sports Arena default pricing configuration:
 * Day (3:00 AM - 4:30 PM): Sun-Thu 2,000 Tk | Fri-Sat 2,400 Tk
 * Night (4:30 PM - 3:00 AM): Sun-Thu 2,700 Tk | Fri-Sat 3,000 Tk
 */
export const DEFAULT_ARENA_PRICING = {
  arenaName: "Khulna Sports Arena",
  defaultPrice: 2000,
  timeSlots: NIGHT_TIME_SLOTS.map((slot) => ({ slot, price: 2700 })),
  fridayDefaultPrice: 2400,
  fridayTimeSlots: NIGHT_TIME_SLOTS.map((slot) => ({ slot, price: 3000 })),
  saturdayDefaultPrice: 2400,
  saturdayTimeSlots: NIGHT_TIME_SLOTS.map((slot) => ({ slot, price: 3000 })),
};

/**
 * Determine the day type from a booking date.
 * Returns: "friday" | "saturday" | "regular"
 *
 * 0 = Sunday, 1 = Monday, 2 = Tuesday, 3 = Wednesday, 4 = Thursday,
 * 5 = Friday, 6 = Saturday
 */
export function getDayType(dateInput) {
  if (!dateInput) return "regular";

  let dayOfWeek;
  if (typeof dateInput === "string") {
    const match = dateInput.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1;
      const day = parseInt(match[3], 10);
      dayOfWeek = new Date(year, month, day).getDay();
    } else {
      dayOfWeek = new Date(dateInput).getDay();
    }
  } else if (dateInput instanceof Date) {
    dayOfWeek = dateInput.getDay();
  }

  if (dayOfWeek === 5) return "friday";
  if (dayOfWeek === 6) return "saturday";
  return "regular";
}

/**
 * Fallback price from the official Khulna Sports Arena slot chart.
 */
export function getDefaultSlotPrice(bookingDate, timeSlot) {
  const dayType = bookingDate ? getDayType(bookingDate) : "regular";
  const isWeekend = dayType === "friday" || dayType === "saturday";
  const night = isNightSlot(timeSlot);

  if (isWeekend) {
    return night ? 3000 : 2400;
  }
  return night ? 2700 : 2000;
}

/**
 * Calculate the effective slot price considering day-specific overrides,
 * day-specific default prices, and baseline regular prices.
 */
export function calculateSlotPrice(arenaPricing, bookingDate, timeSlot) {
  if (!arenaPricing) return getDefaultSlotPrice(bookingDate, timeSlot);

  const dayType = bookingDate ? getDayType(bookingDate) : "regular";

  if (dayType === "friday") {
    const override = arenaPricing.fridayTimeSlots?.find((s) => s.slot === timeSlot);
    if (override && typeof override.price === "number" && !isNaN(override.price) && override.price > 0) {
      return override.price;
    }
    if (typeof arenaPricing.fridayDefaultPrice === "number" && !isNaN(arenaPricing.fridayDefaultPrice) && arenaPricing.fridayDefaultPrice > 0) {
      return arenaPricing.fridayDefaultPrice;
    }
  } else if (dayType === "saturday") {
    const override = arenaPricing.saturdayTimeSlots?.find((s) => s.slot === timeSlot);
    if (override && typeof override.price === "number" && !isNaN(override.price) && override.price > 0) {
      return override.price;
    }
    if (typeof arenaPricing.saturdayDefaultPrice === "number" && !isNaN(arenaPricing.saturdayDefaultPrice) && arenaPricing.saturdayDefaultPrice > 0) {
      return arenaPricing.saturdayDefaultPrice;
    }
  }

  // Regular (Sun-Thu) or Fallback
  const override = arenaPricing.timeSlots?.find((s) => s.slot === timeSlot);
  if (override && typeof override.price === "number" && !isNaN(override.price) && override.price > 0) {
    return override.price;
  }

  if (typeof arenaPricing.defaultPrice === "number" && !isNaN(arenaPricing.defaultPrice) && arenaPricing.defaultPrice > 0) {
    return arenaPricing.defaultPrice;
  }

  return getDefaultSlotPrice(bookingDate, timeSlot);
}
