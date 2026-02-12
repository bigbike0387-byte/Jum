/**
 * ============================================
 * qr.js - ระบบสร้างและจัดการ QR Code
 * ============================================
 * ฟังก์ชันหลัก:
 * - สร้าง QR Code สำหรับแต่ละโต๊ะ
 * - จัดการ URL สำหรับสแกน
 * - ระบบพิมพ์ QR Code
 */

/**
 * สร้าง URL สำหรับเข้าสู่ระบบพร้อมเลขโต๊ะ
 * @param {number} tableNumber - เลขโต๊ะ
 * @returns {string} URL สำหรับสแกน
 */
function generateTableURL(tableNumber) {
    // ดึง URL ปัจจุบันและสร้างลิงก์ไปยังหน้า login
    const baseUrl = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
    return `${baseUrl}login.html?table=${tableNumber}`;
}

/**
 * สร้าง QR Code สำหรับโต๊ะ
 * @param {number} tableNumber - เลขโต๊ะ
 * @param {string} containerId - ID ของ container ที่จะแสดง QR Code
 */
function generateQRCode(tableNumber, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const url = generateTableURL(tableNumber);

    // สร้าง QR Code โดยใช้ Google Chart API (ไม่ต้องติดตั้ง library เพิ่ม)
    const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=${encodeURIComponent(url)}&choe=UTF-8`;

    container.innerHTML = `
        <div class="qr-item">
            <img src="${qrUrl}" alt="QR Code โต๊ะ ${tableNumber}" style="width: 150px; height: 150px;">
            <div class="qr-table-num">โต๊ะ ${tableNumber}</div>
            <small style="color: var(--text-secondary); display: block; margin-top: 5px;">สแกนเพื่อสั่งอาหาร</small>
        </div>
    `;

    return qrUrl;
}

/**
 * สร้าง QR Code หลายโต๊ะพร้อมกัน
 * @param {number} startTable - โต๊ะเริ่มต้น
 * @param {number} endTable - โต๊ะสุดท้าย
 * @param {string} containerId - ID ของ container
 */
function generateMultipleQRCodes(startTable, endTable, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let html = '';
    for (let i = startTable; i <= endTable; i++) {
        const url = generateTableURL(i);
        const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=${encodeURIComponent(url)}&choe=UTF-8`;

        html += `
            <div class="qr-item" style="
                background: white;
                padding: 20px;
                border-radius: 12px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                text-align: center;
                margin: 10px;
                display: inline-block;
            ">
                <img src="${qrUrl}" alt="QR Code โต๊ะ ${i}" style="width: 150px; height: 150px; display: block; margin: 0 auto 10px;">
                <div style="font-size: 18px; font-weight: 600; color: var(--primary-color);">โต๊ะ ${i}</div>
                <small style="color: var(--text-secondary); display: block; margin-top: 5px; font-size: 11px;">สแกนเพื่อสั่งอาหาร</small>
                <button class="btn btn-sm btn-secondary" style="margin-top: 10px;" onclick="printQRCode(${i})">
                    🖨️ พิมพ์
                </button>
            </div>
        `;
    }

    container.innerHTML = html;
}

/**
 * พิมพ์ QR Code
 * @param {number} tableNumber - เลขโต๊ะที่ต้องการพิมพ์
 */
function printQRCode(tableNumber) {
    const url = generateTableURL(tableNumber);
    const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=${encodeURIComponent(url)}&choe=UTF-8`;

    // เปิดหน้าต่างใหม่สำหรับพิมพ์
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>QR Code โต๊ะ ${tableNumber}</title>
            <style>
                body {
                    font-family: 'Segoe UI', sans-serif;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    margin: 0;
                    background: white;
                }
                .qr-container {
                    text-align: center;
                    padding: 40px;
                    border: 2px dashed #ccc;
                    border-radius: 12px;
                }
                .qr-image {
                    width: 250px;
                    height: 250px;
                    margin-bottom: 20px;
                }
                .table-number {
                    font-size: 32px;
                    font-weight: 700;
                    color: #2196F3;
                    margin-bottom: 10px;
                }
                .instructions {
                    color: #666;
                    font-size: 14px;
                    margin-top: 10px;
                }
                .restaurant-name {
                    font-size: 18px;
                    font-weight: 600;
                    margin-bottom: 20px;
                    color: #333;
                }
                @media print {
                    body { background: white; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="qr-container">
                <div class="restaurant-name">🍽️ ระบบสั่งอาหาร QR Code</div>
                <img src="${qrUrl}" class="qr-image" alt="QR Code">
                <div class="table-number">โต๊ะ ${tableNumber}</div>
                <div class="instructions">
                    1. สแกน QR Code ด้วยโทรศัพท์<br>
                    2. เข้าสู่ระบบหรือสมัครสมาชิก<br>
                    3. เริ่มสั่งอาหารได้เลย!
                </div>
            </div>
            <button class="no-print" onclick="window.print()" style="
                margin-top: 30px;
                padding: 12px 24px;
                background: #2196F3;
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-size: 16px;
            ">🖨️ พิมพ์ QR Code</button>
        </body>
        </html>
    `);
    printWindow.document.close();
}

