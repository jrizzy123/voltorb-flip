// API utility for communicating with the backend server
const API_BASE_URL = 'http://localhost:3001/api';

export interface CoinsResponse {
	totalCoins: number;
}

export interface UpdateCoinsResponse {
	success: boolean;
	totalCoins: number;
}

/**
 * Get the current total coins from the backend
 */
export async function getTotalCoins(): Promise<number> {
	try {
		const response = await fetch(`${API_BASE_URL}/coins`, {
			credentials: 'include' // Include session cookies
		});
		if (!response.ok) {
			if (response.status === 401) {
				// Not authenticated, redirect to login
				window.location.href = 'login.html';
				return 0;
			}
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		const data: CoinsResponse = await response.json();
		return data.totalCoins;
	} catch (error) {
		console.error('Error fetching total coins:', error);
		// Return 0 if backend is unavailable
		return 0;
	}
}

/**
 * Update the total coins on the backend
 */
export async function updateTotalCoins(totalCoins: number): Promise<boolean> {
	try {
		const response = await fetch(`${API_BASE_URL}/coins`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			credentials: 'include', // Include session cookies
			body: JSON.stringify({ totalCoins }),
		});
		
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		
		const data: UpdateCoinsResponse = await response.json();
		return data.success;
	} catch (error) {
		console.error('Error updating total coins:', error);
		return false;
	}
}

/**
 * Add coins to the total on the backend
 */
export async function addCoins(coins: number): Promise<number | null> {
	try {
		const response = await fetch(`${API_BASE_URL}/coins/add`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
			},
			credentials: 'include', // Include session cookies
			body: JSON.stringify({ coins }),
		});
		
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		
		const data: UpdateCoinsResponse = await response.json();
		return data.totalCoins;
	} catch (error) {
		console.error('Error adding coins:', error);
		return null;
	}
}

/**
 * Check if the backend server is available
 */
export async function checkBackendHealth(): Promise<boolean> {
	try {
		const response = await fetch(`${API_BASE_URL}/health`);
		return response.ok;
	} catch (error) {
		return false;
	}
}

/**
 * Logout the current user
 */
export async function logout(): Promise<boolean> {
	try {
		const response = await fetch(`${API_BASE_URL}/auth/logout`, {
			method: 'POST',
			credentials: 'include' // Include session cookies
		});
		
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		
		// Redirect to login page after successful logout
		window.location.href = 'login.html';
		return true;
	} catch (error) {
		console.error('Error logging out:', error);
		// Still redirect to login page even if API call fails
		window.location.href = 'login.html';
		return false;
	}
}

