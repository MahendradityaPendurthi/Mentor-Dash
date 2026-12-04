CREATE TABLE IF NOT EXISTS mentees (
  id CHAR(36) NOT NULL PRIMARY KEY,
  mentor_id VARCHAR(64) NOT NULL COMMENT 'Clerk user id',
  name VARCHAR(100) NOT NULL,
  codechef_username VARCHAR(40) NULL,
  codeforces_username VARCHAR(40) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_mentor_created (mentor_id, created_at)
) CHARACTER SET utf8mb4;
