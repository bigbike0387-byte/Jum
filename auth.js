/**
 * ============================================
 * auth.js - ระบบยืนยันตัวตนและการจัดการผู้ใช้
 * ============================================
 * ฟังก์ชันหลัก:
 * - จัดการการลงทะเบียนและเข้าสู่ระบบ
 * - ตรวจสอบสิทธิ์การเข้าถึง
 * - จัดการ localStorage สำหรับข้อมูลผู้ใช้
 * - ตรวจสอบสถานะการล็อกอิน
 */

// ============================================
// ข้อมูลเริ่มต้น (Initial Data)
// ============================================

/**
 * ฟังก์ชันเริ่มต้นระบบ - สร้างข้อมูลผู้ใช้ตัวอย่าง
 * ถูกเรียกใช้ครั้งแรกเมื่อเปิดเว็บไซต์
 */
function initializeAuth() {
    // ตรวจสอบว่ามีข้อมูลผู้ใช้อยู่แล้วหรือไม่
    if (!localStorage.getItem('users')) {
        // สร้างข้อมูลผู้ใช้เริ่มต้น
        const defaultUsers = [
            {
                id: 'owner_001',
                username: 'owner',
                password: '123456',
                fullName: 'เจ้าของร้าน',
                role: 'owner',
                phone: '081-234-5678',
                createdAt: new Date().toISOString()
            },
            {
                id: 'staff_001',
                username: 'staff',
                password: '123456',
                fullName: 'พนักงานครัว',
                role: 'staff',
                phone: '082-345-6789',
                createdAt: new Date().toISOString()
            },
            {
                id: 'cust_001',
                username: 'customer',
                password: '123456',
                fullName: 'ลูกค้าทดลอง',
                role: 'customer',
                phone: '083-456-7890',
                createdAt: new Date().toISOString()
            }
        ];

        localStorage.setItem('users', JSON.stringify(defaultUsers));
        console.log('✅ ระบบ: สร้างข้อมูลผู้ใช้เริ่มต้นแล้ว');
    }
}

// ============================================
// ฟังก์ชันการลงทะเบียน (Register)
// ============================================

/**
 * จัดการการสมัครสมาชิก
 * @param {Event} event - Event object จากฟอร์ม
 */
function handleRegister(event) {
    event.preventDefault();

    // ดึงค่าจากฟอร์ม
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const fullName = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const role = document.getElementById('role').value;

    // ตรวจสอบความถูกต้องของข้อมูล
    if (password !== confirmPassword) {
        showToast('❌ รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง', 'error');
        return;
    }

    if (username.length < 4) {
        showToast('❌ ชื่อผู้ใช้ต้องมีอย่างน้อย 4 ตัวอักษร', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('❌ รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร', 'error');
        return;
    }

    // ดึงข้อมูลผู้ใช้ทั้งหมด
    const users = JSON.parse(localStorage.getItem('users')) || [];

    // ตรวจสอบว่ามีชื่อผู้ใช้ซ้ำหรือไม่
    if (users.some(user => user.username === username)) {
        showToast('❌ ชื่อผู้ใช้นี้มีอยู่ในระบบแล้ว', 'error');
        return;
    }

    // สร้างข้อมูลผู้ใช้ใหม่
    const newUser = {
        id: generateId(),
        username: username,
        password: password,
        fullName: fullName || username,
        role: role,
        phone: phone,
        createdAt: new Date().toISOString()
    };

    // เพิ่มผู้ใช้ใหม่ลงในระบบ
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    showToast('✅ สมัครสมาชิกสำเร็จ! กำลังพาไปหน้าเข้าสู่ระบบ...', 'success');

    // รอ 1.5 วินาทีแล้ว redirect ไปหน้า login
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
}

// ============================================
// ฟังก์ชันเข้าสู่ระบบ (Login)
// ============================================

/**
 * จัดการการเข้าสู่ระบบ
 * @param {Event} event - Event object จากฟอร์ม
 */
function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const tableNumber = document.getElementById('tableNumber').value;

    // ดึงข้อมูลผู้ใช้
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        showToast('❌ ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', 'error');
        return;
    }

    // บันทึกข้อมูลผู้ใช้ลง sessionStorage (จะหายเมื่อปิดเบราว์เซอร์)
    const sessionData = {
        userId: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        loginTime: new Date().toISOString()
    };

    // ถ้าเป็นลูกค้าและมีเลขโต๊ะ ให้บันทึกด้วย
    if (user.role === 'customer' && tableNumber) {
        sessionData.tableNumber = tableNumber;
        sessionStorage.setItem('assignedTable', tableNumber);
    }

    sessionStorage.setItem('currentUser', JSON.stringify(sessionData));

    showToast(`✅ ยินดีต้อนรับ ${user.fullName}!`, 'success');

    // Redirect ตามบทบาท
    setTimeout(() => {
        redirectByRole(user.role);
    }, 1000);
}

