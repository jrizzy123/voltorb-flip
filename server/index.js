import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcrypt';
import session from 'express-session';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001; // Different port from Vite dev server
const DATA_FILE = path.join(__dirname, 'data', 'coins.json');
const USERS_FILE = path.join(__dirname, 'data', 'users.json');

// Middleware
app.use(cors({
	origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173', 'http://127.0.0.1:3000'], // Vite dev server and common ports
	credentials: true // Allow cookies
}));
app.use(express.json()); // Parse JSON request bodies

// Session middleware
app.use(session({
	secret: 'voltorb-flip-secret-key-change-in-production',
	resave: false,
	saveUninitialized: false,
	cookie: {
		secure: false, // Set to true in production with HTTPS
		httpOnly: true,
		maxAge: 24 * 60 * 60 * 1000 // 24 hours
	}
}));

// Ensure data directory exists
const dataDir = path.dirname(DATA_FILE);
if (!fs.existsSync(dataDir)) {
	fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize data files if they don't exist
if (!fs.existsSync(DATA_FILE)) {
	fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2)); // User-specific coins
}

if (!fs.existsSync(USERS_FILE)) {
	fs.writeFileSync(USERS_FILE, JSON.stringify({}, null, 2));
}

// Helper function to read coins data
function readCoinsData() {
	try {
		const data = fs.readFileSync(DATA_FILE, 'utf8');
		return JSON.parse(data);
	} catch (error) {
		console.error('Error reading coins data:', error);
		return { totalCoins: 0 };
	}
}

// Helper function to write coins data
function writeCoinsData(data) {
	try {
		fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
		return true;
	} catch (error) {
		console.error('Error writing coins data:', error);
		return false;
	}
}

// Helper function to read users data
function readUsersData() {
	try {
		const data = fs.readFileSync(USERS_FILE, 'utf8');
		return JSON.parse(data);
	} catch (error) {
		console.error('Error reading users data:', error);
		return {};
	}
}

// Helper function to write users data
function writeUsersData(data) {
	try {
		fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
		return true;
	} catch (error) {
		console.error('Error writing users data:', error);
		return false;
	}
}

// Authentication middleware
function requireAuth(req, res, next) {
	if (req.session && req.session.userId) {
		return next();
	}
	return res.status(401).json({ error: 'Authentication required' });
}

// API Routes

// Authentication Routes
// POST /api/auth/register - Register a new user
app.post('/api/auth/register', async (req, res) => {
	const { username, password } = req.body;
	
	if (!username || !password) {
		return res.status(400).json({ error: 'Username and password are required' });
	}
	
	if (username.length < 3 || username.length > 20) {
		return res.status(400).json({ error: 'Username must be between 3 and 20 characters' });
	}
	
	if (password.length < 6) {
		return res.status(400).json({ error: 'Password must be at least 6 characters' });
	}
	
	const users = readUsersData();
	
	if (users[username]) {
		return res.status(400).json({ error: 'Username already exists' });
	}
	
	// Hash password
	const hashedPassword = await bcrypt.hash(password, 10);
	
	// Create user
	users[username] = {
		password: hashedPassword,
		createdAt: new Date().toISOString()
	};
	
	// Initialize coins for user
	const coinsData = readCoinsData();
	coinsData[username] = 0;
	
	if (writeUsersData(users) && writeCoinsData(coinsData)) {
		// Auto-login after registration
		req.session.userId = username;
		res.json({ success: true, message: 'User registered successfully' });
	} else {
		res.status(500).json({ error: 'Failed to create user' });
	}
});

// POST /api/auth/login - Login user
app.post('/api/auth/login', async (req, res) => {
	const { username, password } = req.body;
	
	if (!username || !password) {
		return res.status(400).json({ error: 'Username and password are required' });
	}
	
	const users = readUsersData();
	const user = users[username];
	
	if (!user) {
		return res.status(401).json({ error: 'Invalid username or password' });
	}
	
	const isValidPassword = await bcrypt.compare(password, user.password);
	
	if (!isValidPassword) {
		return res.status(401).json({ error: 'Invalid username or password' });
	}
	
	req.session.userId = username;
	res.json({ success: true, message: 'Login successful' });
});

// POST /api/auth/logout - Logout user
app.post('/api/auth/logout', (req, res) => {
	req.session.destroy((err) => {
		if (err) {
			return res.status(500).json({ error: 'Failed to logout' });
		}
		res.json({ success: true, message: 'Logout successful' });
	});
});

// GET /api/auth/me - Get current user
app.get('/api/auth/me', (req, res) => {
	if (req.session && req.session.userId) {
		res.json({ username: req.session.userId });
	} else {
		res.status(401).json({ error: 'Not authenticated' });
	}
});

// Coins Routes (require authentication)
// GET /api/coins - Get current user's total coins
app.get('/api/coins', requireAuth, (req, res) => {
	const coinsData = readCoinsData();
	const userId = req.session.userId;
	const totalCoins = coinsData[userId] || 0;
	res.json({ totalCoins });
});

// POST /api/coins - Update current user's total coins
app.post('/api/coins', requireAuth, (req, res) => {
	const { totalCoins } = req.body;
	const userId = req.session.userId;
	
	if (typeof totalCoins !== 'number' || totalCoins < 0) {
		return res.status(400).json({ error: 'Invalid totalCoins value' });
	}
	
	const coinsData = readCoinsData();
	coinsData[userId] = totalCoins;
	
	if (writeCoinsData(coinsData)) {
		res.json({ success: true, totalCoins: coinsData[userId] });
	} else {
		res.status(500).json({ error: 'Failed to save coins data' });
	}
});

// PUT /api/coins/add - Add coins to current user's total
app.put('/api/coins/add', requireAuth, (req, res) => {
	const { coins } = req.body;
	const userId = req.session.userId;
	
	if (typeof coins !== 'number' || coins < 0) {
		return res.status(400).json({ error: 'Invalid coins value' });
	}
	
	const coinsData = readCoinsData();
	coinsData[userId] = (coinsData[userId] || 0) + coins;
	
	if (writeCoinsData(coinsData)) {
		res.json({ success: true, totalCoins: coinsData[userId] });
	} else {
		res.status(500).json({ error: 'Failed to save coins data' });
	}
});

// Health check endpoint
app.get('/api/health', (req, res) => {
	res.json({ status: 'ok', message: 'Backend server is running' });
});

// Start server
app.listen(PORT, () => {
	console.log(`🚀 Backend server running on http://localhost:${PORT}`);
	console.log(`📊 Coins data stored in: ${DATA_FILE}`);
});

