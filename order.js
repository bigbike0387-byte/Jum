/**
 * ============================================
 * order.js - ระบบจัดการออเดอร์
 * ============================================
 * ฟังก์ชันหลัก:
 * - จัดการตะกร้าสินค้า (Cart)
 * - สร้างและจัดการออเดอร์
 * - อัปเดตสถานะออเดอร์
 * - ระบบแชทระหว่างลูกค้าและครัว
 * - ระบบชำระเงิน
 */

// ============================================
// ตัวแปรสถานะออเดอร์
// ============================================

const ORDER_STATUS = {
    PENDING: 'pending',     // รอทำอาหาร
    COOKING: 'cooking',     // กำลังทำ
    READY: 'ready',         // เสร็จแล้ว
    PAID: 'paid'           // ชำระแล้ว
};

const STATUS_LABELS = {
    'pending': '⏳ รอทำอาหาร',
    'cooking': '👨‍🍳 กำลังทำ',
    'ready': '✅ เสร็จแล้ว',
    'paid': '💰 ชำระแล้ว'
};

// ============================================
// ระบบตะกร้าสินค้า (Shopping Cart)
// ============================================

/**
 * ดึงข้อมูลตะกร้าสินค้า
 * @returns {Array} รายการในตะกร้า
 */
function getCart() {
    const cart = sessionStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

/**
 * บันทึกข้อมูลตะกร้าสินค้า
 * @param {Array} cart - รายการในตะกร้า
 */
function saveCart(cart) {
    sessionStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

/**
 * เพิ่มสินค้าลงตะกร้า
 * @param {string} menuId - ID ของเมนู
 * @param {number} quantity - จำนวน (default: 1)
 * @param {string} note - หมายเหตุพิเศษ
 */
function addToCart(menuId, quantity = 1, note = '') {
    const menus = JSON.parse(localStorage.getItem('menus')) || [];
    const menu = menus.find(m => m.id === menuId);

    if (!menu) {
        showToast('❌ ไม่พบรายการอาหาร', 'error');
        return;
    }

    let cart = getCart();

    // ตรวจสอบว่ามีสินค้านี้ในตะกร้าอยู่แล้วหรือไม่
    const existingItem = cart.find(item => item.menuId === menuId && item.note === note);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            cartId: Date.now().toString(),
            menuId: menu.id,
            name: menu.name,
            price: menu.price,
            image: menu.image,
            quantity: quantity,
            note: note
        });
    }

    saveCart(cart);
    showToast(`✅ เพิ่ม ${menu.name} ลงตะกร้าแล้ว`, 'success');
}

/**
 * อัปเดตจำนวนสินค้าในตะกร้า
 * @param {string} cartId - ID ของรายการในตะกร้า
 * @param {number} quantity - จำนวนใหม่
 */
function updateCartItem(cartId, quantity) {
    let cart = getCart();
    const item = cart.find(item => item.cartId === cartId);

    if (item) {
        if (quantity <= 0) {
            cart = cart.filter(item => item.cartId !== cartId);
        } else {
            item.quantity = quantity;
        }
        saveCart(cart);
    }
}

/**
 * ลบสินค้าออกจากตะกร้า
 * @param {string} cartId - ID ของรายการในตะกร้า
 */
function removeFromCart(cartId) {
    let cart = getCart();
    cart = cart.filter(item => item.cartId !== cartId);
    saveCart(cart);
    showToast('🗑️ ลบรายการออกจากตะกร้าแล้ว', 'success');
}

/**
 * คำนวณยอดรวมในตะกร้า
 * @returns {number} ยอดรวม
 */
function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * ล้างตะกร้าสินค้า
 */
function clearCart() {
    sessionStorage.removeItem('cart');
    updateCartUI();
}

// ============================================
// ระบบออเดอร์ (Orders)
// ============================================

/**
 * สร้างออเดอร์ใหม่
 * @returns {Object|null} ข้อมูลออเดอร์ที่สร้าง หรือ null ถ้าไม่สำเร็จ
 */
function createOrder() {
    const cart = getCart();
    if (cart.length === 0) {
        showToast('⚠️ ตะกร้าสินค้าว่างเปล่า', 'warning');
        return null;
    }

    const currentUser = getCurrentUser();
    const tableNumber = sessionStorage.getItem('assignedTable') || 'ไม่ระบุ';

    const order = {
        id: 'ORD' + Date.now(),
        tableNumber: tableNumber,
        customerId: currentUser ? currentUser.userId : 'guest',
        customerName: currentUser ? currentUser.fullName : 'ลูกค้าทั่วไป',
        items: [...cart],
        total: getCartTotal(),
        status: ORDER_STATUS.PENDING,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        paymentMethod: null,
        paymentTime: null
    };

    // บันทึกออเดอร์ลง localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // สร้างการแจ้งเตือนใหม่
    createNotification('new_order', `มีออเดอร์ใหม่จากโต๊ะ ${tableNumber}`, order.id);

    // ล้างตะกร้า
    clearCart();

    showToast('✅ สั่งอาหารสำเร็จ! กรุณารอสักครู่', 'success');

    return order;
}

