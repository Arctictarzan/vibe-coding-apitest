// === 기본 설정 ===
const TMDB_V3_KEY = '431dd027e87af4329a31875db137ff29'; // ← 여기에 본인 키 입력
const API = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p';

const PLACEHOLDER_POSTER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750">
  <rect width="100%" height="100%" fill="#0b1220"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
        fill="#9ca3af" font-family="Arial, sans-serif" font-size="22">
    No Poster
  </text></svg>`);

// 각 섹션별 그리드 요소
const $nowPlayingGrid = document.getElementById('nowPlayingGrid');
const $latestGrid = document.getElementById('latestGrid');
const $tvShowsGrid = document.getElementById('tvShowsGrid');
const $topRatedGrid = document.getElementById('topRatedGrid');
const $searchGrid = document.getElementById('searchGrid');
const $form = document.getElementById('searchForm');
const $q = document.getElementById('query');
const $genreSelect = document.getElementById('genreSelect');

// === DOM 안전 가드 (런타임 크래시 차단) ===
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const nav = document.querySelector('.nav');
const navLinks = document.querySelectorAll('.nav-list a');
const header = document.querySelector('.header');

if (mobileMenuToggle && nav) {
  mobileMenuToggle.addEventListener('click', () => {
    mobileMenuToggle.classList.toggle('active');
    nav.classList.toggle('active');
  });
}

if (navLinks && navLinks.length) {
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenuToggle?.classList.remove('active');
      nav?.classList.remove('active');
    });
  });
}

// === 네비게이션 메뉴 기능 ===
const categoryNavItems = document.querySelectorAll('.category-nav .nav-item');
if (categoryNavItems && categoryNavItems.length) {
  categoryNavItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      
      // 활성 상태 업데이트
      categoryNavItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      const category = item.textContent.trim();
      handleCategoryClick(category);
    });
  });
}

// 카테고리별 콘텐츠 로딩 함수
async function handleCategoryClick(category) {
  currentPage = 1;
  allMovies = [];
  
  // 모든 섹션 숨기기
  hideAllSections();
  
  switch(category) {
    case '홈':
      showAllSections();
      await loadAllSections();
      break;
    case '영화':
      document.getElementById('nowPlayingSection').style.display = 'block';
      await loadNowPlaying();
      break;
    case '시리즈':
      document.getElementById('tvShowsSection').style.display = 'block';
      await loadTVShows();
      break;
    case '최신':
      document.getElementById('latestSection').style.display = 'block';
      await loadLatestMovies();
      break;
    case '상위 콘텐츠':
      document.getElementById('topRatedSection').style.display = 'block';
      await loadTopRatedMovies();
      break;
    default:
      showAllSections();
      await loadAllSections();
  }
}

document.addEventListener('click', (e) => {
  if (nav && mobileMenuToggle && !nav.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
    mobileMenuToggle.classList.remove('active');
    nav.classList.remove('active');
  }
});

window.addEventListener('scroll', () => {
  if (header) {
    header.style.background = (window.scrollY > 100)
      ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.95)';
  }
});

// === 유틸 ===
const safe = v => (v === null || v === undefined ? '' : v);

// TMDB 이미지 URL 만들기 (없으면 placeholder)
function resolveImage(path, size = 'w500') {
  return path ? `${TMDB_IMG}/${size}${path}` : PLACEHOLDER_POSTER;
}

// 공통: 카드 DOM 생성 (movie/tv/person 섞여도 안전)
function createCard(item) {
  // media_type 없을 수 있으니 추론
  const mediaType = item.media_type || (item.first_air_date ? 'tv' : 'movie');

  // 제목
  const title =
    mediaType === 'tv'      ? (item.name || item.original_name) :
    mediaType === 'person'  ? (item.name) :
                               (item.title || item.original_title);

  // 연도
  const year = (item.release_date || item.first_air_date || '').split('-')[0] || '';
  const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';

  // 이미지 경로 우선순위: poster → backdrop → profile(인물)
  const posterPath = item.poster_path || item.backdrop_path || item.profile_path;
  const imgSrc = resolveImage(posterPath, 'w500'); // 적절한 품질 사용

  // 카드
  const card = document.createElement('article');
  card.className = 'card';

  const img = document.createElement('img');
  img.className = 'poster';
  img.src = imgSrc;
  img.alt = safe(title);
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  // 네트워크 실패/403 등 이미지 깨지면 placeholder로 전환
  img.onerror = () => { img.src = PLACEHOLDER_POSTER; };

  const meta = document.createElement('div');
  meta.className = 'meta';

  const t = document.createElement('h3');
  t.className = 'title';
  t.textContent = safe(title);

  const s = document.createElement('p');
  s.className = 'sub';
  s.textContent = [year, '⭐ ' + rating].filter(Boolean).join(' • ');

  meta.appendChild(t);
  meta.appendChild(s);

  // 넷플릭스 스타일 다양한 버튼 텍스트
  const buttonTexts = {
    'tv': ['시리즈 보기', '에피소드', '시즌 보기', '드라마 시청'],
    'movie': ['영화 보기', '지금 시청', '재생', '상세정보'],
    'person': ['프로필', '출연작품', '더보기', '정보']
  };
  
  const availableTexts = buttonTexts[mediaType] || buttonTexts['movie'];
  const randomText = availableTexts[Math.floor(Math.random() * availableTexts.length)];
  
  const detailBtn = document.createElement('button');
  detailBtn.className = 'detail-btn';
  detailBtn.textContent = randomText;
  
  // Detail 버튼 클릭 시 이벤트 전파 중단하고 모달 열기
  detailBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openModal(item);
  });

  meta.appendChild(detailBtn);

  card.appendChild(img);
  card.appendChild(meta);

  // 카드 클릭 시 모달 열기 (Detail 버튼 제외)
  card.addEventListener('click', (e) => {
    if (!e.target.classList.contains('detail-btn')) {
      openModal(item);
    }
  });

  return card;
}

let currentPage = 1;
let allMovies = [];

// 그리드 렌더 (특정 그리드 요소에 렌더링)
function render(list, targetGrid, showLoadMore = true) {
  if (!targetGrid) return;
  
  targetGrid.innerHTML = '';
  if (!list?.length) {
    targetGrid.innerHTML = '<p style="color:#9ca3af">결과가 없습니다.</p>';
    return;
  }
  
  // 처음에는 14개 표시
  const itemsPerLoad = 14;
  let currentDisplayed = 0;
  
  function addItems(count) {
    const startIndex = currentDisplayed;
    const endIndex = Math.min(startIndex + count, list.length);
    const itemsToAdd = list.slice(startIndex, endIndex);
    
    const frag = document.createDocumentFragment();
    itemsToAdd.forEach(item => frag.appendChild(createCard(item)));
    
    // 기존 더보기 버튼 제거
    const existingBtn = targetGrid.querySelector('.load-more-btn');
    if (existingBtn) {
      targetGrid.removeChild(existingBtn);
    }
    
    targetGrid.appendChild(frag);
    currentDisplayed = endIndex;
    
    // 더 표시할 항목이 있으면 더보기 버튼 추가
    if (currentDisplayed < list.length && showLoadMore) {
      const loadMoreBtn = document.createElement('button');
      loadMoreBtn.className = 'load-more-btn';
      loadMoreBtn.textContent = '+ 더보기';
      loadMoreBtn.style.cssText = `
        width: 100%;
        padding: 15px;
        background: linear-gradient(135deg, #e50914, #ff1a2b);
        color: white;
        border: none;
        border-radius: 8px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        margin-top: 20px;
        transition: all 0.3s ease;
      `;
      
      loadMoreBtn.addEventListener('mouseenter', () => {
        loadMoreBtn.style.background = 'linear-gradient(135deg, #ff1a2b, #e50914)';
        loadMoreBtn.style.transform = 'translateY(-2px)';
      });
      
      loadMoreBtn.addEventListener('mouseleave', () => {
        loadMoreBtn.style.background = 'linear-gradient(135deg, #e50914, #ff1a2b)';
        loadMoreBtn.style.transform = 'translateY(0)';
      });
      
      loadMoreBtn.addEventListener('click', () => {
        // 14개씩 추가로 로드
        addItems(itemsPerLoad);
      });
      
      targetGrid.appendChild(loadMoreBtn);
    }
  }
  
  // 처음 14개 항목 표시
  addItems(itemsPerLoad);
}

// 검색 결과용 렌더 함수 (모든 결과 표시)
function renderSearch(list) {
  if (!$searchGrid) return;
  
  // 다른 섹션 숨기기
  hideAllSections();
  $searchGrid.parentElement.style.display = 'block';
  $searchGrid.style.display = 'grid';
  
  $searchGrid.innerHTML = '';
  if (!list?.length) {
    $searchGrid.innerHTML = '<p style="color:#9ca3af">검색 결과가 없습니다.</p>';
    return;
  }
  
  const frag = document.createDocumentFragment();
  list.forEach(item => frag.appendChild(createCard(item)));
  $searchGrid.appendChild(frag);
}

// 모든 섹션 숨기기
function hideAllSections() {
  const sections = [$nowPlayingGrid, $latestGrid, $tvShowsGrid, $topRatedGrid];
  sections.forEach(grid => {
    if (grid && grid.parentElement) {
      grid.parentElement.style.display = 'none';
    }
  });
}

// 모든 섹션 보이기
function showAllSections() {
  const sections = [$nowPlayingGrid, $latestGrid, $tvShowsGrid, $topRatedGrid];
  sections.forEach(grid => {
    if (grid && grid.parentElement) {
      grid.parentElement.style.display = 'block';
    }
  });
  if ($searchGrid && $searchGrid.parentElement) {
    $searchGrid.parentElement.style.display = 'none';
  }
}

// API 호출
async function fetchTMDB(endpoint) {
  try {
    const separator = endpoint.includes('?') ? '&' : '?';
    const url = `${API}${endpoint}${separator}api_key=${TMDB_V3_KEY}&language=ko-KR`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('TMDB API 오류:', err);
    return null;
  }
}

// 트레일러 정보 가져오기
async function getTrailer(movieId, mediaType = 'movie') {
  try {
    const data = await fetchTMDB(`/${mediaType}/${movieId}/videos`);
    if (data?.results) {
      // 확장된 비디오 타입 검색 (트레일러 성공률 향상)
      const videoTypes = ['Trailer', 'Teaser', 'Clip', 'Featurette'];
      const preferredLanguages = ['ko', 'en', 'ja']; // 한국어 → 영어 → 일본어 순
      
      // 1단계: 선호 언어 + 비디오 타입 조합으로 검색
      for (const lang of preferredLanguages) {
        for (const type of videoTypes) {
          const video = data.results.find(v => 
            v.site === 'YouTube' && 
            v.type === type && 
            v.iso_639_1 === lang
          );
          if (video) return video.key;
        }
      }
      
      // 2단계: 언어 무관하게 비디오 타입으로만 검색
      for (const type of videoTypes) {
        const video = data.results.find(v => 
          v.site === 'YouTube' && v.type === type
        );
        if (video) return video.key;
      }
      
      // 3단계: YouTube 비디오라면 무엇이든 (최후 수단)
      const anyVideo = data.results.find(v => v.site === 'YouTube');
      return anyVideo?.key || null;
    }
    return null;
  } catch (error) {
    console.error('트레일러 로드 실패:', error);
    return null;
  }
}

// 현재 상영작 로드 (여러 페이지)
async function loadNowPlaying() {
  try {
    allMovies = [];
    // 첫 5페이지의 영화를 로드하여 더 많은 콘텐츠 제공
    for (let page = 1; page <= 5; page++) {
      const data = await fetchTMDB(`/movie/now_playing?page=${page}`);
      if (data?.results) {
        const filtered = data.results.filter(item => {
          const hasImage = item.poster_path || item.backdrop_path;
          return hasImage;
        });
        allMovies = [...allMovies, ...filtered];
      }
    }
    currentPage = 5;
    render(allMovies, $nowPlayingGrid);
  } catch (error) {
    console.error('현재 상영작 로드 실패:', error);
    if ($nowPlayingGrid) {
      $nowPlayingGrid.innerHTML = '<p style="color:#ef4444;text-align:center;grid-column:1/-1">데이터를 불러올 수 없습니다.</p>';
    }
  }
}

// 최신 영화 로딩
async function loadLatestMovies() {
  try {
    const data = await fetchTMDB('/movie/now_playing');
    if (data?.results) {
      render(data.results, $latestGrid);
    }
  } catch (error) {
    console.error('최신 영화 로딩 실패:', error);
    if ($latestGrid) {
      $latestGrid.innerHTML = '<p class="error">최신 영화를 불러오는 중 오류가 발생했습니다.</p>';
    }
  }
}

// TV 시리즈 로딩
async function loadTVShows() {
  try {
    const data = await fetchTMDB('/tv/popular');
    if (data?.results) {
      render(data.results, $tvShowsGrid);
    }
  } catch (error) {
    console.error('TV 시리즈 로딩 실패:', error);
    if ($tvShowsGrid) {
      $tvShowsGrid.innerHTML = '<p class="error">TV 시리즈를 불러오는 중 오류가 발생했습니다.</p>';
    }
  }
}

// 최고 평점 영화 로딩
async function loadTopRatedMovies() {
  try {
    const data = await fetchTMDB('/movie/top_rated');
    if (data?.results) {
      render(data.results, $topRatedGrid);
    }
  } catch (error) {
    console.error('최고 평점 영화 로딩 실패:', error);
    if ($topRatedGrid) {
      $topRatedGrid.innerHTML = '<p class="error">최고 평점 영화를 불러오는 중 오류가 발생했습니다.</p>';
    }
  }
}



async function loadMoreMovies() {
  try {
    currentPage++;
    const data = await fetchTMDB(`/movie/now_playing?page=${currentPage}`);
    if (data?.results) {
      const filtered = data.results.filter(item => {
        const hasImage = item.poster_path || item.backdrop_path;
        return hasImage;
      });
      allMovies = [...allMovies, ...filtered];
      render(allMovies);
    }
  } catch (error) {
    console.error('추가 영화 로딩 실패:', error);
  }
}

// 검색
async function search(query, genreId = '') {
  if (!query.trim() && !genreId) {
    showAllSections();
    return;
  }
  
  try {
    let endpoint;
    if (genreId && !query.trim()) {
      // 장르만 선택된 경우
      endpoint = `/discover/movie?with_genres=${genreId}&sort_by=popularity.desc`;
    } else if (query.trim() && !genreId) {
      // 검색어만 입력된 경우
      endpoint = `/search/multi?query=${encodeURIComponent(query)}`;
    } else if (query.trim() && genreId) {
      // 검색어와 장르 모두 선택된 경우 - discover API 사용
      endpoint = `/discover/movie?with_genres=${genreId}&sort_by=popularity.desc`;
    }
    
    const data = await fetchTMDB(endpoint);
    if (data?.results) {
      let results = (data?.results ?? []);
      
      // 검색어와 장르가 모두 있는 경우 클라이언트에서 필터링
      if (query.trim() && genreId) {
        results = results.filter(movie => 
          movie.title?.toLowerCase().includes(query.toLowerCase()) ||
          movie.original_title?.toLowerCase().includes(query.toLowerCase())
        );
      }
      
      // 이미지가 있는 항목만 필터링 + person 타입 제외
      const sanitized = results.filter(r => {
        const hasImage = r.poster_path || r.profile_path || r.backdrop_path;
        const mediaType = r.media_type || (r.first_air_date ? 'tv' : 'movie');
        return hasImage && mediaType !== 'person';
      });
      renderSearch(sanitized);
    }
  } catch (error) {
    console.error('검색 실패:', error);
    if ($searchGrid) $searchGrid.innerHTML = '<p>검색에 실패했습니다.</p>';
  }
}

// 장르별 영화 로드
async function loadMoviesByGenre(genreId) {
  try {
    const data = await fetchTMDB(`/discover/movie?with_genres=${genreId}&sort_by=popularity.desc`);
    if (data?.results) {
      allMovies = data.results;
      currentPage = 1;
      render(allMovies, false);
    }
  } catch (error) {
    console.error('장르별 영화 로딩 실패:', error);
    if ($grid) $grid.innerHTML = '<p>영화를 불러오는데 실패했습니다.</p>';
  }
}

// 이벤트
$form?.addEventListener('submit', e => {
  e.preventDefault();
  const query = $q?.value?.trim() || '';
  const genreId = $genreSelect?.value || '';
  
  if (query.trim() || genreId) {
    hideAllSections();
    const searchSection = document.getElementById('searchSection');
    const searchTitle = searchSection.querySelector('.section-title');
    
    searchSection.style.display = 'block';
    
    if (query.trim() && genreId) {
      const genreText = $genreSelect.options[$genreSelect.selectedIndex].text;
      searchTitle.textContent = `"${query}" - ${genreText} 검색 결과`;
    } else if (query.trim()) {
      searchTitle.textContent = `"${query}" 검색 결과`;
    } else if (genreId) {
      const genreText = $genreSelect.options[$genreSelect.selectedIndex].text;
      searchTitle.textContent = `${genreText} 영화`;
    }
    
    search(query, genreId);
  } else {
    showAllSections();
    loadAllSections();
  }
});

// 장르 선택 이벤트
$genreSelect?.addEventListener('change', e => {
  const genreId = e.target.value;
  const query = $q?.value || '';
  
  if (genreId) {
    hideAllSections();
    const searchSection = document.getElementById('searchSection');
    const searchTitle = searchSection.querySelector('.section-title');
    const genreText = e.target.options[e.target.selectedIndex].text;
    
    searchSection.style.display = 'block';
    document.getElementById('searchGrid').style.display = 'grid';
    searchTitle.textContent = `${genreText} 영화`;
    
    search(query, genreId);
  } else if (!query.trim()) {
    showAllSections();
    loadAllSections();
  }
});

// 모달 기능
async function openModal(item) {
  // 기존 모달이 있으면 제거
  const existingModal = document.getElementById('movieModal');
  if (existingModal) {
    existingModal.remove();
  }
  
  // 새 모달 생성
  const modal = createModal();
  
  const mediaType = item.media_type || (item.first_air_date ? 'tv' : 'movie');
  const title = item.title || item.name || '제목 없음';
  const year = (item.release_date || item.first_air_date || '').split('-')[0] || '';
  const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
  const overview = item.overview || '줄거리 정보가 없습니다.';
  const backdropUrl = item.backdrop_path ? `${TMDB_IMG}/w1280${item.backdrop_path}` : '';
  
  modal.querySelector('.modal-header').style.backgroundImage = backdropUrl ? `url(${backdropUrl})` : 'none';
  modal.querySelector('.modal-title').textContent = title;
  modal.querySelector('.modal-meta').innerHTML = `
    <span>${year}</span>
    <span>⭐ ${rating}</span>
    <span>${item.adult ? '18+' : 'All'}</span>
  `;
  modal.querySelector('.modal-overview').textContent = overview;
  
  // 트레일러 정보 저장 (재생 버튼에서 사용)
  try {
    const trailerKey = await getTrailer(item.id, mediaType);
    modal.setAttribute('data-trailer', trailerKey || '');
    modal.setAttribute('data-movie-title', title);
  } catch (error) {
    console.error('트레일러 로드 실패:', error);
    modal.setAttribute('data-trailer', '');
    modal.setAttribute('data-movie-title', title);
  }
  
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  
  // ESC 키로 모달 닫기
  const handleEscKey = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', handleEscKey);
    }
  };
  document.addEventListener('keydown', handleEscKey);
}

function closeModal() {
  const modal = document.getElementById('movieModal');
  if (modal) {
    // 트레일러 정리
    const trailerFrame = modal.querySelector('#trailerFrame');
    const trailerContainer = modal.querySelector('#trailerContainer');
    if (trailerFrame) trailerFrame.src = '';
    if (trailerContainer) trailerContainer.style.display = 'none';
    modal.querySelector('.modal-header').style.display = 'block';
    
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // 모달 제거하여 메모리 정리
    setTimeout(() => {
      if (modal.parentNode) {
        modal.remove();
      }
    }, 300); // CSS 애니메이션 시간 고려
  }
}

function createModal() {
  const modal = document.createElement('div');
  modal.id = 'movieModal';
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <button class="close-modal">×</button>
      <div class="modal-header">
        <div class="modal-info">
          <h2 class="modal-title"></h2>
          <div class="modal-meta"></div>
          <p class="modal-overview"></p>
          <div class="modal-actions">
            <button class="btn btn-primary" id="playBtn">▶ 재생</button>
            <button class="btn btn-secondary" id="listBtn">+ 내 리스트</button>
          </div>
        </div>
      </div>
      <div class="trailer-container" id="trailerContainer" style="display:none;">
        <iframe id="trailerFrame" width="100%" height="400" frameborder="0" allowfullscreen></iframe>
        <button class="btn btn-secondary" id="closeTrailerBtn" style="margin-top:10px;">트레일러 닫기</button>
      </div>
    </div>
  `;
  
  // 이벤트 리스너들을 한 번만 등록
  const setupEventListeners = () => {
    // 닫기 버튼
    const closeBtn = modal.querySelector('.close-modal');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }
    
    // 모달 배경 클릭 시 닫기
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    
    // 재생 버튼 클릭 이벤트
    const playBtn = modal.querySelector('#playBtn');
    if (playBtn) {
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const trailerKey = modal.getAttribute('data-trailer');
        const movieTitle = modal.getAttribute('data-movie-title');
        const trailerContainer = modal.querySelector('#trailerContainer');
        const trailerFrame = modal.querySelector('#trailerFrame');
        
        if (trailerKey) {
          // 트레일러가 있으면 모달 내에서 재생
          trailerFrame.src = `https://www.youtube.com/embed/${trailerKey}?autoplay=1`;
          trailerContainer.style.display = 'block';
          modal.querySelector('.modal-header').style.display = 'none';
        } else {
          // 트레일러가 없으면 YouTube 검색 옵션 제공
          const searchQuery = encodeURIComponent(`${movieTitle} 트레일러`);
          const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;
          const googleSearchUrl = `https://www.google.com/search?q=${searchQuery}`;
          
          const userChoice = confirm(
            `😅 "${movieTitle}"의 트레일러를 찾을 수 없습니다.\n\n` +
            `YouTube에서 직접 검색하시겠습니까?\n\n` +
            `확인: YouTube 검색\n` +
            `취소: Google 검색`
          );
          
          if (userChoice) {
            window.open(youtubeSearchUrl, '_blank');
          } else {
            window.open(googleSearchUrl, '_blank');
          }
        }
      });
    }
    
    // 트레일러 닫기 버튼 이벤트
    const closeTrailerBtn = modal.querySelector('#closeTrailerBtn');
    if (closeTrailerBtn) {
      closeTrailerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const trailerContainer = modal.querySelector('#trailerContainer');
        const trailerFrame = modal.querySelector('#trailerFrame');
        
        if (trailerFrame) trailerFrame.src = '';
        if (trailerContainer) trailerContainer.style.display = 'none';
        const modalHeader = modal.querySelector('.modal-header');
        if (modalHeader) modalHeader.style.display = 'block';
      });
    }
    
    // 내 리스트 버튼 클릭 이벤트
    const listBtn = modal.querySelector('#listBtn');
    if (listBtn) {
      listBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const btn = e.target;
        if (btn.textContent.includes('+')) {
          btn.textContent = '✓ 내 리스트에 추가됨';
          btn.style.background = 'rgba(255,255,255,0.3)';
        } else {
          btn.textContent = '+ 내 리스트';
          btn.style.background = 'rgba(255,255,255,0.2)';
        }
      });
    }
  };
  
  // 이벤트 리스너 설정
  setupEventListeners();
  
  document.body.appendChild(modal);
  return modal;
}

// 헤더 스크롤 효과
window.addEventListener('scroll', () => {
  const header = document.querySelector('.site-header');
  if (header) {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
});

// 모든 섹션 로드 함수
async function loadAllSections() {
  try {
    await Promise.all([
      loadNowPlaying(),
      loadLatestMovies(),
      loadTVShows(),
      loadTopRatedMovies()
    ]);
  } catch (error) {
    console.error('섹션 로딩 실패:', error);
  }
}

// 초기 로드 (DOMContentLoaded 안전 가드)
document.addEventListener('DOMContentLoaded', () => {
  // 초기 모든 섹션 로드 함수 호출
  if (typeof loadAllSections === 'function') loadAllSections();
});

// 즉시 실행도 유지 (이미 DOM이 로드된 경우)
if (document.readyState === 'loading') {
  // DOMContentLoaded 이벤트를 기다림
} else {
  // DOM이 이미 로드됨
  loadAllSections();
}