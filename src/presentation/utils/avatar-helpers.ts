/**
 * Avatar-related helper functions
 */

/**
 * Generate consistent color based on identifier
 * @param identifier - String to generate color from (e.g., user ID or name)
 * @returns Hex color string
 */
export function getAvatarColor(identifier?: string): string {
  if (!identifier) return "#C0C0C0";

  let hash = 0;
  for (let i = 0; i < identifier.length; i++) {
    hash = identifier.charCodeAt(i) + ((hash << 5) - hash);
  }

  let color = "#";
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    color += ("00" + value.toString(16)).substr(-2);
  }

  return color;
}

/**
 * Extract initials from name
 * @param name - Full name
 * @returns Initials (1-2 characters)
 */
export function getInitials(name?: string): string {
  if (!name) return "?";

  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }

  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}
