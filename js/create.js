// ========================================
// create.html 用 JavaScript
// ========================================

let currentTrip = {
  id: null,
  tripName: '',
  dateRange: {
    start: '',
    end: ''
  },
  routes: []
};

let editingTripId = null;

// ページ読み込み時の初期化
document.addEventListener('DOMContentLoaded', () => {
  initializePage();
  setupEventListeners();
  loadEditingTrip();
});

/**
 * ページ初期化
 */
function initializePage() {
  // 今日の日付をデフォルトに設定
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('startDate').value = today;
  document.getElementById('endDate').value = today;
}

/**
 * イベントリスナー設定
 */
function setupEventListeners() {
  // 旅程基本情報の変更監視
  document.getElementById('tripName').addEventListener('input', updateTripData);
  document.getElementById('startDate').addEventListener('change', updateTripData);
  document.getElementById('endDate').addEventListener('change', updateTripData);

  // ルート追加ボタン
  document.getElementById('addRouteBtn').addEventListener('click', addRoute);

  // メニューボタン
  document.getElementById('saveBtn').addEventListener('click', saveTripData);
  document.getElementById('previewBtn').addEventListener('click', previewTrip);
  document.getElementById('exportJsonBtn').addEventListener('click', exportTrip);
  document.getElementById('importBtn').addEventListener('click', () => {
    document.getElementById('importInput').click();
  });
  document.getElementById('importInput').addEventListener('change', importTrip);
  document.getElementById('clearBtn').addEventListener('click', clearForm);
}

/**
 * 編集中の旅程を読み込み
 */
function loadEditingTrip() {
  const urlParams = new URLSearchParams(window.location.search);
  editingTripId = urlParams.get('id');

  if (editingTripId) {
    const trip = getTripById(editingTripId);
    if (trip) {
      loadTripData(trip);
    }
  }
}

/**
 * 旅程データを読み込み
 */
function loadTripData(trip) {
  currentTrip = JSON.parse(JSON.stringify(trip)); // ディープコピー

  document.getElementById('tripName').value = trip.tripName || '';
  document.getElementById('startDate').value = trip.dateRange.start || '';
  document.getElementById('endDate').value = trip.dateRange.end || '';

  // ルートを再描画
  renderRoutes();
}

/**
 * 旅程基本情報を更新
 */
function updateTripData() {
  currentTrip.tripName = document.getElementById('tripName').value;
  currentTrip.dateRange.start = document.getElementById('startDate').value;
  currentTrip.dateRange.end = document.getElementById('endDate').value;
}

/**
 * ルートを追加
 */
function addRoute() {
  updateTripData();

  if (!currentTrip.tripName) {
    alert('旅程名を入力してください');
    document.getElementById('tripName').focus();
    return;
  }

  if (!currentTrip.dateRange.start || !currentTrip.dateRange.end) {
    alert('日程を入力してください');
    return;
  }

  const routeIndex = currentTrip.routes.length;
  const route = {
    routeName: `${routeIndex + 1}日目`,
    date: currentTrip.dateRange.start,
    sections: []
  };

  currentTrip.routes.push(route);
  renderRoutes();
}

/**
 * ルートを削除
 */
function deleteRoute(index) {
  if (confirm('このルートを削除しますか？')) {
    currentTrip.routes.splice(index, 1);
    renderRoutes();
  }
}

/**
 * 区間を追加
 */
function addSection(routeIndex) {
  const section = {
    company: '',
    line: '',
    type: '',
    trainName: '',
    trainNumber: '',
    car: '',
    seat: '',
    startStation: '',
    endStation: '',
    from: '',
    departureTime: '',
    departurePlatform: '',
    to: '',
    arrivalTime: '',
    arrivalPlatform: '',
    fare: '',
    extraFare: ''
  };

  currentTrip.routes[routeIndex].sections.push(section);
  renderRoutes();
}

/**
 * 区間を削除
 */
function deleteSection(routeIndex, sectionIndex) {
  if (confirm('この区間を削除しますか？')) {
    currentTrip.routes[routeIndex].sections.splice(sectionIndex, 1);
    renderRoutes();
  }
}

/**
 * ルート一覧を描画
 */
