export const Colors = {
  primary: {
    50: "#F5F3FF",
    100: "#EDE9FE",
    200: "#DDD6FE",
    300: "#C4B5FD",
    400: "#A78BFA",
    500: "#8B5CF6",
    600: "#7C3AED",
    700: "#6D28D9",
    800: "#5B21B6",
    900: "#4C1D95",
  },
  secondary: {
    50: "#FFF7ED",
    100: "#FFEDD5",
    200: "#FED7AA",
    300: "#FDBA74",
    400: "#FB923C",
    500: "#F97316",
    600: "#EA580C",
    700: "#C2410C",
    800: "#9A3412",
    900: "#7C2D12",
  },
  gray: {
    50: "#F9FAFB",
    100: "#F3F4F6",
    200: "#E5E7EB",
    300: "#D1D5DB",
    400: "#9CA3AF",
    500: "#6B7280",
    600: "#4B5563",
    700: "#374151",
    800: "#1F2937",
    900: "#111827",
  },
  success: {
    50: "#ECFDF5",
    500: "#10B981",
    700: "#047857",
  },
  warning: {
    50: "#FFFBEB",
    500: "#F59E0B",
    700: "#B45309",
  },
  error: {
    50: "#FEF2F2",
    500: "#EF4444",
    700: "#B91C1C",
  },
  tier: {
    bronze: "#CD7F32",
    silver: "#C0C0C0",
    gold: "#FFD700",
    platinum: "#E5E4E2",
  },
} as const;

export const lightTheme = {
  background: Colors.gray[50],
  surface: "#FFFFFF",
  text: Colors.gray[900],
  textSecondary: Colors.gray[500],
  border: Colors.gray[200],
  primary: Colors.primary[600],
  primaryLight: Colors.primary[100],
};

export const darkTheme = {
  background: Colors.gray[900],
  surface: Colors.gray[800],
  text: Colors.gray[50],
  textSecondary: Colors.gray[400],
  border: Colors.gray[700],
  primary: Colors.primary[500],
  primaryLight: Colors.primary[900],
};
