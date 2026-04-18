// ============================================
// KENANGAN KITA - CONFIG
// ============================================

const CONFIG = {
    APP_NAME: 'Kenangan Kita',
    VERSION: '4.0.0',
    
    ROLES: {
        owner: { name: 'Owner', color: '#FFD700', icon: '👑' },
        premium: { name: 'Premium', color: '#b78aff', icon: '💎' },
        cintasejati: { name: 'Cinta Sejati', color: '#ff6bcb', icon: '💖' },
        pengguna: { name: 'Pengguna', color: '#7c9eff', icon: '👤' }
    },
    
    STORAGE: {
        USER: 'kenangan_user',
        TOKEN: 'kenangan_token'
    }
};

// Event Bus
const EventBus = {
    events: {},
    on(event, callback) {
        if (!this.events[event]) this.events[event] = [];
        this.events[event].push(callback);
    },
    emit(event, data) {
        if (this.events[event]) {
            this.events[event].forEach(cb => cb(data));
        }
    }
};

console.log('✅ Config loaded');