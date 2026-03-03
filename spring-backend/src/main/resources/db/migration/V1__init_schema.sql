CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(320) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_users_email UNIQUE (email)
);

CREATE TABLE jobs (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    source_type     VARCHAR(20) NOT NULL CHECK (source_type IN ('UPLOAD', 'YOUTUBE')),
    source_ref      VARCHAR(2048) NOT NULL,
    mode            VARCHAR(20) NOT NULL CHECK (mode IN ('CLASS_ONLY', 'MODERATE', 'DEEP')),
    status          VARCHAR(20) NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('QUEUED', 'DOWNLOADING', 'EXTRACTING', 'TRANSCRIBING', 'VISION', 'FUSING', 'SEGMENTING', 'GENERATING', 'ENRICHING', 'DONE', 'FAILED')),
    progress_pct    INTEGER     NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
    error_message   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_jobs_user_id ON jobs(user_id);
CREATE INDEX idx_jobs_status ON jobs(status);

CREATE TABLE artifacts (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID        NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    kind            VARCHAR(20) NOT NULL CHECK (kind IN ('AUDIO', 'FRAMES', 'TRANSCRIPT', 'VISION_OCR', 'FUSED', 'SEGMENTS')),
    s3_key          VARCHAR(1024) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_artifacts_job_kind UNIQUE (job_id, kind)
);

CREATE TABLE notes (
    id                  UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id              UUID    NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    content_markdown    TEXT    NOT NULL,
    citations           JSONB   NOT NULL DEFAULT '[]'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_notes_job_id UNIQUE (job_id)
);
