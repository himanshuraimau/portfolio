---
title: LogPulse
order: 1
summary: A real-time log pipeline that flags anomalies and streams them to a live dashboard.
stack: [Python, Kafka, PostgreSQL]
poster: /work/logpulse.webp
video: /work/logpulse.mp4
alt: A wireframe wave illustrating bursts of log activity
links:
  - label: GitHub
    href: https://github.com/himanshuraimau/logpulse
  - label: Architecture
    href: https://github.com/himanshuraimau/logpulse/blob/main/ARCHITECTURE_DIAGRAM.md
---

## Following a spike

When a service suddenly starts returning errors, I want to see the first few failures as they happen. Then I want to know how unusual that burst was over the last hour. Waiting for a batch job would make the first question harder to answer.

## Two paths through the same events

I built a sandbox that generates synthetic logs, scores events for anomalies and writes them to PostgreSQL. It also publishes them to the Kafka topic `logs.raw`.

- **Live view.** A worker consumes and deduplicates events. FastAPI pushes logs, anomalies and metrics to the React dashboard over WebSockets.
- **Historical view.** A scheduled job aggregates recent events and saves each run in PostgreSQL. The dashboard can fetch those summaries independently of the live feed.

The result is a dashboard where you can follow one flagged event in the stream and then check the surrounding time window. The generator makes this easy to repeat locally. Its traffic patterns limit what the demo can tell us about production latency.

## Run the demo

With Docker Compose installed, start the services from the repository root.

```sh
git clone https://github.com/himanshuraimau/logpulse.git
cd logpulse
docker compose up --build
```

Open `http://localhost:5173` and start the log generator. Compare the live feed with the batch summaries after the next scheduled run.
