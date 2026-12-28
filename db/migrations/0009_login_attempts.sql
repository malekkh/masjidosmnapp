-- Failed-login limiter, shared by all serverless instances (each has its own memory).
create table login_attempts (
  key text primary key, -- SHA-256 of the action plus the email or IP; the values themselves are never stored
  count integer not null,
  reset_at timestamptz not null
);
create index login_attempts_reset_at_idx on login_attempts (reset_at);
