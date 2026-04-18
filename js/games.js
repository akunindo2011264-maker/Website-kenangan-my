// ============================================
// KENANGAN KITA - GAME SYSTEM
// ============================================

class GameManager {
    constructor() {
        this.currentUser = Auth.currentUser;
        
        // TicTacToe
        this.tttBoard = Array(9).fill('');
        this.tttTurn = 'X';
        this.tttGameMode = null;
        this.tttGameOver = false;
        
        // Chip Bom
        this.cbGameMode = null;
        this.cbPlayer1 = { chips: Array(9).fill(null), bombs: 3, health: 3 };
        this.cbPlayer2 = { chips: Array(9).fill(null), bombs: 3, health: 3 };
        this.cbCurrentPlayer = 1;
        this.cbPhase = 'place';
        this.cbSelectedBomb = null;
        
        this.init();
    }

    init() {
        if (!this.currentUser) {
            window.location.href = 'index.html';
            return;
        }
        
        console.log('🎮 Game Manager initialized');
        
        const headerBalance = document.getElementById('headerBalance');
        if (headerBalance) {
            headerBalance.textContent = Utils.formatCurrency(this.currentUser.balance || 0);
        }
        
        if (this.currentUser.role === 'owner') {
            const ownerOnly = document.querySelector('.owner-only');
            if (ownerOnly) ownerOnly.style.display = 'flex';
        }
        
        document.querySelectorAll('[data-page]').forEach(el => {
            el.addEventListener('click', (e) => {
                const page = el.dataset.page;
                const pages = {
                    dashboard: 'dashboard.html',
                    chat: 'chat.html',
                    contacts: 'contacts.html',
                    stories: 'stories.html',
                    memories: 'memories.html',
                    games: 'games.html',
                    profile: 'profile.html',
                    settings: 'settings.html',
                    owner: 'owner-panel.html'
                };
                if (pages[page]) window.location.href = pages[page];
            });
        });
    }

    // ========== TICTACTOE ==========
    openTicTacToe() {
        const modal = document.getElementById('tictactoeModal');
        if (modal) modal.classList.add('active');
        this.tttReset();
    }

    tttPlayBot() {
        this.tttGameMode = 'bot';
        this.tttReset();
        const status = document.getElementById('tttStatus');
        if (status) status.textContent = 'Giliran: Kamu (X)';
    }

    tttInviteFriend() {
        this.tttGameMode = 'friend';
        this.tttReset();
        const status = document.getElementById('tttStatus');
        if (status) status.textContent = 'Giliran: Pemain X';
        this.showNotification('Fitur undang teman segera hadir!', 'info');
    }

    tttReset() {
        this.tttBoard = Array(9).fill('');
        this.tttTurn = 'X';
        this.tttGameOver = false;
        this.tttRender();
        
        const status = document.getElementById('tttStatus');
        if (status) {
            status.textContent = this.tttGameMode === 'bot' ? 'Giliran: Kamu (X)' : 'Giliran: Pemain X';
        }
    }

