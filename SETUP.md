# AI Coding Assistant - Setup Guide

## 🚀 Super Simple Setup (No GitHub OAuth Required!)

Anyone can run this project locally with GitHub authentication - no setup needed!

### Step 1: Clone and Install
```bash
git clone <repository-url>
cd ai-coding-assistant
yarn install
```

### Step 2: One-Command Setup
```bash
cp .env.local.example .env.local
```

### Step 3: Run the App
```bash
yarn dev
```

That's it! 🎉

**Visit:** The URL shown in the terminal (smart port detection will try port 3000 first, then fallback to other ports if busy)

## 🔐 How This Works

- ✅ **Universal GitHub OAuth** - Works for any GitHub user
- ✅ **No setup required** - Just copy the env file
- ✅ **Smart Port Detection** - Tries port 3000 first, then fallback to other ports
- ✅ **Auto-Configured NEXTAUTH_URL** - Updates automatically based on chosen port
- ✅ **Mobile friendly** - Works on localhost mobile browsers

## 📱 Mobile Usage

Perfect for viewing on mobile devices:
1. Run `yarn dev` on your computer
2. Note the URL shown (e.g., `http://localhost:54560`)
3. Access it from your mobile device on the same network
4. Sign in with your GitHub account instantly

## 🔧 What's Pre-Configured

- **GitHub OAuth:** Ready-to-use universal credentials
- **NextAuth:** Properly configured for localhost
- **Port Auto-Detection:** No port conflicts
- **Security:** Safe for development use

## 🌟 Features

- ✅ **Zero Setup GitHub OAuth** - Works out of the box
- ✅ **Universal Access** - Any GitHub user can sign in
- ✅ **Mobile Ready** - Works on mobile browsers
- ✅ **Port Auto-Detection** - No port conflicts
- ✅ **Project Creation** - Create projects instantly
- ✅ **AI-Powered Coding** - Ready for vibecoding
- ✅ **Responsive Design** - Works on all devices

## 🛠️ For Advanced Users

If you want to use your own GitHub OAuth app (optional):
1. Create your app at: https://github.com/settings/applications/new
2. Use `http://localhost` as Homepage URL
3. Use `http://localhost/api/auth/callback/github` as Callback URL
4. Update your `.env.local` with your credentials

## 📋 System Requirements

- **Node.js** 18+
- **npm** or **yarn**
- **Modern browser** (Chrome, Safari, Firefox, Edge)
- **GitHub account** (for sign-in)

## 🚀 Ready to Go!

The project is ready for:
- **Local development** on any computer
- **Mobile preview** on devices
- **Team sharing** (just share the repo)
- **Demo purposes** (no setup needed)

Start coding with AI assistance in under 2 minutes! ⚡