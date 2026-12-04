# Meridian Clock

Meridian Clock shows live local time, lets you look up cities and towns worldwide, and checks the device clock against server time once per page load. City results include the current time and IANA time zone. The date panel shows nationwide public holidays where available and selected UN observances.

Run `npm run build` with Node.js to generate the Cloudflare Worker at `dist/server/index.js`. Run `npx wrangler dev dist/server/index.js` to serve it locally. Local development uses the browser's time zone when Cloudflare location metadata is unavailable.

Place data comes from [Open-Meteo and GeoNames](https://open-meteo.com/en/docs/geocoding-api). Public holiday data comes from [Nager.Date](https://nagerholidays.com/), and international observance dates come from the [United Nations](https://www.un.org/en/observances/list-days-weeks).
