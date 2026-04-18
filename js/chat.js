// ============================================
// KENANGAN KITA - CHAT SYSTEM
// ============================================

class ChatManager {
    constructor() {
        this.currentUser = Auth.currentUser;
        this.currentConversation = null;
        this.currentPartner = null;
        this.messagePolling = null;
        
        this.init();
    }

    init() {
        if (!this.currentUser) {
            window.location.href = 'index.html';
            return;
        }
        
        console.log('💬 Chat Manager initialized');
        this.initUI();
        this.initEventListeners();
        this.loadChatList();
        this.startPolling();
        
        // Cek parameter URL
        const urlParams = new URLSearchParams(window.location.search);
        const userId = urlParams.get('user');
        if (userId) {
            setTimeout(() => this.openChatWithUser(userId), 500);
        }
    }

    initUI() {
        document.getElementById('headerAvatar').src = this.currentUser.avatar || 'https://via.placeholder.com/44';
        
        // Owner panel link
        if (this.currentUser.role === 'owner') {
            document.querySelector('.owner-only').style.display = 'flex';
        }
    }

    initEventListeners() {
        // Send message
        document.getElementById('sendMessageBtn').addEventListener('click', () => this.sendMessage());
        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        
        // New chat
        document.getElementById('newChatBtn').addEventListener('click', () => this.showNewChatModal());
        
        // Search
        document.getElementById('chatSearch').addEventListener('input', Utils.debounce((e) => {
            this.filterChatList(e.target.value);
        }, 300));
        
        // Attach file
        document.getElementById('attachBtn').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });
        
        document.getElementById('fileInput').addEventListener('change', (e) => this.handleFileUpload(e));
        
        // Modal close
        const modal = document.getElementById('newChatModal');
        modal.querySelector('.modal-close').addEventListener('click', () => modal.classList.remove('active'));
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });
        
        // User search
        document.getElementById('userSearchInput').addEventListener('input', Utils.debounce((e) => {
            this.filterUserList(e.target.value);
        }, 300));
    }

    async loadChatList() {
        const chats = DB.dataCache.chats.filter(c => c.participants.includes(this.currentUser.id));
        const container = document.getElementById('chatList');
        
        if (chats.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; color: #8b8b9e; padding: 40px;">
                    <i class="fas fa-comments" style="font-size: 40px; margin-bottom: 16px; opacity: 0.5;"></i>
                    <p>Belum ada percakapan</p>
                    <button class="btn-primary" style="margin-top: 16px;" onclick="document.getElementById('newChatBtn').click()">
                        <i class="fas fa-plus"></i> Mulai Chat
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        for (let chat of chats) {
            const partnerId = chat.participants.find(p => p !== this.currentUser.id);
            const partner = await DB.findUserById(partnerId);
            if (!partner) continue;
            
            const lastMsg = chat.messages[chat.messages.length - 1];
            const unread = chat.messages.filter(m => m.senderId !== this.currentUser.id && !m.read).length;
            
            const item = document.createElement('div');
            item.className = 'list-item';
            item.dataset.chatId = chat.id;
            item.innerHTML = `
                <img src="${partner.avatar || 'https://via.placeholder.com/52'}" class="list-avatar" onclick="event.stopPropagation(); App.viewUserProfile('${partner.id}')">
                <div class="list-info">
                    <div class="list-name">
                        ${partner.fullName}
                        <span class="list-status ${partner.status}"></span>
                    </div>
                    <div class="list-last-message">${lastMsg ? (lastMsg.type === 'image' ? '📷 Foto' : lastMsg.content) : 'Mulai percakapan'}</div>
                </div>
                <div class="list-time">${lastMsg ? Utils.formatChatTime(lastMsg.timestamp) : ''}</div>
                ${unread > 0 ? `<span style="background: #7289da; color: white; padding: 2px 8px; border-radius: 20px; font-size: 11px;">${unread}</span>` : ''}
            `;
            
            item.addEventListener('click', () => this.openConversation(chat.id));
            container.appendChild(item);
        }
    }

    async openConversation(chatId) {
        const chat = DB.dataCache.chats.find(c => c.id === chatId);
        if (!chat) return;
        
        this.currentConversation = chat;
        const partnerId = chat.participants.find(p => p !== this.currentUser.id);
        this.currentPartner = await DB.findUserById(partnerId);
        
        // Update UI
        document.getElementById('chatPartnerAvatar').src = this.currentPartner.avatar || 'https://via.placeholder.com/44';
        document.getElementById('chatPartnerAvatar').onclick = () => App.viewUserProfile(this.currentPartner.id);
        document.getElementById('chatPartnerName').textContent = this.currentPartner.fullName;
        document.getElementById('chatPartnerStatus').textContent = this.currentPartner.status === 'online' ? 'Online' : 'Offline';
        document.getElementById('chatPartnerStatus').style.color = this.currentPartner.status === 'online' ? '#22c55e' : '#8b8b9e';
        
        // Enable input
        document.getElementById('chatInputArea').style.display = 'flex';
        document.getElementById('messageInput').disabled = false;
        document.getElementById('sendMessageBtn').disabled = false;
        document.getElementById('messageInput').focus();
        
        this.loadMessages();
        await this.markAsRead();
        
        // Update active state
        document.querySelectorAll('.list-item').forEach(i => i.classList.remove('active'));
        document.querySelector(`[data-chat-id="${chatId}"]`).classList.add('active');
    }

    loadMessages() {
        const container = document.getElementById('chatMessages');
        const messages = this.currentConversation.messages;
        
        if (messages.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; color: #8b8b9e; padding: 40px;">
                    <i class="fas fa-comment-dots" style="font-size: 40px; margin-bottom: 16px; opacity: 0.5;"></i>
                    <p>Kirim pesan pertama! 🤍</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        messages.forEach(msg => {
            const isSent = msg.senderId === this.currentUser.id;
            const sender = isSent ? this.currentUser : this.currentPartner;
            
            const msgEl = document.createElement('div');
            msgEl.className = `message ${isSent ? 'sent' : 'received'}`;
            
            let content = '';
            if (msg.type === 'image') {
                content = `<img src="${msg.content}" style="max-width: 200px; border-radius: 12px; cursor: pointer;" onclick="Chat.openImageViewer('${msg.content}')">`;
            } else {
                content = `<p>${this.formatMessage(msg.content)}</p>`;
            }
            
            msgEl.innerHTML = `
                <img src="${sender.avatar || 'https://via.placeholder.com/36'}" class="message-avatar" onclick="App.viewUserProfile('${sender.id}')">
                <div class="message-content">
                    ${content}
                    <div class="message-time">
                        ${Utils.formatChatTime(msg.timestamp)}
                        ${isSent ? `<i class="fas fa-${msg.read ? 'check-double' : 'check'}" style="margin-left: 5px;"></i>` : ''}
                    </div>
                </div>
            `;
            
            container.appendChild(msgEl);
        });
        
        container.scrollTop = container.scrollHeight;
    }

    async sendMessage() {
        const input = document.getElementById('messageInput');
        const content = input.value.trim();
        
        if (!content || !this.currentConversation) return;
        
        const message = {
            id: Utils.generateId('msg'),
            senderId: this.currentUser.id,
            content: content,
            type: 'text',
            timestamp: new Date().toISOString(),
            read: false
        };
        
        this.currentConversation.messages.push(message);
        this.currentConversation.lastUpdate = new Date().toISOString();
        await DB.saveChat(this.currentConversation);
        
        input.value = '';
        this.loadMessages();
        this.loadChatList();
        input.focus();
    }

    async sendImage(imageData) {
        if (!this.currentConversation) return;
        
        const message = {
            id: Utils.generateId('msg'),
            senderId: this.currentUser.id,
            content: imageData,
            type: 'image',
            timestamp: new Date().toISOString(),
            read: false
        };
        
        this.currentConversation.messages.push(message);
        this.currentConversation.lastUpdate = new Date().toISOString();
        await DB.saveChat(this.currentConversation);
        
        this.loadMessages();
        this.loadChatList();
    }

    async handleFileUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (event) => {
            await this.sendImage(event.target.result);
        };
        reader.readAsDataURL(file);
    }

    formatMessage(content) {
        return content.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color: #7289da;">$1</a>');
    }

    async markAsRead() {
        if (!this.currentConversation) return;
        
        let updated = false;
        this.currentConversation.messages.forEach(msg => {
            if (msg.senderId !== this.currentUser.id && !msg.read) {
                msg.read = true;
                updated = true;
            }
        });
        
        if (updated) {
            await DB.saveChat(this.currentConversation);
        }
    }

    openImageViewer(url) {
        const viewer = document.createElement('div');
        viewer.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.9);z-index:9999;display:flex;align-items:center;justify-content:center;';
        viewer.innerHTML = `<img src="${url}" style="max-width:90%;max-height:90%;border-radius:16px;"><span style="position:absolute;top:20px;right:30px;color:white;font-size:30px;cursor:pointer;">&times;</span>`;
        document.body.appendChild(viewer);
        viewer.querySelector('span').onclick = () => viewer.remove();
        viewer.onclick = (e) => { if (e.target === viewer) viewer.remove(); };
    }

    async showNewChatModal() {
        const users = DB.getAllUsers().filter(u => u.id !== this.currentUser.id);
        const container = document.getElementById('userList');
        
        container.innerHTML = users.map(u => `
            <div class="list-item" data-user-id="${u.id}">
                <img src="${u.avatar || 'https://via.placeholder.com/52'}" class="list-avatar">
                <div class="list-info">
                    <div class="list-name">
                        ${u.fullName}
                        <span class="list-status ${u.status}"></span>
                    </div>
                    <div class="list-last-message">${u.bio || 'Hai!'}</div>
                </div>
                <span style="color: ${CONFIG.ROLES[u.role]?.color};">${CONFIG.ROLES[u.role]?.name}</span>
            </div>
        `).join('');
        
        container.querySelectorAll('.list-item').forEach(item => {
            item.addEventListener('click', async () => {
                const userId = item.dataset.userId;
                await this.createConversation(userId);
                document.getElementById('newChatModal').classList.remove('active');
            });
        });
        
        document.getElementById('newChatModal').classList.add('active');
    }

    async createConversation(userId) {
        let chat = DB.dataCache.chats.find(c => 
            c.participants.includes(this.currentUser.id) && 
            c.participants.includes(userId)
        );
        
        if (!chat) {
            chat = {
                id: Utils.generateId('chat'),
                participants: [this.currentUser.id, userId],
                messages: [],
                lastUpdate: new Date().toISOString()
            };
            DB.dataCache.chats.push(chat);
            await DB.saveChat(chat);
        }
        
        await this.loadChatList();
        this.openConversation(chat.id);
    }

    async openChatWithUser(userId) {
        await this.createConversation(userId);
    }

    filterChatList(query) {
        const items = document.querySelectorAll('#chatList .list-item');
        items.forEach(item => {
            const name = item.querySelector('.list-name')?.textContent.toLowerCase() || '';
            item.style.display = name.includes(query.toLowerCase()) ? 'flex' : 'none';
        });
    }

    filterUserList(query) {
        const items = document.querySelectorAll('#userList .list-item');
        items.forEach(item => {
            const name = item.querySelector('.list-name')?.textContent.toLowerCase() || '';
            item.style.display = name.includes(query.toLowerCase()) ? 'flex' : 'none';
        });
    }

    startPolling() {
        this.messagePolling = setInterval(async () => {
            await this.loadChatList();
            
            if (this.currentConversation) {
                const updated = DB.dataCache.chats.find(c => c.id === this.currentConversation.id);
                if (updated && JSON.stringify(updated.messages) !== JSON.stringify(this.currentConversation.messages)) {
                    this.currentConversation = updated;
                    this.loadMessages();
                }
            }
        }, 2000);
    }

    stop() {
        if (this.messagePolling) clearInterval(this.messagePolling);
    }
}

let ChatInstance;
document.addEventListener('DOMContentLoaded', () => {
    if (Auth.currentUser) {
        ChatInstance = new ChatManager();
        window.Chat = ChatInstance;
    }
});

window.addEventListener('beforeunload', () => {
    if (ChatInstance) ChatInstance.stop();
});