/**
 * ============================================
 * menu.js - ระบบจัดการเมนูอาหาร
 * ============================================
 * ฟังก์ชันหลัก:
 * - จัดการข้อมูลเมนู (เพิ่ม ลบ แก้ไข)
 * - แสดงรายการเมนูในหน้าต่างๆ
 * - จัดหมวดหมู่และป้ายกำกับ
 * - จัดการรูปภาพอาหาร
 */

// ============================================
// ข้อมูลเริ่มต้น (Initial Menu Data)
// ============================================

/**
 * เมนูอาหารตัวอย่าง - จะถูกโหลดครั้งแรกเมื่อเปิดเว็บ
 */
const defaultMenus = [
    {
        id: 'menu_001',
        name: 'ผัดไทยกุ้งสด',
        description: 'เส้นจันท์ผัดกับกุ้งสดตัวโต เต้าหู้ ถั่วงอก กุยช่าย และถั่วลิสงคั่ว',
        price: 85,
        category: 'อาหารจานเดียว',
        image: '🍜',
        tags: ['bestseller', 'spicy'],
        available: true,
        createdAt: new Date().toISOString()
    },
    {
        id: 'menu_002',
        name: 'ต้มยำกุ้ง',
        description: 'ซุปต้มยำรสจัดใส่กุ้งสด 3 ตัว เห็ดฟาง และสมุนไพรไทย',
        price: 120,
        category: 'ซุป',
        image: '🍲',
        tags: ['spicy', 'hot'],
        available: true,
        createdAt: new Date().toISOString()
    },
    {
        id: 'menu_003',
        name: 'ข้าวมันไก่ต้ม',
        description: 'ข้าวมันสูตรต้นตำรับ ไก่ต้มเนื้อนุ่ม พร้อมน้ำจิ้มรสเด็ด',
        price: 60,
        category: 'ข้าว',
        image: '🍚',
        tags: ['bestseller'],
        available: true,
        createdAt: new Date().toISOString()
    },
    {
        id: 'menu_004',
        name: 'กะเพราหมูสับไข่ดาว',
        description: 'กะเพราผัดหมูสับร้อนๆ ท็อปด้วยไข่ดาวกรอบนอกนุ่มใน',
        price: 55,
        category: 'อาหารจานเดียว',
        image: '🍳',
        tags: ['spicy'],
        available: true,
        createdAt: new Date().toISOString()
    },
    {
        id: 'menu_005',
        name: 'ส้มตำไทย',
        description: 'ส้มตำรสแซ่บ ใส่ถั่วฝักยาว มะเขือเทศ และถั่วลิสง',
        price: 50,
        category: 'อาหารอีสาน',
        image: '🥗',
        tags: ['spicy', 'bestseller'],
        available: true,
        createdAt: new Date().toISOString()
    },
    {
        id: 'menu_006',
        name: 'ไก่ทอดกรอบ',
        description: 'ไก่ทอดสูตรพิเศษ กรอบนอกนุ่มใน เสิร์ฟพร้อมซอสสูตรเฉพาะ',
        price: 75,
        category: 'ของทานเล่น',
        image: '🍗',
        tags: ['new'],
        available: true,
        createdAt: new Date().toISOString()
    },
    {
        id: 'menu_007',
        name: 'ชาเย็น',
        description: 'ชาคุณภาพดี หอมกลิ่นนม หวานกำลังดี',
        price: 35,
        category: 'เครื่องดื่ม',
        image: '🧋',
        tags: [],
        available: true,
        createdAt: new Date().toISOString()
    },
    {
        id: 'menu_008',
        name: 'น้ำส้มคั้นสด',
        description: 'น้ำส้มคั้นสด 100% ไม่添加น้ำตาล',
        price: 45,
        category: 'เครื่องดื่ม',
        image: '🍊',
        tags: ['new', 'healthy'],
        available: true,
        createdAt: new Date().toISOString()
    }
];

/**
 * หมวดหมู่เมนูเริ่มต้น
 */
const defaultCategories = [
    'ทั้งหมด',
    'อาหารจานเดียว',
    'ข้าว',
    'ซุป',
    'อาหารอีสาน',
    'ของทานเล่น',
    'เครื่องดื่ม',
    'ของหวาน'
];

// ============================================
// ฟังก์ชันจัดการข้อมูลเมนู (CRUD)
// ============================================

/**
 * เริ่มต้นระบบเมนู - โหลดข้อมูลเริ่มต้นถ้ายังไม่มี
 */
function initializeMenu() {
    if (!localStorage.getItem('menus')) {
        localStorage.setItem('menus', JSON.stringify(defaultMenus));
        console.log('✅ เมนู: โหลดข้อมูลเริ่มต้นแล้ว');
    }

    if (!localStorage.getItem('categories')) {
        localStorage.setItem('categories', JSON.stringify(defaultCategories));
    }
}

