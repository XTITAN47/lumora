# Lumora

**Turn any lecture video into clean, structured, fact-checked study notes.**

Upload a lecture recording (or paste a YouTube link), pick how deep you want the notes to go, and Lumora listens to the audio, reads the slides on screen, organises everything into topics and produces Markdown notes with citations, ready to read in the browser or export as PDF.

**Live demo: [lumora-v1-ashy.vercel.app](https://lumora-v1-ashy.vercel.app/)**

> Internal codename: **LectureLens** (you will see this name in package names and config).

---

## Table of Contents

1. [The Problem](#the-problem)
2. [What It Does](#what-it-does)
3. [Architecture at a Glance](#architecture-at-a-glance)
4. [How a Lecture Becomes Notes (the AI pipeline)](#how-a-lecture-becomes-notes-the-ai-pipeline)
5. [Tech Stack](#tech-stack)
6. [Key Engineering Decisions](#key-engineering-decisions)
7. [API Overview](#api-overview)
8. [Data Model](#data-model)
9. [Project Structure](#project-structure)
10. [Running Locally](#running-locally)
11. [What I Would Improve Next](#what-i-would-improve-next)

---

## The Problem

Students spend hours re-watching recorded lectures to make notes. Transcripts alone are not enough: a lot of the content lives on the **slides** (formulas, diagrams, bullet points), not in what the lecturer says. And a lecturer can occasionally be wrong or out of date.

Lumora solves this by combining **what is said** (speech-to-text) with **what is shown** (slide OCR), then optionally **checking the claims against the web**.

## What It Does

| Feature | Details |
|---|---|
| Two input sources | Upload a video/audio file directly, or paste a YouTube URL |
| Three note modes | **Class Only**: notes strictly from the lecture. **Moderate**: key claims verified with one web source each. **Deep**: every claim checked against several sources, possible contradictions flagged |
| Live progress | The UI shows the job moving through each stage (Downloading, Transcribing, Vision, ... Done) with a progress bar |
| Rich notes | Markdown with tables, code and LaTeX maths (rendered with KaTeX) plus a citations list |
| Export | Download notes as **PDF** or **Markdown** |
| Organisation | Give each job a name, description and subject; browse notes grouped by subject |
| Auth | Email/password sign-up or **Sign in with Google** |
| Audio-only support | If the file has no video stream, the vision step is skipped automatically |

---

## Architecture at a Glance

Lumora is made of **three independent services** that talk to each other through REST and a message queue.

```mermaid
flowchart LR
    U[User / Browser] -->|HTTPS| FE[Frontend<br/>Next.js]
    FE -->|REST + JWT| BE[Orchestrator<br/>Spring Boot]
    FE -.->|direct upload via<br/>presigned URL| S3[(S3<br/>object storage)]
    BE --> DB[(PostgreSQL)]
    BE -->|publish job| Q[[SQS queue]]
    Q -->|poll| AI[AI Worker<br/>FastAPI + Python]
    AI <--> S3
    AI -->|progress / artifacts /<br/>complete / fail callbacks| BE
    AI --> OAI[OpenAI<br/>Whisper + GPT-4o]
    AI --> TV[Tavily<br/>web search]
```

| Service | Responsibility |
|---|---|
| **Frontend** (`/frontend`) | UI, authentication (NextAuth), file upload, polling job status, rendering notes |
| **Orchestrator** (`/spring-backend`) | Source of truth. Users, auth (JWT), job lifecycle, presigned upload URLs, queueing work, storing notes, PDF/Markdown export |
| **AI Worker** (`/ai-service`) | Consumes jobs from the queue and runs the heavy media + AI pipeline, reporting back to the orchestrator |

### End-to-end request flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant BE as Spring Orchestrator
    participant S3
    participant Q as SQS
    participant AI as AI Worker

    FE->>BE: POST /api/uploads/presign
    BE-->>FE: presigned PUT URL (15 min)
    FE->>S3: PUT video file (browser uploads directly)
    FE->>BE: POST /api/jobs (source, mode, name, subject)
    BE->>BE: save Job (status = QUEUED)
    BE->>Q: publish job message
    loop every 3s until DONE/FAILED
        FE->>BE: GET /api/jobs/{id}
    end
    Q->>AI: receive message
    AI->>BE: POST /internal/jobs/{id}/progress (stage, %)
    AI->>BE: POST /internal/jobs/{id}/artifacts (S3 keys)
    AI->>BE: POST /internal/jobs/{id}/complete (markdown + citations)
    FE->>BE: GET /api/jobs/{id}/notes
    FE->>BE: GET /api/jobs/{id}/export?fmt=pdf
```

---

## How a Lecture Becomes Notes (the AI pipeline)

The worker (`ai-service/app/worker/runner.py`) runs nine stages. Every intermediate result is saved to S3 as an **artifact**, so a retried job resumes from where it stopped instead of starting over.

| # | Stage | What happens | Tools |
|---|---|---|---|
| 1 | **Download** | Fetch the YouTube video or pull the uploaded file from S3 | `yt-dlp`, boto3 |
| 2 | **Extract audio** | Strip the audio track to MP3 | `ffmpeg` |
| 3 | **Extract frames** | Sample 1 frame/second, then keep only frames that **visually changed** (perceptual hashing), so we get roughly one image per slide instead of thousands | `ffmpeg`, `ImageHash` |
| 4 | **Transcribe** | Speech to timestamped text segments | OpenAI Whisper |
| 5 | **Vision / OCR** | Read text, formulas and diagrams from each unique slide | GPT-4o (vision) |
| 6 | **Fuse** | Align slide content with the transcript by timestamp, so each spoken segment knows which slide was on screen | Python |
| 7 | **Segment** | Group the fused timeline into logical topics. Falls back to fixed 5-minute sections if the LLM response is unusable | GPT-4o-mini |
| 8 | **Generate** | Write the structured Markdown notes per topic for the chosen mode | GPT-4o |
| 9 | **Enrich** | (Moderate / Deep only) Pull key claims from the notes, search the web, attach citations and flag possible disagreements | Tavily |

After completion (or failure) the worker deletes the raw upload and frames from S3 to save storage, and always wipes its local temp directory.

> **Design rule for enrichment: never silently correct the lecture.** If a web source seems to disagree, the original statement stays in the notes and a clearly marked note with the source link is added at the end. The student decides.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, TanStack Query, NextAuth (Credentials + Google), react-markdown, remark-gfm, KaTeX |
| Backend | Java 25, Spring Boot 4, Spring Security, Spring Data JPA, Flyway, JJWT, AWS SDK v2 (S3, SQS), flexmark + OpenHTMLtoPDF |
| AI Worker | Python 3.12, FastAPI, Uvicorn, Pydantic, boto3, httpx, tenacity, OpenAI SDK, Tavily, ffmpeg, yt-dlp, OpenCV, ImageHash |
| Data and infra | PostgreSQL 16, AWS S3, AWS SQS, LocalStack (local AWS), Docker and Docker Compose |
| Testing | JUnit 5, Spring Security Test, Testcontainers (PostgreSQL) |

---

## Key Engineering Decisions

These are the choices I would highlight in a design discussion.

**1. Asynchronous processing with a queue.**
Processing one lecture can take many minutes. Instead of holding an HTTP request open, the backend records the job and publishes it to **SQS**. The Python worker picks it up independently. This keeps the API fast, lets the worker scale horizontally, and means a worker crash doesn't lose the job.

**2. Polyglot services, each doing what it is best at.**
Java/Spring for the transactional core (auth, data integrity, validation, security). Python for the AI/media work, where the ecosystem (OpenAI, ffmpeg wrappers, OpenCV, yt-dlp) is strongest.

**3. Direct-to-S3 uploads with presigned URLs.**
Lecture videos are large. The browser uploads straight to S3 using a short-lived (15 min) presigned URL, so the backend never streams gigabytes of video through its own memory.

**4. Checkpointing for resumable jobs.**
Each stage writes its output to S3 and checks for it first. If a job is retried after a failure at stage 8, the costly transcription and vision calls are **not** paid for again.

**5. Smart failure handling in the consumer.**
- The message's visibility timeout is extended to 30 minutes for long jobs.
- **Malformed** messages are a permanent failure: report and delete, so they don't loop forever.
- **Transient** errors leave the message on the queue so SQS redelivers it.
- Callbacks to the backend retry with exponential backoff (`tenacity`).

**6. Cost-aware AI usage.**
Perceptual-hash frame de-duplication cuts the number of images sent to GPT-4o vision dramatically, and the cheaper GPT-4o-mini handles topic segmentation.

**7. Two separate security boundaries.**
- Public API (`/api/**`): stateless **JWT** auth, BCrypt password hashing, users can only access their own jobs.
- Service-to-service API (`/internal/**`): protected by a shared **`X-Internal-Secret`** header, compared in constant time. Used by the AI worker for callbacks and by NextAuth to sync Google sign-ins.

**8. Versioned database schema.**
All schema changes go through **Flyway** migrations (`V1` initial schema, `V2` job metadata, `V3` OAuth users), with CHECK constraints on enums and indexes on hot lookup columns.

---

## API Overview

### Public API (JWT required unless noted)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account (no auth) |
| POST | `/api/auth/login` | Log in, returns JWT (no auth) |
| POST | `/api/uploads/presign` | Get a presigned S3 URL for uploading a file |
| POST | `/api/jobs` | Create a notes job (upload or YouTube, mode, name, subject) |
| GET | `/api/jobs` | List my jobs (paginated) |
| GET | `/api/jobs/{id}` | Job status and progress |
| GET | `/api/jobs/{id}/notes` | Finished notes + citations |
| GET | `/api/jobs/{id}/export?fmt=pdf\|md` | Download as PDF or Markdown |

### Internal API (`X-Internal-Secret` header required)

| Method | Endpoint | Called by |
|---|---|---|
| POST | `/internal/jobs/{id}/progress` | AI worker: stage + percentage |
| POST | `/internal/jobs/{id}/artifacts` | AI worker: register an S3 artifact |
| POST | `/internal/jobs/{id}/complete` | AI worker: final notes + citations |
| POST | `/internal/jobs/{id}/fail` | AI worker: error message |
| POST | `/internal/auth/oauth2` | Frontend (NextAuth): sync a Google user, get a JWT |

### Job lifecycle

```
QUEUED → DOWNLOADING → EXTRACTING → TRANSCRIBING → VISION → FUSING
       → SEGMENTING → GENERATING → ENRICHING → DONE
                                   (any stage) → FAILED
```

---

## Data Model

```mermaid
erDiagram
    USERS ||--o{ JOBS : creates
    JOBS ||--o{ ARTIFACTS : produces
    JOBS ||--o| NOTES : results_in

    USERS {
        uuid id PK
        string email UK
        string password_hash "null for Google users"
        timestamptz created_at
    }
    JOBS {
        uuid id PK
        uuid user_id FK
        string source_type "UPLOAD | YOUTUBE"
        string source_ref "S3 key or URL"
        string mode "CLASS_ONLY | MODERATE | DEEP"
        string status
        int progress_pct
        string name
        string subject
        text error_message
    }
    ARTIFACTS {
        uuid id PK
        uuid job_id FK
        string kind "AUDIO, FRAMES, TRANSCRIPT, ..."
        string s3_key
    }
    NOTES {
        uuid id PK
        uuid job_id FK "unique"
        text content_markdown
        jsonb citations
    }
```

---

## Project Structure

```
lumora/
├── frontend/                 # Next.js app
│   ├── app/
│   │   ├── (auth)/           # login, register
│   │   ├── (app)/jobs/       # job list, new job, job detail, by-subject view
│   │   └── api/auth/         # NextAuth route
│   ├── components/           # UploadForm, NotesViewer, JobProgressBar, ExportButtons, ...
│   └── lib/                  # API client, React Query hooks, auth config
│
├── spring-backend/           # Spring Boot orchestrator
│   └── src/main/
│       ├── java/.../orchestrator/
│       │   ├── controller/   # Auth, Job, Upload, Internal endpoints
│       │   ├── service/      # JobService, AuthService, PresignService, ExportService, SqsPublisher
│       │   ├── security/     # JwtAuthFilter, JwtService, InternalSecretFilter
│       │   ├── domain/       # JPA entities (User, Job, Artifact, Notes)
│       │   ├── repository/   # Spring Data repositories
│       │   ├── dto/          # Request / response objects
│       │   ├── exception/    # Global exception handler + custom errors
│       │   └── config/       # Security, CORS, S3, SQS beans
│       └── resources/db/migration/   # Flyway SQL migrations
│
├── ai-service/               # Python AI worker
│   └── app/
│       ├── worker/           # SQS consumer + pipeline runner
│       ├── pipeline/         # download, extract, transcribe, vision, fuse, segment, generate, enrich
│       ├── clients/          # OpenAI, Whisper, Vision, Tavily, S3, SQS, Spring callback clients
│       ├── cleanup/          # S3 cleanup after job ends
│       └── models/           # Pydantic schemas (shared contract with backend)
│
├── docker-compose.yml        # Postgres, LocalStack, orchestrator, AI worker
└── init_localstack.py        # Creates the local S3 bucket, SQS queue and CORS rules
```

---

## Running Locally

### Prerequisites

- Docker and Docker Compose
- Java 25, Node.js 20+, Python 3.12, `ffmpeg` (only if running services outside Docker)
- An **OpenAI API key** and a **Tavily API key**
- (Optional) Google OAuth client ID/secret for "Sign in with Google"

### 1. Environment variables

Create a `.env` file in the project root (used by Docker Compose):

```env
DB_USERNAME=lecturelens
DB_PASSWORD=change_me
JWT_SECRET=a_long_random_base64_secret
INTERNAL_SECRET=another_random_secret
FRONTEND_URL=http://localhost:3000
OPENAI_API_KEY=sk-...
TAVILY_API_KEY=tvly-...
# Optional proxy for YouTube downloads, e.g. http://user:pass@host:port
YTDLP_PROXY=
```

For running the backend outside Docker, copy `spring-backend/.env.example` to `spring-backend/.env` and fill it in. All `.env` files are git-ignored, so secrets never end up in the repository.

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=a_random_secret
INTERNAL_SECRET=another_random_secret   # must match the backend
GOOGLE_ID=your_google_client_id          # optional
GOOGLE_SECRET=your_google_client_secret  # optional
```

### 2. Start infrastructure and services

```bash
# Postgres, LocalStack (S3 + SQS), Spring orchestrator and AI worker
docker compose up -d --build

# Create the S3 bucket, SQS queue and bucket CORS in LocalStack
pip install boto3
python init_localstack.py
```

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**, register, and create your first job.

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Orchestrator API | http://localhost:8080 |
| Health check | http://localhost:8080/actuator/health |
| PostgreSQL | localhost:5555 |
| LocalStack (S3/SQS) | http://localhost:4566 |

### Running a service on its own (for development)

```bash
# Backend
cd spring-backend && ./mvnw spring-boot:run

# AI worker
cd ai-service && pip install -r requirements.txt && uvicorn app.main:app --port 8000

# Backend tests (uses Testcontainers, needs Docker running)
cd spring-backend && ./mvnw test
```

---

## What I Would Improve Next

- **Real-time updates** with WebSockets or Server-Sent Events instead of polling every 3 seconds.
- **Smarter fact-checking**: replace the keyword-based contradiction heuristic with an LLM-based "does this source agree?" check.
- **Dead-letter queue** and a retry button in the UI for failed jobs.
- **Chat with your lecture**: embed the transcript and notes for question answering (RAG).
- **Secrets management** (AWS Secrets Manager / Vault) and a CI pipeline with automated tests for all three services.
- **Observability**: structured logs, metrics per pipeline stage, and cost tracking per job.
