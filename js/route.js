// ========================================
// route.html 用 JavaScript
// ========================================

let currentTrip = null;

// ページ読み込み時の初期化
document.addEventListener('DOMContentLoaded', () => {
  loadTrip();
});

/**
 * 旅程を読み込み
 */
function loadTrip() {
  const urlParams = new URLSearchParams(window.location.search);
  const tripId = urlParams.get('id');
  const isPreview = urlParams.get('preview') === 'true';

  if (isPreview) {
    // プレビューモード
    const previewData = sessionStorage.getItem('preview_trip');
    if (previewData) {
      currentTrip = JSON.parse(previewData);
      renderTrip();
    } else {
      showError('プレビューデータが見つかりません');
    }
  } else if (tripId) {
    // 保存済みデータを表示
    currentTrip = getTripById(tripId);
    if (currentTrip) {
      renderTrip();
    } else {
      showError('旅程が見つかりません');
    }
  } else {
    showError('表示する旅程が指定されていません');
  }
}

/**
 * 旅程を描画
 */
function renderTrip() {
  if (!currentTrip) return;

  renderHeader();
  renderRoutes();
}

/**
 * ヘッダーを描画
 */
function renderHeader() {
  const header = document.getElementById('tripHeader');

  // 統計情報を計算
  const routeCount = currentTrip.routes.length;
  const sectionCount = currentTrip.routes.reduce((sum, route) => sum + route.sections.length, 0);

  let totalFare = 0;
  let totalExtraFare = 0;
  currentTrip.routes.forEach(route => {
    route.sections.forEach(section => {
      totalFare += parseInt(section.fare) || 0;
      totalExtraFare += parseInt(section.extraFare) || 0;
    });
  });

  const totalCost = totalFare + totalExtraFare;

  // 日数を計算
  const start = new Date(currentTrip.dateRange.start);
  const end = new Date(currentTrip.dateRange.end);
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

  const urlParams = new URLSearchParams(window.location.search);
  const isPreview = urlParams.get('preview') === 'true';

  header.innerHTML = `
    <div class="trip-header-top">
      <div class="trip-title-section">
        <h1>${escapeHtml(currentTrip.tripName)}</h1>
        <div class="trip-date-range">
          <span>期間: ${currentTrip.dateRange.start} 〜 ${currentTrip.dateRange.end}</span>
          <span class="badge">${days}日間</span>
        </div>
      </div>
      <div class="trip-actions">
        ${!isPreview ? `
          <a href="create.html?id=${currentTrip.id}" class="btn btn-primary btn-sm">
            編集
          </a>
        ` : ''}
        <button type="button" onclick="window.print()" class="btn btn-secondary btn-sm">
            印刷
        </button>
        <button type="button" onclick="exportCurrentTrip()" class="btn btn-secondary btn-sm">
          JSON出力
        </button>
        <a href="list.html" class="btn btn-secondary btn-sm">
          一覧に戻る
        </a>
      </div>
    </div>
    
    <div class="trip-summary">
      <div class="trip-summary-item">
        <div class="trip-summary-label">ルート数</div>
        <div class="trip-summary-value">${routeCount}</div>
      </div>
      <div class="trip-summary-item">
        <div class="trip-summary-label">区間数</div>
        <div class="trip-summary-value">${sectionCount}</div>
      </div>
      <div class="trip-summary-item">
        <div class="trip-summary-label">運賃合計</div>
        <div class="trip-summary-value">¥${totalFare.toLocaleString()}</div>
      </div>
      <div class="trip-summary-item">
        <div class="trip-summary-label">特別料金合計</div>
        <div class="trip-summary-value">¥${totalExtraFare.toLocaleString()}</div>
      </div>
      <div class="trip-summary-item">
        <div class="trip-summary-label">総額</div>
        <div class="trip-summary-value" style="color: var(--primary-600);">¥${totalCost.toLocaleString()}</div>
      </div>
    </div>
  `;
}

/**
 * ルート一覧を描画
 */