/**
 * ดึงรายการออเดอร์ทั้งหมด
 * @returns {Array} รายการออเดอร์
 */
function getAllOrders() {
    return JSON.parse(localStorage.getItem('orders')) || [];
}

/**
 * ดึงออเดอร์ตาม ID
 * @param {string} orderId - ID ของออเดอร์
 * @returns {Object|null} ข้อมูลออเดอร์
 */
function getOrderById(orderId) {
    const orders = getAllOrders();
    return orders.find(order => order.id === orderId) || null;
}

/**
 * ดึงออเดอร์ตามสถานะ
 * @param {string} status - สถานะที่ต้องการ
 * @returns {Array} รายการออเดอร์
 */
function getOrdersByStatus(status) {
    const orders = getAllOrders();
    return orders.filter(order => order.status === status);
}

/**
 * ดึงออเดอร์ของลูกค้าปัจจุบัน
 * @returns {Array} รายการออเดอร์
 */
function getMyOrders() {
    const currentUser = getCurrentUser();
    const tableNumber = sessionStorage.getItem('assignedTable');
    const orders = getAllOrders();

    if (!currentUser) return [];

    return orders.filter(order => 
        order.customerId === currentUser.userId || 
        order.tableNumber === tableNumber
    );
}

/**
 * อัปเดตสถานะออเดอร์
 * @param {string} orderId - ID ของออเดอร์
 * @param {string} newStatus - สถานะใหม่
 * @returns {boolean} สำเร็จหรือไม่
 */
function updateOrderStatus(orderId, newStatus) {
    try {
        let orders = getAllOrders();
        const index = orders.findIndex(order => order.id === orderId);

        if (index === -1) return false;

        orders[index].status = newStatus;
        orders[index].updatedAt = new Date().toISOString();

        localStorage.setItem('orders', JSON.stringify(orders));

        // สร้างการแจ้งเตือน
        const statusMessages = {
            'cooking': 'ออเดอร์ของคุณกำลังทำแล้ว',
            'ready': 'อาหารของคุณเสร็จแล้ว กรุณารับที่เคาน์เตอร์',
            'paid': 'ชำระเงินเสร็จสมบูรณ์'
        };

        if (statusMessages[newStatus]) {
            createNotification('status_update', statusMessages[newStatus], orderId);
        }

        return true;
    } catch (error) {
        console.error('❌ ไม่สามารถอัปเดตสถานะได้:', error);
        return false;
    }
}

// ============================================
// ระบบชำระเงิน (Payment)
// ============================================

/**
 * ชำระเงินสำหรับออเดอร์
 * @param {string} orderId - ID ของออเดอร์
 * @param {string} paymentMethod - วิธีการชำระเงิน (cash, transfer)
 * @returns {boolean} สำเร็จหรือไม่
 */
function processPayment(orderId, paymentMethod) {
    try {
        let orders = getAllOrders();
        const index = orders.findIndex(order => order.id === orderId);

        if (index === -1) return false;

        orders[index].status = ORDER_STATUS.PAID;
        orders[index].paymentMethod = paymentMethod;
        orders[index].paymentTime = new Date().toISOString();
        orders[index].updatedAt = new Date().toISOString();

        localStorage.setItem('orders', JSON.stringify(orders));

        // บันทึกรายงานการขาย
        addSalesReport(orders[index]);

        createNotification('payment', 'การชำระเงินสำเร็จ', orderId);

        return true;
    } catch (error) {
        console.error('❌ ไม่สามารถชำระเงินได้:', error);
        return false;
    }
}

// ============================================
// ระบบแชท (Chat System)
// ============================================

/**
 * ส่งข้อความแชท
 * @param {string} orderId - ID ของออเดอร์
 * @param {string} message - ข้อความ
 * @param {string} sender - ผู้ส่ง (customer, staff)
 */
