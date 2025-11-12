// CRUD.js — Electron Renderer (browser context) //

const API_BASE = 'https://api.jikan.moe/v4'; // Link to Jikan API Anime Results //

//---- OOP JavaScript Class: Anime ------//
class Anime { // Show Anime Detail's Result //
  constructor(data = {}) {
    this.mal_id = data.mal_id;
    this.title = data.title;
    this.url = data.url;
    this.synopsis = data.synopsis;
    this.score = data.score;
    this.rank = data.rank;
    this.popularity = data.popularity;
    this.genres = (data.genres || []).map(g => g.name).join(', ');
    this.producers = (data.producers || []).map(p => p.name).join(', ');
    this.source = data.source;
    this.rating = data.rating;
    this.episodes = data.episodes;
    this.aired = data.aired?.string;
    this.images = data.images || data.image_url;
    this.broadcast = data.broadcast?.string || 'No schedule available';

    this.isWatched = false;
    this.review = ' ';
  }

  get imageUrl() {
    return this.images?.jpg?.image_url || this.images?.image_url;
  }

  get summary() {
    return `Title: ${this.title} — Score: ${this.score} — Episodes: ${this.episodes}`;
  }
}

// Watchlist Manager (CRUD) //
class WatchlistManager {
  static KEY = 'anitracker_watchlist';

  static load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      return raw ? JSON.parse(raw) : [ ];
    } catch (err) {
      console.error('Failed to load watchlist:', err);
      return [ ];
    }
  }

  static save(list) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(list));
    } catch (err) {
      console.error('Failed to save watchlist:', err);
    }
  }

  static add(anime) {
    const list = this.load();
    if (list.find(item => item.mal_id === anime.mal_id)) {
      alert('This anime is already in your watchlist.');
      return;
    }
    list.push({
      mal_id: anime.mal_id,
      title: anime.title,
      url: anime.url,
      synopsis: anime.synopsis,
      score: anime.score,
      rank: anime.rank,
      popularity: anime.popularity,
      genres: anime.genres,
      producers: anime.producers,
      source: anime.source,
      rating: anime.rating,
      episodes: anime.episodes,
      aired: anime.aired,
      broadcast: anime.broadcast,
      images: anime.images,
      isWatched: anime.isWatched,
      review: anime.review
    });

    this.save(list);
    alert(`${anime.title} has been added to your watchlist.`);
  }

  static remove(id) {
    const list = this.load().filter(item => item.mal_id !== id);
    this.save(list);
  }

  static update(id, updates = {}) {
    const list = this.load();
    const index = list.findIndex(item => item.mal_id === id);
    if (index === -1) return;
    list[index] = { ...list[index], ...updates };
    this.save(list);
  }
}

//----- Fetching Jikan API (Search Anime Results) -------//
class JikanAPI {
  static async searchAnime(query, limit = 5) { // limit can change to any number....the bigger number, more anime results will proceed. //
    const url = `${API_BASE}/anime?q=${encodeURIComponent(query)}&limit=${limit}`;
    const res = await fetch(url); // Wait for fetch results //
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const json = await res.json(); // App will wait the Jikan API to respond until it give the results. //
    return json.data || [];
  }
}

//----- Detect Current Page ------//
const isSearchPage = document.getElementById('search-btn');
const isWatchlistPage = document.getElementById('watchlist');


//----- Search Page Logic -------//
if (isSearchPage) {
  const searchBtn = document.getElementById('search-btn');
  const searchInput = document.getElementById('search-input');
  const resultsDiv = document.getElementById('results');
  const cardTemplate = document.getElementById('card-template');

  searchBtn.addEventListener('click', doSearch);
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') doSearch();
  });

  async function doSearch() {
    const q = searchInput.value.trim();
    if (!q) return alert('Please type a search query.');
    resultsDiv.innerHTML = 'Searching For Anime.....';
    try {
      const data = await JikanAPI.searchAnime(q, 12);
      resultsDiv.innerHTML = '';
      if (!data.length) {
        resultsDiv.innerHTML = 'No anime found!!!';
        return;
      }
      data.forEach(item => renderCard(item));
    } catch (err) {
      console.error(err);
      resultsDiv.innerHTML = 'Failed to fetch results!!!';
    }
  }

  function renderCard(data) {
    const anime = new Anime(data);
    const tpl = cardTemplate.content.cloneNode(true);

    const img = tpl.querySelector('.poster');
    const title = tpl.querySelector('.title');
    const synopsis = tpl.querySelector('.synopsis');
    const meta = tpl.querySelector('.meta');
    const addBtn = tpl.querySelector('.add-watchlist');
    const malBtn = tpl.querySelector('.view-mal');

    img.src = anime.imageUrl;
    img.alt = anime.title;
    title.textContent = anime.title;

    synopsis.textContent = anime.synopsis;

    // Anime Description Detail's in search Page //
    meta.innerHTML = `
      <strong>Score:</strong> ${anime.score} |
      <strong>Rank:</strong> ${anime.rank} |
      <strong>Popularity:</strong> ${anime.popularity}<br>
      <strong>Genres:</strong> ${anime.genres}<br>
      <strong>Producers:</strong> ${anime.producers}<br>
      <strong>Source:</strong> ${anime.source} |
      <strong>Rating:</strong> ${anime.rating}<br>
      <strong>Releases Date:</strong> ${anime.aired}<br>
      <strong>Schedule:</strong> ${anime.broadcast}
    `;
  // app wait until user using search function //
    addBtn.addEventListener('click', () => WatchlistManager.add(anime));
    malBtn.addEventListener('click', () => window.open(anime.url, '_blank'));

    resultsDiv.appendChild(tpl);
  }
}

