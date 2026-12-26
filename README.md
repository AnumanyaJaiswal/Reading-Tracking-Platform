# Reading Tracking Platform

A full-stack reading companion for managing a personal book library, tracking reading progress, reviewing finished books, and connecting with other readers through book clubs.

## Contents

- [Live demo](#live-demo)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Installation and setup](#installation-and-setup)
- [Project structure](#project-structure)
- [Environment variables](#environment-variables)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## Live demo

Here is the public demo link of the website https://prophecy-six.vercel.app/

## Features

- Create an account, sign in, and access protected pages.
- Verify new accounts by email and reset forgotten passwords through email links.
- Search the Google Books catalogue and view book details.
- Save books to personal shelves: **Want to Read**, **Currently Reading**, and **Finished**.
- Track finished books, page counts, ratings, and written reviews.
- View reading statistics, including shelf totals, pages read, ratings, and books finished this year.
- Share reviews in a community feed and manage your own reviews.
- Create public or private book clubs, manage membership, and choose a club's current book.
- Participate in club discussions with real-time Socket.IO updates.
- Upload club cover images through Cloudinary.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router, Tailwind CSS 4 |
| UI | Framer Motion, Lucide React |
| Backend | Node.js, Express 5 |
| Database and ORM | PostgreSQL, Prisma 6 |
| Authentication | JSON Web Tokens, HTTP-only cookies, bcrypt |
| Real-time | Socket.IO |
| Book catalogue | Google Books API |
| Image uploads | Cloudinary |

## Installation and setup

### Prerequisites

- Node.js 20 or newer and npm
- A PostgreSQL database
- API credentials for Google Books and Cloudinary if you want to use their catalogue and image-upload features

### 1. Clone the repository

```bash
git clone https://github.com/AnumanyaJaiswal/Reading-Tracking-Platform.git
cd Reading-Tracking-Platform
```

### 2. Configure the backend

Create `Backend/.env` and set the variables listed in [Environment variables](#environment-variables). Use the URL of your local frontend for `FRONTEND_URL`; Vite's default is `http://localhost:5173`.

Install dependencies, generate the Prisma client, and apply the existing database migrations:

```bash
cd Backend
npm install
npx prisma generate
npx prisma migrate deploy
```

Start the API in development mode:

```bash
npm run dev
```

The backend listens on port `8000` by default. Keep this terminal running.

### 3. Configure and start the frontend

In a second terminal, create `Frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:8000
```

Then install dependencies and start Vite:

```bash
cd Frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### Useful commands

Run these from the corresponding `Backend` or `Frontend` directory:

| Directory | Command | Purpose |
| --- | --- | --- |
| `Backend` | `npm run dev` | Generate Prisma Client and start the API with nodemon |
| `Backend` | `npm start` | Generate Prisma Client and start the API with Node.js |
| `Frontend` | `npm run dev` | Start the Vite development server |
| `Frontend` | `npm run build` | Create a production frontend build in `Frontend/dist/` |
| `Frontend` | `npm run preview` | Preview the production frontend build locally |
| `Frontend` | `npm run lint` | Run ESLint |

## Project structure

```text
.
├── Backend/
│   ├── prisma/
│   │   ├── migrations/       # Database migration history
│   │   └── schema.prisma     # PostgreSQL data models
│   ├── src/
│   │   ├── config/           # Prisma and Cloudinary configuration
│   │   ├── controllers/      # HTTP request handlers
│   │   ├── middlewares/      # Authentication and upload middleware
│   │   ├── routes/           # Express API routes
│   │   ├── services/         # Book, list, club, review, and stats logic
│   │   └── socket/           # Socket.IO setup and discussion events
│   ├── server.js             # Express and Socket.IO server entry point
│   └── package.json
└── Frontend/
    ├── public/               # Static public assets
    ├── src/
    │   ├── Components/       # Shared UI, book, club, profile, and review components
    │   ├── Context/          # Authentication context
    │   ├── pages/            # Route-level screens
    │   ├── routes/           # Public and authenticated route guards
    │   ├── services/         # Backend API clients
    │   └── utils/            # Shared utilities
    ├── index.html
    └── package.json
```

## Environment variables

Keep credentials in local environment files. Do not commit `.env` files or expose server-side secrets in frontend variables.

### `Backend/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection URL used by Prisma. |
| `JWT_SECRET` | Yes | Secret used to sign and verify authentication tokens. Use a long, random value. |
| `FRONTEND_URL` | Yes | Frontend origin allowed by the API; also used for email links when `EMAIL_FRONTEND_URL` is not set. |
| `EMAIL_FRONTEND_URL` | No | Public frontend origin for verification/reset links; overrides `FRONTEND_URL`. Use the deployed HTTPS URL when links must open on another device. |
| `PORT` | No | API port. Defaults to `8000`. |
| `SMTP_HOST` | For auth emails | SMTP server hostname from your email provider. |
| `SMTP_PORT` | For auth emails | SMTP port; defaults to `587`. |
| `SMTP_SECURE` | No | Set to `true` when using implicit TLS (commonly port `465`); otherwise use `false`. |
| `SMTP_USER` | For auth emails | SMTP username. |
| `SMTP_PASS` | For auth emails | SMTP password or provider-issued app password. |
| `SMTP_FROM` | No | Sender address; defaults to `SMTP_USER`. |
| `GOOGLE_BOOKS_API_KEY` | No | Google Books API key for book search and book details. |
| `CLOUDINARY_CLOUD_NAME` | For image uploads | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For image uploads | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | For image uploads | Cloudinary API secret. |

Example:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
# Set this to your deployed frontend URL when testing email links on a phone.
EMAIL_FRONTEND_URL=https://your-app.vercel.app
PORT=8000
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
SMTP_FROM=Prophecy <your-sender@example.com>
GOOGLE_BOOKS_API_KEY=your-google-books-api-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

### `Frontend/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_BACKEND_URL` | Yes | Base URL of the backend API, for example `http://localhost:8000`. |

Vite exposes variables prefixed with `VITE_` in browser code. Never put private keys or secrets in this file.

## Deployment

The frontend and backend are separate applications and should be deployed as separate services.

1. **Provision PostgreSQL.** Create a production database and set its connection string as `DATABASE_URL` on the backend.
2. **Deploy the backend.** Use a Node.js hosting provider, set the backend environment variables, and configure the service to install dependencies in `Backend/` and run `npm start`. Run `npx prisma migrate deploy` from `Backend/` as part of the release process so production migrations are applied.
3. **Deploy the frontend.** Use a static hosting provider such as Vercel with `Frontend/` as the project root. Set `VITE_BACKEND_URL` to the deployed backend URL and build with `npm run build`. The included `Frontend/vercel.json` rewrites routes to `index.html` for client-side routing.
4. **Connect the services.** Set the backend's `FRONTEND_URL` to the deployed frontend origin for CORS, and configure SMTP credentials for verification and password-reset emails. `EMAIL_FRONTEND_URL` can override the link destination; set it to the public HTTPS frontend origin when needed. Configure Google Books and Cloudinary credentials on the backend if those integrations are needed.
5. **Verify the deployment.** Check the backend health endpoint at `/api/health`, then test sign-in, book search, and other app flows from the deployed frontend.

Unverified accounts are automatically deleted when their one-hour verification link expires. Expiration timers are restored on backend startup, with a one-time cleanup for accounts that expired while the backend was offline.

Use HTTPS for deployed services so secure authentication cookies work correctly in production.

## Contributing

Contributions are welcome:

1. Fork the repository and create a focused branch.
2. Make and test your changes. For frontend changes, run `npm run lint` and `npm run build` from `Frontend/`.
3. Open a pull request with a clear description of the change and any relevant screenshots.

For larger changes, open an issue first to discuss the proposal.

## License

No repository-level `LICENSE` file is currently present.
