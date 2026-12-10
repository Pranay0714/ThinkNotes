# ThinkNotes

ThinkNotes is a full-stack MERN note-taking application with secure user accounts, private note management and optional AI-powered text enhancement.

The frontend is built with React and Vite, styled with Tailwind CSS and DaisyUI. The Express backend uses MongoDB/Mongoose, JWT authentication and bcrypt password hashing.

## Features

- Create an account or log in with a username or email address
- Create, view, edit and delete personal notes
- Keep notes private to the signed-in user
- Improve note content using WordGlow and Google Gemini
- Choose improve, grammar, professional, concise or clarity AI modes
- Responsive interface with loading, empty and error states
- Health-check endpoint for deployment monitoring
- Optional Upstash Redis distributed rate limiting

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS, DaisyUI, Axios |
| Backend | Node.js, Express 4, Mongoose 8 |
| Database | MongoDB Atlas or local MongoDB |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| AI | Google Gemini through `@google/generative-ai` |
| Deployment | Render |

## Project Structure

```text
.
|-- backend/
|   |-- src/
|   |   |-- config/       # Database and Upstash configuration
|   |   |-- controllers/  # Authentication, notes and AI handlers
|   |   |-- middleware/   # JWT protection and rate limiting
|   |   |-- models/       # Mongoose User and Note schemas
|   |   |-- routes/       # Express API routes
|   |   |-- services/     # Gemini/WordGlow integration
|   |   `-- index.js      # Express server entry point
|   `-- package.json
|-- frontend/
|   |-- public/           # Static public assets
|   |-- src/
|   |   |-- components/   # Reusable UI components
|   |   |-- lib/          # Frontend API configuration
|   |   `-- pages/        # Route pages
|   `-- package.json
|-- render.yaml           # Render deployment blueprint
`-- README.md
```

## Prerequisites

- Node.js 22.16.0 or a compatible newer supported release
- npm
- A MongoDB database
- A Google Gemini API key for optional AI features

## Local Development

### 1. Clone the repository

```sh
git clone https://github.com/Pranay0714/Notes-Project.git
cd Notes-Project
```

### 2. Configure the backend

Copy the example file:

```sh
copy backend\.env.example backend\.env
```

Fill in `backend/.env` using the variables described below.

### 3. Install dependencies

```sh
npm ci --prefix backend
npm ci --prefix frontend
```

### 4. Start both applications

Run the backend in one terminal:

```sh
npm run dev --prefix backend
```

Run the frontend in another terminal:

```sh
npm run dev --prefix frontend
```

Open <http://localhost:5173>.

The Vite development server proxies `/api` requests to `http://localhost:5001`. The backend will run on that port unless `PORT` is changed.

### 5. Test a production-style build locally

```sh
npm run build --prefix frontend
npm start --prefix backend
```

Then open <http://localhost:5001>. Express serves the built frontend and supports React Router page refreshes.

## Environment Variables

### Backend

| Variable | Required | Description |
|---|---:|---|
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWT tokens |
| `PORT` | No | Backend port; defaults to `5001` |
| `NODE_ENV` | No | Set to `development` or `production` |
| `GEMINI_KEY` | No | Google Gemini API key for WordGlow |
| `GEMINI_MODEL` | No | Gemini model; defaults to `gemini-3-flash-preview` |
| `UPSTASH_REDIS_REST_URL` | No | Upstash Redis REST URL for distributed rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | No | Upstash Redis REST token |
| `FRONTEND_URL` | No | Comma-separated origins for separate frontend hosting |

Generate a strong JWT secret with:

```sh
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Frontend

| Variable | Required | Description |
|---|---:|---|
| `VITE_API_URL` | No | API base URL for separate frontend deployment; leave empty for local proxy or same-origin hosting |

## API Overview

All API routes are prefixed with `/api`.

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| `GET` | `/api/health` | No | MongoDB connection health check |
| `POST` | `/api/auth/register` | No | Register a user |
| `POST` | `/api/auth/login` | No | Log in and receive a JWT |
| `GET` | `/api/notes` | Yes | List the user's notes |
| `POST` | `/api/notes` | Yes | Create a note |
| `GET` | `/api/notes/:id` | Yes | Get a user's note |
| `PUT` | `/api/notes/:id` | Yes | Update a user's note |
| `DELETE` | `/api/notes/:id` | Yes | Delete a user's note |
| `POST` | `/api/ai/enhance` | Yes | Enhance note text with Gemini |

Authenticated requests require:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Deploy on Render

The included `render.yaml` supports a single Render Web Service that builds the React frontend and serves it through Express.

1. Push the repository to GitHub.
2. Create a MongoDB Atlas database and database user.
3. In Atlas Network Access, allow the network range required by your Render service.
4. In Render, choose **New > Blueprint** and select the repository.
5. Set `MONGO_URI` when prompted.
6. Deploy the service.

The blueprint uses:

| Setting | Value |
|---|---|
| Runtime | Node |
| Root Directory | Repository root |
| Build Command | `npm ci --prefix backend && npm ci --prefix frontend --include=dev && npm run build --prefix frontend` |
| Start Command | `npm start --prefix backend` |
| Health Check | `/api/health` |
| Node Version | `22.16.0` |

Render provides `PORT` automatically. Do not set `VITE_API_URL` for the single-service setup.

Optional environment variables such as `GEMINI_KEY`, `GEMINI_MODEL`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` can be added in the Render service settings.

## Separate Frontend Deployment

To deploy the frontend separately:

1. Deploy `backend/` as a Render Web Service.
2. Set `FRONTEND_URL` to the frontend site's origin.
3. Deploy `frontend/` as a static site.
4. Set `VITE_API_URL=https://YOUR-BACKEND.onrender.com/api`.
5. Add a static-site rewrite from `/*` to `/index.html` for React Router.
6. Rebuild the frontend after changing Vite environment variables.

## Security Notes

- Never commit `.env` files or API keys.
- Rotate database, JWT and API credentials immediately if they are accidentally exposed.
- Notes are fetched and changed only by the authenticated owner.
- JWT tokens currently remain in browser local storage for compatibility.
- The in-process rate limiter is suitable as a fallback; use Upstash for distributed deployments.

## Available Scripts

### Backend

```sh
npm run dev --prefix backend
npm start --prefix backend
npm test --prefix backend
```

### Frontend

```sh
npm run dev --prefix frontend
npm run build --prefix frontend
npm run lint --prefix frontend
npm run preview --prefix frontend
```

## License

This project is currently provided as-is. Add an explicit license file before publishing or distributing it under an open-source license.
