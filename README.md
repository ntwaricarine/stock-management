# Stock Manager

A shared inventory dashboard built with Next.js, MongoDB Atlas and Vercel.

## Features
- Administrator and employee accounts
- Shared product inventory
- Stock received and stock issued records
- Live remaining quantity calculations
- Low-stock alerts and movement history
- Employee account management

## Required environment variables
Set these in Vercel Project Settings → Environment Variables:

- `MONGODB_URI`: MongoDB Atlas connection string. Include the database name `stock-management` in the URI path.
- `ADMIN_EMAIL`: Email address for the first administrator.
- `ADMIN_PASSWORD`: Strong initial administrator password (at least 12 characters recommended).
- `AUTH_SECRET`: Long random secret, at least 32 characters.

Never commit real credentials to GitHub. The first administrator is provisioned on the first successful login using ADMIN_EMAIL and ADMIN_PASSWORD. After that, sign in and create employee accounts from the Employees page.

## Local development
1. Copy `.env.example` to `.env.local` and fill in real values.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open http://localhost:3000.

## MongoDB Atlas
Create a database user, allow network access from Vercel (Atlas Network Access), and use the complete connection string. Replace the username/password placeholders; do not include angle brackets.

## Deployment
Connect this repository to Vercel and add all environment variables before using the application. Every push to the production branch triggers a deployment.
