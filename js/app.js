// ============================================
// KENANGAN KITA - MAIN APPLICATION
// ============================================

class App {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'dashboard';
        
        this.init();
    }

    async init() {
        console.log('🚀 App initializing...');
        
        this.currentUser = Auth.currentUser;
        
        if (!this.currentUser) {
            const saved = localStorage.getItem(CONFIG.STORAGE.USER) || 
                         sessionStorage.getItem(CONFIG.STORAGE.USER);
            if (saved) {
                this.currentUser = JSON.parse(saved);
                Auth.currentUser = this.currentUser;
            }
        }
        
        if (!this.currentUser) {
            window.location.href = 'index.html';
            return;
        }

        console.log('👤 Current user:', this.currentUser.username, 'Role:', this.currentUser.role);
        
        this.initUI();
        this.initStarfield();
        this.addSparkleEffects();
        this.initNavigation();
        this.loadPageData();
        
        await this.updateOnlineStatus();
        
        console.log('✅ App initialized');
    }

    initUI() {
        this.updateUserUI();
    }

    updateUserUI() {
        const user = this.currentUser;
        if (!user) return;
        
        // Update avatar
        const avatars = document.querySelectorAll('#userAvatar, #headerAvatar, #profileAvatar');
        avatars.forEach(el => {
            if (el) {
                el.src = user.avatar || 'https://via.placeholder.com/150';
                if (el.tagName === 'IMG') el.alt = user.fullName || user.username;
            }
        });
        
        // Update nama
        const nameEls = document.querySelectorAll('#userName, #headerName, #greetingName, #profileName');
        nameEls.forEach(el => {
            if (el) el.textContent = user.fullName || user.username;
        });
        
        // Update role
        const roleEls = document.querySelectorAll('#userRole, #profileRole');
        roleEls.forEach(el => {
            if (el) {
                const role = CONFIG.ROLES[user.role] || { name: 'Pengguna', color: '#95a5a6' };
                el.textContent = role.name;
                el.style.backgroundColor = role.color + '20';
                el.style.color = role.color;
            }
        });
        
        // Update balance
        const balanceEls = document.querySelectorAll('#headerBalance, #profileBalance, #quickBalance');
        balanceEls.forEach(el => {
            if (el) el.textContent = Utils.formatCurrency(user.balance || 0);
        });
        
        // Update level
        const levelEls = document.querySelectorAll('#headerLevel, #profileLevel, #quickLevel');
        levelEls.forEach(el => {
            if (el) el.textContent = user.level || 1;
        });
        
        // Update XP bar
        const levelInfo = Utils.calculateLevel(user.xp || 0);
        const xpPercent = ((levelInfo.currentXP - (CONFIG.LEVELS[user.level]?.xp || 0)) / 
                          (levelInfo.nextLevelXP - (CONFIG.LEVELS[user.level]?.xp || 0))) * 100;
        
        const xpBars = document.querySelectorAll('.xp-bar');
        xpBars.forEach(bar => {
            if (bar) bar.style.width = Math.min(xpPercent, 100) + '%';
        });
        
        // Owner panel link
        const ownerLinks = document.querySelectorAll('.owner-only');
        ownerLinks.forEach(el => {
            if (el) el.style.display = user.role === 'owner' ? 'flex' : 'none';
        });
    }

    initStarfield() {
        const canvas = document.getElementById('starfield');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        let w, h, stars = [], shootingStars = [];
        
        const init = () => {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w;
            canvas.height = h;
            
            stars = Array.from({length: 200}, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                size: Math.random() * 2.5 + 1,
                brightness: Math.random() * 0.5 + 0.5,
                twinkleSpeed: Math.random() * 0.02 + 0.01,
                twinklePhase: Math.random() * Math.PI * 2
            }));
        };
        
        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            
            stars.forEach(s => {
                const twinkle = Math.sin(Date.now() * s.twinkleSpeed + s.twinklePhase) * 0.3 + 0.7;
                const opacity = s.brightness * twinkle;
                
                ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
                ctx.shadowColor = '#7289da';
                ctx.shadowBlur = opacity * 10;
                
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                ctx.fill();
            });
            
            if (Math.random() < 0.02) {
                shootingStars.push({
                    x: Math.random() * w,
                    y: Math.random() * h * 0.3,
                    length: 80 + Math.random() * 100,
                    speed: 8 + Math.random() * 12,
                    angle: 35 + Math.random() * 20,
                    opacity: 1
                });
            }
            
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ffffff';
            
            shootingStars = shootingStars.filter(s => {
                s.x += Math.cos(s.angle * Math.PI / 180) * s.speed;
                s.y += Math.sin(s.angle * Math.PI / 180) * s.speed;
                s.opacity -= 0.008;
                
                if (s.opacity <= 0 || s.x > w + 100 || s.y > h + 100) return false;
                
                const gradient = ctx.createLinearGradient(s.x, s.y, 
                    s.x - Math.cos(s.angle * Math.PI / 180) * s.length,
                    s.y - Math.sin(s.angle * Math.PI / 180) * s.length);
                gradient.addColorStop(0, `rgba(255, 255, 255, ${s.opacity})`);
                gradient.addColorStop(1, 'rgba(114, 137, 218, 0)');
                
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(
                    s.x - Math.cos(s.angle * Math.PI / 180) * s.length,
                    s.y - Math.sin(s.angle * Math.PI / 180) * s.length
                );
                ctx.lineWidth = 2;
                ctx.strokeStyle = gradient;
                ctx.stroke();
                
                return true;
            });
            
            ctx.shadowBlur = 0;
            requestAnimationFrame(draw);
        };
        
        init();
        draw();
        window.addEventListener('resize', init);
    }

    addSparkleEffects() {
        const containers = document.querySelectorAll('.auth-card, .welcome-banner, .stat-card, .chat-messages, .modal-card, .game-card, .collection-item');
        const symbols = ['✦', '✧', '⋆', '✨', '⭐', '✴', '✹', '★', '⁎', '⊹', '◌', '✺'];
        
        containers.forEach(container => {
            container.classList.add('sparkle-container');
            
            for (let i = 0; i < 5; i++) {
                const star = document.createElement('div');
                star.className = 'sparkle-star';
                star.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
                star.style.left = Math.random() * 100 + '%';
                star.style.top = Math.random() * 100 + '%';
                star.style.animationDelay = Math.random() * 3 + 's';
                container.appendChild(star);
            }
        });
    }

    initNavigation() {
        // Sidebar navigation
        document.querySelectorAll('[data-page]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                if (page) {
                    this.navigateTo(page);
                }
            });
        });
        
        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                Auth.logout();
            });
        }
    }

    navigateTo(page) {
        const pages = {
            dashboard: 'dashboard.html',
            chat: 'chat.html',
            contacts: 'contacts.html',
            profile: 'profile.html',
            settings: 'settings.html',
            memories: 'memories.html',
            stories: 'stories.html',
            games: 'games.html',
            owner: 'owner-panel.html'
        };
        
        if (pages[page]) {
            window.location.href = pages[page];
        }
    }

    async loadPageData() {
        // Update stats
        await this.updateStats();
        
        // Update greeting time
        this.updateGreeting();
    }

    async updateStats() {
        const memories = await DB.getUserMemories(this.currentUser.id);
        const memoryCount = document.getElementById('memoriesCount');
        if (memoryCount) memoryCount.textContent = memories.length;
        
        const onlineUsers = DB.getAllUsers().filter(u => u.status === 'online');
        const onlineCount = document.getElementById('onlineCount');
        if (onlineCount) onlineCount.textContent = onlineUsers.length;
        
        const daysTogether = document.getElementById('daysTogether');
        if (daysTogether) {
            const start = new Date(this.currentUser.createdAt || Date.now());
            const diff = Math.ceil((Date.now() - start) / (1000 * 60 * 60 * 24));
            daysTogether.textContent = diff;
        }
    }

    updateGreeting() {
        const hour = new Date().getHours();
        let greeting = 'Selamat Pagi';
        if (hour >= 12 && hour < 15) greeting = 'Selamat Siang';
        else if (hour >= 15 && hour < 18) greeting = 'Selamat Sore';
        else if (hour >= 18) greeting = 'Selamat Malam';
        
        const greetingEl = document.getElementById('greetingTime');
        if (greetingEl) greetingEl.textContent = greeting;
    }

    async updateOnlineStatus() {
        await DB.updateUser(this.currentUser.id, { 
            status: 'online',
            lastSeen: new Date().toISOString()
        });
    }

    async viewUserProfile(userId) {
        const user = await DB.findUserById(userId);
        if (!user) return;
        
        const memories = await DB.getUserMemories(userId);
        const collection = DB.getUserCollection(userId);
        const collectionItems = Object.keys(collection).length;
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-card" style="max-width: 400px;">
                <div class="modal-header">
                    <h3><i class="fas fa-user"></i> Profil</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div style="text-align: center; padding: 20px;">
                    <img src="${user.avatar || 'https://via.placeholder.com/150'}" style="width: 100px; height: 100px; border-radius: 50%; border: 3px solid ${CONFIG.ROLES[user.role]?.color || '#7289da'}; margin-bottom: 15px;">
                    <h2 style="color: #ffffff;">${user.fullName}</h2>
                    <p style="color: #8b8b9e;">@${user.username}</p>
                    <span class="profile-role" style="background: ${CONFIG.ROLES[user.role]?.color}20; color: ${CONFIG.ROLES[user.role]?.color};">${CONFIG.ROLES[user.role]?.name}</span>
                    <p style="margin-top: 15px; color: #b8b8cc;">${user.bio || 'Belum ada bio'}</p>
                    
                    <div style="display: flex; justify-content: space-around; margin: 20px 0;">
                        <div><h3 style="color: #ffffff;">${memories.length}</h3><p style="color: #8b8b9e;">Kenangan</p></div>
                        <div><h3 style="color: #ffffff;">${user.level || 1}</h3><p style="color: #8b8b9e;">Level</p></div>
                        <div><h3 style="color: #ffffff;">${collectionItems}</h3><p style="color: #8b8b9e;">Koleksi</p></div>
                    </div>
                    
                    ${collectionItems > 0 ? `
                        <div style="margin-top: 15px;">
                            <h4 style="color: #ffffff; margin-bottom: 10px;">📦 Koleksi Dipamerkan</h4>
                            <div style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;">
                                ${Object.entries(collection).slice(0, 5).map(([itemId, qty]) => {
                                    const item = DB.dataCache.gachaItems.find(i => i.id === itemId);
                                    return item ? `<span style="font-size: 24px;" title="${item.name} (${qty}x)">${item.emoji}</span>` : '';
                                }).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    <button class="btn-primary" style="margin-top: 20px; width: 100%;" onclick="App.openChat('${user.id}')">
                        <i class="fas fa-comment"></i> Kirim Pesan
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.querySelector('.modal-close').onclick = () => modal.remove();
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    }

    openChat(userId) {
        window.location.href = `chat.html?user=${userId}`;
    }

    showNotification(message, type = 'info') {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'times-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 10);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize App
let AppInstance;
document.addEventListener('DOMContentLoaded', () => {
    if (Auth.currentUser) {
        AppInstance = new App();
        window.App = AppInstance;
    }
});