/**
 * ดึงเลขโต๊ะจาก URL parameters
 * @returns {string|null} เลขโต๊ะหรือ null
 */
function getTableFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('table');
}

/**
 * บันทึกเลขโต๊ะลง sessionStorage
 * @param {string} tableNumber - เลขโต๊ะ
 */
function saveTableNumber(tableNumber) {
    if (tableNumber) {
        sessionStorage.setItem('assignedTable', tableNumber);
        console.log(`✅ QR: บันทึกเลขโต๊ะ ${tableNumber} แล้ว`);
    }
}

/**
 * ดึงเลขโต๊ะที่บันทึกไว้
 * @returns {string|null} เลขโต๊ะ
 */
function getSavedTableNumber() {
    return sessionStorage.getItem('assignedTable');
}

/**
 * ล้างข้อมูลโต๊ะ
 */
function clearTableNumber() {
    sessionStorage.removeItem('assignedTable');
}

/**
 * ตรวจสอบว่า URL ปัจจุบันมาจากการสแกน QR Code หรือไม่
 * @returns {boolean} true ถ้ามาจาก QR Code
 */
function isFromQRCode() {
    return getTableFromURL() !== null;
}

/**
 * สร้าง QR Code สำหรับดาวน์โหลดทั้งหมด (Batch Download)
 * @param {number} totalTables - จำนวนโต๊ะทั้งหมด
 */
function generateAllQRCodes(totalTables) {
    const qrCodes = [];

    for (let i = 1; i <= totalTables; i++) {
        const url = generateTableURL(i);
        const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=${encodeURIComponent(url)}&choe=UTF-8`;
        qrCodes.push({
            tableNumber: i,
            qrUrl: qrUrl,
            url: url
        });
    }

    return qrCodes;
}

/**
 * แสดงตัวอย่าง QR Code ทั้งหมดในหน้าเดียวสำหรับพิมพ์
 * @param {number} totalTables - จำนวนโต๊ะ
 */
function printAllQRCodes(totalTables) {
    const qrCodes = generateAllQRCodes(totalTables);

    let qrGrid = '';
    qrCodes.forEach(qr => {
        qrGrid += `
            <div style="
                display: inline-block;
                width: 200px;
                padding: 15px;
                margin: 10px;
                border: 1px solid #ddd;
                border-radius: 8px;
                text-align: center;
                page-break-inside: avoid;
            ">
                <img src="${qr.qrUrl}" style="width: 150px; height: 150px;">
                <div style="font-size: 18px; font-weight: 600; margin-top: 10px; color: #2196F3;">โต๊ะ ${qr.tableNumber}</div>
                <small style="color: #666; font-size: 10px;">สแกนเพื่อสั่งอาหาร</small>
            </div>
        `;
    });

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>QR Codes ทั้งหมด</title>
            <style>
                body {
                    font-family: 'Segoe UI', sans-serif;
                    padding: 20px;
                    background: white;
                }
                .header {
                    text-align: center;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 2px solid #2196F3;
                }
                .qr-grid {
                    text-align: center;
                }
                @media print {
                    body { background: white; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🍽️ ระบบสั่งอาหาร QR Code</h1>
                <p>QR Codes สำหรับทุกโต๊ะ</p>
            </div>
            <div class="qr-grid">
                ${qrGrid}
            </div>
            <div class="no-print" style="text-align: center; margin-top: 30px;">
                <button onclick="window.print()" style="
                    padding: 12px 24px;
                    background: #2196F3;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 16px;
                ">🖨️ พิมพ์ทั้งหมด</button>
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // ตรวจสอบว่ามีเลขโต๊ะใน URL หรือไม่
    const tableFromURL = getTableFromURL();
    if (tableFromURL) {
        saveTableNumber(tableFromURL);
        console.log(`📱 QR: ตรวจพบเลขโต๊ะ ${tableFromURL} จาก QR Code`);
    }
});
