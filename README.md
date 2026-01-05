# Raids - Whop Giveaway App

A giveaway/raid management app built on Whop. This guide will walk you through setting up and running the project from scratch, even if you have no coding experience.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Setting Up Whop](#2-setting-up-whop)
3. [Setting Up MongoDB](#3-setting-up-mongodb)
4. [Setting Up Environment Variables](#4-setting-up-environment-variables)
5. [Running the Project](#5-running-the-project)
6. [Installing the App in Your Whop](#6-installing-the-app-in-your-whop)
7. [Deploying to Production](#7-deploying-to-production)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Prerequisites

Before you begin, you'll need to install some software on your computer.

### Step 1: Install Node.js

Node.js is a JavaScript runtime that allows you to run JavaScript code on your computer.

1. Go to [https://nodejs.org](https://nodejs.org)
2. Download the **LTS (Long Term Support)** version (the big green button on the left)
3. Run the installer and follow the prompts (just click "Next" through everything)
4. To verify it installed correctly:
   - **On Mac**: Open Terminal (search for "Terminal" in Spotlight)
   - **On Windows**: Open Command Prompt (search for "cmd" in the Start menu)
   - Type `node --version` and press Enter
   - You should see a version number like `v20.x.x`

### Step 2: Install pnpm

pnpm is a package manager that helps you install project dependencies.

1. Open your Terminal (Mac) or Command Prompt (Windows)
2. Run the following command:
   ```bash
   npm install -g pnpm
   ```
3. To verify it installed correctly, type:
   ```bash
   pnpm --version
   ```
   You should see a version number.

### Step 3: Install Git (Optional but Recommended)

Git helps you manage code versions and is needed for deployment.

1. Go to [https://git-scm.com/downloads](https://git-scm.com/downloads)
2. Download and install for your operating system
3. Follow the installer prompts (default settings are fine)

---

## 2. Setting Up Whop

### Step 1: Create a Whop App

1. Go to your Whop business dashboard: `https://whop.com/dashboard/biz_XXXXX/developer/`
   - Replace `biz_XXXXX` with your actual business ID
   - To find this: Go to your Whop dashboard, then scroll down to **Developer** in the left sidebar
2. Click **Create App**
3. Name your app **Raids** (or whatever you prefer)

### Step 2: Get Your API Keys

After creating your app, you'll see the app dashboard.

1. Look for the section that says **"Set up your local environment"**
2. You'll find two important values here:
   - `WHOP_API_KEY` - Your API key (starts with `apik_`)
   - `NEXT_PUBLIC_WHOP_APP_ID` - Your app ID (starts with `app_`)
3. Copy these values - you'll need them in the next section

### Step 3: Configure App Settings

1. In your app dashboard, find **Dashboard path** setting
2. Set it to: `/dashboard/[companyId]` (no quotation marks)
3. Set **App type** to: `consumer facing app`

### Step 4: Set Up Permissions

1. Click on the **Permissions** tab in your app dashboard
2. Select the following permissions:
   - `company:basic:read`
   - `member:email:read`
   - `member:basic:read`
   - `company:balance:read`
   - `payout:account:read`
   - `payout:transfer:read`
   - `payout:transfer_funds`
3. For the reason field, you can use:
   > "This is important in order to payout users that win rewards in the Raid campaign"

### Step 5: Copy the Install Link (Do This Later)

1. On the top right of your app dashboard, next to where it says **"Publish App"**
2. Click the **three dots** (...)
3. Click **"Copy Install Link"**
4. **IMPORTANT**: Save this link but don't open it yet! Only install the app after completing all the setup steps below.

---

## 3. Setting Up MongoDB

MongoDB is the database that stores all your raid/giveaway data, entries, participants, etc. We'll use MongoDB Atlas, which is a free cloud-hosted database.

### Step 1: Create a MongoDB Atlas Account

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click **"Try Free"** or **"Start Free"**
3. Sign up with your email or Google account
4. Complete the registration process

### Step 2: Create a New Cluster

1. After signing in, you'll be prompted to create a cluster (a cluster is where your database lives)
2. Choose **"M0 Sandbox"** (FREE tier) - this is perfect for getting started
3. Select a cloud provider (any works, but **AWS** is common)
4. Choose a region close to you for better performance
5. Click **"Create Cluster"**
6. Wait a few minutes for the cluster to be created (you'll see a progress indicator)

### Step 3: Set Up Database Access (Create a User)

1. In the left sidebar, click **"Database Access"** (under Security)
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Enter a username (e.g., `raidsapp`)
5. Click **"Autogenerate Secure Password"** and **copy this password somewhere safe!**
   - You'll need this password later - save it in a note or password manager
6. Under "Database User Privileges", select **"Read and write to any database"**
7. Click **"Add User"**

### Step 4: Set Up Network Access (Allow Connections)

1. In the left sidebar, click **"Network Access"** (under Security)
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (this adds `0.0.0.0/0`)
   - This is fine for development. For production, you can restrict to specific IPs later
4. Click **"Confirm"**

### Step 5: Get Your Connection String

1. In the left sidebar, click **"Database"** (under Deployment)
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"** (or "Drivers")
4. Make sure **Driver** is set to "Node.js" and **Version** is the latest
5. Copy the connection string - it looks like this:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. **Replace the placeholders:**
   - Replace `<username>` with your database username (e.g., `raidsapp`)
   - Replace `<password>` with the password you saved in Step 3
   - Add your database name before the `?` - for example: `mongodb+srv://raidsapp:yourpassword@cluster0.xxxxx.mongodb.net/raids?retryWrites=true&w=majority`

Your final connection string should look something like:
```
mongodb+srv://raidsapp:MySecurePassword123@cluster0.abc123.mongodb.net/raids?retryWrites=true&w=majority
```

**Save this connection string - you'll add it to your environment variables in the next section!**

---

## 4. Setting Up Environment Variables

Environment variables are configuration settings that tell the app how to connect to various services.

### Step 1: Open the Project Folder

1. Download or clone this project to your computer
2. Navigate to the project folder

### Step 2: Create Your Environment File

1. In the project folder, find the file named `.env`
2. Create a copy of this file and name it `.env.local`
   - **On Mac**: In Terminal, navigate to the project folder and run:
     ```bash
     cp .env .env.local
     ```
   - **On Windows**: Right-click the `.env` file, click Copy, then Paste, and rename to `.env.local`

### Step 3: Edit Environment Variables

Open `.env.local` in any text editor (Notepad, VS Code, TextEdit, etc.) and update these values:

```env
# ===================
# WHOP CONFIGURATION
# ===================
# Replace with your actual values from the Whop dashboard
WHOP_API_KEY="apik_YOUR_ACTUAL_API_KEY_HERE"
NEXT_PUBLIC_WHOP_APP_ID="app_YOUR_ACTUAL_APP_ID_HERE"
NEXT_PUBLIC_WHOP_AGENT_USER_ID="user_YOUR_AGENT_USER_ID_HERE"
NEXT_PUBLIC_WHOP_COMPANY_ID="biz_YOUR_COMPANY_ID_HERE"

# For webhook (you'll get this after creating a webhook in app settings)
WHOP_WEBHOOK_SECRET="your_webhook_secret_here"

# ===================
# DATABASE (MongoDB)
# ===================
# Paste your MongoDB connection string from Section 3
MONGODB_URI="mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/raids?retryWrites=true&w=majority"

# ===================
# DEVELOPMENT OPTIONS
# ===================
# Set to TRUE only for testing without Whop access checks
SKIP_ACCESS_CHECK=FALSE
NEXT_PUBLIC_FORCE_SHOW_ONBOARDING=FALSE
```

**Where to find these values:**

| Variable | Where to Find It |
|----------|------------------|
| `WHOP_API_KEY` | Whop app dashboard → "Set up your local environment" section |
| `NEXT_PUBLIC_WHOP_APP_ID` | Whop app dashboard → "Set up your local environment" section |
| `NEXT_PUBLIC_WHOP_AGENT_USER_ID` | Whop app dashboard → App settings |
| `NEXT_PUBLIC_WHOP_COMPANY_ID` | Your Whop dashboard URL (the `biz_xxxxx` part) |
| `MONGODB_URI` | MongoDB Atlas → Connect → Connection string (see Section 3) |

---

## 5. Running the Project

### Step 1: Open Terminal/Command Prompt

1. **On Mac**: Open Terminal
2. **On Windows**: Open Command Prompt or PowerShell

### Step 2: Navigate to the Project Folder

Use the `cd` command to navigate to where you saved the project:

```bash
cd /path/to/whop-lemos-template-2
```

For example, if it's on your Desktop:
- **Mac**: `cd ~/Desktop/whop-lemos-template-2`
- **Windows**: `cd C:\Users\YourName\Desktop\whop-lemos-template-2`

### Step 3: Install Dependencies

Run this command to install all required packages:

```bash
pnpm install
```

This may take a few minutes. Wait until it completes.

### Step 4: Start the Development Server

Run this command:

```bash
pnpm dev
```

You should see output indicating the server is running, typically on `http://localhost:3000`

---

## 6. Installing the App in Your Whop

**Only do this after completing all the steps above!**

### Step 1: Open the Install Link

1. Open the install link you copied earlier (from Step 5 in "Setting Up Whop")
2. Follow the prompts to install the app into your Whop

### Step 2: Enable Developer Mode

1. Go to your Whop where you installed the app
2. Open the app (click on it)
3. Look for a **gear/settings icon** in the top right corner (it may be translucent/semi-transparent)
4. Click on it to open Dev Mode settings
5. Set **Environment** to **Localhost**
6. The default port `3000` should work

Now your local development server should be connected to your Whop app!

---

## 7. Deploying to Production

When you're ready to make your app live for real users:

### Step 1: Push to GitHub

1. Create a GitHub account at [https://github.com](https://github.com) if you don't have one
2. Create a new repository
3. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

### Step 2: Deploy on Vercel

1. Go to [https://vercel.com](https://vercel.com) and sign up (you can use your GitHub account)
2. Click **"New Project"**
3. Import your GitHub repository
4. **Important**: Add your environment variables:
   - Click on **"Environment Variables"** section
   - Add all the variables from your `.env.local` file
5. Click **Deploy**

### Step 3: Update Whop Settings

1. Once deployed, Vercel will give you a URL (like `https://your-app.vercel.app`)
2. Go back to your Whop app dashboard
3. Update the **Base URL** to your new Vercel URL
4. Update any webhook callback URLs if needed

---

## 8. Troubleshooting

### "App not loading properly"

Make sure the **"App path"** is set correctly in your Whop developer dashboard. The placeholder text doesn't count - you must explicitly enter the path.

### "Cannot find module" or dependency errors

Try deleting the `node_modules` folder and reinstalling:

```bash
rm -rf node_modules
pnpm install
```

### "Environment variable not found" errors

Make sure:
1. You created a `.env.local` file (not just `.env`)
2. All required variables have values
3. Restart the development server after making changes

### "pnpm: command not found"

Make sure you installed pnpm globally:
```bash
npm install -g pnpm
```

### Port already in use

If port 3000 is already being used, you can run on a different port:
```bash
pnpm dev -- -p 3001
```

### MongoDB connection errors

**"MongoServerSelectionError" or "connection refused":**
1. Check that your connection string in `.env.local` is correct
2. Make sure you replaced `<username>` and `<password>` with your actual credentials
3. Verify your IP is whitelisted in MongoDB Atlas:
   - Go to MongoDB Atlas → Network Access → Add IP Address → Allow Access from Anywhere

**"Authentication failed":**
1. Double-check your database username and password
2. Make sure there are no special characters in your password that need URL encoding
   - If your password has special characters like `@`, `#`, `$`, etc., you may need to URL encode them
   - Or just create a new password with only letters and numbers

**"Database not found":**
1. Make sure you added the database name to your connection string
2. The database will be created automatically when you first save data

---

## Need More Help?

- **Whop Documentation**: [https://dev.whop.com](https://dev.whop.com)
- **Whop Full Docs**: [https://docs.whop.com/llms.txt](https://docs.whop.com/llms.txt)
- **MongoDB Atlas Documentation**: [https://www.mongodb.com/docs/atlas/](https://www.mongodb.com/docs/atlas/)

---

## Quick Reference Commands

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Check for code errors
pnpm lint
```
