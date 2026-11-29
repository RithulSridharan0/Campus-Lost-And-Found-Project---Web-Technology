# Campus Lost and Found Portal

Full-stack web application for **Web Technology and Internet Programming** (Sai University, B.Tech CS, 2026-2027).
Students report lost or found items, search and filter listings, comment on posts, submit claims and track recovery requests.

**Live URL:** _add your deployed link here_  
**GitHub:** _add your repository link here_

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript ES6+ (ES modules, Fetch API, async/await) |
| Backend | Node.js, Express.js (REST API, middleware) |
| Database | MongoDB (Atlas) with Mongoose |
| Auth | JWT + bcrypt password hashing |
| Security | Helmet, rate limiting on auth routes, input validation, role-based access, regex escaping |
| Testing | Postman (collection in `postman/`) |

## Features (mapped to the project brief)
1. **Home page** - responsive, shows recently reported items and a search box.
2. **Authentication** - register, login, logout, protected pages and API routes.
3. **Lost/found reports** - item name, category, description, location, date, optional image (stored in MongoDB).
4. **Search and filters** - keyword, category, location, listing type, status.
5. **Claim management** - submit, approve, reject, withdraw. Approving marks the item claimed and rejects other pending claims. The owner's email is revealed to the claimant only after approval.
6. **User dashboard** - manage own listings (edit, mark claimed, delete) and claims.
7. **Admin dashboard** - all listings, claims and users, status control, statistics and a category chart.
8. **Comments** - a comment section under every post (expand on Browse, or open the item page).
9. **Custom feature** - *duplicate-item alert* while posting, plus *date sorting*. Confirm with your instructor that this is approved.

## Run locally (macOS)
1. Install the tools: Homebrew, Node.js LTS, Git (see the setup guide you were given).
2. `cd` into this folder and run `npm install`.
3. Copy the environment file: `cp .env.example .env`, then edit `.env`:
   - `MONGODB_URI` - connection string from MongoDB Atlas
   - `JWT_SECRET` - any long random text (generate one with `openssl rand -hex 32`)
4. Load sample data (12 items, 3 users): `npm run seed`
5. Start the server: `npm start` (or `npm run dev` to auto-restart on changes)
6. Open http://localhost:3000

### Demo accounts (created by the seed script)
| Role | Email | Password |
|---|---|---|
| Admin | admin@sai.edu | Admin@123 |
| Student | student1@sai.edu | Student@123 |
| Student | student2@sai.edu | Student@123 |

> `npm run seed` deletes all existing data. Run it on a fresh database only.

## API summary
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/auth/me | Logged in |
| GET | /api/items (q, type, category, location, status, sort) | Public |
| GET | /api/items/:id, /api/items/:id/image, /api/items/duplicates | Public |
| GET | /api/items/mine | Logged in |
| POST | /api/items | Logged in (multipart or JSON) |
| PUT / DELETE | /api/items/:id | Owner or admin |
| POST | /api/claims | Logged in (not own item) |
| GET | /api/claims/mine, /api/claims/received | Logged in |
| GET | /api/claims/all | Admin |
| PATCH | /api/claims/:id/status | Item owner or admin |
| DELETE | /api/claims/:id | Claimant (pending only) |
| GET / POST | /api/items/:id/comments | Public / logged in |
| DELETE | /api/comments/:id | Author or admin |
| GET | /api/admin/stats, /api/admin/users | Admin |

## Postman testing
1. Import `postman/LostAndFound.postman_collection.json`.
2. Make sure the server is running and the database is freshly seeded.
3. Open the collection, click **Run**, keep the order, and run all requests. Each request has automatic tests.
4. Screenshot the results screen as evidence. To test the deployed site, change the `baseUrl` collection variable.

The collection has 26 test cases covering success, invalid input, retrieval, updates, claims, comments and unauthorized/forbidden access.

## Project structure
```
server.js            Express app entry point
config/db.js         MongoDB connection
models/              User, Item, Claim, Comment (Mongoose)
middleware/          auth (JWT, roles), upload (multer), error handling
routes/              auth, items, claims, comments, admin
seed.js              sample data
public/              frontend (HTML, css/, js/ ES modules)
postman/             API test collection
docs/                report outline
```

## Deployment (Render + MongoDB Atlas)
1. Push the code to GitHub.
2. In MongoDB Atlas, under **Network Access**, allow `0.0.0.0/0` so Render can connect.
3. On render.com choose **New > Web Service**, connect the GitHub repo.
4. Build command: `npm install`. Start command: `npm start`. Instance type: Free.
5. Add environment variables `MONGODB_URI` and `JWT_SECRET`.
6. After the first deploy, run `npm run seed` once from your Mac with the same `MONGODB_URI` in your `.env` so the live site has the sample data.
7. Free instances sleep after inactivity, so open the URL before your demo to wake it up.

## AI-use disclosure
_Fill this in honestly. Example: "AI (Claude) was used to generate the initial project scaffold. I reviewed, tested and understand all code, and modified it as follows: ..."_
