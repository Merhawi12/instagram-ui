// DOM Elements
const authContainer = document.getElementById('auth-container');
const chatContainer = document.getElementById('chat-container');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const loginUsername = document.getElementById('login-username');
const loginPassword = document.getElementById('login-password');
const loginBtn = document.getElementById('login-btn');
const loginError = document.getElementById('login-error');

const registerUsername = document.getElementById('register-username');
const registerPassword = document.getElementById('register-password');
const registerBtn = document.getElementById('register-btn');
const registerError = document.getElementById('register-error');

const showRegisterLink = document.getElementById('show-register');
const showLoginLink = document.getElementById('show-login');

const logoutBtn = document.getElementById('logout-btn');

const sendBtn = document.getElementById('sendBtn');
const messageInput = document.getElementById('messageInput');
const chatArea = document.getElementById('chat-area');
const userList = document.querySelectorAll('.user');
const chatHeader = document.querySelector('.main-header h3');

let currentUser = 'Alice'; // current chat contact, for chat switching
let loggedInUser = null;  // logged-in username

// --- AUTH Functions ---

// Show register form
showRegisterLink.addEventListener('click', (e) => {
  e.preventDefault();
  loginForm.style.display = 'none';
  registerForm.style.display = 'block';
  clearErrors();
});

// Show login form
showLoginLink.addEventListener('click', (e) => {
  e.preventDefault();
  registerForm.style.display = 'none';
  loginForm.style.display = 'block';
  clearErrors();
});

// Clear errors
function clearErrors() {
  loginError.textContent = '';
  registerError.textContent = '';
}

// Simple validation helper
function isValid(username, password) {
  return username.trim().length >= 3 && password.trim().length >= 6;
}

// Register user
registerBtn.addEventListener('click', () => {
  const username = registerUsername.value.trim();
  const password = registerPassword.value.trim();

  if (!isValid(username, password)) {
    registerError.textContent = 'Username ≥3 chars, password ≥6 chars';
    return;
  }

  const users = JSON.parse(localStorage.getItem('users')) || {};

  if (users[username]) {
    registerError.textContent = 'Username already exists';
    return;
  }

  users[username] = password;
  localStorage.setItem('users', JSON.stringify(users));

  alert('Registration successful! You can now login.');
  registerUsername.value = '';
  registerPassword.value = '';
  showLoginLink.click();
});

// Login user
loginBtn.addEventListener('click', () => {
  const username = loginUsername.value.trim();
  const password = loginPassword.value.trim();

  const users = JSON.parse(localStorage.getItem('users')) || {};

  if (!users[username] || users[username] !== password) {
    loginError.textContent = 'Invalid username or password';
    return;
  }

  loggedInUser = username;
  loginUsername.value = '';
  loginPassword.value = '';
  clearErrors();
  showChatDashboard();
});

// Logout
logoutBtn.addEventListener('click', () => {
  loggedInUser = null;
  chatContainer.style.display = 'none';
  authContainer.style.display = 'flex';
});

// Show chat dashboard and hide auth forms
function showChatDashboard() {
  authContainer.style.display = 'none';
  chatContainer.style.display = 'flex';

  // Initialize chat
  initChat();
}

// --- CHAT Functions ---

function initChat() {
  // Reset current chat user and UI
  currentUser = 'Alice';

  // Make Alice active in sidebar
  document.querySelector('.user.active')?.classList.remove('active');
  const aliceItem = document.querySelector('.user[data-user="Alice"]');
  aliceItem?.classList.add('active');

  loadChatHistory();

  // Setup event listeners again (in case)
  setupUserSwitching();
}

// Load chat history for selected user
function loadChatHistory() {
  chatArea.innerHTML = '';
  chatHeader.textContent = `Chat with ${currentUser}`;
  const historyKey = `chat_${loggedInUser}_${currentUser}`;
  const history = JSON.parse(localStorage.getItem(historyKey)) || [];
  history.forEach(({ text, type }) => {
    addMessage(text, type, false);
  });
}

// Save message in localStorage
function saveMessage(text, type) {
  const key = `chat_${loggedInUser}_${currentUser}`;
  const history = JSON.parse(localStorage.getItem(key)) || [];
  history.push({ text, type });
  localStorage.setItem(key, JSON.stringify(history));
}

// Add message to chat area with avatars
function addMessage(text, type, save = true) {
  const message = document.createElement('div');
  message.classList.add('message', type);

  const avatar = document.createElement('div');
  avatar.classList.add('avatar');
  avatar.textContent = type === 'sent' ? 'You' : currentUser[0];

  const content = document.createElement('div');
  content.classList.add('message-content');
  content.textContent = text;

  message.appendChild(avatar);
  message.appendChild(content);

  chatArea.appendChild(message);
  chatArea.scrollTop = chatArea.scrollHeight;

  if (save) saveMessage(text, type);
}

// Send message event
sendBtn.addEventListener('click', () => {
  const msg = messageInput.value.trim();
  if (msg !== '') {
    addMessage(msg, 'sent');
    messageInput.value = '';
    setTimeout(() => {
      addMessage(`Auto reply from ${currentUser}`, 'received');
    }, 1000);
  }
});

// Setup switching between chat users
function setupUserSwitching() {
  userList.forEach(userItem => {
    userItem.onclick = () => {
      // Remove active class
      document.querySelector('.user.active')?.classList.remove('active');
      // Set new active
      userItem.classList.add('active');
      currentUser = userItem.textContent.trim();
      loadChatHistory();
    };
  });
}

// On page load check if already logged in (optional)
window.addEventListener('DOMContentLoaded', () => {
  // Optionally: persist login session (not implemented here)
  authContainer.style.display = 'flex';
  chatContainer.style.display = 'none';
});
