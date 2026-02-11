// ========================================
// list.html 用 JavaScript
// ========================================

let allTrips = [];
let filteredTrips = [];
let selectedTripIds = new Set();

// ページ読み込み時の初期化
document.addEventListener('DOMContentLoaded', () => {
  loadTrips();
  setupEventListeners();
});

/**
 * イベントリスナー設定
 */
function setupEventListeners() {
  // 検索
  document.getElementById('searchInput').addEventListener('input', handleSearch);

  // 一括選択
  document.getElementById('selectAllBtn').addEventListener('click', selectAll);
  document.getElementById('deselectAllBtn').addEventListener('click', deselectAll);

  // 選択バー
  document.getElementById('deleteSelectedBtn').addEventListener('click', deleteSelected);
  document.getElementById('cancelSelectionBtn').addEventListener('click', deselectAll);
}

/**
 * 旅程を読み込み
 */
function loadTrips() {
  allTrips = getAllTrips();
  filteredTrips = [...allTrips];
  renderTrips();
}

/**
 * 検索処理
 */
function handleSearch(e) {
  const query = e.target.value.toLowerCase().trim();

  if (query === '') {
    filteredTrips = [...allTrips];
  } else {
    filteredTrips = allTrips.filter(trip =>
      trip.tripName.toLowerCase().includes(query)
    );
  }

  renderTrips();
}

/**
 * 旅程一覧を描画
 */
