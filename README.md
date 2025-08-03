
# Raxnet Media - Simplified Full-Stack Deployment Guide

This document provides instructions on how to set up, run, and deploy the Raxnet Media full-stack application directly from a single repository to Cloudflare Pages.

## Overview

This simplified version of Raxnet Media is a monolithic full-stack application built with:

-   **Frontend:** React, TypeScript, Tailwind CSS (served as static assets)
-   **Backend:** Hono running on **Cloudflare Functions** (inside the `functions/` directory)
-   **Database:** Cloudflare KV
-   **Authentication:** JWT (JSON Web Tokens)

The entire application—frontend and backend—is deployed in a single step to Cloudflare Pages.

---

## 1. Local Development Setup

### Prerequisites

-   Node.js and npm installed.
-   A Cloudflare account.
-   [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed (`npm install -g wrangler`).

### Step 1: Install Dependencies

Clone the repository and install the necessary packages.

```bash
npm install
```

### Step 2: Create a Local KV Namespace

The backend needs a place to store data locally.

1.  **Create the KV namespace for local testing:**
    ```bash
    # This command creates a "preview" namespace suitable for local dev
    wrangler kv:namespace create RAXNET_KV --preview
    ```
2.  **Copy the `preview_id`** from the command output.
3.  **Update `package.json`:** Open `package.json` and replace `"your_kv_preview_id"` in the `dev` script with the `preview_id` you just copied.

### Step 3: Set Local Environment Variables

The application needs a secret key for signing JWTs.

1.  **Generate a strong secret key.** You can use a password generator for this.
2.  **Update `package.json`:** Open `package.json` and replace `"your_dev_secret"` in the `dev` script with the secret key you just generated.

Your `dev` script should now look something like this:
```json
"dev": "wrangler pages dev ./ --kv:RAXNET_KV=a1b2c3d4e5f6... --binding=JWT_SECRET=MySuperSecretKeyForDev"
```

### Step 4: Run the Development Server

Start the local Pages server, which will serve your static frontend files and run the backend functions.

```bash
npm run dev
```

Your application should now be running at `http://localhost:8788`.

---

## 2. Deployment to Cloudflare Pages

### Step 1: Push Code to a Git Repository

Create a new repository on GitHub/GitLab and push the entire codebase.

### Step 2: Create a Cloudflare Pages Project

1.  In your Cloudflare dashboard, go to **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git**.
2.  Select your new repository.
3.  In the **Build settings**:
    *   **Build command:** Leave this blank. (Our project doesn't have a build step).
    *   **Build output directory:** Set this to `./` or leave the default if it points to the root.
4.  Click **Save and Deploy**.

### Step 3: Configure Production Environment

This is the final and most important step. You need to provide the production KV namespace and JWT secret.

1.  After the first deployment, go to your new Pages project's settings page.
2.  Navigate to **Settings** -> **Functions** -> **KV namespace bindings**.
    *   Click **Add binding**.
    *   **Variable name:** `RAXNET_KV`
    *   **KV namespace:** Select or create a production KV namespace.
3.  Navigate to **Settings** -> **Environment variables**.
    *   Click **Add variable** under **Production**.
    *   **Variable name:** `JWT_SECRET`
    *   **Value:** Enter a new, strong, and secure secret key for your production environment. **Do not reuse your development secret.**
    *   Make sure to **Encrypt** your secret.
4.  Click **Save**. Cloudflare will automatically trigger a new deployment with these settings.

Your site is now live! The frontend is accessible at the root URL, and the backend API is live at `/api/*`.

---

## Admin Credentials

An admin account is automatically created the first time the backend function runs.

-   **Username:** `sigit`
-   **Password:** `24032000`
