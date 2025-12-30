import type { Id } from "../convex/_generated/dataModel";

// User Types
export type UserRole = "client" | "stylist" | "admin" | "owner";

export interface User {
  _id: Id<"users">;
  clerkId: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  role: UserRole;
  loyaltyPoints: number;
  tierId?: Id<"tiers">;
  currentStreak: number;
  lastVisitMonth?: string;
  preferredStylistId?: Id<"stylists">;
  notificationPrefs: NotificationPreferences;
  pushToken?: string;
}

export interface NotificationPreferences {
  appointments: boolean;
  promotions: boolean;
  rewards: boolean;
}

// Service Types
export type ServiceCategory =
  | "mens_haircut"
  | "womens_haircut"
  | "coloring"
  | "styling"
  | "treatment"
  | "beard"
  | "other";

export interface Service {
  _id: Id<"services">;
  name: string;
  nameKreol?: string;
  nameFr?: string;
  description?: string;
  category: ServiceCategory;
  basePrice: number;
  duration: number;
  imageUrl?: string;
  isActive: boolean;
  pointsEarned: number;
  isOffPeakEligible: boolean;
}

// Stylist Types
export interface WorkingHours {
  start: string;
  end: string;
  enabled: boolean;
}

export interface StylistWorkingHours {
  monday: WorkingHours;
  tuesday: WorkingHours;
  wednesday: WorkingHours;
  thursday: WorkingHours;
  friday: WorkingHours;
  saturday: WorkingHours;
  sunday: WorkingHours;
}

export interface Stylist {
  _id: Id<"stylists">;
  userId: Id<"users">;
  bio?: string;
  specialties: string[];
  portfolioImages: string[];
  rating: number;
  reviewCount: number;
  workingHours: StylistWorkingHours;
  breakTimes?: { start: string; end: string }[];
  isActive: boolean;
  commissionPercent: number;
}

export interface StylistWithUser extends Stylist {
  user: User;
}

// Appointment Types
export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

export type PaymentStatus = "pending" | "paid" | "refunded" | "failed";

export interface Appointment {
  _id: Id<"appointments">;
  userId: Id<"users">;
  stylistId: Id<"stylists">;
  serviceId: Id<"services">;
  startTime: number;
  endTime: number;
  status: AppointmentStatus;
  price: number;
  tipAmount?: number;
  discountApplied?: number;
  discountReason?: string;
  clientNotes?: string;
  stylistNotes?: string;
  paymentId?: Id<"payments">;
  paymentStatus: PaymentStatus;
  pointsEarned?: number;
  wasOffPeak: boolean;
  wasOnTime?: boolean;
  reminder24hSent: boolean;
  reminder2hSent: boolean;
}

export interface AppointmentWithDetails extends Appointment {
  user: User;
  stylist: StylistWithUser;
  service: Service;
}

// Payment Types
export type PaymentProvider = "mips";

export interface Payment {
  _id: Id<"payments">;
  appointmentId: Id<"appointments">;
  userId: Id<"users">;
  orderId: string;
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed" | "refunded";
  provider: PaymentProvider;
  transactionId?: string;
  paymentMethod?: string;
  createdAt: number;
  completedAt?: number;
}

// Loyalty Types
export interface Tier {
  _id: Id<"tiers">;
  name: string;
  nameFr?: string;
  minPoints: number;
  discountPercent: number;
  benefits: string[];
  iconUrl?: string;
  color: string;
}

export type PointsTransactionType =
  | "booking_complete"
  | "review_posted"
  | "referral_bonus"
  | "early_bird"
  | "off_peak"
  | "streak_bonus"
  | "on_time_bonus"
  | "new_service_bonus"
  | "redemption"
  | "tier_bonus"
  | "manual_adjustment";

export interface PointsTransaction {
  _id: Id<"pointsTransactions">;
  userId: Id<"users">;
  points: number;
  type: PointsTransactionType;
  description?: string;
  referenceId?: string;
}

export interface Badge {
  _id: Id<"badges">;
  name: string;
  description: string;
  iconUrl: string;
  criteria: BadgeCriteria;
  pointsValue: number;
  isSecret: boolean;
}

export interface BadgeCriteria {
  type: string;
  count: number;
}

export interface UserBadge {
  _id: Id<"userBadges">;
  userId: Id<"users">;
  badgeId: Id<"badges">;
  earnedAt: number;
}

export type RewardType =
  | "discount_percent"
  | "discount_fixed"
  | "free_service"
  | "free_addon"
  | "product";

export interface Reward {
  _id: Id<"rewards">;
  name: string;
  description?: string;
  pointsCost: number;
  type: RewardType;
  value: number | string;
  imageUrl?: string;
  isActive: boolean;
  stockCount?: number;
  expiresAt?: number;
}

export interface UserReward {
  _id: Id<"userRewards">;
  userId: Id<"users">;
  rewardId: Id<"rewards">;
  redeemedAt: number;
  usedAt?: number;
  appointmentId?: Id<"appointments">;
  status: "available" | "used" | "expired";
}

// Review Types
export interface Review {
  _id: Id<"reviews">;
  userId: Id<"users">;
  appointmentId: Id<"appointments">;
  stylistId: Id<"stylists">;
  serviceId: Id<"services">;
  rating: number;
  comment?: string;
  photoIds: string[];
  isPublic: boolean;
  ownerResponse?: string;
  ownerRespondedAt?: number;
}

// Notification Types
export type NotificationType =
  | "appointment_reminder"
  | "appointment_confirmed"
  | "appointment_cancelled"
  | "points_earned"
  | "badge_earned"
  | "tier_upgrade"
  | "reward_available"
  | "promotion";

export interface Notification {
  _id: Id<"notifications">;
  userId: Id<"users">;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  sentAt: number;
}

// Referral Types
export type ReferralStatus =
  | "pending"
  | "signed_up"
  | "first_booking"
  | "completed";

export interface Referral {
  _id: Id<"referrals">;
  referrerId: Id<"users">;
  referredEmail: string;
  referredUserId?: Id<"users">;
  status: ReferralStatus;
  referrerPointsAwarded: boolean;
  referredPointsAwarded: boolean;
}

// Booking Flow Types
export interface BookingState {
  serviceId?: Id<"services">;
  stylistId?: Id<"stylists">;
  selectedDate?: string;
  selectedTime?: string;
  notes?: string;
  rewardId?: Id<"userRewards">;
}

// Time Slot Types
export interface TimeSlot {
  time: string;
  available: boolean;
  isOffPeak: boolean;
}

// Currency Helper
export const formatMUR = (amountInCents: number): string => {
  return `Rs ${(amountInCents / 100).toFixed(2)}`;
};

// Phone Helper
export const formatMauritiusPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 8) {
    return `+230 ${cleaned.slice(0, 4)} ${cleaned.slice(4)}`;
  }
  return phone;
};
