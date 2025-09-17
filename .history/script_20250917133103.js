// === TMDB API 설정 ===
const API = 'https://api.themoviedb.org/3';
const TMDB_V3_KEY = 'f8b0b8b8b8b8b8b8b8b8b8b8b8b8b8b8'; // 실제 API 키로 교체
const TMDB_IMG = 'https://image.tmdb.org/t/p/w500';

// SVG 플레이스홀더 (404 방지)
const PLACEHOLDER_SVG = 'data:image/svg+xml;base64,' + btoa(`
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
  <rect width="100%" height="100%" fill="#1f2937"/>
  <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#9ca3af" font-family="system-ui" font-size="16">No Image</text>
</svg>
`);

// === DOM 요소 ===
const $grid = document.getElementById('movieGrid');
const $form = document.getElementById('searchForm');
const $q = document.getElementById('query');

// === 유틸리티 ===
function safe(val, fallback = '') {
  return (val !== null && val !== undefined) ? String(val) : fallback;
}

function resolveImage(item) {
  // poster → profile → backdrop → placeholder 순으로 시도
  if (item.poster_path) return TMDB_IMG + item.poster_path;
  if (item.profile_path) return TMDB_IMG + item.profile_path;
  if (item.backdrop_path) return TMDB_IMG + item.backdrop_path;
  return PLACEHOLDER_SVG;
}

// === 카드 생성 ===
function createCard(item) {
  const mediaType = safe(item.media_type, 'unknown');
  const id = safe(item.id, '');
  
  // 제목 처리
  let title = '';
  if (mediaType === 'person') {
    title = safe(item.name);
  } else {
    title = safe(item.title) || safe(item.name);
  }
  
  // 부제목 처리
  let subtitle = '';
  if (mediaType === 'person') {
    subtitle = safe(item.known_for_department, 'Actor');
  } else {
    const year = safe(item.release_date) || safe(item.first_air_date);
    subtitle = year ? year.split('-')[0] : '';
  }
  
  // 이미지 URL
  const imgSrc = resolveImage(item);
  
  // 링크 처리 (person이거나 id가 없으면 비활성)
  const href = (mediaType === 'person' || !id) ? 'javascript:void(0)' : `#detail/${id}`;
  
  // DOM 생성
  const card = document.createElement('div');
  card.className = 'card';
  
  const img = document.createElement('img');
  img.className = 'poster';
  img.src = imgSrc;
  img.alt = title;
  img.loading = 'lazy';
  
  // 이미지 로드 실패 시 플레이스홀더로 교체
  img.onerror = () => {
    if (img.src !== PLACEHOLDER_SVG) {
      img.src = PLACEHOLDER_SVG;
    }
  };
  
  const meta = document.createElement('div');
  meta.className = 'meta';
  
  const titleEl = document.createElement('h3');
  titleEl.className = 'title';
  titleEl.textContent = title;
  
  const subEl = document.createElement('p');
  subEl.className = 'sub';
  subEl.textContent = subtitle;
  
  const link = document.createElement('a');
  link.className = 'detail';
  link.href = href;
  link.textContent = '자세히';
  
  // 조립
  meta.appendChild(titleEl);
  meta.appendChild(subEl);
  meta.appendChild(link);
  
  card.appendChild(img);
  card.appendChild(meta);
  
  return card;
}

// === 렌더링 ===
function render(items) {
  if (!$grid) return;
  
  $grid.innerHTML = '';
  
  if (!items || items.length === 0) {
    $grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #9ca3af;">결과가 없습니다.</p>';
    return;
  }
  
  items.forEach(item => {
    const card = createCard(item);
    $grid.appendChild(card);
  });
}

// === 데이터 ===
async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// 트렌딩 (기본: 영화/TV/인물 섞임 → person 제외하거나 안전처리 필요)
async function loadTrending() {
  // person을 아예 빼려면 아래 endpoint 사용(추천)
  // const url = `${API}/trending/movie/day?api_key=${TMDB_V3_KEY}`;
  
  // all 사용 시 person 포함 → 아래에서 person도 안전 렌더링하므로 OK
  const url = `${API}/trending/all/day?api_key=${TMDB_V3_KEY}`;
  
  try {
    const data = await getJSON(url);
    const results = data.results || [];
    // `/undefined` 방지: poster/profile/backdrop 모두 없는 항목은 제외(선택)
    const sanitized = results.filter(r => (r.poster_path || r.profile_path || r.backdrop_path));
    render(sanitized);
  } catch (e) {
    console.error(e);
    // 폴백 더미
    render([
      { id:0, media_type:'movie', title:'Offline Sample', release_date:'2024-01-01', poster_path:null }
    ]);
  }
}

// 검색
async function search(query) {
  const url = `${API}/search/multi?api_key=${TMDB_V3_KEY}&include_adult=false&query=${encodeURIComponent(query)}`;
  try {
    const data = await getJSON(url);
    const results = data.results || [];
    // 결과 정리
    const sanitized = results.filter(r => 
      (r.media_type === 'movie' || r.media_type === 'tv' || r.media_type === 'person')
    );
    render(sanitized);
  } catch (e) {
    console.error(e);
    render([]);
  }
}

// 초기 로드
loadTrending();

// 이벤트
$form?.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const q = $q.value.trim();
  if (q) search(q);
});