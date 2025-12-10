# 🚀 Quick Start Guide

## Prerequisites
- Node.js 20.12+ (or use Node 20.19+ for latest Prisma)
- npm or yarn

## Setup Steps

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Setup Database
```bash
# Generate Prisma Client
npm run db:generate

# Create database and tables
npm run db:push

# Seed sample data (4 teams, 15 players)
npm run db:seed
```

### 3. Start Development Server
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Testing the System

### Step 1: Open Admin Panel
1. Navigate to `http://localhost:3000/admin`
2. You should see a list of 15 players (Messi, Ronaldo, Mbappé, etc.)
3. All players should show status "UNSOLD"

### Step 2: Start an Auction
1. Click "Start Auction" on any player (e.g., "Lionel Messi")
2. The player status should change to "IN_AUCTION"
3. A timer should start at 30 seconds

### Step 3: Open Team Dashboard
1. Open a new tab/window: `http://localhost:3000/team`
2. You should see:
   - Team budget (100.0)
   - Current auction player (if active)
   - Bid input field

### Step 4: Place a Bid
1. Enter a bid amount higher than the base price
2. Click "Place Bid"
3. The timer should reset to 15 seconds
4. Current bid should update

### Step 5: Open Live Screen
1. Open another tab: `http://localhost:3000/live`
2. You should see:
   - Large timer display
   - Current player name
   - Current bid amount
   - Recent bids

### Step 6: Test Auto-Sell
1. Wait for timer to reach 0 (or manually sell from admin)
2. Player should be marked as "SOLD"
3. Budget should be deducted from winning team
4. Player should appear in team's squad

## Troubleshooting

### Socket.IO Connection Issues
- Make sure you're using `npm run dev` (not `next dev`)
- The custom server (`server.js`) is required for Socket.IO
- Check browser console for connection errors

### Database Issues
- Delete `prisma/dev.db` and run `npm run db:push` again
- Run `npm run db:seed` to repopulate data

### Port Already in Use
- Change port in `server.js` (line 8)
- Update `NEXTAUTH_URL` in `.env` if changed

## Next Steps

1. **Customize Teams**: Edit `prisma/seed.ts` to add your teams
2. **Add More Players**: Use the admin panel or edit seed file
3. **Configure Budget**: Change default budget in seed file
4. **Deploy**: Follow deployment instructions in README.md

## Features to Test

- ✅ Real-time bid updates across all screens
- ✅ Timer countdown with auto-reset on new bid
- ✅ Auto-sell when timer hits 0
- ✅ Budget validation (can't bid more than remaining budget)
- ✅ Bid validation (must be higher than current bid)
- ✅ Team squad tracking
- ✅ Player status management

Enjoy your auction! 🎉

