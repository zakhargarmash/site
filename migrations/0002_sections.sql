ALTER TABLE comments ADD COLUMN post_id TEXT REFERENCES posts(id);
CREATE INDEX IF NOT EXISTS comments_post_status ON comments(post_id,status,created_at);
CREATE TABLE IF NOT EXISTS support_messages (
 id TEXT PRIMARY KEY, topic TEXT NOT NULL, project TEXT NOT NULL,
 contact TEXT NOT NULL DEFAULT '', body TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','handled')),
 created_at TEXT NOT NULL
);
