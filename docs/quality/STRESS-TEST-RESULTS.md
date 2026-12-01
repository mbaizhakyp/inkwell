# Stress Test Results

## Run 1 — 2026-11-30, local Docker Compose stack (Lecture 21)

Target: `docker compose up` on a MacBook Air (server container + Postgres
container), `BASE_URL=http://host.docker.internal:3000`, script
`load-tests/feed-stress.k6.js` (ramp 20 → 100 → 300 virtual users, 1 s
think time, `GET /api/posts`).

| Metric | Result |
|---|---|
| Peak virtual users | 300 |
| Requests | 12,611 (≈105 req/s) |
| Failed requests | 0 (0.00%) |
| Checks (status 200) | 100.00% |
| Latency | avg 8.6 ms · P90 18.4 ms · P95 21.8 ms · max 443 ms |

**Result: no breaking point found up to 300 concurrent virtual users.**
Neither errors nor latency rose meaningfully at any stage, so the limit on
this hardware lies above the ramp's ceiling.

This is NOT the number to plan capacity with: a developer laptop is far
more powerful than a free Render instance (0.1 CPU, 512 MB). The run that
matters is against `inkwell-staging` — pending until the Render staging
service exists. Re-run there with
`docker run --rm -i -e BASE_URL=$STAGING_URL grafana/k6:latest run - < load-tests/feed-stress.k6.js`
and record the VU count where errors first appear or P95 crosses 500 ms.

## Load test baseline (same stack, `load-tests/feed.k6.js`)

20 VUs × 30 s: 601 requests (≈19.5 req/s), 0 failures, P95 39.5 ms —
passes the `p(95)<500` threshold.
