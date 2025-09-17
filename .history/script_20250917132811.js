// TMDB API 설정
const API_KEY = '431dd027e87af4329a31875db137ff29';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/w1280';

// TMDB 이미지 베이스
const TMDB_IMG = 'https://image.tmdb.org/t/p/';

// SVG 데이터URL(빈 자리 표시자)
const PLACEHOLDER_POSTER = 
  'data:image/svg+xml;utf8,' + 
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750">
  <rect width="100%" height="100%" fill="#1f2937"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" 
        fill="#9ca3af" font-family="Arial, sans-serif" font-size="22">
    No Poster
  </text></svg>`);

// path가 있으면 TMDB URL, 없으면 플레이스홀더 반환
function resolveImage(path, size = 'w500') {
  return path ? `${TMDB_IMG}${size}${path}` : PLACEHOLDER_POSTER;
}

// 문자열/숫자 외 값이 들어와도 안전하게 비움
function safe(v) {
  return (v === null || v === undefined) ? '' : v;
}

// 데모용 더미 데이터
const DEMO_MOVIES = [
    {
        id: 1,
        title: "아바타: 물의 길",
        overview: "판도라 행성에서 제이크 설리와 네이티리가 이룬 가족이 겪게 되는 무자비한 위협과 살아남기 위해 떠나야 하는 긴 여정과 전투, 그리고 견뎌내야 할 상처에 대한 이야기",
        poster_path: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgZmlsbD0iIzMzMyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7slYTrsJTtg4A8L3RleHQ+PC9zdmc+",
        release_date: "2022-12-14",
        vote_average: 7.6,
        genre_ids: [878, 12, 28]
    },
    {
        id: 2,
        title: "탑건: 매버릭",
        overview: "최고의 파일럿이자 전설적인 인물 매버릭은 자신이 졸업한 훈련학교 교관으로 발탁된다. 그의 명성을 모르던 팀원들은 매버릭의 지시를 무시하지만 실전같은 상황에서 그의 진짜 실력을 알게 된다.",
        poster_path: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgZmlsbD0iIzQ0NCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7thJHqsbU8L3RleHQ+PC9zdmc+",
        release_date: "2022-05-24",
        vote_average: 8.3,
        genre_ids: [28, 18]
    },
    {
        id: 3,
        title: "블랙 팬서: 와칸다 포에버",
        overview: "와칸다 왕국과 그 백성들을 외부의 침입으로부터 보호하기 위해 싸우는 영웅들의 이야기",
        poster_path: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgZmlsbD0iIzU1NSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7ruJnrnpntjKzshJw8L3RleHQ+PC9zdmc+",
        release_date: "2022-11-09",
        vote_average: 7.3,
        genre_ids: [28, 12, 878]
    },
    {
        id: 4,
        title: "미니언즈: 라이즈 오브 그루",
        overview: "세계 최고의 슈퍼 악역을 꿈꾸는 12살 소년 그루와 그의 충실한 조수 미니언들의 활약을 그린 애니메이션",
        poster_path: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgZmlsbD0iI2ZmZGQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiMzMzMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7rr7jri4jslrjspIg8L3RleHQ+PC9zdmc+",
        release_date: "2022-06-29",
        vote_average: 7.8,
        genre_ids: [16, 35, 10751]
    },
    {
        id: 5,
        title: "토르: 러브 앤 썬더",
        overview: "토르가 자아 발견의 여정을 떠나는 동안, 그의 은퇴는 모든 신들을 죽이려는 골 더 갓 부처에 의해 중단된다.",
        poster_path: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgZmlsbD0iIzAwN2ZmZiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7thqDrpbw8L3RleHQ+PC9zdmc+",
        release_date: "2022-07-06",
        vote_average: 6.8,
        genre_ids: [28, 35, 14]
    },
    {
        id: 6,
        title: "닥터 스트레인지: 대혼돈의 멀티버스",
        overview: "닥터 스트레인지가 멀티버스의 광기를 풀어놓은 후, 그는 새로운 위협에 맞서 싸워야 한다.",
        poster_path: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9Ijc1MCIgZmlsbD0iIzgwMDA4MCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7ri6Rrg7Ag7Iqk7Yq47J2064WE7KeAPC90ZXh0Pjwvc3ZnPg==",
        release_date: "2022-05-04",
        vote_average: 7.4,
        genre_ids: [14, 28, 12]
    }
];

// 전역 변수
let currentPage = 1;
let totalPages = 1;
let isLoading = false;
let currentGenre = '';
let currentSort = 'popularity.desc';
let allGenres = [];

// DOM 요소
const moviesGrid = document.getElementById('moviesGrid');
const loadingSpinner = document.getElementById('loadingSpinner');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const genreFilter = document.getElementById('genreFilter');
const sortFilter = document.getElementById('sortFilter');
const movieModal = document.getElementById('movieModal');
const modalClose = document.getElementById('modalClose');
const modalBody = document.getElementById('modalBody');
const navbar = document.querySelector('.navbar');

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

// 앱 초기화
async function initializeApp() {
    try {
        await loadGenres();
        await loadMovies(true);
        setupScrollEffect();
    } catch (error) {
        console.error('앱 초기화 중 오류 발생:', error);
        showError('앱을 초기화하는 중 오류가 발생했습니다.');
    }
}

// 이벤트 리스너 설정
function setupEventListeners() {
    // 더 보기 버튼
    loadMoreBtn.addEventListener('click', () => {
        if (!isLoading && currentPage < totalPages) {
            loadMovies(false);
        }
    });

    // 필터 변경
    genreFilter.addEventListener('change', (e) => {
        currentGenre = e.target.value;
        resetAndReload();
    });

    sortFilter.addEventListener('change', (e) => {
        currentSort = e.target.value;
        resetAndReload();
    });

    // 모달 닫기
    modalClose.addEventListener('click', closeModal);
    movieModal.addEventListener('click', (e) => {
        if (e.target === movieModal) {
            closeModal();
        }
    });

    // ESC 키로 모달 닫기
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && movieModal.style.display === 'block') {
            closeModal();
        }
    });

    // 검색 기능
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
}

// 스크롤 효과 설정
function setupScrollEffect() {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// 장르 목록 로드
async function loadGenres() {
    try {
        const response = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=ko-KR`);
        const data = await response.json();
        
        if (data.genres) {
            allGenres = data.genres;
            populateGenreFilter();
        }
    } catch (error) {
        console.error('장르 로드 중 오류:', error);
    }
}

