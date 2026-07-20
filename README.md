# BetterTogether Backend

## About

BetterTogether is a location-aware community platform that helps residents report civic issues, share local updates, connect with neighbors, schedule community meetings, and reach relevant regional authorities.

This repository contains the Express and MongoDB backend API for the BetterTogether web application.

## Features

- User registration, login, JWT sessions, and profile management
- Saved user GPS location for nearby content and reports
- Community issue reporting with location, media, endorsements, and resolution status
- Community feed with posts, images/videos, likes, shares, and comments
- Connection requests between residents
- Community meetings, invitations, and RSVP responses
- Region- and designation-based authority directory
- MongoDB-backed demo data seeding

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Set your MongoDB connection string in `.env`:

```env
MONGODB_URI=your-mongodb-connection-string
CLIENT_URL=http://localhost:3000
```

### 3. Start the API

```bash
npm run dev
```

The API runs on `http://localhost:5000` by default.

### 4. Seed showcase data (optional)

```bash
npm run seed
```

### Useful commands

```bash
npm run dev     # Development server
npm start       # Production server
npm run check   # Syntax checks
npm run seed    # Add/refresh demo data
```
