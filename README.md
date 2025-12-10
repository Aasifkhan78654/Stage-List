# Stage-List
You are enhancing your OTT platform to include a new feature called "My List," which allows users to save their favourite movies and TV shows to a personalised list. This feature requires backend services for managing the user's list, including adding, removing, and listing saved items.
# mylist-feature (OTT) — Backend implementation

This repository implements the **My List** feature for an OTT platform.

## Quick Start

1. Copy `.env.example` to `.env` and adjust if necessary.
2. Start dependencies:
   ```bash
   docker-compose up -d
   ```
3. Install dependencies:
   ```bash
   npm ci
   ```
4. Seed sample data:
   ```bash
   npm run seed
   ```
5. Start server:
   ```bash
   npm start
   ```
6. Run tests:
   ```bash
   npm test
   ```

## API
- `POST /mylist` body `{ contentId, type }` header `x-user-id` to add
- `DELETE /mylist/:contentId` header `x-user-id` to remove
- `GET /mylist?page=1&limit=20` header `x-user-id` to list


<!-- Example API usage (curl)

Add to My List:

curl -X POST http://localhost:3000/mylist \
  -H "Content-Type: application/json" \
  -H "x-user-id: alice" \
  -d '{"contentId":"movie123","type":"movie"}'


List My Items (page 1, limit 20):

curl -X GET "http://localhost:3000/mylist?page=1&limit=20" -H "x-user-id: alice"


Remove from My List:

curl -X DELETE http://localhost:3000/mylist/movie123 -H "x-user-id: alice"

 -->
