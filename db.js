/**
 * ============================================
 * db.js - ระบบจัดการฐานข้อมูลขั้นสูง
 * ============================================
 * ฟังก์ชันหลัก:
 * - สำรองข้อมูลอัตโนมัติเป็นไฟล์ JSON
 * - กู้คืนข้อมูลจากไฟล์สำรอง
 * - ซิงค์ข้อมูลระหว่างเครื่องผ่านไฟล์
 * - ป้องกันการสูญหายของข้อมูล
 */

// ============================================
// ค่าคงที่และการตั้งค่า
// ============================================

const DB_CONFIG = {
    AUTO_BACKUP_INTERVAL: 5 * 60 * 1000,  // สำรองทุก 5 นาที
    MAX_BACKUP_FILES: 10,                  // เก็บสำรองสูงสุด 10 ไฟล์
    BACKUP_KEY_PREFIX: 'food_order_backup_',
    LAST_BACKUP_KEY: 'last_backup_time',
    EXPORT_FILENAME: 'food_order_data.json'
};

// ============================================
// ระบบสำรองข้อมูลอัตโนมัติ
// ============================================

/**
 * เริ่มต้นระบบสำรองข้อมูลอัตโนมัติ
 */
function initAutoBackup() {
    // สำรองทันทีเมื่อโหลดหน้า
    performBackup();

    // ตั้งเวลาสำรองอัตโนมัติ
    setInterval(() => {
        performBackup();
    }, DB_CONFIG.AUTO_BACKUP_INTERVAL);

    // สำรองก่อนปิดหน้า
    window.addEventListener('beforeunload', () => {
        performBackup();
    });

    console.log('✅ ระบบสำรองข้อมูลอัตโนมัติทำงานแล้ว');
}

/**
 * ดำเนินการสำรองข้อมูล
 */
function performBackup() {
    const data = collectAllData();
    const timestamp = new Date().toISOString();
    const backupKey = DB_CONFIG.BACKUP_KEY_PREFIX + timestamp;

    try {
        // บันทึกลง localStorage
        localStorage.setItem(backupKey, JSON.stringify(data));
        localStorage.setItem(DB_CONFIG.LAST_BACKUP_KEY, timestamp);

        // ลบสำรองเก่าที่เกิน limit
        cleanupOldBackups();

        console.log('💾 สำรองข้อมูลแล้ว:', new Date(timestamp).toLocaleString('th-TH'));
        return true;
    } catch (e) {
        console.error('❌ สำรองข้อมูลล้มเหลว:', e);
        return false;
    }
}

/**
 * รวบรวมข้อมูลทั้งหมด
 */
function collectAllData() {
    return {
        version: '2.0',
        timestamp: new Date().toISOString(),
        data: {
            users: JSON.parse(localStorage.getItem('users')) || [],
            menus: JSON.parse(localStorage.getItem('menus')) || [],
            orders: JSON.parse(localStorage.getItem('orders')) || [],
            salesReports: JSON.parse(localStorage.getItem('salesReports')) || [],
            chatMessages: JSON.parse(localStorage.getItem('chatMessages')) || [],
            notifications: JSON.parse(localStorage.getItem('notifications')) || [],
            categories: JSON.parse(localStorage.getItem('categories')) || [],
            issues: JSON.parse(localStorage.getItem('issues')) || [],
            menuHistory: JSON.parse(localStorage.getItem('menuHistory')) || []
        }
    };
}

/**
 * ล้างสำรองเก่า
 */
function cleanupOldBackups() {
    const keys = Object.keys(localStorage).filter(key => 
        key.startsWith(DB_CONFIG.BACKUP_KEY_PREFIX)
    );

    if (keys.length > DB_CONFIG.MAX_BACKUP_FILES) {
        // เรียงตามเวลาและลบอันเก่าสุด
        keys.sort();
        const toDelete = keys.slice(0, keys.length - DB_CONFIG.MAX_BACKUP_FILES);
        toDelete.forEach(key => localStorage.removeItem(key));
    }
}

// ============================================
// ระบบ Export/Import ไฟล์
// ============================================

/**
 * ส่งออกข้อมูลทั้งหมดเป็นไฟล์ JSON
 */
function exportDataToFile() {
    const data = collectAllData();
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });

    const filename = `food_order_backup_${formatDateForFilename()}.json`;
    downloadBlob(blob, filename);

    showToast('✅ ส่งออกข้อมูลสำเร็จ: ' + filename, 'success');
    return true;
}

/**
 * นำเข้าข้อมูลจากไฟล์
 * @param {File} file - ไฟล์ JSON
 */
function importDataFromFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);

                // ตรวจสอบความถูกต้องของข้อมูล
                if (!data.data || !data.version) {
                    throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
                }

                // ยืนยันก่อนกู้คืน
                if (!confirm(
                    `📁 พบข้อมูลสำรอง\n` +
                    `วันที่: ${new Date(data.timestamp).toLocaleString('th-TH')}\n` +
                    `เวอร์ชัน: ${data.version}\n\n` +
                    `⚠️ การกู้คืนจะแทนที่ข้อมูลปัจจุบันทั้งหมด\n` +
                    `คุณต้องการดำเนินการต่อหรือไม่?`
                )) {
                    resolve(false);
                    return;
                }

                // กู้คืนข้อมูล
                restoreData(data.data);

                showToast('✅ กู้คืนข้อมูลสำเร็จ! กำลังรีเฟรชหน้า...', 'success');

                setTimeout(() => {
                    location.reload();
                }, 2000);

                resolve(true);

            } catch (error) {
                showToast('❌ ไม่สามารถอ่านไฟล์ได้: ' + error.message, 'error');
                reject(error);
            }
        };

        reader.onerror = () => {
            showToast('❌ เกิดข้อผิดพลาดในการอ่านไฟล์', 'error');
            reject(new Error('File read error'));
        };

        reader.readAsText(file);
    });
}

/**
 * กู้คืนข้อมูล
 */
function restoreData(data) {
    Object.keys(data).forEach(key => {
        if (data[key] !== null && data[key] !== undefined) {
            localStorage.setItem(key, JSON.stringify(data[key]));
        }
    });
}

// ============================================
// ระบบกู้คืนอัตโนมัติ
// ============================================

/**
 * ตรวจสอบและกู้คืนข้อมูลอัตโนมัติ
 */
function checkAndRestoreBackup() {
    // ตรวจสอบว่ามีข้อมูลหลักหรือไม่
    const hasMainData = localStorage.getItem('users') !== null;

    if (hasMainData) {
        return; // มีข้อมูลปกติ ไม่ต้องกู้คืน
    }

    // ค้นหาสำรองล่าสุด
    const backups = getAllBackups();

    if (backups.length === 0) {
        // ไม่มีสำรอง สร้างข้อมูลเริ่มต้น
        console.log('⚠️ ไม่พบข้อมูลสำรอง กำลังสร้างข้อมูลเริ่มต้น...');
        if (typeof initializeAuth === 'function') initializeAuth();
        if (typeof initializeMenu === 'function') initializeMenu();
        return;
    }

    // กู้คืนจากสำรองล่าสุด
    const latestBackup = backups[backups.length - 1];

    if (confirm(
        `🔄 พบข้อมูลสำรองอัตโนมัติ\n` +
        `เวลา: ${new Date(latestBackup.timestamp).toLocaleString('th-TH')}\n\n` +
        `ต้องการกู้คืนข้อมูลหรือไม่?`
    )) {
        restoreData(latestBackup.data);
        showToast('✅ กู้คืนข้อมูลอัตโนมัติสำเร็จ', 'success');
        location.reload();
    } else {
        // สร้างข้อมูลใหม่
        if (typeof initializeAuth === 'function') initializeAuth();
        if (typeof initializeMenu === 'function') initializeMenu();
    }
}

/**
 * ดึงรายการสำรองทั้งหมด
 */
function getAllBackups() {
    const backups = [];

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(DB_CONFIG.BACKUP_KEY_PREFIX)) {
            try {
                const data = JSON.parse(localStorage.getItem(key));
                backups.push({
                    key: key,
                    timestamp: data.timestamp,
                    data: data.data
                });
            } catch (e) {
                console.error('❌ ไม่สามารถอ่านสำรอง:', key);
            }
        }
    }

    // เรียงตามเวลา
    backups.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    return backups;
}

// ============================================
// ระบบซิงค์ข้อมูลผ่านไฟล์
// ============================================

/**
 * สร้างไฟล์ซิงค์สำหรับโอนย้ายข้อมูล
 */
function createSyncFile() {
    const data = collectAllData();

    // เพิ่มข้อมูลเพิ่มเติมสำหรับการซิงค์
    data.syncInfo = {
        source: window.location.hostname,
        createdAt: new Date().toISOString(),
        type: 'full_sync'
    };

    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });

    const filename = `food_order_sync_${formatDateForFilename()}.json`;
    downloadBlob(blob, filename);

    showToast('📤 สร้างไฟล์ซิงค์สำเร็จ', 'success');
    return filename;
}

