/**
 * Date formatting utilities for consistent date display across the app
 */

/**
 * Format timestamp to time string (HH:MM)
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted time string (e.g., "10:30")
 */
export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Format timestamp to relative date string
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted date string (e.g., "Today", "Yesterday", "Mon", "Jan 15")
 */
export function formatRelativeDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffInDays === 0) {
    return formatTime(timestamp);
  } else if (diffInDays === 1) {
    return "Yesterday";
  } else if (diffInDays < 7) {
    return date.toLocaleDateString([], { weekday: "short" });
  } else {
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  }
}

/**
 * Format timestamp to full date string
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted date string (e.g., "January 15, 2025")
 */
export function formatFullDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString([], {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
