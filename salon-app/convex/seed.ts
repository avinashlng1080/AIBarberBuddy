import { mutation } from "./_generated/server";
import { v } from "convex/values";

// Seed tiers - run once to initialize the loyalty tiers
export const seedTiers = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if tiers already exist
    const existingTiers = await ctx.db.query("tiers").collect();
    if (existingTiers.length > 0) {
      return { message: "Tiers already seeded", count: existingTiers.length };
    }

    const tiers = [
      {
        name: "Bronze",
        nameFr: "Bronze",
        minPoints: 0,
        discountPercent: 0,
        benefits: ["Earn points on every visit", "Birthday bonus points"],
        color: "#CD7F32",
      },
      {
        name: "Silver",
        nameFr: "Argent",
        minPoints: 500,
        discountPercent: 5,
        benefits: [
          "5% discount on all services",
          "Priority booking",
          "Earn points on every visit",
          "Birthday bonus points",
        ],
        color: "#C0C0C0",
      },
      {
        name: "Gold",
        nameFr: "Or",
        minPoints: 1500,
        discountPercent: 10,
        benefits: [
          "10% discount on all services",
          "Priority booking",
          "Free product samples",
          "Earn points on every visit",
          "Birthday bonus points",
          "Early access to promotions",
        ],
        color: "#FFD700",
      },
      {
        name: "Platinum",
        nameFr: "Platine",
        minPoints: 5000,
        discountPercent: 15,
        benefits: [
          "15% discount on all services",
          "VIP priority booking",
          "Free product samples",
          "Exclusive events access",
          "Complimentary add-ons",
          "Earn points on every visit",
          "Birthday bonus points",
          "Early access to promotions",
          "Personal stylist recommendations",
        ],
        color: "#E5E4E2",
      },
    ];

    for (const tier of tiers) {
      await ctx.db.insert("tiers", tier);
    }

    return { message: "Tiers seeded successfully", count: tiers.length };
  },
});

// Seed badges - run once to initialize achievement badges
export const seedBadges = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if badges already exist
    const existingBadges = await ctx.db.query("badges").collect();
    if (existingBadges.length > 0) {
      return { message: "Badges already seeded", count: existingBadges.length };
    }

    const badges = [
      {
        name: "First Timer",
        description: "Completed your first appointment",
        iconUrl: "🎉",
        criteria: { type: "first_appointment" },
        pointsValue: 50,
        isSecret: false,
      },
      {
        name: "Regular",
        description: "Completed 5 appointments",
        iconUrl: "⭐",
        criteria: { type: "appointment_count", count: 5 },
        pointsValue: 100,
        isSecret: false,
      },
      {
        name: "Loyal Customer",
        description: "Completed 10 appointments",
        iconUrl: "💎",
        criteria: { type: "appointment_count", count: 10 },
        pointsValue: 200,
        isSecret: false,
      },
      {
        name: "VIP",
        description: "Completed 25 appointments",
        iconUrl: "👑",
        criteria: { type: "appointment_count", count: 25 },
        pointsValue: 500,
        isSecret: false,
      },
      {
        name: "Early Bird",
        description: "Booked 3 morning appointments before 10 AM",
        iconUrl: "🌅",
        criteria: { type: "early_bird_count", count: 3 },
        pointsValue: 75,
        isSecret: false,
      },
      {
        name: "Streak Master",
        description: "Maintained a 3-month visit streak",
        iconUrl: "🔥",
        criteria: { type: "streak", months: 3 },
        pointsValue: 150,
        isSecret: false,
      },
      {
        name: "Super Streak",
        description: "Maintained a 6-month visit streak",
        iconUrl: "💪",
        criteria: { type: "streak", months: 6 },
        pointsValue: 300,
        isSecret: false,
      },
      {
        name: "Reviewer",
        description: "Left your first review",
        iconUrl: "✍️",
        criteria: { type: "first_review" },
        pointsValue: 50,
        isSecret: false,
      },
      {
        name: "Top Reviewer",
        description: "Left 5 reviews",
        iconUrl: "📝",
        criteria: { type: "review_count", count: 5 },
        pointsValue: 150,
        isSecret: false,
      },
      {
        name: "Referral Star",
        description: "Successfully referred a friend",
        iconUrl: "🤝",
        criteria: { type: "first_referral" },
        pointsValue: 100,
        isSecret: false,
      },
      {
        name: "Influencer",
        description: "Referred 5 friends",
        iconUrl: "🌟",
        criteria: { type: "referral_count", count: 5 },
        pointsValue: 300,
        isSecret: false,
      },
      {
        name: "Explorer",
        description: "Tried 3 different services",
        iconUrl: "🧭",
        criteria: { type: "service_variety", count: 3 },
        pointsValue: 100,
        isSecret: false,
      },
      {
        name: "Adventurer",
        description: "Tried 5 different services",
        iconUrl: "🎯",
        criteria: { type: "service_variety", count: 5 },
        pointsValue: 200,
        isSecret: false,
      },
      {
        name: "Punctual Pro",
        description: "Arrived on time for 5 consecutive appointments",
        iconUrl: "⏰",
        criteria: { type: "on_time_streak", count: 5 },
        pointsValue: 100,
        isSecret: false,
      },
      {
        name: "Weekend Warrior",
        description: "Booked 3 weekend appointments",
        iconUrl: "🎮",
        criteria: { type: "weekend_count", count: 3 },
        pointsValue: 75,
        isSecret: true,
      },
      {
        name: "Night Owl",
        description: "Booked an appointment after 6 PM",
        iconUrl: "🦉",
        criteria: { type: "late_booking" },
        pointsValue: 50,
        isSecret: true,
      },
    ];

    for (const badge of badges) {
      await ctx.db.insert("badges", badge);
    }

    return { message: "Badges seeded successfully", count: badges.length };
  },
});

