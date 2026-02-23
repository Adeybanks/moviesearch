// ======================================
// CONFIG - Put your API key here fam
// ======================================
const API_KEY = '5de58f58'; // Get FREE key from: http://www.omdbapi.com/apikey.aspx
const API_URL = 'https://www.omdbapi.com/';

// ======================================
// STATE - Where we keep our stuff
// ======================================
let currentUser = null;
let allMovies = []; // cache so we dont spam the api like crazy
let currentType = 'all';
let currentYear = '';

// ======================================
// AUTH FUNCTIONS - Login/Register shenanigans
// ======================================

// Check if someone already logged in (localStorage memory)
function checkAuth() {
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showApp();
  }
}

// Switch between login and register forms (the old switcheroo)
function switchToRegister() {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-form').classList.remove('hidden');
}

function switchToLogin() {
  document.getElementById('register-form').classList.add('hidden');
  document.getElementById('login-form').classList.remove('hidden');
}

// Handle registration (super simple, just save to localStorage)
function handleRegister() {
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  if (!name || !email || !password) {
    alert('Fill in all fields innit');
    return;
  }

  // Check if user already exists (we dont want duplicates)
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const exists = users.find(u => u.email === email);
  
  if (exists) {
    alert('Email already registered bruv');
    return;
  }

  // Save new user
  users.push({ name, email, password });
  localStorage.setItem('users', JSON.stringify(users));
  
  alert('Account created! Now login');
  switchToLogin();
}

// Handle login (check if credentials match)
function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    alert('Enter email and password mate');
    return;
  }

  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    alert('Wrong credentials or account doesnt exist');
    return;
  }

  // Login successful, save current user
  currentUser = user;
  localStorage.setItem('currentUser', JSON.stringify(user));
  showApp();
}

// Logout (goodbye)
function handleLogout() {
  localStorage.removeItem('currentUser');
  currentUser = null;
  location.reload(); // easiest way to reset everything
}

// Show the main app after login
function showApp() {
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');
  document.getElementById('user-name').textContent = currentUser.name;
  
  // Load some default movies to start
  searchMovies('batman'); // everyone loves batman
}

// ======================================
// API FUNCTIONS - Talk to OMDB
// ======================================

