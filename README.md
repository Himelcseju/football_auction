# ⚽ Football Player Live Auction System

A real-time web application for conducting live auctions of football players, inspired by IPL/Premier League auctions. Built with Next.js 15, Socket.IO, Prisma, and TypeScript.

## 🚀 Features

### 🔴 Live Auction System
- Real-time bidding using Socket.IO
- Live countdown timer (auto-resets to 15s on new bid)
- Highest bid tracking + bidding history
- "Sold" animation & sound effects
- Public live screen (optimized for projector/TV display)

### 🏆 Teams & Owner Panel
- Team budget & remaining purse tracking
- Squad list management
- Auto-block bids if budget < required amount
- Team statistics (max players, roles, country mix)

### 👤 Player Profiles
- Name, age, country, position
- Base price, stats, previous season data
- Player status: UNSOLD / SOLD / IN_AUCTION
- Sold team & final price tracking

### 🛠 Admin Panel
- Start / stop auction
- Select next player
- Mark UNSOLD / FORCE SOLD
- Re-auction a player
- Manage player categories

### 📊 Reports
- Sold players report
- Unsold players list
- Team-wise final squad
- Budget vs Spent summary

### 🖥 Public Live Screen
- Display current player
- Live bid updates
- Countdown timer
- Sold animation
- Best for projector/TV display

## 🏛 System Architecture

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | Next.js 15 (App Router) | Full-stack React, SEO, API routes |
| Language | TypeScript | Type-safe and modern |
| Real-time | Socket.IO | Fast updates & broadcast |
| Database (Dev) | SQLite | Simple & portable |
| Database (Prod) | PostgreSQL | Handles concurrency & transactions |
| ORM | Prisma ORM | Type-safe models, migrations |
| UI | Tailwind CSS + Custom Components | Clean, modern, fast |
| Deployment | Vercel | Perfect for Next.js |

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd faus
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Set up the database**
   ```bash
   # Generate Prisma Client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Seed sample data
   npm run db:seed
   ```

4. **Configure environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-change-in-production"
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```
   
   **Note:** This project uses a custom server (`server.js`) to enable Socket.IO real-time functionality. The server will start on `http://localhost:3000`.

6. **Open your browser**
   Navigate to `http://localhost:3000`
   
   You should see the home page with links to:
   - **Admin Panel** (`/admin`) - Manage auctions and players
   - **Team Dashboard** (`/team`) - Place bids and view squad
   - **Live Screen** (`/live`) - Public display for projector/TV

## 🎯 Usage

### Admin Panel (`/admin`)
1. View all players and their status
2. Click "Start Auction" on an UNSOLD player
3. Monitor the auction timer and bids
4. Click "Sell Now" to manually sell, or wait for auto-sell when timer hits 0

### Team Dashboard (`/team`)
1. View your team's budget and squad
2. When a player is IN_AUCTION, enter a bid amount
3. Click "Place Bid" to submit
4. Timer automatically resets to 15s on new bid

### Live Screen (`/live`)
1. Open on a large display/projector
2. Shows current player, timer, and recent bids
3. Updates in real-time via Socket.IO

## 🎨 Auction Flow

1. **Admin selects player** → Auction starts
   - Timer starts at 30 seconds
   - Player status changes to IN_AUCTION

2. **Teams place bids**
   - Bid goes to server → validated
   - If valid → broadcast to all screens
   - Timer resets to 15 seconds
   - Highest bid gets updated instantly

3. **When timer hits 0**
   - Player is SOLD automatically
   - Budget deducted from winning team
   - Player assigned to squad
   - Move to next player

## 🗄 Database Schema

```prisma
model Team {
  id              Int      @id @default(autoincrement())
  name            String   @unique
  ownerName       String
  logo            String?
  budget          Float    @default(100.0)
  remainingBudget Float    @default(100.0)
  maxPlayers      Int      @default(25)
  currentPlayers  Int      @default(0)
  players         Player[]
  bids            Bid[]
}

model Player {
  id             Int           @id @default(autoincrement())
  name           String
  age            Int
  country        String
  role           String
  basePrice      Float
  currentBid     Float         @default(0)
  status         PlayerStatus  @default(UNSOLD)
  soldToTeam     Team?         @relation(...)
  soldToTeamId   Int?
  soldPrice      Float?
  profilePic     String?
  stats          String?
  bids           Bid[]
}

model Bid {
  id         Int      @id @default(autoincrement())
  amount     Float
  team       Team     @relation(...)
  teamId     Int
  player     Player   @relation(...)
  playerId   Int
  createdAt  DateTime @default(now())
}

enum PlayerStatus {
  UNSOLD
  IN_AUCTION
  SOLD
  WITHDRAWN
}
```

## 🚀 Deployment

### Development → SQLite
Already configured. Just run `npm run dev`.

### Production → PostgreSQL (Supabase/Railway)

1. **Update `.env`**
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/dbname"
   ```

2. **Update `prisma/schema.prisma`**
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. **Run migrations**
   ```bash
   npx prisma migrate deploy
   ```

4. **Deploy to Vercel**
   ```bash
   vercel deploy
   ```

## 📝 Scripts

- `npm run dev` - Start development server with Socket.IO
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:push` - Push schema changes to database
- `npm run db:seed` - Seed sample data
- `npm run db:studio` - Open Prisma Studio
- `npm run db:generate` - Generate Prisma Client

## 🌟 Future Improvements

- [ ] RTM (Right to Match) - Previous team can match highest bid
- [ ] Accelerated Auction - Timer reduces quickly after 10 seconds
- [ ] Marquee Category - Display premium players separately
- [ ] Player Comparison - Compare stats with similar players
- [ ] Notifications - Sound + toast for new bids
- [ ] Analytics - Team spending, role balance, country diversity
- [ ] Audit Log - Entire sequence stored for disputes
- [ ] Theme System - Light/Dark mode toggle
- [ ] Multi-language Support - English + Bengali (optional)
- [ ] AI-based player price prediction
- [ ] Live commentary panel
- [ ] Mobile bidding app
- [ ] QR-based team login
- [ ] Redis pub/sub for ultra-fast updates
- [ ] Offline admin mode

## 📞 Support

For customization, improvements, or production deployment assistance, please contact the development team.

## 📄 License

This project is open source and available under the MIT License.

---

Built with ❤️ using Next.js, Socket.IO, and Prisma

