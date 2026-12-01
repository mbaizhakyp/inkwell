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
more powerful than a free Render instance. See Run 2.

## Load test baseline (same stack, `load-tests/feed.k6.js`)

20 VUs × 30 s: 601 requests (≈19.5 req/s), 0 failures, P95 39.5 ms —
passes the `p(95)<500` threshold.

## Run 2 — 2026-11-30, `inkwell-staging` on Render's free plan (Lecture 21)

Target: `https://inkwell-staging-j6tq.onrender.com`, same script, run from
a laptop with `--out csv` so P95 could be bucketed by 10-second window.

| Time | VUs | Requests | P95 |
|---|---|---|---|
| 0–30 s | 6 → 19 | 34–147 / 10 s | ~145–155 ms |
| 30 s | 43 | 290 | 274 ms |
| 40 s | **70** | 503 | **964 ms** ← first crossing of 500 ms |
| 60 s | 159 | 1,091 | 501 ms |
| 70 s | 226 | 1,157 | 1,305 ms |
| 80 s | 293 | 1,277 | 2,007 ms |
| 90 s | 300 | 1,143 | 2,588 ms |
| 110 s | 106 (ramping down) | 479 | 147 ms |

Totals: 7,306 requests, **0 failed (0.00%)**, overall P95 2.58 s.

**Result: Inkwell's staging deployment starts missing the 500 ms P95
budget at about 70 concurrent virtual users, and stays above it from about
160.** Throughput plateaus at roughly 115–128 requests/second regardless of
added users, so extra load turns into queueing latency, not errors — the
server degrades gracefully but slowly. The likely bottleneck is the free
instance's small CPU share (Express + Postgres query per request), not
Express's connection handling: no requests were refused or errored. Recovery
was immediate once load dropped (147 ms at 106 VUs on the way down).

For comparison, expected traffic (load test, 20 VUs) on staging passes
comfortably: P95 135 ms, 0 failures (first `Deploy to Staging` run).