/**
 * นำเข้าไฟล์ซิงค์ (ผสานข้อมูลแทนการแทนที่)
 * @param {File} file - ไฟล์ซิงค์
 */
function importSyncFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);

                if (!importedData.data) {
                    throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
                }

                // ผสานข้อมูลแทนการแทนที่
                mergeData(importedData.data);

                showToast('✅ ซิงค์ข้อมูลสำเร็จ!', 'success');

                setTimeout(() => {
                    location.reload();
                }, 1500);

                resolve(true);

            } catch (error) {
                showToast('❌ ไม่สามารถซิงค์ข้อมูลได้: ' + error.message, 'error');
                reject(error);
            }
        };

        reader.readAsText(file);
    });
}

/**
 * ผสานข้อมูลจากแหล่งอื่น
 */
function mergeData(importedData) {
    // ผสาน users (ไม่ซ้ำ)
    const currentUsers = JSON.parse(localStorage.getItem('users')) || [];
    const importedUsers = importedData.users || [];

    importedUsers.forEach(user => {
        const exists = currentUsers.some(u => u.id === user.id || u.username === user.username);
        if (!exists) {
            currentUsers.push(user);
        }
    });
    localStorage.setItem('users', JSON.stringify(currentUsers));

    // ผสาน menus (อัปเดตถ้ามี หรือเพิ่มถ้าไม่มี)
    const currentMenus = JSON.parse(localStorage.getItem('menus')) || [];
    const importedMenus = importedData.menus || [];

    importedMenus.forEach(menu => {
        const index = currentMenus.findIndex(m => m.id === menu.id);
        if (index !== -1) {
            // อัปเดตถ้าข้อมูลใหม่กว่า
            if (new Date(menu.updatedAt || 0) > new Date(currentMenus[index].updatedAt || 0)) {
                currentMenus[index] = menu;
            }
        } else {
            currentMenus.push(menu);
        }
    });
    localStorage.setItem('menus', JSON.stringify(currentMenus));

    // ผสาน orders (เพิ่มออเดอร์ที่ไม่มี)
    const currentOrders = JSON.parse(localStorage.getItem('orders')) || [];
    const importedOrders = importedData.orders || [];

    importedOrders.forEach(order => {
        const exists = currentOrders.some(o => o.id === order.id);
        if (!exists) {
            currentOrders.push(order);
        }
    });
    localStorage.setItem('orders', JSON.stringify(currentOrders));

    // ผสาน salesReports
    const currentReports = JSON.parse(localStorage.getItem('salesReports')) || [];
    const importedReports = importedData.salesReports || [];

    importedReports.forEach(report => {
        const exists = currentReports.some(r => r.id === report.id);
        if (!exists) {
            currentReports.push(report);
        }
    });
    localStorage.setItem('salesReports', JSON.stringify(currentReports));

    // ผสาน chatMessages
    const currentMessages = JSON.parse(localStorage.getItem('chatMessages')) || [];
    const importedMessages = importedData.chatMessages || [];

    importedMessages.forEach(msg => {
        const exists = currentMessages.some(m => m.id === msg.id);
        if (!exists) {
            currentMessages.push(msg);
        }
    });
    localStorage.setItem('chatMessages', JSON.stringify(currentMessages));

    console.log('✅ ผสานข้อมูลสำเร็จ');
}

// ============================================
// Utility Functions
// ============================================

/**
 * ดาวน์โหลด Blob เป็นไฟล์
 */
function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * จัดรูปแบบวันที่สำหรับชื่อไฟล์
 */
function formatDateForFilename() {
    const now = new Date();
    return now.getFullYear() + 
           String(now.getMonth() + 1).padStart(2, '0') + 
           String(now.getDate()).padStart(2, '0') + '_' +
           String(now.getHours()).padStart(2, '0') +
           String(now.getMinutes()).padStart(2, '0');
}

/**
 * แสดง Toast Notification
 */
function showToast(message, type = 'success') {
    if (typeof window.showToast === 'function' && window.showToast !== showToast) {
        window.showToast(message, type);
    } else {
        // สร้าง toast เองถ้ายังไม่มี
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                flex-direction: column;
                gap: 10px;
            `;
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease;
            min-width: 300px;
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // ตรวจสอบและกู้คืนข้อมูลอัตโนมัติ
    checkAndRestoreBackup();

    // เริ่มระบบสำรองอัตโนมัติ
    initAutoBackup();

    console.log('✅ ระบบฐานข้อมูลพร้อมใช้งาน');
});
