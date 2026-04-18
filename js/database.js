// ============================================
// KENANGAN KITA - DATABASE MANAGER v4.0
// ============================================
// Database lengkap dengan 5 akun utama, gacha items,
// chat, memories, stories, dan user collections.
// ============================================

class DatabaseManager {
    constructor() {
        this.dataCache = {
            users: [],
            chats: [],
            memories: [],
            stories: [],
            gachaItems: [],
            userCollections: {},
            transactions: []
        };
        this.initialized = false;
        this.init();
    }

    async init() {
        console.log('🗄️ Database initializing...');
        
        // Load dari localStorage
        const saved = localStorage.getItem('kenangan_db');
        if (saved) {
            try {
                this.dataCache = JSON.parse(saved);
                console.log('✅ Data loaded from storage');
            } catch (e) {
                console.error('❌ Parse error:', e);
                await this.createDefaultData();
            }
        } else {
            await this.createDefaultData();
        }
        
        // Inisialisasi gacha items jika belum ada
        if (!this.dataCache.gachaItems || this.dataCache.gachaItems.length === 0) {
            this.initGachaItems();
        }
        
        // Inisialisasi user collections
        if (!this.dataCache.userCollections) {
            this.dataCache.userCollections = {};
        }
        
        // Inisialisasi transactions
        if (!this.dataCache.transactions) {
            this.dataCache.transactions = [];
        }
        
        this.initialized = true;
        this.syncToStorage();
        console.log('✅ Database ready. Users:', this.dataCache.users.length);
        
        // Emit event jika EventBus tersedia
        if (typeof EventBus !== 'undefined') {
            EventBus.emit('database:ready', this.dataCache);
        }
    }

