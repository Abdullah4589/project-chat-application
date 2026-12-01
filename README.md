# PulseChat — Realtime Chat Application

A modern real-time chat application built with **React 18 + Vite** on the frontend and **Node.js + Express + Socket.IO v4** on the backend.

## Features

- **Live Rooms & Room Switcher**: Join preset or active rooms with live online user counts, or create custom rooms on the fly.
- **Typing Indicators**: See who is actively typing in your current room.
- **Message Reactions & Emoji Picker**: React to messages with quick emoji reactions and insert emojis from the composer picker.
- **Room History & Grouping**: Recent room messages are preserved in memory, with grouped bubbles, user color avatars, and timestamps.
- **In-Chat Options**:
  - Dark & Light theme toggle (persisted in `localStorage`)
  - Sound notification toggle (Web Audio chime)
  - Live message search filter
  - One-click room invite link copy
  - Responsive mobile sidebar drawer

## Running Locally

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
Runs on `http://localhost:5000` by default (configurable via `PORT` and `CLIENT_ORIGIN`).

### 2. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
Runs on `http://localhost:3000` by default. Set `VITE_API_URL` to point to a different backend URL.

### 3. Run Server Tests
```bash
cd server
npm test
```