function sendChatMessage(orderId, message, sender) {
    if (!message.trim()) return;

    const currentUser = getCurrentUser();
    const messages = JSON.parse(localStorage.getItem('chatMessages')) || [];

    messages.push({
        id: Date.now().toString(),
        orderId: orderId,
        sender: sender,
        senderName: currentUser ? currentUser.fullName : 'Unknown',
        message: message.trim(),
        timestamp: new Date().toISOString(),
        read: false
    });

    localStorage.setItem('chatMessages', JSON.stringify(messages));

    // สร้างการแจ้งเตือน
    const notifyText = sender === 'customer' 
        ? `ลูกค้าส่งข้อความ: ${message.substring(0, 30)}...`
        : `ครัวตอบกลับ: ${message.substring(0, 30)}...`;

    createNotification('chat', notifyText, orderId);
}

/**
 * ดึงข้อความแชทของออเดอร์
 * @param {string} orderId - ID ของออเดอร์
 * @returns {Array} รายการข้อความ
 */
function getChatMessages(orderId) {
    const messages = JSON.parse(localStorage.getItem('chatMessages')) || [];
    return messages.filter(msg => msg.orderId === orderId);
}

// ============================================
// ระบบแจ้งเตือน (Notifications)
// ============================================

/**
 * สร้างการแจ้งเตือน
 * @param {string} type - ประเภทการแจ้งเตือน
 * @param {string} message - ข้อความ
 * @param {string} referenceId - ID อ้างอิง (orderId, etc.)
 */
function createNotification(type, message, referenceId = '') {
    const notifications = JSON.parse(localStorage.getItem('notifications')) || [];

    notifications.push({
        id: Date.now().toString(),
        type: type,
        message: message,
        referenceId: referenceId,
        read: false,
        createdAt: new Date().toISOString()
    });

    // เก็บเฉพาะ 50 รายการล่าสุด
    if (notifications.length > 50) {
        notifications.shift();
    }

    localStorage.setItem('notifications', JSON.stringify(notifications));
}

/**
 * ดึงการแจ้งเตือนทั้งหมด
 * @returns {Array} รายการแจ้งเตือน
 */
function getNotifications() {
    return JSON.parse(localStorage.getItem('notifications')) || [];
}

/**
 * ดึงการแจ้งเตือนที่ยังไม่อ่าน
 * @returns {Array} รายการแจ้งเตือนที่ยังไม่อ่าน
 */
function getUnreadNotifications() {
    const notifications = getNotifications();
    return notifications.filter(n => !n.read);
}

/**
 * ทำเครื่องหมายว่าอ่านแล้ว
 * @param {string} notificationId - ID ของการแจ้งเตือน
 */
function markNotificationAsRead(notificationId) {
    let notifications = getNotifications();
    const index = notifications.findIndex(n => n.id === notificationId);

    if (index !== -1) {
        notifications[index].read = true;
        localStorage.setItem('notifications', JSON.stringify(notifications));
    }
}

// ============================================
// ระบบรายงานยอดขาย (Sales Reports)
// ============================================

/**
 * บันทึกรายงานการขาย
 * @param {Object} order - ข้อมูลออเดอร์
 */
function addSalesReport(order) {
    const reports = JSON.parse(localStorage.getItem('salesReports')) || [];

    reports.push({
        id: Date.now().toString(),
        orderId: order.id,
        tableNumber: order.tableNumber,
        total: order.total,
        paymentMethod: order.paymentMethod,
        items: order.items,
        date: new Date().toISOString()
    });

    localStorage.setItem('salesReports', JSON.stringify(reports));
}

/**
 * ดึงรายงานยอดขาย
 * @param {string} dateFilter - กรองตามวันที่ (today, week, month, all)
 * @returns {Array} รายการรายงาน
 */
