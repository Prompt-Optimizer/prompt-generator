# prompt-generator

Prompt generation service. Receives optimization jobs from the gateway via RabbitMQ and uses multiple LLMs (OpenAI, Anthropic, Gemini) to produce alternative prompt variants, then publishes them to the evaluator.

## Stack

- NestJS + Fastify
- RabbitMQ `optimization-rabbitmq`:
  - Consumes: `ex.prompt-optimization.events` → `q.prompt-generation.optimization`
  - Publishes: `ex.prompt-generation.events`
- OpenAI / Anthropic / Gemini

## Setup

```bash
cp .env.dist .env
# fill in OPENAI_API_KEY (required), ANTHROPIC_API_KEY, GEMINI_API_KEY
npm install
```

Start infrastructure first:

```bash
cd ../local-infra && docker compose up -d
```

## Run

```bash
npm run start:dev   # development
npm run start:prod  # production
```

Listens on `PORT` (default **3000**).

## Key env vars

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | Required |
| `OPENAI_MODEL` | Default `gpt-4o` |
| `ANTHROPIC_API_KEY` | Optional |
| `ANTHROPIC_MODEL` | Default `claude-haiku-4-5` |
| `GEMINI_API_KEY` | Optional |
| `GEMINI_MODEL` | Default `gemini-2.5-flash` |
| `GENERATION_MAX_RETRIES` | Max retries on LLM failure (default `3`) |
| `RMQ_URL` | `amqp://admin:password@localhost:5672` |
