const API_URL = 'https://api.themoviedb.org/3/discover/movie?api_key=f5d596eac2cd8993ff03f41093f6a098';
const IMG_PATH = 'https://image.tmdb.org/t/p/w1280';
const SEARCH_API = 'https://api.themoviedb.org/3/search/movie?api_key=f5d596eac2cd8993ff03f41093f6a098&query="';

const main = document.getElementById('main');
const form = document.getElementById('form');
const search = document.getElementById('search');
const watchlistDiv = document.getElementById('watchlist-results');
const statusDiv = document.getElementById('status');

const defaultState = { movies: [] };

function safeParseJSON(jsonString, fallbackValue) {
  try {
    return JSON.parse(jsonString);
  } catch {
    return fallbackValue;
  }
}

function loadState() {
  const saved = localStorage.getItem("amseeState");
  if (!saved) return structuredClone(defaultState);
  
  const parsedData = safeParseJSON(saved, {});
  return { ...structuredClone(defaultState), ...parsedData };
}

const state = loadState();

function saveState() {
  localStorage.setItem("amseeState", JSON.stringify(state));
}

function renderWatchlist() {
  watchlistDiv.innerHTML = "";
  statusDiv.innerHTML = ""; 

  if (state.movies.length > 0) {
    state.movies.forEach((movie, index) => {
      const li = document.createElement("li");
      li.textContent = `${movie.title} `; 
      
      const removeBtn = document.createElement("button");
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        state.movies.splice(index, 1); 
        saveState();                   
        renderWatchlist();             
      });

      li.appendChild(removeBtn);
      watchlistDiv.appendChild(li);
    });
  } else {
    statusDiv.innerHTML = "<p>Your watchlist is currently empty!</p>";
  }
}

getMovies(API_URL);

async function getMovies(url) {
    const res = await fetch(url);
    const data = await res.json();
    showMovies(data.results);
}

function showMovies(movies) {
    main.innerHTML = '';

    movies.forEach((movie) => {
        const { title, poster_path, vote_average, overview } = movie;

        const movieEl = document.createElement('div');
        movieEl.classList.add('movie');

        const imageSrc = poster_path ? IMG_PATH + poster_path : 'https://via.placeholder.com/500x750?text=No+Poster';

        movieEl.innerHTML = `
            <img src="${imageSrc}" alt="${title}">
            <div class="movie-info">
              <h3>${title}</h3>
              <button class="add-to-watchlist-btn">Add to Watchlist</button>
            </div>
        `;

        const addBtn = movieEl.querySelector('.add-to-watchlist-btn');

        addBtn.addEventListener('click', () => {

            const alreadyExists = state.movies.some(m => m.title === title);
            
            if (!alreadyExists) {
                state.movies.push({ title: title });
                saveState();
                renderWatchlist();
                alert(`Added "${title}" to your watchlist!`);
            } else {
                alert(`"${title}" is already on your watchlist!`);
            }
        });

        main.appendChild(movieEl);
    });
}


form.addEventListener('submit', (e) => {
    e.preventDefault();
    const searchTerm = search.value;

    if(searchTerm && searchTerm !== '') {
        getMovies(SEARCH_API + searchTerm);
        search.value = '';
    } else {
        window.location.reload();
    }
});

renderWatchlist();