// Seed sample rewards
export const seedRewards = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if rewards already exist
    const existingRewards = await ctx.db.query("rewards").collect();
    if (existingRewards.length > 0) {
      return { message: "Rewards already seeded", count: existingRewards.length };
    }

    const rewards = [
      {
        name: "10% Off Next Visit",
        description: "Get 10% off your next appointment",
        pointsCost: 200,
        type: "discount_percent" as const,
        value: 10,
        isActive: true,
      },
      {
        name: "Rs 100 Off",
        description: "Rs 100 discount on any service",
        pointsCost: 300,
        type: "discount_fixed" as const,
        value: 100,
        isActive: true,
      },
      {
        name: "Free Basic Haircut",
        description: "Redeem a free basic haircut",
        pointsCost: 1000,
        type: "free_service" as const,
        value: { serviceCategory: "mens_haircut" },
        isActive: true,
      },
      {
        name: "Free Beard Trim",
        description: "Complimentary beard trim with any service",
        pointsCost: 250,
        type: "free_addon" as const,
        value: { addonName: "Beard Trim" },
        isActive: true,
      },
      {
        name: "Premium Hair Product",
        description: "Redeem a premium styling product",
        pointsCost: 500,
        type: "product" as const,
        value: { productName: "Premium Styling Gel" },
        isActive: true,
        stockCount: 10,
      },
    ];

    for (const reward of rewards) {
      await ctx.db.insert("rewards", reward);
    }

    return { message: "Rewards seeded successfully", count: rewards.length };
  },
});

