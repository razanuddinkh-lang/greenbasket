# GreenBasket --- Smart Grocery Marketplace & Delivery System

GreenBasket is a responsive, multi-store grocery marketplace. Customers
can browse grocery products, add items to a basket, place orders using
Cash on Delivery (COD) or SSLCommerz, and track their orders. Store
managers manage only their own store's products and orders, while
administrators oversee users, stores, products, orders, and payment
transactions.

This repository contains a Next.js frontend and an Express.js backend.

## Project overview

-   **Frontend:** Next.js App Router, React, TypeScript
-   **Backend:** Node.js, Express, TypeScript
-   **Database:** MongoDB (database name: `greenbasket`)
-   **Authentication:** JWT, bcrypt password hashing, optional Google
    sign-in
-   **AI assistant:** Google Gemini through the backend
-   **Payments:** Cash on Delivery and SSLCommerz
-   **Image storage:** Cloudinary
-   **Email:** SMTP (Gmail is supported for password-reset emails)

## Main features

### Customer marketplace

-   Responsive homepage with grocery categories, featured products, and
    special offers.
-   Product browsing with search, category filters, sorting, and
    pagination.
-   Product details and persistent shopping basket.
-   Quantity updates, item removal, and subtotal calculation.
-   Checkout with delivery information and COD or SSLCommerz, where
    configured.
-   Order history and order/payment/delivery status.
-   Cancellation for eligible orders.

### Authentication and account roles

-   Customer and Store Manager registration and login.
-   Password hashing and signed JWT sessions.
-   Role-based access for Admin, Store Manager, and Customer.
-   Optional Google sign-in with server-side credential verification.
-   Profile management and password recovery by email, when SMTP is
    configured.
-   Manager registration creates a store account associated with the
    manager.

### Store Manager dashboard

-   Store-specific product and inventory management.
-   Create, update, and soft-delete products.
-   Low-stock and out-of-stock information.
-   View orders assigned to the manager's store.
-   Update eligible order statuses and manage profile information.

### Admin dashboard

-   Overview of customers, managers, stores, products, orders, and
    revenue.
-   View and activate/deactivate Store Manager accounts.
-   Review payment transactions and their statuses.
-   Administrative access protected by role-based authorization.

### Gemini grocery assistant

-   AI requests are sent through the Express backend; the Gemini API key
    is not exposed to the browser.
-   Can help with grocery questions, recipe and meal suggestions,
    shopping lists, substitutions, and product-related questions.
-   Product context can include available catalogue items, categories,
    prices, units, and stock.
-   Requires a valid Gemini API key and a model enabled for the Google
    AI Studio project.

### Reliability and security

-   API health endpoint.
-   CORS allow-list, Helmet security headers, and API rate limiting.
-   Server-side validation of checkout prices and inventory.
-   SSLCommerz payment validation before an order is marked paid.
-   Environment files and secret credentials must remain outside Git.

## Folder structure

The project root is expected to look similar to this:

``` text
greenbasket_v.1/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── app/                 # Next.js routes and global styles
│   │   ├── components/          # Navbar, product cards, dashboards, UI
│   │   └── lib/                 # API, authentication and cart context
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/              # Environment and MongoDB configuration
│   │   ├── middleware/          # Authentication, roles, errors and uploads
│   │   ├── models/              # MongoDB/Mongoose models
│   │   ├── routes/              # Auth, products, orders, AI, payments, etc.
│   │   └── utils/               # Shared helpers
│   ├── scripts/                 # Seed/setup scripts, if included
│   ├── .env.example
│   └── package.json
└── README.md
```

The exact source layout may differ slightly between project revisions.
Keep the existing `package.json` scripts and source structure when
applying this guide.

## Requirements

-   Node.js 22 or later is recommended.
-   npm.
-   MongoDB Atlas or another reachable MongoDB deployment.
-   Google AI Studio API key for Gemini chatbot functionality.
-   Cloudinary account and API credentials for image uploads.
-   SSLCommerz sandbox credentials for online payment testing.
-   Gmail App Password or another SMTP provider for password-reset
    emails (optional).
-   Google OAuth Web Client ID if Google sign-in is enabled (optional).

## Run locally on Windows

Open two PowerShell terminals from the project directory:

``` powershell
cd C:\Users\User\greenbasket_v.1
```

### 1. Configure and install the backend

In Terminal 1:

``` powershell
cd C:\Users\User\greenbasket_v.1\server
npm install
```

If the project includes an environment template, copy it:

``` powershell
Copy-Item .env.example .env
```

