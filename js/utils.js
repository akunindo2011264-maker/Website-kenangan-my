// ============================================
// KENANGAN KITA - UTILITY FUNCTIONS
// ============================================

const Utils = {
    formatCurrency(amount) {
        return 'Rp ' + (amount || 0).toLocaleString('id-ID');
    },
    
    formatDate(date) {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    },
    
    formatTime(timestamp) {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Baru saja';
        if (diff < 3600000) return Math.floor(diff / 60000) + ' menit';
        if (diff < 86400000) return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    },
    
    generateId(prefix = 'id') {
        return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },
    
    debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    },
    
    calculateLevel(xp) {
        if (xp >= 50000) return 99;
        if (xp >= 15000) return 50;
        if (xp >= 5000) return 30;
        if (xp >= 2000) return 20;
        if (xp >= 500) return 10;
        if (xp >= 100) return 5;
        return 1;
    },
    
    getLevelTitle(level) {
        const titles = {
            99: 'Cinta Sejati',
            50: 'Belahan Jiwa',
            30: 'Soulmate',
            20: 'Kekasih',
            10: 'Sahabat',
            5: 'Teman',
            1: 'Pengunjung'
        };
        return titles[level] || 'Pengunjung';
    }
};

console.log('✅ Utils loaded');