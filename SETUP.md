# Voidmote — Setup

## Vercel deploy

1. `vercel link --project voidmote`
2. `vercel --prod`
3. Optional: attach **Vercel KV** store → auto-injects `KV_REST_API_URL` + `KV_REST_API_TOKEN`

Without KV, scores use in-memory storage (resets on cold start).

## Env

```env
KV_REST_API_URL=
KV_REST_API_TOKEN=
```

## itch.io

See `itch-launch.md` for the devlog post draft.
