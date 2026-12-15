// Finding businesses with your own Google Places API key (GOOGLE_PLACES_API_KEY).
// No key? Your agent can search the web instead, or use the WiseFunnel connector.
const FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress', 'places.websiteUri',
  'places.nationalPhoneNumber', 'places.internationalPhoneNumber', 'places.rating',
  'places.userRatingCount', 'places.googleMapsUri', 'places.primaryTypeDisplayName', 'nextPageToken',
].join(',');

export async function searchPlaces({ niche, city, limit = 20, key }) {
  if (!key) throw new Error('Set GOOGLE_PLACES_API_KEY (in your environment or ~/WiseFunnel/.env), or let your agent find businesses another way.');
  const found = [];
  let pageToken;
  do {
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
      body: JSON.stringify({ textQuery: `${niche} in ${city}`, pageSize: Math.min(20, limit - found.length), ...(pageToken ? { pageToken } : {}) }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Google Places said ${res.status}: ${body.error?.message || 'no details'}`);
    for (const p of body.places || []) {
      found.push({
        name: p.displayName?.text || '', niche, city,
        address: p.formattedAddress || '', website: p.websiteUri || '',
        phone: p.internationalPhoneNumber || p.nationalPhoneNumber || '',
        rating: p.rating ?? '', reviews: p.userRatingCount ?? '', mapsUrl: p.googleMapsUri || '',
        placeId: p.id, category: p.primaryTypeDisplayName?.text || '',
      });
    }
    pageToken = body.nextPageToken;
  } while (pageToken && found.length < limit);
  return found.slice(0, limit);
}
