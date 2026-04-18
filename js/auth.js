// ============================================
// KENANGAN KITA - AUTH (FIXED)
// ============================================

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.init();
    }

    init() {
        console.log('🔐 Auth initializing...');
        this.checkSession();
        this.initEventListeners();
    }

    checkSession() {
        const saved = localStorage.getItem('kenangan_user') || sessionStorage.getItem('kenangan_user');
        if (saved) {
            try {
                this.currentUser = JSON.parse(saved);
                this.isAuthenticated = true;
                console.log('✅ Session restored:', this.currentUser.username);
            } catch (e) {
                console.error('Session error:', e);
            }
        }
    }

    initEventListeners() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        const registerBtn = document.getElementById('showRegisterBtn');
        const registerModal = document.getElementById('registerModal');
        if (registerBtn && registerModal) {
            registerBtn.addEventListener('click', () => {
                registerModal.classList.add('active');
            });
        }

        const closeBtn = document.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                document.getElementById('registerModal').classList.remove('active');
            });
        }

        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Photo preview
        const photoInput = document.getElementById('regPhoto');
        if (photoInput) {
            photoInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const preview = document.getElementById('photoPreview');
                        preview.innerHTML = `<img src="${event.target.result}" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 3px solid #ff6bcb;">`;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        const remember = document.getElementById('rememberMe')?.checked || false;
        
        if (!username || !password) {
            this.showNotification('Username dan password harus diisi!', 'error');
            return;
        }

        const btn = e.target.querySelector('button');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        btn.disabled = true;

        try {
            const user = DB.findUser(username);
            
            if (!user) {
                throw new Error('Username tidak ditemukan!');
            }
            
            if (user.password !== password) {
                throw new Error('Password salah!');
            }
            
            this.currentUser = user;
            this.isAuthenticated = true;
            
            await DB.updateUser(user.id, { 
                status: 'online',
                lastSeen: new Date().toISOString()
            });
            
            const storage = remember ? localStorage : sessionStorage;
            storage.setItem('kenangan_user', JSON.stringify(user));
            
            this.showNotification(`Selamat datang ${user.fullName}! 🤍`, 'success');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 500);
            
        } catch (error) {
            this.showNotification(error.message, 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const username = document.getElementById('regUsername').value.trim();
        const fullName = document.getElementById('regFullName').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirm = document.getElementById('regConfirmPassword').value;
        const photoFile = document.getElementById('regPhoto').files[0];
        
        if (!username || !fullName || !password) {
            this.showNotification('Semua field wajib diisi!', 'error');
            return;
        }
        
        if (password !== confirm) {
            this.showNotification('Password tidak cocok!', 'error');
            return;
        }
        
        if (DB.findUser(username)) {
            this.showNotification('Username sudah digunakan!', 'error');
            return;
        }
        
        let avatar = null;
        if (photoFile) {
            avatar = await this.fileToBase64(photoFile);
        }
        
        const newUser = {
            id: 'usr_' + Date.now(),
            username,
            fullName,
            password,
            avatar,
            role: 'pengguna',
            level: 1,
            xp: 0,
            balance: 10000,
            status: 'offline',
            bio: 'Halo! Saya pengguna baru 🤍',
            createdAt: new Date().toISOString()
        };
        
        DB.dataCache.users.push(newUser);
        DB.syncToStorage();
        
        this.showNotification('Registrasi berhasil! Silakan login.', 'success');
        
        document.getElementById('registerModal').classList.remove('active');
        document.getElementById('registerForm').reset();
        document.getElementById('photoPreview').innerHTML = '';
        document.getElementById('loginUsername').value = username;
    }

    fileToBase64(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(file);
        });
    }

    logout() {
        if (this.currentUser) {
            DB.updateUser(this.currentUser.id, { status: 'offline' });
        }
        localStorage.removeItem('kenangan_user');
        sessionStorage.removeItem('kenangan_user');
        window.location.href = 'index.html';
    }

    isOwner() {
        return this.currentUser?.role === 'owner';
    }

    showNotification(message, type = 'info') {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        const n = document.createElement('div');
        n.className = `notification ${type}`;
        n.innerHTML = `<span>${message}</span>`;
        document.body.appendChild(n);
        
        setTimeout(() => n.classList.add('show'), 10);
        setTimeout(() => {
            n.classList.remove('show');
            setTimeout(() => n.remove(), 300);
        }, 3000);
    }
}

// Initialize Auth
const Auth = new AuthManager();
window.Auth = Auth;
console.log('✅ Auth Manager loaded');