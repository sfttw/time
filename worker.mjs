const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
const labelFor = (...parts) => [...new Set(parts.filter(Boolean))].join(', ');

async function getJson(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6500),
    cf: { cacheEverything: true, cacheTtl: 3600 },
  });
  if (!response.ok) throw new Error('Upstream request failed');
  return response.json();
}

async function searchPlaces(query) {
  const name = query.get('q')?.trim() || '';
  if (name.length < 2 || name.length > 100) return Response.json([]);
  const params = new URLSearchParams({ name, count: '12', language: 'en' });
  const { results = [] } = await getJson('https://geocoding-api.open-meteo.com/v1/search?' + params);
  return Response.json(results.filter(place => place.timezone).map(place => ({
    label: labelFor(place.name, place.admin1, place.country),
    zone: place.timezone,
    country: place.country_code || '',
  })));
}

async function publicHolidays(query) {
  const country = query.get('country') || '';
  const year = query.get('year') || '';
  if (!/^[A-Z]{2}$/.test(country) || !/^20\d{2}$/.test(year)) return Response.json([]);
  const holidays = await getJson('https://nagerholidays.com/api/v4/Holidays/' + country + '/' + year);
  return Response.json(holidays
    .filter(day => day.nationalHoliday && day.holidayTypes?.includes('Public'))
    .map(({ date, name }) => ({ date, name })), {
    headers: { 'Cache-Control': 'private, max-age=3600' },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/api/time') {
      const { city, region, country, timezone } = request.cf ?? {};
      const countryName = /^[A-Z]{2}$/.test(country || '') ? countryNames.of(country) : '';
      const label = labelFor(city, region, countryName);
      return Response.json({
        epoch: Date.now(),
        location: city || country || timezone ? { city, zone: timezone, label, country } : null,
      }, { headers: { 'Cache-Control': 'no-store' } });
    }
    try {
      if (url.pathname === '/api/places') return await searchPlaces(url.searchParams);
      if (url.pathname === '/api/holidays') return await publicHolidays(url.searchParams);
    } catch {
      return Response.json({ error: 'Lookup unavailable' }, { status: 502 });
    }
    if (url.pathname !== '/') return new Response('Page unavailable', { status: 404 });
    return new Response(page, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  },
};