/**
 * นำทางไปยังหน้าตามบทบาท
 * @param {string} role - บทบาทของผู้ใช้ (owner, staff, customer)
 */
function redirectByRole(role) {
    switch(role) {
        case 'owner':
            window.location.href = 'owner.html';
            break;
        case 'staff':
            window.location.href = 'staff.html';
            break;
        case 'customer':
            // ตรวจสอบว่ามีเลขโต๊ะหรือไม่
            const tableNum = sessionStorage.getItem('assignedTable');
            if (tableNum) {
                window.location.href = `customer.html?table=${tableNum}`;
            } else {
                window.location.href = 'customer.html';
            }
            break;
        default:
            window.location.href = 'login.html';
    }
}

// ============================================
// ฟังก์ชันตรวจสอบสิทธิ์ (Authorization)
// ============================================

/**
 * ตรวจสอบว่าผู้ใช้ล็อกอินอยู่หรือไม่
 * @returns {boolean} true ถ้าล็อกอินแล้ว
 */
function isLoggedIn() {
    return sessionStorage.getItem('currentUser') !== null;
}

/**
 * ดึงข้อมูลผู้ใช้ปัจจุบัน
 * @returns {Object|null} ข้อมูลผู้ใช้หรือ null ถ้ายังไม่ล็อกอิน
 */
function getCurrentUser() {
    const userData = sessionStorage.getItem('currentUser');
    return userData ? JSON.parse(userData) : null;
}

/**
 * ตรวจสอบสิทธิ์การเข้าถึงหน้า
 * @param {string} allowedRoles - บทบาทที่อนุญาต (array หรือ string)
 */
function checkAuth(allowedRoles) {
    const currentUser = getCurrentUser();

    if (!currentUser) {
        showToast('⚠️ กรุณาเข้าสู่ระบบก่อน', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return false;
    }

    // แปลง allowedRoles เป็น array ถ้าเป็น string
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    if (!roles.includes(currentUser.role)) {
        showToast('⛔ คุณไม่มีสิทธิ์เข้าถึงหน้านี้', 'error');
        setTimeout(() => {
            redirectByRole(currentUser.role);
        }, 1500);
        return false;
    }

    return true;
}

/**
 * อัปเดต sidebar ตามข้อมูลผู้ใช้
 */
function updateUserInterface() {
    const user = getCurrentUser();
    if (!user) return;

    // อัปเดตชื่อผู้ใช้ใน sidebar
    const userNameEl = document.getElementById('sidebarUserName');
    const userRoleEl = document.getElementById('sidebarUserRole');

    if (userNameEl) userNameEl.textContent = user.fullName;
    if (userRoleEl) {
        const roleLabels = {
            'owner': 'เจ้าของร้าน',
            'staff': 'พนักงานครัว',
            'customer': 'ลูกค้า'
        };
        userRoleEl.textContent = roleLabels[user.role] || user.role;
    }
}

// ============================================
// ฟังก์ชันออกจากระบบ (Logout)
// ============================================

/**
 * ออกจากระบบ
 */
function logout() {
    // ลบข้อมูล session
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('assignedTable');
    sessionStorage.removeItem('cart');

    showToast('👋 ออกจากระบบสำเร็จ', 'success');

    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}

// ============================================
// Utility Functions
// ============================================

/**
 * สร้าง ID แบบสุ่ม
 * @returns {string} ID ที่ไม่ซ้ำกัน
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * แสดง Toast Notification
 * @param {string} message - ข้อความ
 * @param {string} type - ประเภท (success, error, warning)
 */
function showToast(message, type = 'success') {
    // สร้าง container ถ้ายังไม่มี
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    // สร้าง toast element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    // ลบอัตโนมัติหลัง 3 วินาที
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// Event Listeners
// ============================================

// เริ่มต้นระบบเมื่อโหลดหน้า
document.addEventListener('DOMContentLoaded', function() {
    initializeAuth();

    // ผูก event กับฟอร์มลงทะเบียน
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // ผูก event กับฟอร์มเข้าสู่ระบบ
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // ผูก event กับปุ่ม logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // อัปเดต UI ตามผู้ใช้
    updateUserInterface();
});
