# Spotify UI Clone (Deezer API)

A Spotify-inspired web application built with **HTML, CSS, JavaScript**, and a lightweight **Node.js proxy server** to fetch real music data from the Deezer API while avoiding CORS issues.

---

## Features

### 🎧 Library & Playlists
- Liked Songs playlist
- Custom playlists (create, edit, delete)
- Playlist cover images
- Collapsible library sidebar

### 🎶 Songs & Interaction
- Song cards with hover play indicators
- Like / unlike songs
- Add songs to playlists
- Context menus, dropdowns & SubDropdowns
- Toast notifications

### 🔍 Search (Live Data)
- Search songs using the **Deezer API**
- Top result section
- Songs list
- Artists and albums sections
- Graceful "No results found" UI

### ▶️ Music Player
- Sticky footer player
- Play / pause
- Progress bar with seek
- Volume & mute controls
- Loop toggle
- Add-to-playlist from player

### 🎨 UI & UX
- Spotify-style dark theme
- Smooth transitions & animations
- Responsive layout
- Custom scrollbars
- Modal dialogs for playlist actions

---

## Tech Stack

### Frontend
- HTML
- CSS
- Vanilla JavaScript

### Backend (Proxy Server)
- Node.js
- Express
- Axios
- CORS

---

## Why a Backend Server?

The Deezer API does not allow direct requests from the browser due to **CORS restrictions**.

To solve this, a small **Express proxy server** is used to:
- Forward API requests
- Return clean JSON responses to the frontend
- Avoid browser CORS errors

---

## API Endpoints

- `/search?q=QUERY` → Search songs
- `/artist/:id` → Fetch artist details

Powered by the **Deezer Public API**.

---

## How to Run

### 1️⃣ Install dependencies
```bash
npm install express axios cors