    tttRender() {
        const grid = document.getElementById('tttGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        this.tttBoard.forEach((cell, i) => {
            const cellEl = document.createElement('div');
            cellEl.className = `ttt-cell ${cell}`;
            cellEl.textContent = cell;
            cellEl.onclick = () => this.tttMove(i);
            grid.appendChild(cellEl);
        });
    }

    tttMove(index) {
        if (this.tttGameOver || this.tttBoard[index] !== '') return;
        if (this.tttGameMode === 'bot' && this.tttTurn === 'O') return;
        
        this.tttBoard[index] = this.tttTurn;
        this.tttRender();
        
        const winner = this.tttCheckWinner();
        if (winner) {
            this.tttGameOver = true;
            const status = document.getElementById('tttStatus');
            if (status) {
                status.textContent = winner === 'X' ? '🎉 Kamu Menang!' : '😢 Kamu Kalah!';
            }
            this.showNotification(
                winner === 'X' ? 'Selamat kamu menang!' : 'Yahahaha kalah, tetep semangat!!',
                winner === 'X' ? 'success' : 'error'
            );
            return;
        }
        
        if (!this.tttBoard.includes('')) {
            this.tttGameOver = true;
            const status = document.getElementById('tttStatus');
            if (status) status.textContent = '🤝 Seri!';
            this.showNotification('Permainan seri!', 'info');
            return;
        }
        
        this.tttTurn = this.tttTurn === 'X' ? 'O' : 'X';
        const status = document.getElementById('tttStatus');
        if (status) {
            status.textContent = `Giliran: ${this.tttTurn === 'X' ? 'Kamu (X)' : 'Bot (O)'}`;
        }
        
        if (this.tttGameMode === 'bot' && this.tttTurn === 'O' && !this.tttGameOver) {
            setTimeout(() => this.tttBotMove(), 500);
        }
    }

    tttBotMove() {
        const empty = this.tttBoard.reduce((arr, cell, i) => cell === '' ? [...arr, i] : arr, []);
        if (empty.length === 0) return;
        
        const randomIndex = empty[Math.floor(Math.random() * empty.length)];
        this.tttMove(randomIndex);
    }

    tttCheckWinner() {
        const wins = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        
        for (let w of wins) {
            if (this.tttBoard[w[0]] && 
                this.tttBoard[w[0]] === this.tttBoard[w[1]] && 
                this.tttBoard[w[0]] === this.tttBoard[w[2]]) {
                return this.tttBoard[w[0]];
            }
        }
        return null;
    }

    // ========== GACHA ==========
    openGacha() {
        const modal = document.getElementById('gachaModal');
        if (modal) modal.classList.add('active');
        this.gachaRenderCollection();
    }

    async gachaPull(times) {
        const cost = times === 1 ? 1000 : 9000;
        
        if (this.currentUser.balance < cost) {
            this.showNotification('Saldo tidak cukup!', 'error');
            return;
        }
        
        await DB.addBalance(this.currentUser.id, -cost);
        this.currentUser.balance -= cost;
        
        const headerBalance = document.getElementById('headerBalance');
        if (headerBalance) {
            headerBalance.textContent = Utils.formatCurrency(this.currentUser.balance);
        }
        
        const results = [];
        let totalXP = 0;
        
        for (let i = 0; i < times; i++) {
            const item = this.gachaRoll();
            results.push(item);
            totalXP += item.xp;
            await DB.addToCollection(this.currentUser.id, item.id);
        }
        
        await DB.addXP(this.currentUser.id, totalXP);
        
        const resultDiv = document.getElementById('gachaResult');
        if (!resultDiv) return;
        
        const highest = results.reduce((a, b) => {
            const order = { 'common': 1, 'rare': 2, 'epic': 3, 'legendary': 4, 'mythical': 5 };
            return order[a.rarity] > order[b.rarity] ? a : b;
        });
        
        resultDiv.innerHTML = `
            <div style="background: ${this.getRarityColor(highest.rarity)}20; border-radius: 20px; padding: 20px;">
                <span style="font-size: 64px;">${highest.emoji}</span>
                <h4 style="color: ${this.getRarityColor(highest.rarity)};">${highest.name}</h4>
                <p>+${totalXP} EXP ✨</p>
            </div>
            ${times === 10 ? `
                <div style="display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; margin-top: 15px;">
                    ${results.map(r => `<span style="font-size: 24px;" title="${r.name}">${r.emoji}</span>`).join('')}
                </div>
            ` : ''}
        `;
        
        this.gachaRenderCollection();
        
        if (highest.rarity === 'legendary' || highest.rarity === 'mythical') {
            this.showNotification(`🎉 Dapat ${highest.name}!`, 'success');
        }
    }

    gachaRoll() {
        const items = DB.dataCache.gachaItems || [];
        if (items.length === 0) {
            return { name: 'Item', emoji: '📦', rarity: 'common', xp: 5 };
        }
        
        const random = Math.random() * 100;
        let cumulative = 0;
        
        for (let item of items) {
            cumulative += item.chance || 0;
            if (random <= cumulative) return { ...item };
        }
        return items[0];
    }

    gachaRenderCollection() {
        const collection = DB.getUserCollection(this.currentUser.id);
        const grid = document.getElementById('collectionGrid');
        if (!grid) return;
        
        const collectionKeys = Object.keys(collection);
        
        if (collectionKeys.length === 0) {
            grid.innerHTML = '<p style="grid-column:1/-1; text-align:center; color:#8b8b9e; padding:30px;">Belum ada koleksi. Ayo gacha!</p>';
            return;
        }
        
        grid.innerHTML = '';
        
        for (let [itemId, qty] of Object.entries(collection)) {
            const item = DB.dataCache.gachaItems.find(i => i.id === itemId);
            if (!item) continue;
            
            const itemEl = document.createElement('div');
            itemEl.className = `collection-item ${item.rarity}`;
            itemEl.innerHTML = `
                <span class="item-emoji">${item.emoji}</span>
                <span class="item-quantity">${qty}x</span>
                <div style="font-size: 12px; margin-top: 5px;">${item.name}</div>
            `;
            grid.appendChild(itemEl);
        }
    }

    getRarityColor(rarity) {
        const colors = {
            'mythical': '#ff6bcb',
            'legendary': '#FFD700',
            'epic': '#9b59b6',
            'rare': '#3498db',
            'common': '#95a5a6'
        };
        return colors[rarity] || '#95a5a6';
    }

    // ========== CHIP BOM ==========
    openChipBom() {
        const modal = document.getElementById('chipbomModal');
        if (modal) modal.classList.add('active');
        this.cbReset();
    }

    cbPlayBot() {
        this.cbGameMode = 'bot';
        this.cbReset();
        document.getElementById('cbPlayer2Name').textContent = 'Bot';
        document.getElementById('cbStatus').textContent = 'Giliran Kamu - Taruh Bom';
    }

    cbInviteFriend() {
        this.cbGameMode = 'friend';
        this.cbReset();
        document.getElementById('cbPlayer2Name').textContent = 'Teman';
        document.getElementById('cbStatus').textContent = 'Giliran Pemain 1 - Taruh Bom';
        this.showNotification('Fitur undang teman segera hadir!', 'info');
    }

    cbReset() {
        this.cbPlayer1 = { chips: Array(9).fill(null), bombs: 3, health: 3 };
        this.cbPlayer2 = { chips: Array(9).fill(null), bombs: 3, health: 3 };
        this.cbCurrentPlayer = 1;
        this.cbPhase = 'place';
        this.cbSelectedBomb = null;
        this.cbRender();
        this.cbUpdateUI();
    }

    cbRender() {
        const grid = document.getElementById('cbGrid');
        if (!grid) return;
        
        const chips = this.cbCurrentPlayer === 1 ? this.cbPlayer1.chips : this.cbPlayer2.chips;
        
        grid.innerHTML = '';
        chips.forEach((chip, i) => {
            const cell = document.createElement('div');
            cell.className = `chip ${chip === 'revealed' ? 'revealed' : ''} ${chip === 'bomb' ? 'bomb' : ''}`;
            
            if (chip === 'hidden') {
                cell.textContent = '🍟';
            } else if (chip === 'bomb') {
                cell.textContent = '💣';
            } else if (chip === 'revealed') {
                cell.textContent = '✅';
            } else {
                cell.textContent = '🍟';
            }
            
            cell.onclick = () => this.cbSelectChip(i);
            grid.appendChild(cell);
        });
    }

    cbSelectChip(index) {
        if (this.cbGameMode === 'bot' && this.cbCurrentPlayer === 2) return;
        if (this.cbPhase === 'gameover') return;
        
        const chips = this.cbCurrentPlayer === 1 ? this.cbPlayer1.chips : this.cbPlayer2.chips;
        
        if (this.cbPhase === 'place') {
            if (this.cbSelectedBomb === null) {
                this.showNotification('Pilih posisi bom dulu!', 'error');
                return;
            }
            if (chips[index] !== null) {
                this.showNotification('Sudah ada bom di sini!', 'error');
                return;
            }
            
            chips[index] = 'hidden';
            const player = this.cbCurrentPlayer === 1 ? this.cbPlayer1 : this.cbPlayer2;
            player.bombs--;
            this.cbSelectedBomb = null;
            
            this.cbRender();
            
            if (player.bombs === 0) {
                this.cbPhase = 'eat';
                const status = document.getElementById('cbStatus');
                if (status) status.textContent = `Giliran ${this.cbCurrentPlayer === 1 ? 'Kamu' : 'Lawan'} - Pilih Keripik`;
            }
        } else if (this.cbPhase === 'eat') {
            if (chips[index] === 'revealed' || chips[index] === 'bomb') {
                this.showNotification('Keripik sudah dimakan!', 'error');
                return;
            }
            
            const isBomb = chips[index] === 'hidden';
            chips[index] = isBomb ? 'bomb' : 'revealed';
            
            if (isBomb) {
                const player = this.cbCurrentPlayer === 1 ? this.cbPlayer1 : this.cbPlayer2;
                player.health--;
                this.showNotification('💥 Yah udah makan bom nyawa ngurang 1', 'error');
            } else {
                this.showNotification('✅ Selamat bukan bom kok', 'success');
            }
            
            this.cbRender();
            this.cbUpdateUI();
            
            const player = this.cbCurrentPlayer === 1 ? this.cbPlayer1 : this.cbPlayer2;
            if (player.health <= 0) {
                const winner = this.cbCurrentPlayer === 1 ? 2 : 1;
                this.showNotification(
                    winner === 1 ? '🎉 Selamat kamu menang!' : '😢 Yahahaha kalah, tetep semangat!!',
                    winner === 1 ? 'success' : 'error'
                );
                this.cbPhase = 'gameover';
                const status = document.getElementById('cbStatus');
                if (status) status.textContent = `Game Over! ${winner === 1 ? 'Kamu' : 'Lawan'} Menang!`;
                return;
            }
            
            this.cbCurrentPlayer = this.cbCurrentPlayer === 1 ? 2 : 1;
            this.cbPhase = 'place';
            this.cbRender();
            
            const status = document.getElementById('cbStatus');
            if (status) status.textContent = `Giliran ${this.cbCurrentPlayer === 1 ? 'Kamu' : 'Lawan'} - Taruh Bom`;
            
            if (this.cbGameMode === 'bot' && this.cbCurrentPlayer === 2) {
                setTimeout(() => this.cbBotTurn(), 800);
            }
        }
    }

    cbPlaceBomb() {
        if (this.cbPhase !== 'place') {
            this.showNotification('Sekarang fase makan!', 'error');
            return;
        }
        
        const player = this.cbCurrentPlayer === 1 ? this.cbPlayer1 : this.cbPlayer2;
        if (player.bombs <= 0) {
            this.showNotification('Bom sudah habis!', 'error');
            return;
        }
        
        this.cbSelectedBomb = true;
        this.showNotification('Pilih keripik untuk menaruh bom', 'info');
    }

    cbEatChip() {
        if (this.cbPhase !== 'eat') {
            this.showNotification('Taruh bom dulu!', 'error');
            return;
        }
        this.showNotification('Pilih keripik untuk dimakan', 'info');
    }

    cbBotTurn() {
        if (this.cbPhase === 'gameover') return;
        
        const chips = this.cbPlayer2.chips;
        
        if (this.cbPhase === 'place' && this.cbPlayer2.bombs > 0) {
            const empty = chips.reduce((arr, c, i) => c === null ? [...arr, i] : arr, []);
            if (empty.length > 0) {
                const idx = empty[Math.floor(Math.random() * empty.length)];
                chips[idx] = 'hidden';
                this.cbPlayer2.bombs--;
                this.cbRender();
                
                if (this.cbPlayer2.bombs === 0) {
                    this.cbPhase = 'eat';
                    const status = document.getElementById('cbStatus');
                    if (status) status.textContent = 'Giliran Lawan - Pilih Keripik';
                    setTimeout(() => this.cbBotTurn(), 500);
                }
            }
        } else if (this.cbPhase === 'eat') {
            const available = chips.reduce((arr, c, i) => (c === null || c === 'hidden') ? [...arr, i] : arr, []);
            if (available.length > 0) {
                const idx = available[Math.floor(Math.random() * available.length)];
                this.cbSelectChip(idx);
            }
        }
        
        if (this.cbCurrentPlayer === 2 && this.cbPhase !== 'gameover') {
            setTimeout(() => this.cbBotTurn(), 800);
        }
    }

    cbUpdateUI() {
        const p1Health = document.getElementById('cbPlayer1Health');
        const p2Health = document.getElementById('cbPlayer2Health');
        
        if (p1Health) p1Health.textContent = '❤️ '.repeat(this.cbPlayer1.health) || '💀';
        if (p2Health) p2Health.textContent = '❤️ '.repeat(this.cbPlayer2.health) || '💀';
    }

    // ========== UTILITY ==========
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('active');
    }

    showNotification(message, type = 'info') {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `<span>${message}</span>`;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 10);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize Games
let GamesInstance;
document.addEventListener('DOMContentLoaded', () => {
    if (typeof Auth !== 'undefined' && Auth.currentUser) {
        GamesInstance = new GameManager();
        window.Games = GamesInstance;
    } else {
        console.error('❌ Auth not ready or user not logged in');
    }
});