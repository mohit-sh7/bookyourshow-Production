<div align="center">

# 🎬 BookYourShow

**A Full-Stack MERN Movie Ticket & Show Booking Platform**

Browse now-playing movies powered by TMDB, watch trailers, pick interactive theater seats, pay securely with Stripe, and manage shows & bookings from a dedicated Admin Dashboard.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)
[![Clerk](https://img.shields.io/badge/Clerk-Auth-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)](https://clerk.com/)
[![Inngest](https://img.shields.io/badge/Inngest-Workflows-111827?style=for-the-badge)](https://www.inngest.com/)

[Features](#-features) • [Architecture](#-system-architecture) • [Booking Flow](#-booking--payment-flow) • [Data Model](#-database-schema) • [API](#-api-endpoints) • [Setup](#-getting-started)

</div>

---

## ✨ Features

| Category | Capabilities |
| :--- | :--- |
| 🎥 **Movie Discovery** | Hero showcase, featured & now-playing movies, TMDB metadata & cast details, embedded trailers (`react-player`) |
| 💺 **Interactive Seat Selection** | Date/showtime picker (`DateSelect`), real-time occupied seat locking, and visual seat layout (`SeatLayout`) |
| 💳 **Checkout & Bookings** | Stripe payment checkout, webhook verification (`/api/stripe`), booking history & payment status (`MyBookings`) |
| ❤️ **User Experience** | JWT + cookie auth (`/login`, `/register`), Clerk integration, saved favorites (`/favorite`), toast notifications |
| 🛠️ **Admin Dashboard** | Role-protected `/admin` portal with analytics (`Dashboard`), TMDB show scheduling (`AddShows`), show & booking tables |
| ⚙️ **Async & Emails** | Background workflows via Inngest and transactional booking emails via Nodemailer |

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["🖥️ Frontend — React 19 + Vite + Tailwind CSS v4"]
        UI["Pages: Home, Movies, MovieDetails, SeatLayout, MyBookings, Favorite"]
        AdminUI["Admin Portal: Dashboard, AddShows, ListShows, ListBookings"]
        Ctx["AppContext (Axios + Auth State)"]
        UI --> Ctx
        AdminUI --> Ctx
    end

    subgraph Server["⚙️ Backend — Node.js + Express 5"]
        API["REST API (/api/auth, /api/show, /api/booking, /api/user, /api/admin)"]
        WH["Stripe Webhook (/api/stripe)"]
        MW["Auth Middleware (protect, protectAdmin)"]
        API --> MW
    end

    subgraph Services["☁️ External & Data Services"]
        DB[("MongoDB\n(Mongoose)")]
        TMDB["TMDB API\n(Movies & Posters)"]
        Stripe["Stripe Checkout\n& Webhooks"]
        Inngest["Inngest + Nodemailer\n(Jobs & Emails)"]
    end

    Ctx -- "HTTPS / JSON + Cookies" --> API
    API <--> DB
    API --> TMDB
    API <--> Stripe
    Stripe -- "Webhook Event" --> WH
    WH --> DB
    API --> Inngest
```

---

## 🎟️ Booking & Payment Flow

```mermaid
sequenceDiagram
    actor User
    participant Client as React SeatLayout
    participant Server as Express API
    participant DB as MongoDB
    participant Stripe as Stripe Checkout

    User->>Client: Select movie, date & showtime
    Client->>Server: GET /api/booking/seats/:showId
    Server->>DB: Fetch Show.occupiedSeats
    DB-->>Client: Render available & occupied seats

    User->>Client: Pick seats & click Book
    Client->>Server: POST /api/booking/create
    Server->>DB: Reserve seats & create Booking (isPaid: false)
    Server->>Stripe: Create Checkout Session
    Stripe-->>Client: Redirect to paymentLink

    User->>Stripe: Complete payment
    Stripe->>Server: POST /api/stripe (Webhook)
    Server->>DB: Mark Booking isPaid = true & confirm seats
```

---

## 🗄️ Database Schema

```mermaid
erDiagram
    USER ||--o{ BOOKING : places
    MOVIE ||--o{ SHOW : "scheduled in"
    SHOW ||--o{ BOOKING : "reserved by"

    USER {
        ObjectId _id
        string name
        string email
        string password
        string image
        boolean isAdmin
    }

    MOVIE {
        string _id
        string title
        string overview
        string poster_path
        string backdrop_path
        string release_date
        array genres
        array casts
        number vote_average
        number runtime
    }

    SHOW {
        ObjectId _id
        string movie FK
        date showDateTime
        number showPrice
        object occupiedSeats
    }

    BOOKING {
        ObjectId _id
        string user FK
        string show FK
        number amount
        array bookedSeats
        boolean isPaid
        string paymentLink
    }
```

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router DOM 7, Tailwind CSS 4, Framer Motion, Lucide React, React Player, React Hot Toast, Axios |
| **Backend** | Node.js (ESM), Express 5, Mongoose 8, JWT, BcryptJS, Cookie Parser, CORS |
| **Integrations** | Clerk (`@clerk/clerk-react`, `@clerk/express`), Stripe, Inngest, Nodemailer, Cloudinary, Svix, TMDB API |
| **Deployment** | Cloudflare Workers (`server/wrangler.jsonc`) & Vercel (Client) |

---

## 📁 Project Structure

```text
bookyourshow/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/             # Navbar, Footer, HeroSection, MovieCard, TrailersSection, admin/
│   │   ├── context/                # AppContext (global auth & API state)
│   │   ├── pages/                  # Home, Movies, MovieDetails, SeatLayout, MyBookings, Favorite
│   │   │   ├── admin/              # Dashboard, AddShows, ListShows, ListBookings, Layout
│   │   │   └── auth/               # Login, Register
│   │   └── App.jsx                 # Client & admin route definitions
│   └── package.json
└── server/                         # Express + MongoDB backend
    ├── configs/                    # Database connection
    ├── controllers/                # Route handlers & Stripe webhooks
    ├── inngest/                    # Background workflow functions
    ├── middleware/                 # Auth & admin protection (protect, protectAdmin)
    ├── models/                     # User, Movie, Show, Booking schemas
    ├── routes/                     # authRoutes, showRoutes, bookingRoutes, adminRoutes, userRoutes
    ├── server.js                   # Express app entry point (port 3000)
    ├── worker.js                   # Cloudflare Workers entrypoint (httpServerHandler)
    └── wrangler.jsonc              # Cloudflare Workers configuration
```

---

## 🔌 API Endpoints

<details>
<summary><strong>View all REST & Webhook endpoints</strong></summary>

| Group | Method | Endpoint | Access | Description |
| :--- | :---: | :--- | :---: | :--- |
| **Auth** | `POST` | `/api/auth/register` | Public | Register a new user account |
| | `POST` | `/api/auth/login` | Public | Authenticate user & set cookie/token |
| | `POST` | `/api/auth/logout` | Protected | Clear session |
| | `GET` | `/api/auth/profile` | Protected | Get authenticated user profile |
| **Shows** | `GET` | `/api/show/all` | Public | List all upcoming shows |
| | `GET` | `/api/show/:movieId` | Public | Get showtimes for a specific movie |
| | `GET` | `/api/show/now-playing` | Admin | Fetch now-playing movies from TMDB |
| | `POST` | `/api/show/add` | Admin | Schedule new shows for a movie |
| **Bookings** | `POST` | `/api/booking/create` | User | Create booking & Stripe checkout session |
| | `GET` | `/api/booking/seats/:showId` | Public | Get occupied seats for a show |
| **User** | `GET` | `/api/user/bookings` | User | Get current user's bookings |
| | `GET` | `/api/user/favorites` | User | Get user's favorite movies |
| | `POST` | `/api/user/update-favorite` | User | Toggle a movie in favorites |
| **Admin** | `GET` | `/api/admin/is-admin` | Admin | Verify admin privileges |
| | `GET` | `/api/admin/dashboard` | Admin | Fetch revenue, bookings & show metrics |
| | `GET` | `/api/admin/all-shows` | Admin | List all scheduled shows |
| | `GET` | `/api/admin/all-bookings` | Admin | List all customer bookings |
| **Webhooks** | `POST` | `/api/stripe` | Stripe | Raw-body Stripe payment webhook |

</details>

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+
- **MongoDB** database (local or Atlas)
- Accounts/keys for **TMDB**, **Stripe**, **Clerk**, **Inngest**, and **SMTP** (for emails)

### 1. Clone the Repository
```bash
git clone https://github.com/mohit-sh7/bookyourshow-Production.git
cd bookyourshow-Production
```

### 2. Configure Environment Variables

Create `server/.env`:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

TMDB_API_KEY=your_tmdb_api_key

STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

INNGEST_EVENT_KEY=your_inngest_event_key
INNGEST_SIGNING_KEY=your_inngest_signing_key

SENDER_EMAIL=your_sender_email
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

Create `client/.env`:
```env
VITE_BASE_URL=http://localhost:3000
VITE_CURRENCY=$
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/original
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

### 3. Install Dependencies & Run Locally

**Start the Backend locally (`http://localhost:3000`) or via Cloudflare Workers (`http://localhost:8787`):**
```bash
cd server
npm install
npm run server      # Node.js / nodemon
# or test in Cloudflare Workers runtime:
npm run cf:dev
```

**Deploy the Backend to Cloudflare Workers:**
```bash
cd server
npx wrangler login
# Set production secrets (repeat for each key in server/.env):
npx wrangler secret put MONGODB_URI
npx wrangler secret put JWT_SECRET
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
npx wrangler secret put TMDB_API_KEY
npx wrangler secret put CLIENT_URL
# Deploy:
npm run cf:deploy
```

**Start the Frontend (`http://localhost:5173`):**
```bash
cd client
npm install
npm run dev
```

---

<div align="center">
  <sub>Built with ❤️ using the MERN Stack</sub>
</div>
