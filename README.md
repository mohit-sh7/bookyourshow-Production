# BookYourShow

BookYourShow is a full-stack movie ticket booking app. Users browse movies that have upcoming shows, pick a date, time and seats, pay with Stripe, and get a confirmation email with a QR code ticket. Admins add shows and watch bookings from a dashboard.

Live demo: https://bookyourshow-production.vercel.app

## Features

**For users**

- Browse movies with upcoming shows, with details and cast pulled from TMDB.
- Choose a show date and time, then pick seats on a seat map. Taken seats are shown as unavailable.
- Sign up with email and password. A one-time code sent by email (valid for 10 minutes) verifies the address. Google sign-in is also available through Firebase.
- Pay with Stripe Checkout. If a payment is not finished, the booking can be paid again from the My Bookings page.
- After payment, receive a booking email that includes a QR code ticket.
- Save favorite movies and view past bookings.

**For admins**

- Dashboard with booking data.
- Add shows by choosing a movie from TMDB's now-playing list, then setting dates, times and a price.
- Lists of all shows and all bookings.

**Entry check**

- Scanning the QR code opens `/verify/<bookingId>`, which marks the ticket as used. A ticket that is already used is rejected.

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router 7, Framer Motion, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Auth | JWT in an httpOnly cookie, bcrypt, Firebase Auth for Google sign-in |
| Payments | Stripe Checkout and signed webhooks |
| Media | Cloudinary (QR code images), TMDB API (movie data) |
| Email | Brevo transactional email API |
| Hosting | Vercel |

## Project structure

```text
client/   React app (pages, components, context, Firebase config)
server/   Express API (routes, controllers, models, middleware, configs)
```

## How booking works

1. The user selects seats. The server checks that none of them are taken.
2. The server creates an unpaid booking, marks the seats as occupied and creates a Stripe Checkout session. The user is redirected to Stripe to pay.
3. Stripe calls the webhook at `/api/stripe`. The server verifies the Stripe signature and ignores a booking that is already paid.
4. The server marks the booking as paid, generates a QR code that points to the ticket verification page, uploads it to Cloudinary and sends the confirmation email.

## Run it locally

You need Node.js 18 or newer, a MongoDB database, and accounts for Stripe, Firebase, Cloudinary, TMDB and Brevo.

### 1. Server

```bash
cd server
npm install
npm run server
```

The API runs on port 3000 unless `PORT` is set. Create `server/.env`:

```bash
PORT=3000
MONGODB_URI=
JWT_SECRET=
FRONTEND_URL=http://localhost:5173

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

TMDB_API_KEY=

CLOUDINARY_NAME=
CLOUDINARY_KEY=
CLOUDINARY_SECRET=

BREVO_API_KEY=
SENDER_EMAIL=

FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

To receive Stripe webhooks on your machine, install the Stripe CLI and run:

```bash
stripe listen --forward-to localhost:3000/api/stripe
```

Copy the signing secret it prints into `STRIPE_WEBHOOK_SECRET`.

### 2. Client

```bash
cd client
npm install
npm run dev
```

The app runs on http://localhost:5173, which the server already allows through CORS. Create `client/.env`:

```bash
VITE_BASE_URL=http://localhost:3000
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/original

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### 3. Make an admin

New accounts are regular users. To use the admin pages, set `isAdmin` to `true` on your user document in MongoDB.

## API overview

| Route | Access | What it does |
| --- | --- | --- |
| `POST /api/auth/register` | Public | Create an account and email a one-time code |
| `POST /api/auth/verify-otp` | Public | Verify the emailed code |
| `POST /api/auth/login` | Public | Log in and set the session cookie |
| `POST /api/auth/google` | Public | Log in with a Firebase Google token |
| `POST /api/auth/logout`, `GET /api/auth/profile` | Logged in | End the session, read the profile |
| `GET /api/show/all`, `GET /api/show/:movieId` | Public | List movies with shows, read one movie with its show times |
| `GET /api/show/now-playing`, `POST /api/show/add` | Admin | Read TMDB now-playing, create shows |
| `POST /api/booking/create` | Logged in | Reserve seats and start Stripe Checkout |
| `GET /api/booking/seats/:showId` | Public | Seats already taken for a show |
| `POST /api/booking/retry-payment/:bookingId` | Logged in | Start a new Stripe session for an unpaid booking |
| `GET /api/booking/verify/:bookingId` | Public | Mark a ticket as used at entry |
| `GET /api/admin/dashboard`, `/all-shows`, `/all-bookings`, `/is-admin` | Admin | Admin data |
| `POST /api/stripe` | Stripe only | Payment webhook |

## Known limitations

- Seats for a booking stay reserved if the customer never pays. There is no job yet that releases them when the Stripe session expires.
- The seat check and the seat reservation are two separate database steps, so two people booking the same seat at the same moment could both pass the check.
