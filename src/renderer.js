// renderer.js
const { ipcRenderer } = require('electron');

// Handle the login form submission
document.getElementById('loginForm').addEventListener('submit', function (event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Send authentication request to the main process
    ipcRenderer.send('authenticateUser', { user_name: username, user_password: password });
});

// Handle authentication result
ipcRenderer.on('authenticationResult', function (event, result) {
    if (result === true) {
        // Redirect to the main application or perform necessary actions for successful login
        console.log('Authentication successful');
    } else if (result === false) {
        // Display an error message or perform necessary actions for failed login
        console.log('Authentication failed');
    } else {
        // Handle other cases (e.g., error during authentication)
        console.log(result);
    }
});

// Trigger the 'mainWindowLoaded' event when the renderer process is loaded
window.addEventListener('DOMContentLoaded', () => {
    ipcRenderer.send('mainWindowLoaded');
});