If `.env` already exists, do not overwrite it. Open `server/.env` and
configure the variables required by the backend.

Example backend environment:

``` env
NODE_ENV=development
PORT=5000

FRONTEND_URL=http://localhost:3000
CORS_ORIGINS=http://localhost:3000

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/?retryWrites=true&w=majority
MONGODB_DB=greenbasket

JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d

GOOGLE_CLIENT_ID=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

GEMINI_API_KEY=
GEMINI_MODEL=<model-enabled-for-your-api-key>

SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWORD=
SSLCOMMERZ_IS_LIVE=false
API_PUBLIC_URL=

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

Use the exact environment variable names read by your current backend
source and `.env.example`. Some project revisions may use a slightly
different MongoDB database variable name, such as `MONGODB_DB_NAME`; use
the name expected by the code.

**Security:** Replace all placeholders with your own values. Do not
commit `.env`, API keys, database passwords, JWT secrets, SMTP
passwords, or payment credentials. URL-encode special characters in a
MongoDB connection-string password.

### 2. Create initial data (if supported)

If the backend `package.json` contains a `seed` script and the seed
script is intended for your current project version, run:

``` powershell
npm run seed
```

Only run seed scripts after reviewing what they create or change.
Configure any admin email/password variables required by the script
before running it. Change or remove demo accounts before production use.

### 3. Start the backend

Check the scripts available in the backend package:

``` powershell
npm run
```

If `dev` is listed, start the API with:

``` powershell
npm run dev
```

The API is commonly configured for:

``` text
http://localhost:5000
```

Check the health endpoint implemented by your backend. In the documented
build, it is:

``` text
http://localhost:5000/health
```

### 4. Configure and install the frontend

In Terminal 2:

``` powershell
cd C:\Users\User\greenbasket_v.1\client
npm install
```

If an environment template exists, copy it:

``` powershell
Copy-Item .env.example .env.local
```

Set the frontend API URL in `client/.env.local`:

``` env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

Only put values intended to be public in variables prefixed with
`NEXT_PUBLIC_`. Never put Gemini, MongoDB, JWT, SMTP, Cloudinary secret,
or SSLCommerz secret credentials in the frontend environment.

### 5. Start the frontend

``` powershell
npm run dev
```

Open:

``` text
http://localhost:3000
```

Keep both backend and frontend terminals running while using the local
application.

## Environment variable guide

  --------------------------------------------------------------------------------
  Variable                         Location                Purpose
  -------------------------------- ----------------------- -----------------------
  `MONGODB_URI`                    Server                  MongoDB connection
                                                           string

  `MONGODB_DB`                     Server                  Database name; use
                                                           `greenbasket`

  `JWT_SECRET`                     Server                  Signs and verifies
                                                           application JWTs

  `JWT_EXPIRES_IN`                 Server                  JWT lifetime

  `FRONTEND_URL`                   Server                  Main allowed frontend
                                                           origin

  `CORS_ORIGINS`                   Server                  Comma-separated allowed
                                                           browser origins

  `GOOGLE_CLIENT_ID`               Server                  Google sign-in
                                                           verification

  `NEXT_PUBLIC_GOOGLE_CLIENT_ID`   Client                  Public Google OAuth
                                                           client ID

  `NEXT_PUBLIC_API_URL`            Client                  Express API base URL

  `GEMINI_API_KEY`                 Server                  Google Gemini API key

  `GEMINI_MODEL`                   Server                  Gemini model available
                                                           to the API key

  `CLOUDINARY_CLOUD_NAME`          Server                  Cloudinary account name

  `CLOUDINARY_API_KEY`             Server                  Cloudinary API key

  `CLOUDINARY_API_SECRET`          Server                  Cloudinary API secret

  `SSLCOMMERZ_STORE_ID`            Server                  SSLCommerz API Store ID

  `SSLCOMMERZ_STORE_PASSWORD`      Server                  SSLCommerz API Store
                                                           Password

  `SSLCOMMERZ_IS_LIVE`             Server                  `false` for sandbox;
                                                           `true` only for
                                                           approved live
                                                           credentials

  `API_PUBLIC_URL`                 Server                  Public backend origin
                                                           used for gateway
                                                           callbacks

  `SMTP_HOST`                      Server                  SMTP server hostname;
                                                           Gmail uses
                                                           `smtp.gmail.com`

  `SMTP_PORT`                      Server                  SMTP port; Gmail
                                                           commonly uses `587`

  `SMTP_SECURE`                    Server                  `false` for STARTTLS on
                                                           port 587

  `SMTP_USER`                      Server                  SMTP account
                                                           email/username

  `SMTP_PASS`                      Server                  SMTP password or Gmail
                                                           App Password

  `SMTP_FROM`                      Server                  Sender name and email
                                                           address
  --------------------------------------------------------------------------------