    async createDefaultData() {
        console.log('📦 Creating default data...');
        
        // 5 AKUN UTAMA
        this.dataCache.users = [
            {
                id: 'usr_alzar_001',
                username: 'Alzar',
                password: 'alzar2011299',
                fullName: 'Alzar Putra',
                email: 'alzar@kenangan.com',
                avatar: null,
                role: 'owner',
                level: 99,
                xp: 50000,
                balance: 999999,
                status: 'offline',
                lastSeen: new Date().toISOString(),
                createdAt: '2024-01-01T00:00:00.000Z',
                bio: 'Pemilik Kenangan Kita 🤍',
                achievements: ['first_login', 'owner_badge', 'love_master', 'millionaire'],
                settings: { theme: 'dark', notifications: true, privacy: 'public' }
            },
            {
                id: 'usr_kia_002',
                username: 'kia',
                password: 'kia2010264',
                fullName: 'Kia Cantik',
                email: 'kia@kenangan.com',
                avatar: null,
                role: 'owner',
                level: 50,
                xp: 15000,
                balance: 500000,
                status: 'offline',
                lastSeen: new Date().toISOString(),
                createdAt: '2024-02-01T00:00:00.000Z',
                bio: 'Owner Kenangan Kita 💕',
                achievements: ['first_login', 'owner_badge', 'love_bird'],
                settings: { theme: 'dark', notifications: true, privacy: 'public' }
            },
            {
                id: 'usr_premium_003',
                username: 'userpremium',
                password: 'userpremium1',
                fullName: 'User Premium',
                email: 'premium@kenangan.com',
                avatar: null,
                role: 'premium',
                level: 25,
                xp: 3200,
                balance: 100000,
                status: 'offline',
                lastSeen: new Date().toISOString(),
                createdAt: '2024-03-01T00:00:00.000Z',
                bio: 'Pengguna Premium 💎',
                achievements: ['first_login', 'premium_badge'],
                settings: { theme: 'dark', notifications: true, privacy: 'friends' }
            },
            {
                id: 'usr_biasa_004',
                username: 'userbiasa',
                password: 'userbiasa1',
                fullName: 'User Biasa',
                email: 'biasa@kenangan.com',
                avatar: null,
                role: 'pengguna',
                level: 5,
                xp: 150,
                balance: 10000,
                status: 'offline',
                lastSeen: new Date().toISOString(),
                createdAt: '2024-04-01T00:00:00.000Z',
                bio: 'Pengguna Biasa 👤',
                achievements: ['first_login'],
                settings: { theme: 'dark', notifications: true, privacy: 'public' }
            },
            {
                id: 'usr_cinta_005',
                username: 'usercintasejati',
                password: 'usercintasejati1',
                fullName: 'Cinta Sejati',
                email: 'cinta@kenangan.com',
                avatar: null,
                role: 'cintasejati',
                level: 30,
                xp: 5000,
                balance: 250000,
                status: 'offline',
                lastSeen: new Date().toISOString(),
                createdAt: '2024-05-01T00:00:00.000Z',
                bio: 'Cinta Sejati 💖',
                achievements: ['first_login', 'love_badge', 'soulmate'],
                settings: { theme: 'dark', notifications: true, privacy: 'private' }
            }
        ];
        
        // Default memories
        this.dataCache.memories = [
            {
                id: 'mem_001',
                userId: 'usr_alzar_001',
                type: 'photo',
                url: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400',
                title: 'First Date',
                desc: 'Pertama kali ketemu di coffee shop 🤍',
                date: '2024-03-15',
                createdAt: new Date().toISOString(),
                likes: 42,
                likedBy: ['usr_kia_002']
            },
            {
                id: 'mem_002',
                userId: 'usr_alzar_001',
                type: 'video',
                url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
                title: 'Jalan-jalan',
                desc: 'Road trip pertama kita! 🚗',
                date: '2024-06-20',
                createdAt: new Date().toISOString(),
                likes: 88,
                likedBy: ['usr_kia_002', 'usr_premium_003']
            }
        ];
        
        // Default chats
        this.dataCache.chats = [
            {
                id: 'chat_001',
                participants: ['usr_alzar_001', 'usr_kia_002'],
                messages: [
                    { id: 'msg_001', senderId: 'usr_alzar_001', content: 'Sayang, aku kangen 🥺', type: 'text', timestamp: new Date(Date.now() - 3600000).toISOString(), read: true },
                    { id: 'msg_002', senderId: 'usr_kia_002', content: 'Aku juga kangen sayangkuu 🤍', type: 'text', timestamp: new Date(Date.now() - 3500000).toISOString(), read: true },
                    { id: 'msg_003', senderId: 'usr_alzar_001', content: 'Nanti sore kita ketemu ya?', type: 'text', timestamp: new Date(Date.now() - 3400000).toISOString(), read: false }
                ],
                lastUpdate: new Date().toISOString()
            }
        ];
        
        // Default stories
        this.dataCache.stories = [];
        
        // Default user collections
        this.dataCache.userCollections = {
            'usr_alzar_001': { 'item_013': 1, 'item_010': 2, 'item_006': 3 },
            'usr_kia_002': { 'item_007': 1, 'item_003': 5 }
        };
        
        // Default transactions
        this.dataCache.transactions = [
            { id: 'trx_001', userId: 'usr_alzar_001', type: 'topup', amount: 100000, date: new Date().toISOString(), status: 'success' },
            { id: 'trx_002', userId: 'usr_alzar_001', type: 'gacha', amount: -10000, date: new Date().toISOString(), status: 'success' }
        ];
        
        this.syncToStorage();
        console.log('✅ Default data created');
    }

    initGachaItems() {
        this.dataCache.gachaItems = [
            // COMMON (60% total)
            { id: 'item_001', name: '🌸 Bunga Mawar', rarity: 'common', emoji: '🌹', value: 100, xp: 5, chance: 12 },
            { id: 'item_002', name: '📿 Gelang Persahabatan', rarity: 'common', emoji: '📿', value: 150, xp: 5, chance: 12 },
            { id: 'item_003', name: '🍫 Coklat Hati', rarity: 'common', emoji: '🍫', value: 120, xp: 5, chance: 12 },
            { id: 'item_004', name: '💌 Surat Cinta', rarity: 'common', emoji: '💌', value: 130, xp: 5, chance: 12 },
            { id: 'item_005', name: '🧸 Boneka Kecil', rarity: 'common', emoji: '🧸', value: 200, xp: 5, chance: 12 },
            
            // RARE (25%)
            { id: 'item_006', name: '💎 Kalung Hati', rarity: 'rare', emoji: '💎', value: 500, xp: 15, chance: 6 },
            { id: 'item_007', name: '📷 Kamera Vintage', rarity: 'rare', emoji: '📷', value: 600, xp: 15, chance: 6 },
            { id: 'item_008', name: '🎵 Kotak Musik', rarity: 'rare', emoji: '🎵', value: 550, xp: 15, chance: 6 },
            { id: 'item_009', name: '🌙 Lampu Bulan', rarity: 'rare', emoji: '🌙', value: 580, xp: 15, chance: 7 },
            
            // EPIC (10%)
            { id: 'item_010', name: '👑 Mahkota Cinta', rarity: 'epic', emoji: '👑', value: 2000, xp: 40, chance: 4 },
            { id: 'item_011', name: '💍 Cincin Janji', rarity: 'epic', emoji: '💍', value: 2500, xp: 40, chance: 3 },
            { id: 'item_012', name: '📖 Buku Kenangan', rarity: 'epic', emoji: '📖', value: 2200, xp: 40, chance: 3 },
            
            // LEGENDARY (4%)
            { id: 'item_013', name: '🌟 Bintang Jatuh', rarity: 'legendary', emoji: '🌟', value: 10000, xp: 100, chance: 2 },
            { id: 'item_014', name: '💖 Hati Abadi', rarity: 'legendary', emoji: '💖', value: 15000, xp: 100, chance: 2 },
            
            // MYTHICAL (1%)
            { id: 'item_015', name: '🌈 Pelangi Cinta', rarity: 'mythical', emoji: '🌈', value: 100000, xp: 500, chance: 1 }
        ];
    }