// 장르 필터 채우기
function populateGenreFilter() {
    genreFilter.innerHTML = '<option value="">모든 장르</option>';
    
    allGenres.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre.id;
        option.textContent = genre.name;
        genreFilter.appendChild(option);
    });
}

// 영화 목록 로드
async function loadMovies(reset = false) {
    if (isLoading) return;
    
    isLoading = true;
    showLoading(true);
    
    if (reset) {
        currentPage = 1;
        moviesGrid.innerHTML = '';
    } else {
        currentPage++;
    }
    
    try {
        let url = `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=${currentPage}&region=KR`;
        
        // 장르 필터 적용
        if (currentGenre) {
            url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=ko-KR&page=${currentPage}&with_genres=${currentGenre}&sort_by=${currentSort}&with_release_type=2|3`;
        } else if (currentSort !== 'popularity.desc') {
            url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=ko-KR&page=${currentPage}&sort_by=${currentSort}&with_release_type=2|3`;
        }
        
        console.log('API 요청 URL:', url);
        const response = await fetch(url);
        console.log('API 응답 상태:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('API 응답 데이터:', data);
        
        if (data.results) {
            totalPages = data.total_pages;
            displayMovies(data.results);
            updateLoadMoreButton();
        } else {
            throw new Error('영화 데이터를 불러올 수 없습니다.');
        }
    } catch (error) {
        console.error('영화 로드 중 오류:', error);
        console.log('API 오류로 인해 더미 데이터를 사용합니다.');
        
        // API 오류 시 더미 데이터 사용
        totalPages = 1;
        displayMovies(DEMO_MOVIES);
        updateLoadMoreButton();
        
        currentPage--; // 페이지 번호 되돌리기
    } finally {
        isLoading = false;
        showLoading(false);
    }
}

// 영화 표시
function displayMovies(movies) {
    // person 타입 필터링
    const filtered = movies.filter(item => (item.media_type || 'movie') !== 'person');
    
    filtered.forEach((movie, index) => {
        const movieCard = createMovieCard(movie);
        movieCard.style.animationDelay = `${(index % 6) * 0.1}s`;
        moviesGrid.appendChild(movieCard);
    });
}

// 영화 카드 생성
function createMovieCard(item) {
    // media_type 이 섞여 들어올 수 있음: movie, tv, person
    const mediaType = item.media_type || (item.first_air_date ? 'tv' : 'movie');
    
    // 이미지 경로 우선순위: poster → profile(인물) → backdrop → (없으면 placeholder)
    const posterPath = item.poster_path || item.profile_path || item.backdrop_path;
    const imgSrc = resolveImage(posterPath, 'w500');
    
    const title = 
        mediaType === 'tv' ? (item.name || item.original_name) : 
        mediaType === 'person' ? (item.name) : 
        (item.title || item.original_title);
    
    const year = 
        (item.release_date || item.first_air_date || '').split('-')[0] || '';
    
    const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
    
    // 장르 정보 가져오기
    const movieGenres = getMovieGenres(item.genre_ids);
    
    // DOM
    const card = document.createElement('article');
    card.className = 'movie-card';
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${safe(title)} 상세 정보 보기`);
    
    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = safe(title);
    img.className = 'movie-poster';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => { img.src = PLACEHOLDER_POSTER; }; // 로드 실패 시 대체
    
    const info = document.createElement('div');
    info.className = 'movie-info';
    
    const titleEl = document.createElement('h3');
    titleEl.className = 'movie-title';
    titleEl.textContent = safe(title);
    
    const metaEl = document.createElement('div');
    metaEl.className = 'movie-meta';
    
    const yearEl = document.createElement('span');
    yearEl.className = 'movie-year';
    yearEl.textContent = year ? String(year) : '';
    
    const ratingEl = document.createElement('div');
    ratingEl.className = 'movie-rating';
    ratingEl.innerHTML = `<span>⭐</span><span>${rating}</span>`;
    
    metaEl.appendChild(yearEl);
    metaEl.appendChild(ratingEl);
    
    const overviewEl = document.createElement('p');
    overviewEl.className = 'movie-overview';
    overviewEl.textContent = safe(item.overview) || '줄거리 정보가 없습니다.';
    
    const genresEl = document.createElement('div');
    genresEl.className = 'movie-genres';
    genresEl.innerHTML = movieGenres.map(genre => `<span class="genre-tag">${genre}</span>`).join('');
    
    info.appendChild(titleEl);
    info.appendChild(metaEl);
    info.appendChild(overviewEl);
    info.appendChild(genresEl);
    
    card.appendChild(img);
    card.appendChild(info);
    
    // 클릭 이벤트
    card.addEventListener('click', () => {
        if (item.id && mediaType !== 'person') {
            openMovieModal(item.id);
        }
    });
    card.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (item.id && mediaType !== 'person') {
                openMovieModal(item.id);
            }
        }
    });
    
    return card;
}

// 영화 장르 가져오기
function getMovieGenres(genreIds) {
    if (!genreIds || !allGenres.length) return [];
    
    return genreIds
        .map(id => {
            const genre = allGenres.find(g => g.id === id);
            return genre ? genre.name : null;
        })
        .filter(Boolean)
        .slice(0, 3); // 최대 3개까지만 표시
}

// 영화 상세 모달 열기
async function openMovieModal(movieId) {
    try {
        showLoading(true);
        
        const [movieResponse, creditsResponse, videosResponse] = await Promise.all([
            fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=ko-KR`),
            fetch(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}&language=ko-KR`),
            fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=ko-KR`)
        ]);
        
        const movie = await movieResponse.json();
        const credits = await creditsResponse.json();
        const videos = await videosResponse.json();
        
        displayMovieModal(movie, credits, videos);
        movieModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
    } catch (error) {
        console.error('영화 상세 정보 로드 중 오류:', error);
        showError('영화 상세 정보를 불러오는 중 오류가 발생했습니다.');
    } finally {
        showLoading(false);
    }
}