// Search movies using async/await (the modern way)
async function searchMovies(query, type = '', year = '') {
  showLoading();
  hideError();

  try {
    // Build the API URL with filters
    let url = `${API_URL}?apikey=${API_KEY}&s=${query}`;
    if (type && type !== 'all') url += `&type=${type}`;
    if (year) url += `&y=${year}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.Response === 'True') {
      allMovies = data.Search;
      displayMovies(allMovies);
    } else {
      showError(data.Error || 'No movies found');
      allMovies = [];
      displayMovies([]);
    }
  } catch (error) {
    if (API_KEY === 'YOUR_API_KEY_HERE') {
      showError('⚠️ Please add your API key! Get it FREE at: www.omdbapi.com/apikey.aspx');
    } else {
      showError('Something went wrong. Check your internet or API key');
    }
    console.error('API Error:', error);
  } finally {
    hideLoading();
  }
}

// Get full movie details (when user clicks a card)
async function getMovieDetails(imdbID) {
  try {
    const response = await fetch(`${API_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`);
    const data = await response.json();
    
    if (data.Response === 'True') {
      showMovieModal(data);
    } else {
      alert('Could not load movie details');
    }
  } catch (error) {
    alert('Error loading details');
    console.error('Details Error:', error);
  }
}

// ======================================
// DISPLAY FUNCTIONS - Show stuff on screen
// ======================================

// Display movies in grid
function displayMovies(movies) {
  const grid = document.getElementById('movies-grid');
  
  if (!movies || movies.length === 0) {
    grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: #9ca3af;">No movies found. Try a different search.</p>';
    return;
  }

  grid.innerHTML = movies.map(movie => `
    <div class="movie-card" onclick="getMovieDetails('${movie.imdbID}')">
      ${movie.Type !== 'movie' ? `<div class="movie-badge">${movie.Type === 'series' ? 'TV Series' : 'Episode'}</div>` : ''}
      <img 
        src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'}" 
        alt="${movie.Title}"
        class="movie-poster"
      >
      <div class="movie-info">
        <div class="movie-meta">
          <span>USA, ${movie.Year}</span>
        </div>
        <div class="movie-title">${movie.Title}</div>
        <div class="movie-ratings">
          <div class="rating-item">
            <span class="imdb-icon">IMDB</span>
            <span class="rating-value">8.5/10</span>
          </div>
          <div class="rating-item">
            <span class="rating-percent">● 93%</span>
          </div>
        </div>
        <div class="movie-genre">Action/Adventure, Horror</div>
      </div>
    </div>
  `).join('');
}

// Show movie details in modal (the popup thingy)
function showMovieModal(movie) {
  const modal = document.getElementById('movie-modal');
  const modalBody = document.getElementById('modal-body');

  modalBody.innerHTML = `
    <div class="modal-header" style="background-image: url('${movie.Poster !== 'N/A' ? movie.Poster : ''}')">
      <div class="modal-overlay">
        <h2 class="modal-title">${movie.Title}</h2>
      </div>
    </div>
    <div class="modal-body">
      <div class="modal-meta">
        <span>${movie.Year}</span>
        <span>${movie.Rated}</span>
        <span>${movie.Runtime}</span>
        <span>${movie.Genre}</span>
      </div>
      <p class="modal-plot">${movie.Plot}</p>
      <div class="modal-details">
        <div class="detail-item">
          <div class="detail-label">Director</div>
          <div class="detail-value">${movie.Director}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Cast</div>
          <div class="detail-value">${movie.Actors}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">IMDB Rating</div>
          <div class="detail-value">⭐ ${movie.imdbRating}/10</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Box Office</div>
          <div class="detail-value">${movie.BoxOffice || 'N/A'}</div>
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

// Close modal (click outside or X button)
function closeModal(event) {
  if (event && event.target.classList.contains('modal-content')) return;
  document.getElementById('movie-modal').classList.add('hidden');
}

// ======================================
// FILTER FUNCTIONS - Sort n stuff
// ======================================

// Filter by type (movies, series, episodes)
function filterByType(type) {
  currentType = type;
  
  // Update active tab styling
  document.querySelectorAll('.tab').forEach(tab => {
    tab.classList.remove('active');
  });
  event.target.classList.add('active');

  // Re-search with new type
  const searchQuery = document.getElementById('search-input').value.trim() || 'movie';
  searchMovies(searchQuery, currentType, currentYear);
}

// Apply year filter
function applyFilters() {
  currentYear = document.getElementById('year-filter').value;
  const searchQuery = document.getElementById('search-input').value.trim() || 'movie';
  searchMovies(searchQuery, currentType, currentYear);
}

// ======================================
// SEARCH FUNCTIONS - Find movies
// ======================================

// Handle search button click
function handleSearch() {
  const query = document.getElementById('search-input').value.trim();
  if (!query) {
    alert('Type something to search mate');
    return;
  }
  searchMovies(query, currentType, currentYear);
}

// Handle Enter key in search input (lazy people love this)
function handleSearchInput(event) {
  if (event.key === 'Enter') {
    handleSearch();
  }
}

// ======================================
// UI HELPERS - Show/hide stuff
// ======================================

function showLoading() {
  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('movies-grid').innerHTML = '';
}

function hideLoading() {
  document.getElementById('loading').classList.add('hidden');
}

function showError(message) {
  const errorEl = document.getElementById('error-message');
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function hideError() {
  document.getElementById('error-message').classList.add('hidden');
}

// ======================================
// INIT - Start the app
// ======================================

// Check if user already logged in when page loads
checkAuth();