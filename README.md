# brook

Chat with any YouTube video. Paste a link, brook pulls the transcript, indexes it, and lets you ask questions that are answered only from what was said in the video.

Live: https://brook.maharshicodes.in

## Features

- Add YouTube videos to a personal library by URL
- Background ingestion with status tracking (`processing`, `ready`, `failed`) and automatic retries
- Hybrid retrieval: semantic vector search (MMR) combined with BM25 keyword search
- Answers grounded strictly in the transcript; the model says so when the answer is not in the video
- Per-user chat history for every video
- Email and password auth with JWT stored in an httpOnly cookie
- A video is ingested once and shared across all users who add it

## How it works

### Ingestion

1. `POST /ingest` extracts the video ID, creates a `videos` row with status `processing`, links it to the user, and queues a Celery task.
2. The Celery worker loads the transcript (English or Hindi) with LangChain's `YoutubeLoader`.
3. The transcript is split with a `SemanticChunker` using `sentence-transformers/all-MiniLM-L6-v2` embeddings.
4. Chunks are embedded and stored in Pinecone, using the YouTube video ID as the namespace.
5. The raw chunk text is also saved to Postgres (`video_chunks`) for keyword search.
6. The video is marked `ready`. On failure the task retries up to 3 times, then marks the video `failed`. Adding a failed video again re-queues it.

### Answering a question

1. `POST /chat` checks that the user has access to the video and that it is `ready`.
2. A BM25 index is built from the video's chunks in Postgres and cached in Redis for one hour.
3. The top 5 BM25 chunks are combined with the top 3 MMR results from Pinecone, and duplicates are removed.
4. The combined context and question are sent to `openai/gpt-oss-120b` through Groq.
5. Both the question and the answer are saved to `chat_messages`.

## Tech stack

**Backend**

- FastAPI
- Celery with Redis as broker and result backend
- Redis (also used as the BM25 cache)
- PostgreSQL (Neon) with SQLAlchemy and Alembic
- Pinecone vector database
- LangChain, Hugging Face sentence-transformers (CPU PyTorch), rank-bm25
- Groq for the LLM
- PyJWT, passlib (bcrypt)
- uv for dependency management

**Frontend**

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Motion for animations
- Zustand, Axios
- react-markdown with remark-gfm for rendering answers

**Deployment**

- Backend: Docker Compose (API, Celery worker, Redis, Caddy) with Caddy handling HTTPS
- Frontend: Vercel

## Project structure

```
.
├── src/video_summarizer/
│   ├── main.py              FastAPI app, CORS, routers
│   ├── celery_app.py        Celery configuration
│   ├── redis.py             Redis client for the BM25 cache
│   ├── auth/                JWT helpers and the current-user dependency
│   ├── db/                  SQLAlchemy engine and models
│   ├── models/schema.py     Request schemas
│   ├── router/              auth, ingest, chat routes
│   └── services/            ingestion, RAG, Celery tasks
├── alembic/                 Database migrations
├── frontend/                Next.js app
├── Dockerfile
├── compose.yml
└── Caddyfile
```

## API

All routes except `/register` and `/login` require the `access_token` cookie.

| Method | Path                | Description                                       |
| ------ | ------------------- | ------------------------------------------------- |
| POST   | `/register`         | Create an account and set the auth cookie         |
| POST   | `/login`            | Log in and set the auth cookie                    |
| POST   | `/logout`           | Clear the auth cookie                             |
| GET    | `/me`               | Current user                                      |
| POST   | `/ingest`           | Add a video. Body: `{ "url": "...", "title": "..." }` |
| GET    | `/status/{video_id}`| Ingestion status of a video                       |
| GET    | `/videos`           | The current user's video library                  |
| POST   | `/chat`             | Ask a question. Body: `{ "video_id": "...", "question": "..." }` |
| GET    | `/chat/{video_id}`  | Chat history for a video                          |

Interactive docs are available at `/docs` when the API is running.

## Environment variables

### Backend (`.env` in the project root)

| Variable              | Required | Description                                                        |
| --------------------- | -------- | ------------------------------------------------------------------ |
| `NEON_API_KEY`        | Yes      | PostgreSQL connection string (despite the name, this is the full database URL) |
| `PINECONE_API_KEY`    | Yes      | Pinecone API key                                                   |
| `PINECONE_INDEX_NAME` | No       | Pinecone index name. Defaults to `youtube-rag`                     |
| `GROQ_API_KEY`        | Yes      | Groq API key                                                       |
| `JWT_SECRET_KEY`      | Yes      | Secret used to sign JWTs                                           |
| `REDIS_URL`           | No       | Defaults to `redis://localhost:6379/0`. Set automatically in Docker Compose |
| `COOKIE_DOMAIN`       | No       | Domain for the auth cookie in production                           |

The Pinecone index must use 384 dimensions to match `all-MiniLM-L6-v2`.

### Frontend (`frontend/.env.local`)

| Variable              | Description                                           |
| --------------------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | Backend URL. Defaults to `http://localhost:8000`      |

## Running locally

### Prerequisites

- Python 3.12 and [uv](https://docs.astral.sh/uv/)
- Node.js and pnpm
- A running Redis server
- A PostgreSQL database, a Pinecone index, and a Groq API key

### Backend

```bash
uv sync
uv run alembic upgrade head
uv run uvicorn video_summarizer.main:app --reload
```

In a second terminal, start the Celery worker:

```bash
uv run celery -A video_summarizer.celery_app:celery_app worker --loglevel=info
```

The API runs at http://localhost:8000.

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

The app runs at http://localhost:3000. Allowed CORS origins are set in `src/video_summarizer/main.py`.

## Deployment

The backend is deployed with Docker Compose, which runs four services:

- `api`: FastAPI served by Uvicorn on port 8000
- `worker`: Celery worker (concurrency 1)
- `redis`: Redis 7
- `caddy`: reverse proxy with automatic HTTPS on ports 80 and 443

```bash
docker compose up -d --build
```

Before deploying:

- Create `.env` in the project root with the backend variables above.
- Change the domain in `Caddyfile` to your API domain.
- Add your frontend origin to `allow_origins` in `src/video_summarizer/main.py`.
- Run migrations against the production database with `uv run alembic upgrade head`.

The Hugging Face model cache is stored in a Docker volume so the embedding model is downloaded only once.

The frontend is deployed on Vercel. Set `NEXT_PUBLIC_API_URL` to the API URL in the Vercel project settings.