/**
 * ดึงรายการเมนูทั้งหมด
 * @returns {Array} รายการเมนู
 */
function getAllMenus() {
    return JSON.parse(localStorage.getItem('menus')) || [];
}

/**
 * ดึงเมนูตาม ID
 * @param {string} menuId - ID ของเมนู
 * @returns {Object|null} ข้อมูลเมนู
 */
function getMenuById(menuId) {
    const menus = getAllMenus();
    return menus.find(menu => menu.id === menuId) || null;
}

/**
 * ดึงเมนูตามหมวดหมู่
 * @param {string} category - ชื่อหมวดหมู่
 * @returns {Array} รายการเมนูในหมวดหมู่นั้น
 */
function getMenusByCategory(category) {
    const menus = getAllMenus();
    if (category === 'ทั้งหมด') {
        return menus.filter(menu => menu.available);
    }
    return menus.filter(menu => menu.category === category && menu.available);
}

/**
 * เพิ่มเมนูใหม่
 * @param {Object} menuData - ข้อมูลเมนูใหม่
 * @returns {boolean} สำเร็จหรือไม่
 */
function addMenu(menuData) {
    try {
        const menus = getAllMenus();

        const newMenu = {
            id: 'menu_' + Date.now(),
            name: menuData.name,
            description: menuData.description || '',
            price: parseFloat(menuData.price),
            category: menuData.category,
            image: menuData.image || '🍽️',
            tags: menuData.tags || [],
            available: true,
            createdAt: new Date().toISOString()
        };

        menus.push(newMenu);
        localStorage.setItem('menus', JSON.stringify(menus));

        // บันทึกประวัติการแก้ไข
        addMenuHistory('add', newMenu);

        return true;
    } catch (error) {
        console.error('❌ ไม่สามารถเพิ่มเมนูได้:', error);
        return false;
    }
}

/**
 * แก้ไขเมนู
 * @param {string} menuId - ID ของเมนู
 * @param {Object} updatedData - ข้อมูลที่ต้องการแก้ไข
 * @returns {boolean} สำเร็จหรือไม่
 */
function updateMenu(menuId, updatedData) {
    try {
        const menus = getAllMenus();
        const index = menus.findIndex(menu => menu.id === menuId);

        if (index === -1) return false;

        menus[index] = { ...menus[index], ...updatedData, updatedAt: new Date().toISOString() };
        localStorage.setItem('menus', JSON.stringify(menus));

        // บันทึกประวัติการแก้ไข
        addMenuHistory('update', menus[index]);

        return true;
    } catch (error) {
        console.error('❌ ไม่สามารถแก้ไขเมนูได้:', error);
        return false;
    }
}

/**
 * ลบเมนู (soft delete - เปลี่ยนสถานะเป็นไม่พร้อมขาย)
 * @param {string} menuId - ID ของเมนู
 * @returns {boolean} สำเร็จหรือไม่
 */
function deleteMenu(menuId) {
    return updateMenu(menuId, { available: false });
}

/**
 * ลบเมนูถาวร
 * @param {string} menuId - ID ของเมนู
 * @returns {boolean} สำเร็จหรือไม่
 */
function permanentlyDeleteMenu(menuId) {
    try {
        let menus = getAllMenus();
        menus = menus.filter(menu => menu.id !== menuId);
        localStorage.setItem('menus', JSON.stringify(menus));
        return true;
    } catch (error) {
        console.error('❌ ไม่สามารถลบเมนูได้:', error);
        return false;
    }
}

// ============================================
// ฟังก์ชันแสดงผลเมนู (Rendering)
// ============================================

/**
 * สร้าง HTML สำหรับการ์ดเมนู
 * @param {Object} menu - ข้อมูลเมนู
 * @param {boolean} showActions - แสดงปุ่มจัดการหรือไม่ (สำหรับเจ้าของร้าน)
 * @returns {string} HTML string
 */
function createMenuCard(menu, showActions = false) {
    const tagsHtml = menu.tags.map(tag => {
        const tagClasses = {
            'bestseller': 'bestseller',
            'new': 'new',
            'spicy': 'spicy',
            'hot': 'spicy',
            'healthy': 'new'
        };
        const tagLabels = {
            'bestseller': '🔥 ขายดี',
            'new': '✨ ใหม่',
            'spicy': '🌶️ เผ็ด',
            'hot': '♨️ ร้อน',
            'healthy': '🥗 สุขภาพ'
        };
        return `<span class="tag ${tagClasses[tag] || ''}">${tagLabels[tag] || tag}</span>`;
    }).join('');

    let actionsHtml = '';
    if (showActions) {
        actionsHtml = `
            <div class="menu-item-actions">
                <button class="btn btn-sm btn-secondary" onclick="editMenu('${menu.id}')">✏️ แก้ไข</button>
                <button class="btn btn-sm btn-danger" onclick="deleteMenu('${menu.id}')">🗑️ ลบ</button>
            </div>
        `;
    } else {
        actionsHtml = `
            <div class="menu-item-actions">
                <button class="btn btn-primary" onclick="addToCart('${menu.id}')">🛒 เพิ่มลงตะกร้า</button>
            </div>
        `;
    }

    return `
        <div class="menu-item" data-id="${menu.id}">
            <div class="menu-item-image">${menu.image}</div>
            <div class="menu-item-content">
                <div class="menu-item-header">
                    <div>
                        <div class="menu-item-title">${menu.name}</div>
                        <div class="menu-item-tags">${tagsHtml}</div>
                    </div>
                    <div class="menu-item-price">฿${menu.price}</div>
                </div>
                <div class="menu-item-description">${menu.description}</div>
                ${actionsHtml}
            </div>
        </div>
    `;
}

