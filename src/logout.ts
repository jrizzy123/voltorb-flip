import { logout } from './api.js';

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
	const logoutBtn = document.getElementById('logout-btn');
	const logoutImg = document.getElementById('logout-img') as HTMLImageElement;
	
	if (!logoutBtn || !logoutImg) {
		console.error('Logout button elements not found');
		return;
	}
	
	// Add hover effect
	logoutBtn.addEventListener('mouseenter', () => {
		logoutImg.src = 'src/assets/blue/quit_hover.png';
	});
	
	logoutBtn.addEventListener('mouseleave', () => {
		logoutImg.src = 'src/assets/blue/quit.png';
	});
	
	logoutBtn.addEventListener('mousedown', () => {
		logoutImg.src = 'src/assets/blue/quit_press.png';
	});
	
	logoutBtn.addEventListener('mouseup', () => {
		logoutImg.src = 'src/assets/blue/quit_hover.png';
	});
	
	// Handle logout
	logoutBtn.addEventListener('click', async () => {
		await logout();
	});
});

