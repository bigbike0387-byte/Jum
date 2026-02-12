    };

    reader.readAsText(file);
}

/**
 * ดาวน์โหลดไฟล์
 * @param {Blob} blob - Blob ของไฟล์
 * @param {string} filename - ชื่อไฟล์
 */
function downloadFile(blob, filename) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * รีเซ็ตข้อมูลระบบ
 * @param {string} type - ประเภทการรีเซ็ต (all, orders, sales)
 */
function resetSystemData(type = 'all') {
    const confirmMsg = {
        'all': '⚠️ คุณแน่ใจหรือไม่ที่จะล้างข้อมูลทั้งหมด? การกระทำนี้ไม่สามารถย้อนกลับได้',
        'orders': 'ล้างข้อมูลออเดอร์ทั้งหมด?',
        'sales': 'ล้างข้อมูลยอดขายทั้งหมด?'
    };

    if (!confirm(confirmMsg[type] || confirmMsg['all'])) {
        return;
    }

    switch(type) {
        case 'all':
            localStorage.clear();
            sessionStorage.clear();
            showToast('🗑️ ล้างข้อมูลทั้งหมดแล้ว กำลังรีเฟรช...', 'success');
            setTimeout(() => location.reload(), 1500);
            break;
        case 'orders':
            localStorage.removeItem('orders');
            showToast('🗑️ ล้างข้อมูลออเดอร์แล้ว', 'success');
            break;
        case 'sales':
            localStorage.removeItem('salesReports');
            showToast('🗑️ ล้างข้อมูลยอดขายแล้ว', 'success');
            break;
    }
}

/**
 * จัดการปัญหาที่แจ้งเข้ามา
 * @param {string} issueId - ID ของปัญหา
 * @param {string} action - การกระทำ (resolve, dismiss)
 * @param {string} note - บันทึกการแก้ไข
 */
function handleIssue(issueId, action, note = '') {
    const issues = JSON.parse(localStorage.getItem('issues')) || [];
    const index = issues.findIndex(i => i.id === issueId);

    if (index === -1) return false;

    if (action === 'resolve') {
        issues[index].status = 'resolved';
        issues[index].resolvedAt = new Date().toISOString();
        issues[index].resolutionNote = note;

        // ส่งการแจ้งเตือนกลับไปยังผู้แจ้ง
        createNotification('issue_resolved', `ปัญหาของคุณได้รับการแก้ไขแล้ว: ${note}`, issues[index].reporterId);

        showToast('✅ แก้ไขปัญหาและแจ้งผู้ใช้แล้ว', 'success');
    } else if (action === 'dismiss') {
        issues[index].status = 'dismissed';
        showToast('🗑️ ยกเลิกรายการปัญหาแล้ว', 'success');
    }

    localStorage.setItem('issues', JSON.stringify(issues));
    return true;
}

/**
 * ดึงรายการปัญหาทั้งหมด
 * @param {string} status - สถานะที่ต้องการ (all, pending, resolved)
 * @returns {Array} รายการปัญหา
 */
function getAllIssues(status = 'all') {
    const issues = JSON.parse(localStorage.getItem('issues')) || [];

    if (status === 'all') return issues;
    return issues.filter(issue => issue.status === status);
}

/**
 * สร้างปัญหาใหม่ (สำหรับลูกค้าหรือพนักงาน)
 * @param {string} type - ประเภทปัญหา
 * @param {string} description - รายละเอียด
 * @param {string} reporterId - ID ผู้แจ้ง
 * @param {string} tableNumber - เลขโต๊ะ (ถ้ามี)
 */
function createIssue(type, description, reporterId, tableNumber = null) {
    const issues = JSON.parse(localStorage.getItem('issues')) || [];

    const issueTypes = {
        'food_slow': 'อาหารช้า',
        'wrong_order': 'ส่งอาหารผิด',
        'quality': 'คุณภาพอาหาร',
        'service': 'บริการ',
        'other': 'อื่นๆ'
    };

    const newIssue = {
        id: 'ISS' + Date.now(),
        type: type,
        typeLabel: issueTypes[type] || type,
        description: description,
        reporterId: reporterId,
        tableNumber: tableNumber,
        status: 'pending',
        createdAt: new Date().toISOString(),
        resolvedAt: null,
        resolutionNote: ''
    };

    issues.push(newIssue);
    localStorage.setItem('issues', JSON.stringify(issues));

    // แจ้งเตือนเจ้าของร้าน
    createNotification('new_issue', `มีปัญหาใหม่: ${issueTypes[type]} โต๊ะ ${tableNumber || 'ไม่ระบุ'}`, newIssue.id);

    return newIssue;
}