function renderTrips() {
  const grid = document.getElementById('tripsGrid');

  if (filteredTrips.length === 0) {
    grid.innerHTML = `
      <div class="empty-state-large">
        <div class="empty-state-text">
          ${allTrips.length === 0 ? '保存された旅程がありません' : '該当する旅程が見つかりません'}
        </div>
        ${allTrips.length === 0 ? `
          <a href="create.html" class="btn btn-primary btn-lg">
            ✏️ 最初の旅程を作成
          </a>
        ` : ''}
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredTrips.map(trip => renderTripCard(trip)).join('');

  // チェックボックスのイベントリスナーを設定
  filteredTrips.forEach(trip => {
    const checkbox = document.getElementById(`checkbox-${trip.id}`);
    if (checkbox) {
      checkbox.addEventListener('click', (e) => {
        e.stopPropagation(); // 親の onclick (viewTrip) を阻止
      });
      checkbox.addEventListener('change', (e) => {
        handleCheckboxChange(trip.id, e.target.checked);
      });
    }
  });
}

/**
 * 旅程カードを描画
 */
function renderTripCard(trip) {
  const routeCount = trip.routes.length;
  const sectionCount = trip.routes.reduce((sum, route) => sum + route.sections.length, 0);
  const isSelected = selectedTripIds.has(trip.id);

  // 日数を計算
  const start = new Date(trip.dateRange.start);
  const end = new Date(trip.dateRange.end);
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

  // 作成日時をフォーマット
  const createdDate = trip.createdAt ? new Date(trip.createdAt).toLocaleDateString('ja-JP') : '不明';

  return `
    <div class="trip-card ${isSelected ? 'selected' : ''}" onclick="viewTrip('${trip.id}')">
      <div class="trip-card-header">
        <input 
          type="checkbox" 
          id="checkbox-${trip.id}" 
          class="trip-checkbox"
          ${isSelected ? 'checked' : ''}
        >
        <h3 class="trip-card-title">${escapeHtml(trip.tripName)}</h3>
      </div>
      
      <div class="trip-card-date">
        <span>期間: ${trip.dateRange.start} 〜 ${trip.dateRange.end}</span>
        <span class="badge">${days}日間</span>
      </div>
      
      <div class="trip-card-stats">
        <div class="trip-stat">
          <div class="trip-stat-label">ルート</div>
          <div class="trip-stat-value">${routeCount}</div>
        </div>
        <div class="trip-stat">
          <div class="trip-stat-label">区間</div>
          <div class="trip-stat-value">${sectionCount}</div>
        </div>
      </div>
      
      ${routeCount > 0 ? `
        <div class="trip-card-routes">
          ${trip.routes.slice(0, 3).map(route => `
            <div class="trip-route-item">
              <span>${escapeHtml(route.routeName)}</span>
              ${route.sections.length > 0 ? `
                <span style="color: var(--gray-500); margin-left: auto; font-size: 0.75rem;">
                  ${route.sections.length}区間
                </span>
              ` : ''}
            </div>
          `).join('')}
          ${routeCount > 3 ? `
            <div class="trip-route-item" style="color: var(--gray-500);">
              <span>他 ${routeCount - 3} ルート...</span>
            </div>
          ` : ''}
        </div>
      ` : ''}
      
      <div class="trip-card-footer">
        <button 
          type="button" 
          class="btn btn-sm btn-primary" 
          onclick="editTrip('${trip.id}', event)"
        >
          編集
        </button>
        <button 
          type="button" 
          class="btn btn-sm btn-secondary" 
          onclick="viewTrip('${trip.id}', event)"
        >
          表示
        </button>
        <button 
          type="button" 
          class="btn btn-sm btn-danger" 
          onclick="deleteTripConfirm('${trip.id}', event)"
        >
          削除
        </button>
      </div>
      
      <div class="trip-card-meta">
        作成日: ${createdDate}
      </div>
    </div>
  `;
}

/**
 * チェックボックス変更処理
 */
function handleCheckboxChange(tripId, checked) {
  if (checked) {
    selectedTripIds.add(tripId);
  } else {
    selectedTripIds.delete(tripId);
  }

  updateSelectionBar();
  updateCardStyles();
}

/**
 * すべて選択
 */
function selectAll() {
  filteredTrips.forEach(trip => selectedTripIds.add(trip.id));
  updateSelectionBar();
  renderTrips();
}

/**
 * 選択解除
 */
function deselectAll() {
  selectedTripIds.clear();
  updateSelectionBar();
  renderTrips();
}

/**
 * 選択バーを更新
 */
function updateSelectionBar() {
  const selectionBar = document.getElementById('selectionBar');
  const selectedCount = document.getElementById('selectedCount');

  selectedCount.textContent = selectedTripIds.size;

  if (selectedTripIds.size > 0) {
    selectionBar.classList.add('active');
  } else {
    selectionBar.classList.remove('active');
  }
}

/**
 * カードスタイルを更新
 */
function updateCardStyles() {
  filteredTrips.forEach(trip => {
    const card = document.querySelector(`#checkbox-${trip.id}`).closest('.trip-card');
    if (selectedTripIds.has(trip.id)) {
      card.classList.add('selected');
    } else {
      card.classList.remove('selected');
    }
  });
}

/**
 * 旅程を表示
 */
function viewTrip(tripId, event) {
  if (event) event.stopPropagation();
  window.location.href = `route.html?id=${tripId}`;
}

/**
 * 旅程を編集
 */
function editTrip(tripId, event) {
  if (event) event.stopPropagation();
  window.location.href = `create.html?id=${tripId}`;
}

/**
 * 旅程削除確認
 */
function deleteTripConfirm(tripId, event) {
  if (event) event.stopPropagation();

  const trip = allTrips.find(t => t.id === tripId);
  if (!trip) return;

  if (confirm(`「${trip.tripName}」を削除しますか？\nこの操作は取り消せません。`)) {
    if (deleteTrip(tripId)) {
      loadTrips();
      selectedTripIds.delete(tripId);
      updateSelectionBar();
    } else {
      alert('削除に失敗しました');
    }
  }
}

/**
 * 選択した旅程を削除
 */
function deleteSelected() {
  if (selectedTripIds.size === 0) return;

  if (confirm(`選択した ${selectedTripIds.size} 件の旅程を削除しますか？\nこの操作は取り消せません。`)) {
    if (deleteTrips(Array.from(selectedTripIds))) {
      loadTrips();
      deselectAll();
    } else {
      alert('削除に失敗しました');
    }
  }
}

/**
 * HTMLエスケープ
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
