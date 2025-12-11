// haversine distance in meters
function distanceInMeters(a, b) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Sum remaining distance from index -> end of route
 */
function remainingDistance(routeCoords, startIndex) {
  if (!Array.isArray(routeCoords) || routeCoords.length < 2) return 0;
  let sum = 0;
  for (let i = startIndex; i < routeCoords.length - 1; i++) {
    sum += distanceInMeters(routeCoords[i], routeCoords[i + 1]);
  }
  return sum;
}

/**
 *ETA (seconds) = distance / avgSpeed
 * avgSpeed default ~ 10 m/s (~36 km/h)
 */
function computeETASeconds(routeCoords, startIndex, avgSpeedMps = 10) {
  const dist = remainingDistance(routeCoords, startIndex);
  return Math.max(0, Math.round(dist / Math.max(1, avgSpeedMps)));
}

/** Format seconds -> "Xm Ys" */
function formatETA(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (seconds <= 15) return "Arriving soon…";
  return `${m > 0 ? `${m}m ` : ""}${s}s`;
}

module.exports = {
  distanceInMeters,
  remainingDistance,
  computeETASeconds,
  formatETA,
};
