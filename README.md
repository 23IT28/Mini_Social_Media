# Twitt (Micro‑Blog)

A minimal Twitter-like micro-blog.

## Features
- Login, Sign up with OTP verification (displayed on screen for demo), Forgot password with OTP.
- Session-based auth with MongoDB session store.
- Profile page with your posts & follow/unfollow.
- Home feed shows posts from accounts you follow + composer.
- Suggestions of people to follow.
- Search users by handle or name.
- Notifications when someone follows you or likes your post.


## Quick Start
1. Install MongoDB and make sure it is running.
2. Create `.env` from `.env.example` and set values.
3. Install dependencies:
   ```bash
   npm install
   ```
4.Start dev server:
   ```bash
   npm run dev
   ```
5.Open http://localhost:3000