    syncToStorage() {
        localStorage.setItem('kenangan_db', JSON.stringify(this.dataCache));
    }

    // ========== USER METHODS ==========
    findUser(username) {
        return this.dataCache.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    }

    findUserById(userId) {
        return this.dataCache.users.find(u => u.id === userId);
    }

    getAllUsers() {
        return this.dataCache.users;
    }

    async updateUser(userId, updates) {
        const index = this.dataCache.users.findIndex(u => u.id === userId);
        if (index !== -1) {
            this.dataCache.users[index] = { ...this.dataCache.users[index], ...updates };
            this.syncToStorage();
            if (typeof EventBus !== 'undefined') {
                EventBus.emit('user:updated', this.dataCache.users[index]);
            }
            return this.dataCache.users[index];
        }
        return null;
    }

    async addUser(userData) {
        const newUser = {
            id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
            ...userData,
            level: 1,
            xp: 0,
            balance: userData.balance || 10000,
            role: userData.role || 'pengguna',
            status: 'offline',
            createdAt: new Date().toISOString(),
            achievements: ['first_login'],
            settings: { theme: 'dark', notifications: true }
        };
        this.dataCache.users.push(newUser);
        this.syncToStorage();
        return newUser;
    }

    async deleteUser(userId) {
        this.dataCache.users = this.dataCache.users.filter(u => u.id !== userId);
        this.syncToStorage();
    }

    async addBalance(userId, amount) {
        const user = await this.findUserById(userId);
        if (user) {
            const newBalance = (user.balance || 0) + amount;
            await this.updateUser(userId, { balance: newBalance });
            
            // Catat transaksi
            this.dataCache.transactions.push({
                id: 'trx_' + Date.now(),
                userId,
                type: amount > 0 ? 'topup' : 'payment',
                amount,
                date: new Date().toISOString(),
                status: 'success'
            });
            this.syncToStorage();
            
            if (typeof EventBus !== 'undefined') {
                EventBus.emit('balance:updated', { userId, balance: newBalance });
            }
            return newBalance;
        }
        return null;
    }

    async addXP(userId, amount) {
        const user = await this.findUserById(userId);
        if (user) {
            const newXP = (user.xp || 0) + amount;
            const newLevel = this.calculateLevel(newXP);
            await this.updateUser(userId, { xp: newXP, level: newLevel });
            
            if (typeof EventBus !== 'undefined') {
                EventBus.emit('xp:updated', { userId, xp: newXP, level: newLevel });
            }
            return { xp: newXP, level: newLevel };
        }
        return null;
    }

    calculateLevel(xp) {
        if (xp >= 50000) return 99;
        if (xp >= 15000) return 50;
        if (xp >= 5000) return 30;
        if (xp >= 2000) return 20;
        if (xp >= 500) return 10;
        if (xp >= 100) return 5;
        return 1;
    }

    // ========== GACHA METHODS ==========
    async addToCollection(userId, itemId) {
        if (!this.dataCache.userCollections[userId]) {
            this.dataCache.userCollections[userId] = {};
        }
        this.dataCache.userCollections[userId][itemId] = (this.dataCache.userCollections[userId][itemId] || 0) + 1;
        this.syncToStorage();
        
        if (typeof EventBus !== 'undefined') {
            EventBus.emit('collection:updated', { userId, collection: this.dataCache.userCollections[userId] });
        }
    }

    getUserCollection(userId) {
        return this.dataCache.userCollections[userId] || {};
    }

    getGachaItems() {
        return this.dataCache.gachaItems;
    }