// Seed sample services
export const seedServices = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if services already exist
    const existingServices = await ctx.db.query("services").collect();
    if (existingServices.length > 0) {
      return { message: "Services already seeded", count: existingServices.length };
    }

    const services = [
      {
        name: "Classic Haircut",
        nameKreol: "Koup Sevé Klasik",
        nameFr: "Coupe Classique",
        description: "Traditional haircut with scissors and clippers",
        category: "mens_haircut" as const,
        basePrice: 350,
        duration: 30,
        isActive: true,
        pointsEarned: 50,
        isOffPeakEligible: true,
      },
      {
        name: "Fade Haircut",
        nameKreol: "Koup Fade",
        nameFr: "Coupe Dégradée",
        description: "Modern fade with clean lines",
        category: "mens_haircut" as const,
        basePrice: 450,
        duration: 45,
        isActive: true,
        pointsEarned: 60,
        isOffPeakEligible: true,
      },
      {
        name: "Women's Haircut",
        nameKreol: "Koup Sevé Fam",
        nameFr: "Coupe Femme",
        description: "Professional women's haircut and styling",
        category: "womens_haircut" as const,
        basePrice: 600,
        duration: 60,
        isActive: true,
        pointsEarned: 75,
        isOffPeakEligible: true,
      },
      {
        name: "Beard Trim",
        nameKreol: "Trim Labarb",
        nameFr: "Taille de Barbe",
        description: "Precision beard shaping and trimming",
        category: "beard" as const,
        basePrice: 200,
        duration: 20,
        isActive: true,
        pointsEarned: 30,
        isOffPeakEligible: false,
      },
      {
        name: "Hot Towel Shave",
        nameKreol: "Rasaz Hot Towel",
        nameFr: "Rasage Serviette Chaude",
        description: "Classic hot towel shave experience",
        category: "beard" as const,
        basePrice: 350,
        duration: 30,
        isActive: true,
        pointsEarned: 50,
        isOffPeakEligible: true,
      },
      {
        name: "Hair Color",
        nameKreol: "Koler Sevé",
        nameFr: "Coloration",
        description: "Professional hair coloring service",
        category: "coloring" as const,
        basePrice: 1200,
        duration: 90,
        isActive: true,
        pointsEarned: 100,
        isOffPeakEligible: false,
      },
      {
        name: "Highlights",
        nameKreol: "Mès",
        nameFr: "Mèches",
        description: "Partial or full highlights",
        category: "coloring" as const,
        basePrice: 1500,
        duration: 120,
        isActive: true,
        pointsEarned: 120,
        isOffPeakEligible: false,
      },
      {
        name: "Blowout",
        nameKreol: "Brushing",
        nameFr: "Brushing",
        description: "Professional blow dry and styling",
        category: "styling" as const,
        basePrice: 400,
        duration: 30,
        isActive: true,
        pointsEarned: 40,
        isOffPeakEligible: true,
      },
      {
        name: "Deep Conditioning",
        nameKreol: "Tretman Profon",
        nameFr: "Soin Profond",
        description: "Intensive hair treatment for damaged hair",
        category: "treatment" as const,
        basePrice: 500,
        duration: 45,
        isActive: true,
        pointsEarned: 60,
        isOffPeakEligible: true,
      },
      {
        name: "Kids Haircut",
        nameKreol: "Koup Zanfan",
        nameFr: "Coupe Enfant",
        description: "Haircut for children under 12",
        category: "other" as const,
        basePrice: 250,
        duration: 20,
        isActive: true,
        pointsEarned: 35,
        isOffPeakEligible: true,
      },
    ];

    for (const service of services) {
      await ctx.db.insert("services", service);
    }

    return { message: "Services seeded successfully", count: services.length };
  },
});

// Seed initial salon
export const seedSalon = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if salon already exists
    const existingSalon = await ctx.db.query("salon").first();
    if (existingSalon) {
      return { message: "Salon already seeded" };
    }

    await ctx.db.insert("salon", {
      name: "Elite Cuts Mauritius",
      description: "Premier hair salon offering the best styling services in Mauritius",
      address: "Royal Road, Quatre Bornes, Mauritius",
      phone: "+230 123 4567",
      email: "info@elitecuts.mu",
      website: "https://elitecuts.mu",
      businessHours: {
        monday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
        tuesday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
        wednesday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
        thursday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
        friday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
        saturday: { isOpen: true, openTime: "09:00", closeTime: "16:00" },
        sunday: { isOpen: false, openTime: "09:00", closeTime: "18:00" },
      },
      notificationSettings: {
        appointmentReminders: true,
        reminder24h: true,
        reminder2h: true,
        newBookingAlert: true,
        cancellationAlert: true,
        reviewNotifications: true,
        loyaltyUpdates: true,
        marketingMessages: false,
      },
      paymentSettings: {
        mipsEnabled: true,
        cashEnabled: true,
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return { message: "Salon seeded successfully" };
  },
});

// Run all seeds
export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    const results = [];

    // Note: In a real scenario, you'd call each seed function
    // For now, this is a placeholder that describes what would be seeded
    results.push("Run seedTiers, seedBadges, seedRewards, seedServices, seedSalon separately");

    return { message: "Seed all triggered", results };
  },
});