## Gemini AI assistant setup

1.  Open [Google AI Studio](https://aistudio.google.com/apikey).
2.  Create an API key for a Google AI Studio project with Gemini API
    access.
3.  Put the key in `server/.env` as `GEMINI_API_KEY`.
4.  Set `GEMINI_MODEL` to a model currently available to that API key
    and supported by the installed Google Gen AI SDK.
5.  Restart the backend after changing environment variables.
6.  Send a test message through the GreenBasket AI assistant and inspect
    the backend terminal if it fails.

If the chatbot displays "The GreenBasket assistant could not connect to
Google Gemini", check the backend logs for the underlying HTTP status
and error. Common causes include a missing or invalid key, an
unavailable model name, quota/rate limits, disabled API access, or a
network/configuration error. Do not expose the Gemini key in client code
or browser requests.

## Gmail SMTP setup

For Gmail, use a Google App Password rather than your normal Gmail
password:

``` env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-address@gmail.com
SMTP_PASS=your-16-character-app-password
SMTP_FROM=GreenBasket <your-address@gmail.com>
```

Enable Google 2-Step Verification, then create an App Password in your
Google Account. Keep these values in `server/.env` only. Restart the
backend after changing them.

## SSLCommerz setup

1.  Obtain the API Store ID and API Store Password from the same
    SSLCommerz sandbox store.
2.  Set `SSLCOMMERZ_IS_LIVE=false` for sandbox testing.
3.  Set `API_PUBLIC_URL` to a publicly reachable HTTPS backend origin.
    SSLCommerz cannot call `localhost`.
4.  For local testing, expose the backend through an HTTPS tunnel and
    keep the tunnel running while testing.
5.  Configure the SSLCommerz IPN URL to the callback endpoint
    implemented by the backend.
6.  Test success, failure, cancellation, and IPN validation before
    switching to live credentials.
7.  Use live credentials only after merchant approval and set
    `SSLCOMMERZ_IS_LIVE=true`.

Do not mark an order paid solely because the browser returned to a
success page. The backend must validate the transaction with SSLCommerz,
including transaction ID, status, amount, and currency.

## Google sign-in setup (optional)

1.  Create a Web OAuth client in Google Cloud Console.
2.  Add `http://localhost:3000` to authorized JavaScript origins.
3.  Add the deployed frontend origin when deploying.
4.  Configure the matching client ID in the frontend public variable and
    the backend variable expected by the source code.
5.  Restart both applications after changing environment variables.

## Deployment

### Frontend

Deploy the `client` directory to Vercel:

-   Set the Vercel Root Directory to `client`.
-   Select the Next.js framework preset.
-   Set `NEXT_PUBLIC_API_URL` to the deployed backend API URL, ending in
    `/api` if that is how the client constructs requests.
-   Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` only if Google sign-in is
    enabled.
-   Add the deployed frontend origin to Google OAuth and backend CORS
    configuration, as applicable.
-   Redeploy after changing environment variables.

### Backend

Deploy the `server` directory to a Node.js hosting provider such as
Render, Railway, or a VPS:

-   Set the Root Directory to `server` if the provider uses a monorepo.
-   Install dependencies with `npm install`.
-   Use the build and start scripts that exist in `server/package.json`.
-   Configure the production `PORT` as required by the host.
-   Add the server environment variables in the hosting provider's
    environment settings.
-   Set `FRONTEND_URL` and `CORS_ORIGINS` to the exact deployed frontend
    origin(s).
-   Set `API_PUBLIC_URL` to the deployed backend origin.
-   Allow the backend host to connect to MongoDB.
-   Configure SSLCommerz production callbacks and IPN only after
    production credentials and HTTPS are ready.
-   Check the backend health endpoint and inspect deployment logs.

Do not assume that a successful dependency installation means deployment
is healthy. Test login, product retrieval, checkout, payment callbacks,
uploads, and the AI endpoint after deployment.

## API endpoint overview

The following routes are documented for this GreenBasket build. Confirm
exact route names and access rules against the current backend source if
your local revision differs.

  -------------------------------------------------------------------------------------
  Method                  Endpoint                              Purpose
  ----------------------- ------------------------------------- -----------------------
  `GET`                   `/health`                             API health check

  `POST`                  `/api/auth/register`                  Register customer or
                                                                manager

  `POST`                  `/api/auth/login`                     Login

  `POST`                  `/api/auth/forgot-password`           Request password reset
                                                                email

  `POST`                  `/api/auth/reset-password`            Reset password using
                                                                token

  `POST`                  `/api/auth/google`                    Google sign-in

  `GET`                   `/api/auth/me`                        Restore current session

  `PATCH`                 `/api/auth/profile`                   Update profile

  `GET`                   `/api/products`                       Browse/search/filter
                                                                products

  `GET`                   `/api/products/:id`                   Product details

  `GET`                   `/api/products/mine`                  Manager's products

  `GET`                   `/api/stores`                         Browse active stores

  `POST`                  `/api/orders/checkout`                Place order / start
                                                                payment

  `GET`                   `/api/orders/mine`                    Customer order history

  `GET`                   `/api/orders/manage`                  Manager's store orders

  `PATCH`                 `/api/orders/:id/status`              Update order status

  `PATCH`                 `/api/orders/:id/cancel`              Cancel eligible order

  `GET`                   `/api/dashboard/overview`             Dashboard overview

  `GET`                   `/api/admin/managers`                 Admin manager list

  `PATCH`                 `/api/admin/managers/:id/status`      Activate/deactivate
                                                                manager

  `GET`                   `/api/admin/transactions`             Admin payment
                                                                transactions

  `POST`                  `/api/ai/chat`                        Gemini grocery
                                                                assistant

  `POST`                  `/api/uploads/registration-profile`   Registration image
                                                                upload

  `POST`                  `/api/uploads/product`                Product image upload

  `POST`                  `/api/uploads/profile`                Profile image upload
  -------------------------------------------------------------------------------------

Payment callback routes may include `/api/payments/success`,
`/api/payments/fail`, `/api/payments/cancel`, and `/api/payments/ipn`;
use the exact paths configured in the current backend.

## Troubleshooting

  -----------------------------------------------------------------------
  Problem                             Checks
  ----------------------------------- -----------------------------------
  `npm install` reports `ETARGET`     Check the requested package version
                                      in `package.json`; install a
                                      published compatible version and
                                      regenerate the lockfile only if
                                      necessary.

  Frontend cannot connect to API      Confirm backend is running,
                                      `NEXT_PUBLIC_API_URL` is correct,
                                      and the server CORS allow-list
                                      includes the frontend origin.

  MongoDB connection fails            Check `MONGODB_URI`, database
                                      credentials, URL-encoded password
                                      characters, Atlas Network Access,
                                      and cluster status.

  Login or registration fails         Inspect backend logs, verify JWT
                                      configuration and database
                                      connectivity, and confirm
                                      client/server API URLs.

  Gemini assistant cannot connect     Check `GEMINI_API_KEY`,
                                      `GEMINI_MODEL`, Google AI Studio
                                      access, quota, and backend logs.

  Password reset email is not sent    Check SMTP host/port, Gmail App
                                      Password, sender address, and
                                      backend logs.

  SSLCommerz callback is unreachable  Set `API_PUBLIC_URL` to an active
                                      public HTTPS backend URL; do not
                                      use localhost.

  CORS origin is blocked              Add the exact frontend origin to
                                      the server allow-list; origins
                                      include scheme and port.

  Port 5000 is already in use         Stop the other process or configure
                                      a different backend port and update
                                      the frontend API URL.

  Uploaded images do not persist      Confirm Cloudinary credentials are
                                      configured on the backend and
                                      inspect upload logs.
  -----------------------------------------------------------------------

## Production security checklist

-   Use a strong, randomly generated `JWT_SECRET`.
-   Keep `.env` and `.env.local` out of Git.
-   Rotate any credential that has ever been committed or publicly
    exposed.
-   Never expose secret keys through `NEXT_PUBLIC_*` variables.
-   Restrict MongoDB Network Access to trusted hosts where practical.
-   Use exact CORS origins in production; do not use `*`.
-   Use HTTPS for the frontend, API, and payment callbacks.
-   Use SSLCommerz server-side transaction validation before confirming
    payment.
-   Remove demo accounts and sample data before launch.
-   Test account permissions for Customer, Store Manager, and Admin
    roles.
-   Review logs to ensure they do not print passwords, tokens, or API
    keys.

## Development notes

-   Run npm commands from the relevant `client` or `server` directory.
-   Keep the frontend and backend environment variables separate.
-   Restart the relevant development server after changing environment
    variables.
-   Preserve existing application features when changing code.
-   Review database migrations, seed scripts, and destructive commands
    before running them.

## License

Add the license and ownership terms appropriate for your project before
distributing or publishing this repository.