//------ Watchlist Page Logic ------//
if (isWatchlistPage) {
  renderWatchlist();

  function renderWatchlist() {
    const watchlistDiv = document.getElementById('watchlist');
    const list = WatchlistManager.load();
    watchlistDiv.innerHTML = '';

    if (!list.length) {
      watchlistDiv.innerHTML = 'Your watchlist is empty now.....';
      return;
    }

    list.forEach(item => {
      const el = document.createElement('div');
      el.className = 'watchlist-item';

     //----- Anime Detail's in watchlist page ------//
      const left = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = item.title;
      const meta = document.createElement('p');
      meta.innerHTML = `
        <strong>Score:</strong> ${item.score} |
        <strong>Rank:</strong> ${item.rank} |
        <strong>Popularity:</strong> ${item.popularity}<br>
        <strong>Genres:</strong> ${item.genres}<br>
        <strong>Producers:</strong> ${item.producers}<br>
        <strong>Source:</strong> ${item.source} |
        <strong>Rating:</strong> ${item.rating}<br>
        <strong>Releases:</strong> ${item.aired}<br>
        <strong>Schedule:</strong> ${item.broadcast}
      `;
      left.append(title, meta);

      const right = document.createElement('div');
      const markBtn = document.createElement('button');
      markBtn.textContent = item.isWatched ? 'Unmark Watched' : 'Mark as Watched';
      markBtn.addEventListener('click', () => {
        WatchlistManager.update(item.mal_id, { isWatched: !item.isWatched });
        renderWatchlist();
      });

      const reviewBtn = document.createElement('button');
      reviewBtn.textContent = item.review ? 'Edit Review' : 'Add Review';
      reviewBtn.addEventListener('click', () => {
        const txt = prompt('Write your review:', item.review);
        if (txt !== null) {
          WatchlistManager.update(item.mal_id, { review: txt.trim() });
          renderWatchlist();
        }
      });

      const openBtn = document.createElement('button');
      openBtn.textContent = 'Open MyAnimeList';
      openBtn.addEventListener('click', () => window.open(item.url, '_blank'));

      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        if (confirm('Remove this anime from your watchlist?')) {
          WatchlistManager.remove(item.mal_id);
          renderWatchlist();
        }
      });

      const info = document.createElement('p');
      info.style.color = 'orange';
      info.style.fontSize = '13px';
      if (item.isWatched || item.review) {
        let text = item.isWatched ? 'Watched' : 'Not Watched';
        if (item.review) text += ` — Review: ${item.review}`;
        info.textContent = text;
      }

      right.append(markBtn, reviewBtn, openBtn, delBtn);
      el.append(left, right, info);
      watchlistDiv.appendChild(el);
    });
  }
}

//------- Auto-load anime in search page menu  -------//
let page = 1; // Current page //
const limit = 10; // Anime per load //
const resultsDiv = document.getElementById('results');
const defaultKeyword = '';     
let loading = false;

async function loadAnime() {
  if (loading) return;
  loading = true;

  try {
    const data = await JikanAPI.searchAnime(defaultKeyword, limit, page);
    data.forEach(item => renderCard(item));
    page++;
  } catch (err) {
    console.error(err);
  } finally {
    loading = false;
  }
}
// Load first batch //
window.addEventListener('DOMContentLoaded', loadAnime);

// Load more on scroll //
window.addEventListener('scroll', () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
    loadAnime();
  }
});
