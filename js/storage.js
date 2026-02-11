// ========================================
// ローカルストレージ管理
// ========================================

const STORAGE_KEY = 'routenote_trips';

/**
 * UUID生成
 */
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * すべての旅程を取得
 */
function getAllTrips() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('データの読み込みに失敗しました:', error);
        return [];
    }
}

/**
 * 旅程を保存
 */
function saveTrip(tripData) {
    try {
        const trips = getAllTrips();

        // IDがない場合は新規作成
        if (!tripData.id) {
            tripData.id = generateUUID();
            tripData.createdAt = new Date().toISOString();
            trips.push(tripData);
        } else {
            // 既存データを更新
            const index = trips.findIndex(t => t.id === tripData.id);
            if (index !== -1) {
                tripData.updatedAt = new Date().toISOString();
                trips[index] = tripData;
            } else {
                tripData.createdAt = new Date().toISOString();
                trips.push(tripData);
            }
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
        return true;
    } catch (error) {
        console.error('データの保存に失敗しました:', error);
        return false;
    }
}

/**
 * IDで旅程を取得
 */
function getTripById(id) {
    const trips = getAllTrips();
    return trips.find(t => t.id === id);
}

/**
 * 旅程を削除
 */
function deleteTrip(id) {
    try {
        const trips = getAllTrips();
        const filtered = trips.filter(t => t.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
        return true;
    } catch (error) {
        console.error('データの削除に失敗しました:', error);
        return false;
    }
}

/**
 * 複数の旅程を削除
 */
function deleteTrips(ids) {
    try {
        const trips = getAllTrips();
        const filtered = trips.filter(t => !ids.includes(t.id));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
        return true;
    } catch (error) {
        console.error('データの削除に失敗しました:', error);
        return false;
    }
}

/**
 * すべての旅程を削除
 */
function clearAllTrips() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return true;
    } catch (error) {
        console.error('データのクリアに失敗しました:', error);
        return false;
    }
}

/**
 * JSON形式でエクスポート
 */
function exportToJSON(tripData) {
    const json = JSON.stringify(tripData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `routenote_${tripData.tripName || 'trip'}_${new Date().getTime()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * JSONファイルからインポート
 */
function importFromJSON(file, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            callback(null, data);
        } catch (error) {
            callback(error, null);
        }
    };
    reader.readAsText(file);
}
