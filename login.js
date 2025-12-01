const API_BASE_URL = 'http://localhost:3001/api';

// Check if user is already logged in
fetch(`${API_BASE_URL}/auth/me`, {
	credentials: 'include'
})
	.then(res => {
		if (res.ok) {
			// Already logged in, redirect to game
			window.location.href = 'index.html';
		}
	})
	.catch(() => {
		// Not logged in, show login page
	});

// Form switching
document.getElementById('show-register')?.addEventListener('click', (e) => {
	e.preventDefault();
	document.getElementById('login-form').classList.remove('active');
	document.getElementById('register-form').classList.add('active');
	clearErrors();
});

document.getElementById('show-login')?.addEventListener('click', (e) => {
	e.preventDefault();
	document.getElementById('register-form').classList.remove('active');
	document.getElementById('login-form').classList.add('active');
	clearErrors();
});

function clearErrors() {
	document.getElementById('login-error').textContent = '';
	document.getElementById('register-error').textContent = '';
}

// Login form
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
	e.preventDefault();
	clearErrors();
	
	const form = e.target;
	const button = form.querySelector('button[type="submit"]');
	const errorDiv = document.getElementById('login-error');
	
	const username = document.getElementById('login-username').value.trim();
	const password = document.getElementById('login-password').value;
	
	if (!username || !password) {
		errorDiv.textContent = 'Please fill in all fields';
		return;
	}
	
	button.disabled = true;
	button.textContent = 'Logging in...';
	
	try {
		const response = await fetch(`${API_BASE_URL}/auth/login`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			credentials: 'include', // Include cookies for session
			body: JSON.stringify({ username, password }),
		});
		
		const data = await response.json();
		
		if (response.ok) {
			// Success - redirect to game
			window.location.href = 'index.html';
		} else {
			errorDiv.textContent = data.error || 'Login failed';
			button.disabled = false;
			button.textContent = 'Login';
		}
	} catch (error) {
		console.error('Login error:', error);
		errorDiv.textContent = 'Unable to connect to server. Please try again.';
		button.disabled = false;
		button.textContent = 'Login';
	}
});

// Register form
document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
	e.preventDefault();
	clearErrors();
	
	const form = e.target;
	const button = form.querySelector('button[type="submit"]');
	const errorDiv = document.getElementById('register-error');
	
	const username = document.getElementById('register-username').value.trim();
	const password = document.getElementById('register-password').value;
	const confirmPassword = document.getElementById('register-confirm').value;
	
	if (!username || !password || !confirmPassword) {
		errorDiv.textContent = 'Please fill in all fields';
		return;
	}
	
	if (username.length < 3) {
		errorDiv.textContent = 'Username must be at least 3 characters';
		return;
	}
	
	if (password.length < 6) {
		errorDiv.textContent = 'Password must be at least 6 characters';
		return;
	}
	
	if (password !== confirmPassword) {
		errorDiv.textContent = 'Passwords do not match';
		return;
	}
	
	button.disabled = true;
	button.textContent = 'Registering...';
	
	try {
		const response = await fetch(`${API_BASE_URL}/auth/register`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			credentials: 'include',
			body: JSON.stringify({ username, password }),
		});
		
		const data = await response.json();
		
		if (response.ok) {
			// Success - auto login and redirect
			errorDiv.textContent = 'Registration successful! Logging in...';
			setTimeout(() => {
				window.location.href = 'index.html';
			}, 1000);
		} else {
			errorDiv.textContent = data.error || 'Registration failed';
			button.disabled = false;
			button.textContent = 'Register';
		}
	} catch (error) {
		console.error('Registration error:', error);
		errorDiv.textContent = 'Unable to connect to server. Please try again.';
		button.disabled = false;
		button.textContent = 'Register';
	}
});

