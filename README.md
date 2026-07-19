# BetterTogether API

Express and MongoDB API for the BetterTogether web application. It includes JWT authentication and a protected profile API.

## Run locally

1. Copy `.env.example` to `.env` and set the MongoDB connection string.
2. Run `npm install`, then `npm run dev`.

## Endpoints

| Method | Path | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/api/v1/health` | No | Service health check |
| POST | `/api/v1/auth/register` | No | Create an account |
| POST | `/api/v1/auth/login` | No | Get a JWT access token |
| GET | `/api/v1/auth/me` | Bearer token | Get current user |
| POST | `/api/v1/auth/logout` | Bearer token | Revoke current session |
| PATCH | `/api/v1/users/me` | Bearer token | Update name, bio, or avatar URL |
| GET/POST | `/api/v1/posts` | Bearer token | Read/create posts |
| POST | `/api/v1/posts/:postId/like` | Bearer token | Toggle a post like |
| POST | `/api/v1/posts/:postId/comments` | Bearer token | Add a comment |
| GET/POST/PATCH | `/api/v1/connections` | Bearer token | Manage connection requests |

Send `Authorization: Bearer <token>` on protected requests. Registration expects `name`, `email`, and a password of 8+ characters containing a letter and number. The API uses signed JWTs and database-backed sessions; since the signing key is generated at server startup, users must sign in again after a server restart.
