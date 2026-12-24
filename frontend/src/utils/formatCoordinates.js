export function formatCoordinates(lat, lng, decimals = 4) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (Number.isNaN(latNum) || Number.isNaN(lngNum)) return '—';

  const latDir = latNum >= 0 ? 'N' : 'S';
  const lngDir = lngNum >= 0 ? 'E' : 'W';
  return `${Math.abs(latNum).toFixed(decimals)}° ${latDir}, ${Math.abs(lngNum).toFixed(decimals)}° ${lngDir}`;
}