    // ========== CHAT METHODS ==========
    getOrCreateChat(user1, user2) {
        let chat = this.dataCache.chats.find(c => 
            c.participants.includes(user1) && c.participants.includes(user2)
        );
        
        if (!chat) {
            chat = {
                id: 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
                participants: [user1, user2],
                messages: [],
                lastUpdate: new Date().toISOString()
            };
            this.dataCache.chats.push(chat);
            this.syncToStorage();
        }
        return chat;
    }

    async sendMessage(chatId, senderId, content, type = 'text') {
        const chat = this.dataCache.chats.find(c => c.id === chatId);
        if (chat) {
            const message = {
                id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
                senderId,
                content,
                type,
                timestamp: new Date().toISOString(),
                read: false
            };
            chat.messages.push(message);
            chat.lastUpdate = new Date().toISOString();
            this.syncToStorage();
            
            if (typeof EventBus !== 'undefined') {
                EventBus.emit('message:sent', { chatId, message });
            }
            return message;
        }
        return null;
    }

    async markMessagesAsRead(chatId, userId) {
        const chat = this.dataCache.chats.find(c => c.id === chatId);
        if (chat) {
            let updated = false;
            chat.messages.forEach(msg => {
                if (msg.senderId !== userId && !msg.read) {
                    msg.read = true;
                    updated = true;
                }
            });
            if (updated) {
                this.syncToStorage();
            }
        }
    }

    getUserChats(userId) {
        return this.dataCache.chats.filter(c => c.participants.includes(userId));
    }

    // ========== MEMORIES METHODS ==========
    async addMemory(memory) {
        memory.id = 'mem_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
        memory.createdAt = new Date().toISOString();
        memory.likes = 0;
        memory.likedBy = [];
        this.dataCache.memories.push(memory);
        this.syncToStorage();
        
        // Tambah XP
        await this.addXP(memory.userId, 10);
        
        if (typeof EventBus !== 'undefined') {
            EventBus.emit('memory:added', memory);
        }
        return memory;
    }

    getUserMemories(userId) {
        return this.dataCache.memories.filter(m => m.userId === userId);
    }

    async likeMemory(memoryId, userId) {
        const memory = this.dataCache.memories.find(m => m.id === memoryId);
        if (memory) {
            if (!memory.likedBy) memory.likedBy = [];
            if (!memory.likedBy.includes(userId)) {
                memory.likedBy.push(userId);
                memory.likes = (memory.likes || 0) + 1;
                this.syncToStorage();
                
                // Tambah XP ke pemilik memory
                await this.addXP(memory.userId, 1);
            }
        }
    }

    // ========== STORIES METHODS ==========
    async addStory(userId, mediaUrl, type = 'image') {
        const story = {
            id: 'story_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
            userId,
            mediaUrl,
            type,
            timestamp: new Date().toISOString(),
            views: [],
            expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        };
        this.dataCache.stories.push(story);
        this.syncToStorage();
        
        // Tambah XP
        await this.addXP(userId, 5);
        
        if (typeof EventBus !== 'undefined') {
            EventBus.emit('story:added', story);
        }
        return story;
    }

    getActiveStories() {
        const now = new Date().toISOString();
        return this.dataCache.stories.filter(s => s.expires > now);
    }

    getUserStories(userId) {
        return this.getActiveStories().filter(s => s.userId === userId);
    }

    async viewStory(storyId, userId) {
        const story = this.dataCache.stories.find(s => s.id === storyId);
        if (story && !story.views.includes(userId)) {
            story.views.push(userId);
            this.syncToStorage();
        }
    }

    // ========== TRANSACTIONS ==========
    getUserTransactions(userId) {
        return this.dataCache.transactions.filter(t => t.userId === userId);
    }

    // ========== BACKUP & RESTORE ==========
    exportDatabase() {
        return JSON.stringify(this.dataCache, null, 2);
    }

    importDatabase(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            this.dataCache = data;
            this.syncToStorage();
            return true;
        } catch (e) {
            console.error('Import failed:', e);
            return false;
        }
    }

    clearDatabase() {
        localStorage.removeItem('kenangan_db');
        this.dataCache = { users: [], chats: [], memories: [], stories: [], gachaItems: [], userCollections: {}, transactions: [] };
        this.createDefaultData();
    }
}

// Global DB instance
const DB = new DatabaseManager();
window.DB = DB;
console.log('✅ Database Manager loaded with', DB.dataCache.users.length, 'users');