function getSalesReports(dateFilter = 'all') {
    const reports = JSON.parse(localStorage.getItem('salesReports')) || [];

    if (dateFilter === 'all') return reports;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return reports.filter(report => {
        const reportDate = new Date(report.date);

        switch(dateFilter) {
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

/**
 * คำนวณสถิติยอดขาย
 * @param {string} period - ช่วงเวลา
 * @returns {Object} สถิติยอดขาย
 */
function getSalesStats(period = 'today') {
    const reports = getSalesReports(period);

    const totalSales = reports.reduce((sum, r) => sum + r.total, 0);
    const orderCount = reports.length;
    const averageOrder = orderCount > 0 ? totalSales / orderCount : 0;

    // นับจำนวนตามวิธีชำระเงิน
    const paymentMethods = {};
    reports.forEach(r => {
        paymentMethods[r.paymentMethod] = (paymentMethods[r.paymentMethod] || 0) + 1;
    });

    return {
        totalSales: totalSales,
        orderCount: orderCount,
        averageOrder: averageOrder,
        paymentMethods: paymentMethods
    };
}

// ============================================
// ฟังก์ชันแสดงผล UI
// ============================================

/**
 * อัปเดต UI ตะกร้าสินค้า
 */
function updateCartUI() {
    const cart = getCart();
    const total = getCartTotal();

    // อัปเดตจำนวนสินค้าใน badge
    const cartBadge = document.getElementById('cartBadge');
    if (cartBadge) {
        const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = itemCount;
        cartBadge.style.display = itemCount > 0 ? 'flex' : 'none';
    }

    // อัปเดตรายการในตะกร้า
    const cartItems = document.getElementById('cartItems');
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = '<div class="empty-state"><p>ตะกร้าว่างเปล่า</p></div>';
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-image">${item.image}</div>
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">฿${item.price}</div>
                        ${item.note ? `<div class="cart-item-note">📝 ${item.note}</div>` : ''}
                        <div class="cart-item-controls">
                            <button class="quantity-btn" onclick="updateCartItem('${item.cartId}', ${item.quantity - 1})">−</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-btn" onclick="updateCartItem('${item.cartId}', ${item.quantity + 1})">+</button>
                            <button class="btn btn-sm btn-danger" onclick="removeFromCart('${item.cartId}')" style="margin-left: auto;">🗑️</button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    // อัปเดตยอดรวม
    const cartTotal = document.getElementById('cartTotal');
    if (cartTotal) {
        cartTotal.textContent = '฿' + total.toFixed(2);
    }
}

/**
 * สร้าง HTML สำหรับการ์ดออเดอร์
 * @param {Object} order - ข้อมูลออเดอร์
 * @param {boolean} isStaff - แสดงปุ่มสำหรับพนักงานหรือไม่
 * @returns {string} HTML string
 */
function createOrderCard(order, isStaff = false) {
    const statusClass = order.status;
    const statusLabel = STATUS_LABELS[order.status] || order.status;

    const itemsHtml = order.items.map(item => `
        <div class="order-item-row">
            <span>${item.image} ${item.name} x${item.quantity}</span>
            <span>฿${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    let actionsHtml = '';
    if (isStaff) {
        if (order.status === 'pending') {
            actionsHtml = `<button class="btn btn-primary" onclick="updateOrderStatus('${order.id}', 'cooking')">👨‍🍳 เริ่มทำ</button>`;
        } else if (order.status === 'cooking') {
            actionsHtml = `<button class="btn btn-success" onclick="updateOrderStatus('${order.id}', 'ready')">✅ เสร็จแล้ว</button>`;
        } else if (order.status === 'ready') {
            actionsHtml = `<button class="btn btn-secondary" onclick="processPayment('${order.id}', 'cash')">💰 รับเงินสด</button>`;
        }
    } else {
        if (order.status === 'ready') {
            actionsHtml = `
                <button class="btn btn-primary" onclick="showPaymentModal('${order.id}')">💳 ชำระเงิน</button>
                <button class="btn btn-secondary" onclick="openChat('${order.id}')">💬 แชท</button>
            `;
        } else {
            actionsHtml = `<button class="btn btn-secondary" onclick="openChat('${order.id}')">💬 แชท</button>`;
        }
    }

    return `
        <div class="order-card ${statusClass}" data-order-id="${order.id}">
            <div class="order-header">
                <div>
                    <div class="order-table">โต๊ะ ${order.tableNumber}</div>
                    <div class="order-time">${formatTime(order.createdAt)}</div>
                </div>
                <span class="order-status ${statusClass}">${statusLabel}</span>
            </div>
            <div class="order-items">
                ${itemsHtml}
            </div>
            <div class="order-footer">
                <div class="order-total">รวม: ฿${order.total.toFixed(2)}</div>
                <div class="order-actions">
                    ${actionsHtml}
                </div>
            </div>
        </div>
    `;
}

/**
 * แปลงเวลาเป็นรูปแบบไทย
 * @param {string} isoString - เวลาในรูปแบบ ISO
 * @returns {string} เวลาในรูปแบบไทย
 */
function formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
}

// ============================================
// Utility Functions
// ============================================

function getCurrentUser() {
    const userData = sessionStorage.getItem('currentUser');
    return userData ? JSON.parse(userData) : null;
}

function showToast(message, type = 'success') {
    if (typeof window.showToast === 'function') {
        window.showToast(message, type);
    } else {
        // Fallback ถ้ายังไม่มีฟังก์ชัน showToast
        const container = document.querySelector('.toast-container') || document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => toast.remove(), 3000);
    }
}

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    updateCartUI();
});