/**
 * แสดงรายการเมนูในหน้า
 * @param {string} containerId - ID ของ container
 * @param {string} category - หมวดหมู่ที่ต้องการแสดง (optional)
 * @param {boolean} showActions - แสดงปุ่มจัดการหรือไม่
 */
function renderMenus(containerId, category = 'ทั้งหมด', showActions = false) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const menus = getMenusByCategory(category);

    if (menus.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🍽️</div>
                <h3>ไม่พบรายการอาหาร</h3>
                <p>ยังไม่มีเมนูในหมวดหมู่นี้</p>
            </div>
        `;
        return;
    }

    container.innerHTML = menus.map(menu => createMenuCard(menu, showActions)).join('');
}

/**
 * สร้างตัวกรองหมวดหมู่
 * @param {string} containerId - ID ของ container
 * @param {Function} onChange - Callback เมื่อเลือกหมวดหมู่
 */
function renderCategoryFilter(containerId, onChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const categories = JSON.parse(localStorage.getItem('categories')) || defaultCategories;

    container.innerHTML = categories.map(cat => `
        <button class="category-btn ${cat === 'ทั้งหมด' ? 'active' : ''}" 
                data-category="${cat}" onclick="filterByCategory('${cat}')">
            ${cat}
        </button>
    `).join('');
}

// ============================================
// ฟังก์ชันจัดการหมวดหมู่
// ============================================

/**
 * เพิ่มหมวดหมู่ใหม่
 * @param {string} categoryName - ชื่อหมวดหมู่
 * @returns {boolean} สำเร็จหรือไม่
 */
function addCategory(categoryName) {
    try {
        const categories = JSON.parse(localStorage.getItem('categories')) || defaultCategories;

        if (categories.includes(categoryName)) {
            return false; // มีหมวดหมู่นี้อยู่แล้ว
        }

        categories.push(categoryName);
        localStorage.setItem('categories', JSON.stringify(categories));
        return true;
    } catch (error) {
        console.error('❌ ไม่สามารถเพิ่มหมวดหมู่ได้:', error);
        return false;
    }
}

/**
 * ดึงรายการหมวดหมู่ทั้งหมด
 * @returns {Array} รายการหมวดหมู่
 */
function getAllCategories() {
    return JSON.parse(localStorage.getItem('categories')) || defaultCategories;
}

// ============================================
// ฟังก์ชันประวัติการแก้ไขเมนู
// ============================================

/**
 * บันทึกประวัติการแก้ไขเมนู
 * @param {string} action - การกระทำ (add, update, delete)
 * @param {Object} menuData - ข้อมูลเมนู
 */
function addMenuHistory(action, menuData) {
    const history = JSON.parse(localStorage.getItem('menuHistory')) || [];

    history.push({
        id: generateId(),
        action: action,
        menuId: menuData.id,
        menuName: menuData.name,
        timestamp: new Date().toISOString(),
        user: getCurrentUser()?.username || 'system'
    });

    // เก็บเฉพาะ 100 รายการล่าสุด
    if (history.length > 100) {
        history.shift();
    }

    localStorage.setItem('menuHistory', JSON.stringify(history));
}

/**
 * ดึงประวัติการแก้ไขเมนู
 * @returns {Array} ประวัติการแก้ไข
 */
function getMenuHistory() {
    return JSON.parse(localStorage.getItem('menuHistory')) || [];
}

// ============================================
// ฟังก์ชัน Utility
// ============================================

/**
 * สร้าง ID แบบสุ่ม
 * @returns {string} ID ที่ไม่ซ้ำกัน
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * ดึงข้อมูลผู้ใช้ปัจจุบัน (จาก auth.js)
 * @returns {Object|null} ข้อมูลผู้ใช้
 */
function getCurrentUser() {
    const userData = sessionStorage.getItem('currentUser');
    return userData ? JSON.parse(userData) : null;
}

// ============================================
// Event Listeners & Initialization
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initializeMenu();
});