function renderRoutes() {
  const container = document.getElementById('routesContainer');

  if (currentTrip.routes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-text">まだルートが追加されていません</div>
        <button type="button" class="btn btn-primary" onclick="addRoute()">
          最初のルートを追加
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = currentTrip.routes.map((route, routeIndex) => `
    <div class="route-item">
      <div class="route-header">
        <div class="route-title">
          <span>${route.routeName}</span>
          <span class="badge">${route.date}</span>
        </div>
        <div class="route-actions">
          <button type="button" class="btn btn-sm btn-danger btn-icon-only" onclick="deleteRoute(${routeIndex})" title="ルートを削除">
            削除
          </button>
        </div>
      </div>
      
      <div class="form-group">
        <label class="form-label required">ルート名</label>
        <input 
          type="text" 
          class="form-input" 
          value="${route.routeName}"
          onchange="updateRouteName(${routeIndex}, this.value)"
          placeholder="例：1日目"
        >
      </div>
      
      <div class="form-group">
        <label class="form-label required">日付</label>
        <input 
          type="date" 
          class="form-input" 
          value="${route.date}"
          min="${currentTrip.dateRange.start}"
          max="${currentTrip.dateRange.end}"
          onchange="updateRouteDate(${routeIndex}, this.value)"
        >
      </div>
      
      <div class="sections-container">
        <h4 style="margin-bottom: var(--spacing-md); color: var(--gray-700);">区間一覧</h4>
        ${route.sections.length === 0 ? `
          <div class="empty-state" style="padding: var(--spacing-xl);">
            <div class="empty-state-text" style="font-size: 1rem;">区間が追加されていません</div>
          </div>
        ` : route.sections.map((section, sectionIndex) => renderSection(routeIndex, sectionIndex, section)).join('')}
      </div>
      
      <div class="button-group">
        <button type="button" class="btn btn-primary btn-sm btn-icon" onclick="addSection(${routeIndex})">
          <span>区間を追加</span>
        </button>
      </div>
    </div>
  `).join('');
}

/**
 * 区間を描画
 */
function renderSection(routeIndex, sectionIndex, section) {
  return `
    <div class="section-item">
      <div class="section-header">
        <div class="section-number">${sectionIndex + 1}</div>
        <button type="button" class="btn btn-sm btn-danger btn-icon-only" onclick="deleteSection(${routeIndex}, ${sectionIndex})" title="区間を削除">
          削除
        </button>
      </div>
      
      <div class="section-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">会社名</label>
            <input type="text" class="form-input" value="${section.company || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'company', this.value)"
              placeholder="例：JR東日本">
          </div>
          
          <div class="form-group">
            <label class="form-label required">路線名</label>
            <input type="text" class="form-input" value="${section.line || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'line', this.value)"
              placeholder="例：東海道線" required>
          </div>
          
          <div class="form-group">
            <label class="form-label required">種別</label>
            <input type="text" class="form-input" value="${section.type || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'type', this.value)"
              placeholder="例：特急" required>
          </div>
          
          <div class="form-group">
            <label class="form-label">列車名称</label>
            <input type="text" class="form-input" value="${section.trainName || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'trainName', this.value)"
              placeholder="例：踊り子1号">
          </div>
        </div>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">列車番号</label>
            <input type="text" class="form-input" value="${section.trainNumber || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'trainNumber', this.value)"
              placeholder="例：3021M">
          </div>
          
          <div class="form-group">
            <label class="form-label">号車</label>
            <input type="text" class="form-input" value="${section.car || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'car', this.value)"
              placeholder="例：4">
          </div>
          
          <div class="form-group">
            <label class="form-label">座席</label>
            <input type="text" class="form-input" value="${section.seat || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'seat', this.value)"
              placeholder="例：10A">
          </div>
        </div>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">始発駅</label>
            <input type="text" class="form-input" value="${section.startStation || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'startStation', this.value)"
              placeholder="例：東京">
          </div>
          
          <div class="form-group">
            <label class="form-label">終着駅</label>
            <input type="text" class="form-input" value="${section.endStation || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'endStation', this.value)"
              placeholder="例：伊豆急下田">
          </div>
        </div>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label required">乗車駅</label>
            <input type="text" class="form-input" value="${section.from || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'from', this.value)"
              placeholder="例：品川" required>
          </div>
          
          <div class="form-group">
            <label class="form-label required">出発時刻</label>
            <input type="time" class="form-input" value="${section.departureTime || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'departureTime', this.value)" required>
          </div>
          
          <div class="form-group">
            <label class="form-label">出発番線</label>
            <input type="text" class="form-input" value="${section.departurePlatform || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'departurePlatform', this.value)"
              placeholder="例：5">
          </div>
        </div>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label required">降車駅</label>
            <input type="text" class="form-input" value="${section.to || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'to', this.value)"
              placeholder="例：熱海" required>
          </div>
          
          <div class="form-group">
            <label class="form-label required">到着時刻</label>
            <input type="time" class="form-input" value="${section.arrivalTime || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'arrivalTime', this.value)" required>
          </div>
          
          <div class="form-group">
            <label class="form-label">到着番線</label>
            <input type="text" class="form-input" value="${section.arrivalPlatform || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'arrivalPlatform', this.value)"
              placeholder="例：3">
          </div>
        </div>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">運賃（円）</label>
            <input type="number" class="form-input" value="${section.fare || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'fare', this.value)"
              placeholder="例：1980" min="0">
          </div>
          
          <div class="form-group">
            <label class="form-label">特別料金（円）</label>
            <input type="number" class="form-input" value="${section.extraFare || ''}" 
              onchange="updateSection(${routeIndex}, ${sectionIndex}, 'extraFare', this.value)"
              placeholder="例：1580" min="0">
          </div>
        </div>
      </div>
      
      ${section.from && section.to ? `
        <div class="section-route">
          <span class="section-station">${section.from}</span>
          <span class="section-arrow">→</span>
          <span class="section-station">${section.to}</span>
          ${section.departureTime && section.arrivalTime ? `
            <span style="color: var(--gray-600); margin-left: auto;">
              ${section.departureTime} - ${section.arrivalTime}
            </span>
          ` : ''}
        </div>
      ` : ''}
    </div>
  `;
}

/**
 * ルート名を更新
 */
function updateRouteName(routeIndex, value) {
  currentTrip.routes[routeIndex].routeName = value;
  renderRoutes();
}

/**
 * ルート日付を更新
 */
function updateRouteDate(routeIndex, value) {
  currentTrip.routes[routeIndex].date = value;
  renderRoutes();
}

/**
 * 区間情報を更新
 */
function updateSection(routeIndex, sectionIndex, field, value) {
  currentTrip.routes[routeIndex].sections[sectionIndex][field] = value;
}

/**
 * 旅程を保存
 */
function saveTripData() {
  updateTripData();

  if (!currentTrip.tripName) {
    alert('旅程名を入力してください');
    return;
  }

  if (!currentTrip.dateRange.start || !currentTrip.dateRange.end) {
    alert('日程を入力してください');
    return;
  }

  if (editingTripId) {
    currentTrip.id = editingTripId;
  }

  if (saveTrip(currentTrip)) {
    alert('旅程を保存しました！');
    if (!editingTripId) {
      // 新規作成の場合、編集モードに切り替え
      editingTripId = currentTrip.id;
      window.history.replaceState({}, '', `create.html?id=${editingTripId}`);
    }
  } else {
    alert('保存に失敗しました');
  }
}

/**
 * プレビュー
 */
function previewTrip() {
  updateTripData();

  if (!currentTrip.tripName) {
    alert('旅程名を入力してください');
    return;
  }

  // 一時保存してプレビューページへ
  sessionStorage.setItem('preview_trip', JSON.stringify(currentTrip));
  window.open('route.html?preview=true', '_blank');
}

/**
 * JSON出力
 */
function exportTrip() {
  updateTripData();

  if (!currentTrip.tripName) {
    alert('旅程名を入力してください');
    return;
  }

  exportToJSON(currentTrip);
}

/**
 * JSON入力を処理
 */
function importTrip(e) {
  const file = e.target.files[0];
  if (!file) return;

  importFromJSON(file, (err, data) => {
    if (err) {
      alert('ファイルの読み込みに失敗しました');
      return;
    }

    if (confirm('現在の入力を破棄して、ファイルを読み込みますか？')) {
      loadTripData(data);
      // 読み込んだデータにIDがあれば、それを編集モードにする
      if (data.id) {
        editingTripId = data.id;
        window.history.replaceState({}, '', `create.html?id=${editingTripId}`);
      }
    }

    // inputをリセット
    e.target.value = '';
  });
}

/**
 * フォームをクリア
 */
function clearForm() {
  if (confirm('入力内容をすべてクリアしますか？')) {
    currentTrip = {
      id: null,
      tripName: '',
      dateRange: { start: '', end: '' },
      routes: []
    };
    editingTripId = null;
    window.history.replaceState({}, '', 'create.html');

    document.getElementById('tripName').value = '';
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').value = today;
    document.getElementById('endDate').value = today;

    renderRoutes();
  }
}
