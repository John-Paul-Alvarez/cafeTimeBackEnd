const axios = require("axios");

/**
 * Get driving route coordinates from OSRM (public demo server).
 * Returns array of {lat, lng}
 */
async function getRouteCoordinates(start, destination) {
  const base = "https://router.project-osrm.org/route/v1/driving";
  const url = `${base}/${start.lng},${start.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;

  try {
    const { data } = await axios.get(url, { timeout: 8000 });
    const route = data?.routes?.[0];
    const coords = route?.geometry?.coordinates || [];

    // OSRM returns [lng,lat]; convert to {lat,lng}
    return coords.map(([lng, lat]) => ({ lat, lng }));
  } catch (err) {
    // Fallback to a simple straight line interpolation
    return interpolateStraightLine(start, destination, 120); // 120 steps
  }
}

/** Straight-line fallback for robustness */
function interpolateStraightLine(start, end, steps = 60) {
  const latStep = (end.lat - start.lat) / steps;
  const lngStep = (end.lng - start.lng) / steps;
  const out = [];
  for (let i = 0; i <= steps; i++) {
    out.push({ lat: start.lat + latStep * i, lng: start.lng + lngStep * i });
  }
  return out;
}

module.exports = {
  getRouteCoordinates,
};
