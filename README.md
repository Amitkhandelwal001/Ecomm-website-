# E-commerce Admin Dashboard

A front-end admin dashboard for an online store, built with **React** and **JavaScript**.

## Screenshots

![Overview page with revenue chart and order status](docs/screenshots/overview.jpg)

| Login | Products |
| --- | --- |
| ![Login page](docs/screenshots/login.jpg) | ![Products list](docs/screenshots/products.jpg) |

| Order details | Dark theme |
| --- | --- |
| ![Order details page](docs/screenshots/order-details.jpg) | ![Overview in dark theme](docs/screenshots/overview-dark.jpg) |

<p align="center">
  <img src="docs/screenshots/mobile.jpg" alt="Overview on a phone" width="260">
</p>

## Features

- Login page with form validation (demo only)
- Overview with revenue chart, order status, top products and low-stock alerts
- Products: search, filter, sort, bulk actions, add, edit, duplicate and delete
- Categories: add, edit and delete
- Orders: status tabs, order details, timeline, notes and status updates
- Customers: add, edit, delete and view order history
- Global search, light and dark themes, and a mobile layout

## Built with

- React 19 (function components, hooks and context)
- JavaScript (ES modules) and JSX
- React Router 7
- Plain CSS with CSS variables
- Vite

## React concepts used

| Concept | Where |
| --- | --- |
| Context for shared state | `src/components/StoreProvider.jsx` |
| Custom hooks | `src/hooks/` |
| Protected routes | `src/components/AdminLayout.jsx` |
| Reusable components | `src/components/ui.jsx` |
| Portals and focus handling | `src/components/Overlay.jsx`, `src/components/Menu.jsx` |
| SVG chart without a library | `src/components/RevenueChart.jsx` |

## Run it locally

```bash
cd admin-dashboard
npm install
npm run dev
```

Open the address shown in the terminal, usually http://localhost:5173, and click **Use demo account** to sign in.

## Deploy to Vercel

1. In Vercel, choose **Add New > Project** and import this repository.
2. Set **Root Directory** to `admin-dashboard`. Vite is detected automatically.
3. Click **Deploy**.

`admin-dashboard/vercel.json` sends every URL to the app, so refreshing a page like `/products` works.

## Note

This is a front-end project with sample data. There is no backend: changes are saved in your browser's localStorage, and the login is a demo, not real security.
