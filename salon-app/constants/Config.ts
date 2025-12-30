export const Config = {
  // App info
  appName: "Salon App",
  appVersion: "1.0.0",

  // Mauritius-specific
  currency: "MUR",
  currencySymbol: "Rs",
  countryCode: "+230",
  timezone: "Indian/Mauritius",

  // Business hours (default)
  defaultOpenTime: "09:00",
  defaultCloseTime: "18:00",

  // Booking settings
  appointmentSlotDuration: 15, // minutes
  maxBookingDaysAhead: 30,
  cancellationDeadlineHours: 24,

  // Off-peak hours
  offPeakMorningEnd: 10, // Before 10 AM
  offPeakAfternoonStart: 16, // After 4 PM

  // Loyalty settings
  pointsPerBooking: 50,
  pointsPerReview: 30,
  pointsPerReferral: 200,
  pointsPerOnTime: 20,
  pointsPerNewService: 75,
  pointsPerOffPeak: 40,
  streakBonusPoints: 100,

  // Notifications
  reminder24hBefore: true,
  reminder2hBefore: true,

  // Supported languages
  languages: ["en", "fr", "kr"] as const,
  defaultLanguage: "en" as const,

  // Payment
  mipsBaseUrl: "https://api.mips.mu",

  // API timeouts
  apiTimeout: 30000,
} as const;

export type SupportedLanguage = (typeof Config.languages)[number];

export const SERVICE_CATEGORIES = [
  { value: "haircut", label: "Haircut" },
  { value: "styling", label: "Styling" },
  { value: "coloring", label: "Coloring" },
  { value: "treatment", label: "Treatment" },
  { value: "beard", label: "Beard" },
  { value: "shave", label: "Shave" },
  { value: "combo", label: "Combo" },
  { value: "other", label: "Other" },
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]["value"];
