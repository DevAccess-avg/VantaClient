# Orca username server (Vercel)

`api/v1/usernames/claim.js` makes usernames unique across Orca. Vercel runs it automatically
from the `api` folder; the website itself is unchanged.

One-time setup in the Vercel dashboard for this project:

1. **Storage** tab > Create / Connect > **Upstash for Redis** (free tier is fine) > connect it to
   this project. That adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
2. **Settings > Environment Variables** > add `ORCA_SECRET` = a long random string (40+ characters,
   e.g. a password manager's generator). Never share or change it: changing it forgets every
   claimed username.
3. **Deployments** > Redeploy (or push to GitHub).

Check it: `https://www.orcaclient.xyz/api/v1/usernames/claim` in a browser should answer
`{"error":"method"}`. Before setup it answers `{"error":"unavailable"}`.

Privacy: the database stores only HMAC-SHA256 hashes keyed with `ORCA_SECRET`. Someone with
full database access sees no usernames, profile ids or tokens, and the database credentials
live only in Vercel's environment variables, never in this repo or the client.
