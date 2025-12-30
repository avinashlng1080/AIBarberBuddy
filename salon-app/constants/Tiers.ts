export interface TierDefinition {
  id: string;
  name: string;
  nameFr: string;
  minPoints: number;
  discountPercent: number;
  color: string;
  benefits: string[];
  icon: string;
}

export const Tiers: TierDefinition[] = [
  {
    id: "bronze",
    name: "Bronze",
    nameFr: "Bronze",
    minPoints: 0,
    discountPercent: 0,
    color: "#CD7F32",
    benefits: [
      "Earn points on every booking",
      "Access to exclusive promotions",
      "Birthday reward",
    ],
    icon: "award",
  },
  {
    id: "silver",
    name: "Silver",
    nameFr: "Argent",
    minPoints: 500,
    discountPercent: 5,
    color: "#C0C0C0",
    benefits: [
      "5% discount on all services",
      "Priority booking access",
      "Free styling consultation",
      "All Bronze benefits",
    ],
    icon: "medal",
  },
  {
    id: "gold",
    name: "Gold",
    nameFr: "Or",
    minPoints: 1500,
    discountPercent: 10,
    color: "#FFD700",
    benefits: [
      "10% discount on all services",
      "Exclusive Gold member events",
      "Complimentary hair treatment quarterly",
      "Free product samples",
      "All Silver benefits",
    ],
    icon: "crown",
  },
  {
    id: "platinum",
    name: "Platinum",
    nameFr: "Platine",
    minPoints: 3000,
    discountPercent: 15,
    color: "#E5E4E2",
    benefits: [
      "15% discount on all services",
      "VIP lounge access",
      "Complimentary monthly treatment",
      "Exclusive Platinum-only offers",
      "Personal stylist concierge",
      "All Gold benefits",
    ],
    icon: "gem",
  },
];

export const getTierByPoints = (points: number): TierDefinition => {
  const sortedTiers = [...Tiers].sort((a, b) => b.minPoints - a.minPoints);
  return sortedTiers.find((tier) => points >= tier.minPoints) || Tiers[0];
};

export const getNextTier = (currentPoints: number): TierDefinition | null => {
  const currentTier = getTierByPoints(currentPoints);
  const currentIndex = Tiers.findIndex((t) => t.id === currentTier.id);
  return currentIndex < Tiers.length - 1 ? Tiers[currentIndex + 1] : null;
};

export const getPointsToNextTier = (currentPoints: number): number | null => {
  const nextTier = getNextTier(currentPoints);
  return nextTier ? nextTier.minPoints - currentPoints : null;
};
