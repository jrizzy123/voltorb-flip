# Voltorb Flip

A faithful recreation of the VOLTORB Flip mini-game from Pokémon HeartGold and SoulSilver, built with TypeScript, Canvas API, and Express.

## 🎮 About

Voltorb Flip is a puzzle game where players flip tiles on a 5x5 grid to reveal numbers (1, 2, or 3) or Voltorb (which ends the game). The goal is to find all tiles with multipliers (2x and 3x) while avoiding Voltorb tiles. Each row and column shows hints: the sum of all numbers and the count of Voltorb tiles.

## ✨ Features

- **Authentic Gameplay**: Faithful recreation of the original VOLTORB Flip mechanics
- **User Authentication**: Login and registration system with secure password hashing
- **Progress Tracking**: Save and track your coin earnings across sessions
- **Multiple Levels**: Progress through 8 difficulty levels
- **Memo System**: Mark tiles with notes to help solve puzzles
- **Original Assets**: Pixel-perfect recreation with original game sprites
- **Background Music**: Includes the original game music with volume control

## 🛠️ Tech Stack

- **Frontend**: TypeScript, HTML5 Canvas API, Vite
- **Backend**: Node.js, Express
- **Authentication**: Express Sessions, bcrypt
- **Build Tool**: Vite

## 📋 Prerequisites

- Node.js (v18 or higher recommended)
- npm or pnpm (project uses pnpm)

## 🚀 Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd voltorb-flip
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
```

## 🎯 Running the Application

### Development Mode

Run both frontend and backend servers simultaneously:
```bash
npm run dev:all
```

Or run them separately:

**Frontend only** (Vite dev server on port 5173):
```bash
npm run dev
```

**Backend only** (Express server on port 3001):
```bash
npm run dev:backend
```

### Production Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## 📁 Project Structure

```
voltorb-flip/
├── src/                    # Frontend source code
│   ├── assets/            # Game sprites and images
│   ├── api.ts             # API client functions
│   ├── index.ts           # Main game logic
│   ├── logout.ts          # Logout functionality
│   └── types.d.ts         # TypeScript type definitions
├── server/                 # Backend server
│   ├── data/              # JSON data files (users, coins)
│   └── index.js           # Express server and API routes
├── index.html             # Main game page
├── login.html             # Login/registration page
├── package.json            # Project dependencies and scripts
├── tsconfig.json          # TypeScript configuration
└── vite.config.js         # Vite configuration
```

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  - Body: `{ username: string, password: string }`
  
- `POST /api/auth/login` - Login user
  - Body: `{ username: string, password: string }`
  
- `POST /api/auth/logout` - Logout current user
  
- `GET /api/auth/me` - Get current authenticated user

### Coins

- `GET /api/coins` - Get current user's total coins (requires authentication)
  
- `POST /api/coins` - Update user's total coins (requires authentication)
  - Body: `{ totalCoins: number }`
  
- `PUT /api/coins/add` - Add coins to user's total (requires authentication)
  - Body: `{ coins: number }`

### Health Check

- `GET /api/health` - Check if backend server is running

## 🎮 How to Play

1. **Start**: Register or login to begin playing
2. **Objective**: Flip tiles to reveal multipliers (2x and 3x) while avoiding Voltorb
3. **Hints**: Each row and column shows:
   - Sum of all number tiles
   - Count of Voltorb tiles
4. **Memo System**: Right-click tiles to mark them with notes (0, 1, 2, 3, or safe)
5. **Levels**: Complete boards to advance through 8 difficulty levels
6. **Coins**: Earn coins based on multipliers found and level completed

## 🔒 Security Notes

- Passwords are hashed using bcrypt
- Sessions are used for authentication
- **Important**: Change the session secret in `server/index.js` before deploying to production
- Enable HTTPS and set `secure: true` in session cookies for production

## 📝 License

GPL-3.0-or-later

## 👤 Author

Samual Norman

## 🙏 Acknowledgments

- Frontend code based on the work by [Samual Norman](https://github.com/samualtnorman) - [voltorb-flip](https://github.com/samualtnorman/voltorb-flip)
- Original VOLTORB Flip game from Pokémon HeartGold and SoulSilver
- All game assets are property of Nintendo/Game Freak