/**
 * ดึงวันที่ปัจจุบันในรูปแบบ YYYY-MM-DD
 * @returns {string} วันที่
 */
function getCurrentDate() {
    const now = new Date();
    return now.getFullYear() + '-' + 
           String(now.getMonth() + 1).padStart(2, '0') + '-' + 
           String(now.getDate()).padStart(2, '0');
}

/**
 * ดึงเวลาปัจจุบันในรูปแบบ HH-MM-SS
 * @returns {string} เวลา
 */
function getCurrentTime() {
    const now = new Date();
    return String(now.getHours()).padStart(2, '0') + '-' + 
           String(now.getMinutes()).padStart(2, '0') + '-' + 
           String(now.getSeconds()).padStart(2, '0');
}

/**
 * ตรวจสอบสถานะระบบ
 * @returns {Object} สถานะระบบ
 */
function checkSystemHealth() {
    const checks = {
        localStorage: typeof(Storage) !== 'undefined',
        localStorageSpace: getLocalStorageSize(),
        sessionStorage: typeof(Storage) !== 'undefined',
        dataIntegrity: checkDataIntegrity()
    };

    return {
        status: checks.localStorage && checks.dataIntegrity ? 'healthy' : 'warning',
        checks: checks,
        timestamp: new Date().toISOString()
    };
}

/**
 * ตรวจสอบความสมบูรณ์ของข้อมูล
 * @returns {boolean} ผลการตรวจสอบ
 */
function checkDataIntegrity() {
    try {
        // ตรวจสอบว่าข้อมูล JSON ทั้งหมดถูกต้อง
        const keys = ['users', 'menus', 'orders', 'salesReports'];
        for (const key of keys) {
            const data = localStorage.getItem(key);
            if (data) {
                JSON.parse(data);
            }
        }
        return true;
    } catch (e) {
        console.error('Data integrity check failed:', e);
        return false;
    }
}

/**
 * คำนวณขนาดข้อมูลใน localStorage
 * @returns {Object} ข้อมูลขนาด
 */
function getLocalStorageSize() {
    let total = 0;
    const sizes = {};

    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            const size = (localStorage[key].length * 2) / 1024; // KB
            sizes[key] = size.toFixed(2) + ' KB';
            total += size;
        }
    }

    return {
        total: total.toFixed(2) + ' KB',
        limit: '5 MB',
        usage: ((total / 5120) * 100).toFixed(2) + '%',
        details: sizes
    };
}

// ============================================
// Helper Functions (from other files)
// ============================================

function getAllOrders() {
    return JSON.parse(localStorage.getItem('orders')) || [];
}

function getAllMenus() {
    return JSON.parse(localStorage.getItem('menus')) || [];
}

function getSalesReports(period) {
    const reports = JSON.parse(localStorage.getItem('salesReports')) || [];

    if (period === 'all') return reports;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return reports.filter(report => {
        const reportDate = new Date(report.date);

        switch(period) {
            case 'today':
                return reportDate >= today;
            case 'week':
                const weekAgo = new Date(today);
                weekAgo.setDate(weekAgo.getDate() - 7);
                return reportDate >= weekAgo;
            case 'month':
                const monthAgo = new Date(today);
                monthAgo.setMonth(monthAgo.getMonth() - 1);
                return reportDate >= monthAgo;
            default:
                return true;
        }
    });
}

function createNotification(type, message, referenceId) {
    const notifications = JSON.parse(localStorage.getItem('notifications')) || [];

    notifications.push({
        id: Date.now().toString(),
        type: type,
        message: message,
        referenceId: referenceId,
        read: false,
        createdAt: new Date().toISOString()
    });

    if (notifications.length > 50) {
        notifications.shift();
    }

    localStorage.setItem('notifications', JSON.stringify(notifications));
}

function showToast(message, type = 'success') {
    if (typeof window.showToast === 'function' && window.showToast !== showToast) {
        window.showToast(message, type);
    } else {
        alert(message);
    }
}
