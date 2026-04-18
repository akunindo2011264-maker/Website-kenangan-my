class StoriesManager {
    constructor() {
        this.currentUser = Auth.currentUser;
        if (!this.currentUser) { window.location.href = 'index.html'; return; }
        this.currentStoryIndex = 0;
        this.stories = [];
        this.viewerTimeout = null;
        this.init();
    }
    
    init() {
        this.loadStories();
        
        if (this.currentUser.role === 'owner') {
            document.querySelector('.owner-only').style.display = 'flex';
        }
        
        document.querySelectorAll('[data-page]').forEach(el => {
            el.addEventListener('click', (e) => {
                const page = el.dataset.page;
                const pages = { dashboard: 'dashboard.html', chat: 'chat.html', contacts: 'contacts.html', stories: 'stories.html', memories: 'memories.html', games: 'games.html', profile: 'profile.html', settings: 'settings.html', owner: 'owner-panel.html' };
                if (pages[page]) window.location.href = pages[page];
            });
        });
    }
    
    async loadStories() {
        const stories = DB.getActiveStories();
        const users = DB.getAllUsers();
        
        // Group by user
        const userStories = {};
        stories.forEach(s => {
            if (!userStories[s.userId]) userStories[s.userId] = [];
            userStories[s.userId].push(s);
        });
        
        const container = document.getElementById('storiesList');
        
        if (Object.keys(userStories).length === 0) {
            container.innerHTML = `<div style="text-align:center; color:#8b8b9e; padding:60px;">
                <i class="fas fa-circle" style="font-size:64px; margin-bottom:20px; opacity:0.5;"></i>
                <p>Belum ada story</p>
                <button class="btn-primary" style="margin-top:20px;" onclick="Stories.showUploadModal()">Buat Story Pertama!</button>
            </div>`;
            return;
        }
        
        container.innerHTML = '';
        
        for (let [userId, userStoriesList] of Object.entries(userStories)) {
            const user = users.find(u => u.id === userId);
            if (!user) continue;
            
            const storyItem = document.createElement('div');
            storyItem.className = 'story-item';
            storyItem.innerHTML = `
                <div class="story-avatar">
                    <img src="${user.avatar || 'https://via.placeholder.com/64'}" alt="${user.fullName}">
                </div>
                <span style="color: #ffffff; font-size: 12px;">${user.fullName.split(' ')[0]}</span>
            `;
            
            storyItem.onclick = () => this.viewStories(userId);
            container.appendChild(storyItem);
        }
    }
    
    viewStories(userId) {
        this.stories = DB.getActiveStories().filter(s => s.userId === userId);
        this.currentStoryIndex = 0;
        
        if (this.stories.length > 0) {
            document.getElementById('storyViewer').classList.add('active');
            this.showStory(0);
        }
    }
    
    showStory(index) {
        if (index >= this.stories.length) {
            this.closeViewer();
            return;
        }
        
        const story = this.stories[index];
        const container = document.getElementById('storyContent');
        const progress = document.getElementById('storyProgress');
        
        progress.style.width = '0%';
        progress.style.transition = 'none';
        setTimeout(() => {
            progress.style.transition = 'width 5s linear';
            progress.style.width = '100%';
        }, 10);
        
        if (story.type === 'image') {
            container.innerHTML = `<img src="${story.mediaUrl}" style="max-width:100%; max-height:100vh;">`;
        } else {
            container.innerHTML = `<video src="${story.mediaUrl}" autoplay style="max-width:100%; max-height:100vh;"></video>`;
        }
        
        if (this.viewerTimeout) clearTimeout(this.viewerTimeout);
        this.viewerTimeout = setTimeout(() => {
            this.currentStoryIndex++;
            this.showStory(this.currentStoryIndex);
        }, 5000);
    }
    
    closeViewer() {
        document.getElementById('storyViewer').classList.remove('active');
        if (this.viewerTimeout) clearTimeout(this.viewerTimeout);
    }
    
    showUploadModal() {
        document.getElementById('uploadStoryModal').classList.add('active');
    }
    
    closeModal() {
        document.getElementById('uploadStoryModal').classList.remove('active');
    }
    
    async uploadStory() {
        const file = document.getElementById('storyFile').files[0];
        if (!file) {
            this.showNotification('Pilih file dulu!', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            const type = file.type.startsWith('image/') ? 'image' : 'video';
            await DB.addStory(this.currentUser.id, e.target.result, type);
            
            this.closeModal();
            this.loadStories();
            this.showNotification('Story berhasil diupload!', 'success');
        };
        reader.readAsDataURL(file);
    }
    
    showNotification(message, type) {
        const n = document.createElement('div');
        n.className = `notification ${type}`;
        n.innerHTML = `<span>${message}</span>`;
        document.body.appendChild(n);
        setTimeout(() => n.classList.add('show'), 10);
        setTimeout(() => { n.classList.remove('show'); setTimeout(() => n.remove(), 300); }, 3000);
    }
}

window.Stories = new StoriesManager();