import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ==================== USERS ====================
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    firstName: v.string(),
    lastName: v.string(),
    avatarUrl: v.optional(v.string()),
    role: v.union(
      v.literal("client"),
      v.literal("stylist"),
      v.literal("admin"),
      v.literal("owner")
    ),
    // Loyalty
    loyaltyPoints: v.number(),
    tierId: v.optional(v.id("tiers")),
    currentStreak: v.number(),
    lastVisitMonth: v.optional(v.string()),
    // Preferences
    preferredStylistId: v.optional(v.id("stylists")),
    notificationPrefs: v.object({
      appointments: v.boolean(),
      promotions: v.boolean(),
      rewards: v.boolean(),
    }),
    pushToken: v.optional(v.string()),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  // ==================== STYLISTS ====================
  stylists: defineTable({
    userId: v.id("users"),
    bio: v.optional(v.string()),
    specialties: v.array(v.string()),
    portfolioImages: v.array(v.string()),
    rating: v.number(),
    reviewCount: v.number(),
    workingHours: v.any(), // { monday: { start: "09:00", end: "18:00", enabled: true } }
    breakTimes: v.optional(v.any()),
    isActive: v.boolean(),
    commissionPercent: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_active", ["isActive"]),

  // ==================== SERVICES ====================
  services: defineTable({
    name: v.string(),
    nameKreol: v.optional(v.string()),
    nameFr: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.union(
      v.literal("mens_haircut"),
      v.literal("womens_haircut"),
      v.literal("coloring"),
      v.literal("styling"),
      v.literal("treatment"),
      v.literal("beard"),
      v.literal("other")
    ),
    basePrice: v.number(), // In MUR cents
    duration: v.number(), // minutes
    imageUrl: v.optional(v.string()),
    isActive: v.boolean(),
    pointsEarned: v.number(),
    isOffPeakEligible: v.boolean(),
  })
    .index("by_category", ["category"])
    .index("by_active", ["isActive"]),

  stylistServices: defineTable({
    stylistId: v.id("stylists"),
    serviceId: v.id("services"),
    customPrice: v.optional(v.number()),
    customDuration: v.optional(v.number()),
    isOffered: v.boolean(),
  })
    .index("by_stylist", ["stylistId"])
    .index("by_service", ["serviceId"])
    .index("by_stylist_service", ["stylistId", "serviceId"]),

  // ==================== APPOINTMENTS ====================
  appointments: defineTable({
    userId: v.id("users"),
    stylistId: v.id("stylists"),
    serviceId: v.id("services"),
    startTime: v.number(),
    endTime: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("no_show")
    ),
    price: v.number(),
    tipAmount: v.optional(v.number()),
    discountApplied: v.optional(v.number()),
    discountReason: v.optional(v.string()),
    clientNotes: v.optional(v.string()),
    stylistNotes: v.optional(v.string()),
    paymentId: v.optional(v.id("payments")),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("refunded"),
      v.literal("failed")
    ),
    pointsEarned: v.optional(v.number()),
    wasOffPeak: v.boolean(),
    wasOnTime: v.optional(v.boolean()),
    reminder24hSent: v.boolean(),
    reminder2hSent: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_stylist", ["stylistId"])
    .index("by_status", ["status"])
    .index("by_start_time", ["startTime"])
    .index("by_user_status", ["userId", "status"])
    .index("by_stylist_date", ["stylistId", "startTime"]),

  // ==================== PAYMENTS ====================
  payments: defineTable({
    appointmentId: v.id("appointments"),
    userId: v.id("users"),
    orderId: v.string(),
    amount: v.number(),
    currency: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("refunded")
    ),
    provider: v.literal("mips"),
    transactionId: v.optional(v.string()),
    paymentMethod: v.optional(v.string()),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_order_id", ["orderId"])
    .index("by_appointment", ["appointmentId"])
    .index("by_user", ["userId"]),

  // ==================== GAMIFICATION ====================
  tiers: defineTable({
    name: v.string(),
    nameFr: v.optional(v.string()),
    minPoints: v.number(),
    discountPercent: v.number(),
    benefits: v.array(v.string()),
    iconUrl: v.optional(v.string()),
    color: v.string(),
  }).index("by_min_points", ["minPoints"]),

  badges: defineTable({
    name: v.string(),
    description: v.string(),
    iconUrl: v.string(),
    criteria: v.any(),
    pointsValue: v.number(),
    isSecret: v.boolean(),
  }),

  userBadges: defineTable({
    userId: v.id("users"),
    badgeId: v.id("badges"),
    earnedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_badge", ["badgeId"])
    .index("by_user_badge", ["userId", "badgeId"]),

  pointsTransactions: defineTable({
    userId: v.id("users"),
    points: v.number(),
    type: v.union(
      v.literal("booking_complete"),
      v.literal("review_posted"),
      v.literal("referral_bonus"),
      v.literal("early_bird"),
      v.literal("off_peak"),
      v.literal("streak_bonus"),
      v.literal("on_time_bonus"),
      v.literal("new_service_bonus"),
      v.literal("redemption"),
      v.literal("tier_bonus"),
      v.literal("manual_adjustment")
    ),
    description: v.optional(v.string()),
    referenceId: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_type", ["type"]),

  rewards: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    pointsCost: v.number(),
    type: v.union(
      v.literal("discount_percent"),
      v.literal("discount_fixed"),
      v.literal("free_service"),
      v.literal("free_addon"),
      v.literal("product")
    ),
    value: v.any(),
    imageUrl: v.optional(v.string()),
    isActive: v.boolean(),
    stockCount: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
  }).index("by_active", ["isActive"]),

  userRewards: defineTable({
    userId: v.id("users"),
    rewardId: v.id("rewards"),
    redeemedAt: v.number(),
    usedAt: v.optional(v.number()),
    appointmentId: v.optional(v.id("appointments")),
    status: v.union(
      v.literal("available"),
      v.literal("used"),
      v.literal("expired")
    ),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_user_status", ["userId", "status"]),

  // ==================== REFERRALS ====================
  referrals: defineTable({
    referrerId: v.id("users"),
    referredEmail: v.string(),
    referredUserId: v.optional(v.id("users")),
    status: v.union(
      v.literal("pending"),
      v.literal("signed_up"),
      v.literal("first_booking"),
      v.literal("completed")
    ),
    referrerPointsAwarded: v.boolean(),
    referredPointsAwarded: v.boolean(),
  })
    .index("by_referrer", ["referrerId"])
    .index("by_referred_email", ["referredEmail"]),

  // ==================== REVIEWS ====================
  reviews: defineTable({
    userId: v.id("users"),
    appointmentId: v.id("appointments"),
    stylistId: v.id("stylists"),
    serviceId: v.id("services"),
    rating: v.number(),
    comment: v.optional(v.string()),
    photoIds: v.array(v.string()),
    isPublic: v.boolean(),
    ownerResponse: v.optional(v.string()),
    ownerRespondedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_stylist", ["stylistId"])
    .index("by_appointment", ["appointmentId"]),

  // ==================== NOTIFICATIONS ====================
  notifications: defineTable({
    userId: v.id("users"),
    type: v.union(
      v.literal("appointment_reminder"),
      v.literal("appointment_confirmed"),
      v.literal("appointment_cancelled"),
      v.literal("points_earned"),
      v.literal("badge_earned"),
      v.literal("tier_upgrade"),
      v.literal("reward_available"),
      v.literal("promotion")
    ),
    title: v.string(),
    body: v.string(),
    data: v.optional(v.any()),
    isRead: v.boolean(),
    sentAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_read", ["userId", "isRead"]),

  // ==================== SALON ====================
  salon: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    address: v.optional(v.string()),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    website: v.optional(v.string()),
    logoUrl: v.optional(v.string()),
    coverImageUrl: v.optional(v.string()),
    businessHours: v.optional(v.any()),
    notificationSettings: v.optional(v.any()),
    paymentSettings: v.optional(v.any()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }),
});