function renderRoutes() {
  const container = document.getElementById('routesDisplay');

  if (currentTrip.routes.length === 0) {
    container.innerHTML = `
      <div class="route-display">
        <div class="no-sections">
          <div style="font-size: 1.25rem;">ルートが登録されていません</div>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = currentTrip.routes.map((route, index) => renderRoute(route, index)).join('');
}

/**
 * ルートを描画
 */
function renderRoute(route, index) {
  if (route.sections.length === 0) {
    return `
      <div class="route-display">
        <div class="route-display-header">
          <h2 class="route-display-title">
            <span>${escapeHtml(route.routeName)}</span>
          </h2>
          <div class="route-display-date">${route.date}</div>
        </div>
        <div class="no-sections">
          <div>区間が登録されていません</div>
        </div>
      </div>
    `;
  }

  return `
    <div class="route-display">
      <div class="route-display-header">
        <h2 class="route-display-title">
          <span>${escapeHtml(route.routeName)}</span>
        </h2>
        <div class="route-display-date">${route.date}</div>
      </div>
      
      <div class="timetable">
        ${route.sections.map((section, sectionIndex) => renderSection(section, sectionIndex)).join('')}
      </div>
    </div>
  `;
}

/**
 * 区間を描画
 */
function renderSection(section, index) {
  const fare = parseInt(section.fare) || 0;
  const extraFare = parseInt(section.extraFare) || 0;
  const total = fare + extraFare;

  return `
    <div class="timetable-section">
      <!-- 出発駅 -->
      <div class="timetable-station">
        <div class="station-marker departure"></div>
        <div class="station-info">
          <div class="station-name">${escapeHtml(section.from)}</div>
          <div class="station-time">${section.departureTime} 発</div>
          ${section.departurePlatform ? `
            <div class="station-platform">${section.departurePlatform}番線</div>
          ` : ''}
        </div>
      </div>
      
      <!-- 区間情報 -->
      <div class="section-details">
        <div class="section-train-info">
          ${section.company ? `
            <div class="train-info-item">
              <div class="train-info-label">会社</div>
              <div class="train-info-value">${escapeHtml(section.company)}</div>
            </div>
          ` : ''}
          
          <div class="train-info-item">
            <div class="train-info-label">路線</div>
            <div class="train-info-value highlight">${escapeHtml(section.line)}</div>
          </div>
          
          <div class="train-info-item">
            <div class="train-info-label">種別</div>
            <div class="train-info-value highlight">${escapeHtml(section.type)}</div>
          </div>
          
          ${section.trainName ? `
            <div class="train-info-item">
              <div class="train-info-label">列車名</div>
              <div class="train-info-value">${escapeHtml(section.trainName)}</div>
            </div>
          ` : ''}
          
          ${section.trainNumber ? `
            <div class="train-info-item">
              <div class="train-info-label">列車番号</div>
              <div class="train-info-value">${escapeHtml(section.trainNumber)}</div>
            </div>
          ` : ''}
          
          ${section.car ? `
            <div class="train-info-item">
              <div class="train-info-label">号車</div>
              <div class="train-info-value">${escapeHtml(section.car)}号車</div>
            </div>
          ` : ''}
          
          ${section.seat ? `
            <div class="train-info-item">
              <div class="train-info-label">座席</div>
              <div class="train-info-value">${escapeHtml(section.seat)}</div>
            </div>
          ` : ''}
        </div>
        
        ${section.startStation || section.endStation ? `
          <div class="section-route-info">
            ${section.startStation ? `<span>始発: ${escapeHtml(section.startStation)}</span>` : ''}
            ${section.startStation && section.endStation ? `<span class="route-arrow">→</span>` : ''}
            ${section.endStation ? `<span>終着: ${escapeHtml(section.endStation)}</span>` : ''}
          </div>
        ` : ''}
        
        ${fare > 0 || extraFare > 0 ? `
          <div class="section-fare-info">
            ${fare > 0 ? `
              <div class="fare-item">
                <div class="fare-label">運賃</div>
                <div class="fare-value">¥${fare.toLocaleString()}</div>
              </div>
            ` : ''}
            
            ${extraFare > 0 ? `
              <div class="fare-item">
                <div class="fare-label">特別料金</div>
                <div class="fare-value">¥${extraFare.toLocaleString()}</div>
              </div>
            ` : ''}
            
            ${total > 0 ? `
              <div class="fare-item fare-total">
                <div class="fare-label">合計</div>
                <div class="fare-value">¥${total.toLocaleString()}</div>
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>
      
      <!-- 到着駅 -->
      <div class="timetable-station">
        <div class="station-marker arrival"></div>
        <div class="station-info">
          <div class="station-name">${escapeHtml(section.to)}</div>
          <div class="station-time">${section.arrivalTime} 着</div>
          ${section.arrivalPlatform ? `
            <div class="station-platform">${section.arrivalPlatform}番線</div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

/**
 * 現在の旅程をJSON出力
 */
function exportCurrentTrip() {
  if (currentTrip) {
    exportToJSON(currentTrip);
  }
}

/**
 * エラー表示
 */
function showError(message) {
  const header = document.getElementById('tripHeader');
  const display = document.getElementById('routesDisplay');

  header.innerHTML = `
    <div style="text-align: center; padding: var(--spacing-2xl);">
      <h2 style="color: var(--error); margin-bottom: 1rem;">${message}</h2>
      <a href="list.html" class="btn btn-primary">
        一覧に戻る
      </a>
    </div>
  `;
  display.innerHTML = '';
}

/**
 * HTMLエスケープ
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
