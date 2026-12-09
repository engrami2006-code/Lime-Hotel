<div align="center">

# LIME HOTEL

**Experience Luxury. Discover Comfort.**

A boutique hotel website with room browsing, online booking and an admin dashboard.

[Live demo](https://engrami2006-code.github.io/Lime-Hotel/)

![Home page](docs/screenshots/home.jpg)

</div>

## Features

- Browse, filter and sort rooms and suites
- Booking flow with live availability and offer codes
- Simulated payment step
- "My Bookings" page with cancellation
- Admin dashboard for rooms, reservations, guests and offers
- Responsive layout for desktop and mobile

## Screenshots

| Rooms | Room details |
| --- | --- |
| ![Rooms](docs/screenshots/rooms.jpg) | ![Room details](docs/screenshots/room-details.jpg) |

| Booking | Admin dashboard |
| --- | --- |
| ![Booking](docs/screenshots/booking.jpg) | ![Admin dashboard](docs/screenshots/admin.jpg) |

<div align="center">
<img src="docs/screenshots/mobile.jpg" alt="Mobile view" width="300">
</div>

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 4, Lucide icons

## Run locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # booking logic tests
npm run build   # production build in dist/
```

## Note

This is a demo project. No real payments are processed, data is stored in your browser only (`localStorage`), and the admin page has no login.
