import { ComplaintPriority } from '../types';

/**
 * Calculates distance between two lat/lng points in Kilometers using Haversine formula
 */
export function calculateDistance(
  lat1: number | null,
  lon1: number | null,
  lat2: number | null,
  lon2: number | null
): number {
  if (lat1 === null || lon1 === null || lat2 === null || lon2 === null) {
    return 9999;
  }

  const R = 6371; // Earth's radius in KM
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Determines priority based on duplicate report count
 */
export function determinePriority(reportCount: number): ComplaintPriority {
  if (reportCount >= 5) {
    return 'High';
  } else if (reportCount >= 2) {
    return 'Medium';
  }
  return 'Low';
}

/**
 * Formats timestamp to readable Indian standard time string
 */
export function formatTimestamp(date: Date = new Date()): string {
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