// 영화 상세 모달 표시
function displayMovieModal(movie, credits, videos) {
    const backdropUrl = movie.backdrop_path 
        ? `${BACKDROP_BASE_URL}${movie.backdrop_path}` 
        : `${IMAGE_BASE_URL}${movie.poster_path}`;
    
    const director = credits.crew?.find(person => person.job === 'Director')?.name || 'N/A';
    const cast = credits.cast?.slice(0, 5).map(actor => actor.name).join(', ') || 'N/A';
    const trailer = videos.results?.find(video => video.type === 'Trailer' && video.site === 'YouTube');
    
    const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}시간 ${movie.runtime % 60}분` : 'N/A';
    const genres = movie.genres?.map(genre => genre.name).join(', ') || 'N/A';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    const releaseDate = movie.release_date ? new Date(movie.release_date).toLocaleDateString('ko-KR') : 'N/A';
    
    modalBody.innerHTML = `
        <div class="modal-header" style="
            background: linear-gradient(to bottom, transparent, rgba(26,26,26,0.8), #1a1a1a),
                        url('${backdropUrl}') center/cover;
            height: 400px;
            display: flex;
            align-items: flex-end;
            padding: 40px;
            color: white;
        ">
            <div>
                <h2 style="font-size: 36px; margin-bottom: 10px; text-shadow: 2px 2px 4px rgba(0,0,0,0.8);">${movie.title}</h2>
                <div style="display: flex; gap: 20px; align-items: center; margin-bottom: 15px;">
                    <span style="background: #e50914; padding: 4px 8px; border-radius: 4px; font-size: 12px;">15+</span>
                    <span>${releaseDate}</span>
                    <span>${runtime}</span>
                    <div style="display: flex; align-items: center; gap: 5px;">
                        <span>⭐</span>
                        <span>${rating}</span>
                    </div>
                </div>
                ${trailer ? `
                    <button onclick="window.open('https://www.youtube.com/watch?v=${trailer.key}', '_blank')" 
                            style="background: #e50914; color: white; border: none; padding: 12px 24px; 
                                   border-radius: 6px; font-size: 16px; cursor: pointer; margin-right: 10px;">
                        ▶ 예고편 보기
                    </button>
                ` : ''}
            </div>
        </div>
        
        <div style="padding: 30px;">
            <div style="margin-bottom: 25px;">
                <h3 style="color: white; margin-bottom: 10px;">줄거리</h3>
                <p style="color: #ccc; line-height: 1.6;">${movie.overview || '줄거리 정보가 없습니다.'}</p>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
                <div>
                    <h4 style="color: white; margin-bottom: 8px;">장르</h4>
                    <p style="color: #ccc;">${genres}</p>
                </div>
                <div>
                    <h4 style="color: white; margin-bottom: 8px;">감독</h4>
                    <p style="color: #ccc;">${director}</p>
                </div>
                <div>
                    <h4 style="color: white; margin-bottom: 8px;">주요 출연진</h4>
                    <p style="color: #ccc;">${cast}</p>
                </div>
                <div>
                    <h4 style="color: white; margin-bottom: 8px;">상영시간</h4>
                    <p style="color: #ccc;">${runtime}</p>
                </div>
            </div>
        </div>
    `;
}

// 모달 닫기
function closeModal() {
    movieModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// 검색 처리
async function handleSearch() {
    const searchInput = document.querySelector('.search-input');
    const query = searchInput.value.trim();
    
    if (!query) return;
    
    try {
        showLoading(true);
        moviesGrid.innerHTML = '';
        
        const response = await fetch(
            `${BASE_URL}/search/movie?api_key=${API_KEY}&language=ko-KR&query=${encodeURIComponent(query)}&page=1`
        );
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            displayMovies(data.results);
            loadMoreBtn.style.display = 'none'; // 검색 결과에서는 더 보기 버튼 숨김
        } else {
            showError('검색 결과가 없습니다.');
        }
    } catch (error) {
        console.error('검색 중 오류:', error);
        showError('검색 중 오류가 발생했습니다.');
    } finally {
        showLoading(false);
    }
}

// 필터 리셋 및 재로드
function resetAndReload() {
    currentPage = 1;
    moviesGrid.innerHTML = '';
    loadMovies(true);
}

// 더 보기 버튼 업데이트
function updateLoadMoreButton() {
    if (currentPage >= totalPages) {
        loadMoreBtn.style.display = 'none';
    } else {
        loadMoreBtn.style.display = 'block';
        loadMoreBtn.disabled = isLoading;
        loadMoreBtn.textContent = isLoading ? '로딩 중...' : '더 많은 영화 보기';
    }
}

// 로딩 표시
function showLoading(show) {
    if (show) {
        loadingSpinner.style.display = 'flex';
    } else {
        loadingSpinner.style.display = 'none';
    }
}

// 오류 메시지 표시
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: #e50914;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        z-index: 3000;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    errorDiv.textContent = message;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// 이미지 로드 오류 처리
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') {
        e.target.src = 'https://via.placeholder.com/500x750/333/fff?text=No+Image';
    }
}, true);

// 성능 최적화: Intersection Observer로 지연 로딩
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });
    
    // 나중에 동적으로 추가되는 이미지들을 위한 MutationObserver
    const mutationObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) {
                    const lazyImages = node.querySelectorAll('img[loading="lazy"]');
                    lazyImages.forEach(img => imageObserver.observe(img));
                }
            });
        });
    });
    
    mutationObserver.observe(document.body, {
        childList: true,
        subtree: true
    });
}