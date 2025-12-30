import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from "date-fns";
import { Config } from "../constants/Config";

// Format currency in MUR
export function formatMUR(amountInCents: number): string {
  const amount = amountInCents / 100;
  return `${Config.currencySymbol} ${amount.toLocaleString("en-MU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Format phone number for Mauritius
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");

  // Remove country code if present
  const number = cleaned.startsWith("230") ? cleaned.slice(3) : cleaned;

  if (number.length === 8) {
    return `${Config.countryCode} ${number.slice(0, 4)} ${number.slice(4)}`;
  }

  return phone;
}

// Format date for display
export function formatDate(date: Date | number): string {
  const d = typeof date === "number" ? new Date(date) : date;

  if (isToday(d)) {
    return "Today";
  }

  if (isTomorrow(d)) {
    return "Tomorrow";
  }

  if (isYesterday(d)) {
    return "Yesterday";
  }

  return format(d, "EEE, MMM d");
}

// Format time for display
export function formatTime(date: Date | number): string {
  const d = typeof date === "number" ? new Date(date) : date;
  return format(d, "h:mm a");
}

// Format datetime for display
export function formatDateTime(date: Date | number): string {
  const d = typeof date === "number" ? new Date(date) : date;
  return `${formatDate(d)} at ${formatTime(d)}`;
}

// Format relative time
export function formatRelativeTime(date: Date | number): string {
  const d = typeof date === "number" ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

// Format duration in minutes
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}min`;
}

// Get initials from name
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// Get full name
export function getFullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`;
}

// Check if time is off-peak
export function isOffPeakTime(date: Date | number): boolean {
  const d = typeof date === "number" ? new Date(date) : date;
  const hour = d.getHours();
  return hour < Config.offPeakMorningEnd || hour >= Config.offPeakAfternoonStart;
}

// Generate unique order ID
export function generateOrderId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `ORD-${timestamp}-${randomPart}`.toUpperCase();
}

// Truncate text
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength)}...`;
}

// Capitalize first letter
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Format category name for display
export function formatCategoryName(category: string): string {
  return category
    .split("_")
    .map((word) => capitalize(word))
    .join(" ");
}

// Get category icon name
export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    mens_haircut: "scissors",
    womens_haircut: "scissors",
    coloring: "palette",
    styling: "wind",
    treatment: "sparkles",
    beard: "user",
    other: "more-horizontal",
  };
  return icons[category] || "scissors";
}

// Get status color
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: "#F59E0B",
    confirmed: "#10B981",
    in_progress: "#3B82F6",
    completed: "#10B981",
    cancelled: "#EF4444",
    no_show: "#6B7280",
  };
  return colors[status] || "#6B7280";
}

// Get status label
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
    no_show: "No Show",
  };
  return labels[status] || status;
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

// Class names helper (for NativeWind)
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
