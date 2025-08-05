// Sistema de progressão do jogador
class ProgressionSystem {
    constructor() {
        this.playerData = this.loadPlayerData();
        this.currentWalletAction = null;
        this.currentCalendarDate = new Date();
        this.autoSaveInterval = null;
        this.musicPlaying = false;
        this.initializeSystem();
        this.bindEvents();
        this.updateDisplay();
        this.startDailyReset();
        this.startClock();
        this.initializeCalendar();
        this.initializeDiary();
        this.startAutoSave();
        this.initializeCustomTasks();
        this.initializeMusic();
        this.initializeWaifuSystem();
    }

    // Dados padrão do jogador
    getDefaultPlayerData() {
        return {
            level: 1,
            currentXP: 0,
            totalXP: 0,
            maxXP: 100,
            phase: 1,
            stats: {
                health: 75,
                mental: 60,
                career: 25,
                finance: 15
            },
            dailyMissions: {},
            monthlyMissions: {},
            yearlyMissions: {},
            achievements: ['primeiro_passo'],
            streak: 0,
            lastLoginDate: new Date().toDateString(),
            completedMissions: 0,
            totalPages: 0,
            totalWorkouts: 0,
            wallet: {
                balance: 0,
                transactions: []
            },
            calendar: {},
            diary: {
                entries: {}
            },
            customTasks: [],
            settings: {
                musicVolume: 50,
                autoSave: true
            },
            waifus: {
                unlockedWaifus: [],
                newlyUnlocked: []
            }
        };
    }

    // Carregar dados do localStorage
    loadPlayerData() {
        const saved = localStorage.getItem('jornadaIrlanda');
        if (saved) {
            const data = JSON.parse(saved);
            // Verificar se é um novo dia
            const today = new Date().toDateString();
            if (data.lastLoginDate !== today) {
                data.dailyMissions = {};
                data.lastLoginDate = today;
            }
            // Garantir que novos campos existam
            if (!data.wallet) data.wallet = { balance: 0, transactions: [] };
            if (!data.calendar) data.calendar = {};
            if (!data.monthlyMissions) data.monthlyMissions = {};
            if (!data.yearlyMissions) data.yearlyMissions = {};
            if (!data.diary) data.diary = { entries: {} };
            if (!data.customTasks) data.customTasks = [];
            if (!data.settings) data.settings = { musicVolume: 50, autoSave: true };
            if (!data.waifus) data.waifus = { unlockedWaifus: [], newlyUnlocked: [] };
            return data;
        }
        return this.getDefaultPlayerData();
    }

    // Salvar dados no localStorage
    savePlayerData(isAutoSave = false) {
        localStorage.setItem('jornadaIrlanda', JSON.stringify(this.playerData));
        if (isAutoSave) {
            this.showAutoSaveIndicator();
        }
    }

    // Mostrar indicador de save automático
    showAutoSaveIndicator() {
        if (!this.playerData.settings.autoSave) return;
        
        const indicator = document.createElement('div');
        indicator.className = 'auto-save-indicator';
        indicator.textContent = '💾 Progresso salvo automaticamente';
        
        document.body.appendChild(indicator);
        
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.parentNode.removeChild(indicator);
            }
        }, 3000);
    }

    // Iniciar save automático
    startAutoSave() {
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
        }
        
        this.autoSaveInterval = setInterval(() => {
            this.savePlayerData(true);
        }, 60000); // Save a cada 1 minuto
    }

    // Inicializar sistema
    initializeSystem() {
        this.updateStatusBars();
        this.updateMissionStates();
        this.updateAchievements();
        this.updatePhaseDisplay();
        this.updateDailyMessage();
        this.updateWalletDisplay();
    }

    // Vincular eventos
    bindEvents() {
        // Missões diárias (incluindo as novas)
        for (let i = 1; i <= 11; i++) {
            const checkbox = document.getElementById(`mission${i}`);
            if (checkbox) {
                checkbox.addEventListener('change', (e) => {
                    this.handleMissionComplete(e.target, 'daily');
                });
            }
        }

        // Missões mensais
        document.querySelectorAll('.mission-item.monthly input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.handleMissionComplete(e.target, 'monthly');
            });
        });

        // Missões anuais
        document.querySelectorAll('.mission-item.yearly input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.handleMissionComplete(e.target, 'yearly');
            });
        });

        // Clique nos nós do mapa
        document.querySelectorAll('.phase-node').forEach(node => {
            node.addEventListener('click', (e) => {
                this.showPhaseInfo(e.currentTarget);
            });
        });

        // Auto-save no diário
        const diaryText = document.getElementById('diaryText');
        if (diaryText) {
            diaryText.addEventListener('input', () => {
                clearTimeout(this.diaryAutoSaveTimeout);
                this.diaryAutoSaveTimeout = setTimeout(() => {
                    this.autoSaveDiary();
                }, 2000);
            });
        }
    }

    // Iniciar relógio de Brasília
    startClock() {
        this.updateBrasiliaTime();
        setInterval(() => {
            this.updateBrasiliaTime();
        }, 1000);
    }

    // Atualizar horário de Brasília (corrigido)
    updateBrasiliaTime() {
        const now = new Date();
        
        const timeString = now.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'America/Sao_Paulo'
        });

        const dateString = now.toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            timeZone: 'America/Sao_Paulo'
        });

        const timeElement = document.getElementById('brasiliaTime');
        const dateElement = document.getElementById('brasiliaDate');
        
        if (timeElement) timeElement.textContent = timeString;
        if (dateElement) dateElement.textContent = dateString;
    }

    // Sistema de Música
    initializeMusic() {
        const audio = document.getElementById('backgroundMusic');
        const volumeSlider = document.getElementById('volumeSlider');
        
        if (audio && volumeSlider) {
            audio.volume = this.playerData.settings.musicVolume / 100;
            volumeSlider.value = this.playerData.settings.musicVolume;
        }
    }

    // Sistema de Diário
    initializeDiary() {
        this.updateDiaryDate();
        this.loadTodayDiaryEntry();
    }

    updateDiaryDate() {
        const diaryDate = document.getElementById('diaryDate');
        if (diaryDate) {
            const today = new Date();
            diaryDate.textContent = today.toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        }
    }

    loadTodayDiaryEntry() {
        const today = new Date().toDateString();
        const diaryText = document.getElementById('diaryText');
        
        if (diaryText && this.playerData.diary.entries[today]) {
            diaryText.value = this.playerData.diary.entries[today];
        }
    }

    autoSaveDiary() {
        const today = new Date().toDateString();
        const diaryText = document.getElementById('diaryText');
        
        if (diaryText && diaryText.value.trim()) {
            this.playerData.diary.entries[today] = diaryText.value.trim();
            this.savePlayerData();
        }
    }

    // Sistema de Tarefas Personalizadas
    initializeCustomTasks() {
        this.renderCustomTasks();
    }

    renderCustomTasks() {
        const container = document.getElementById('customTasksList');
        if (!container) return;

        const today = new Date().toDateString();
        const todayTasks = this.playerData.customTasks.filter(task => 
            !task.date || task.date === today
        );

        if (todayTasks.length === 0) {
            container.innerHTML = '<div class="no-custom-tasks">Nenhuma tarefa personalizada para hoje</div>';
            return;
        }

        container.innerHTML = todayTasks.map(task => `
            <div class="custom-task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="custom-task-info">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} 
                           onchange="window.progressionSystem.toggleCustomTask('${task.id}')">
                    <span class="custom-task-icon">${task.icon}</span>
                    <span class="custom-task-text">${task.name}</span>
                    ${task.date ? `<span class="custom-task-date">${new Date(task.date).toLocaleDateString('pt-BR')}</span>` : ''}
                </div>
                <div class="custom-task-actions">
                    <span class="custom-task-xp">+${task.xp} XP</span>
                    <button class="task-action-btn delete" onclick="window.progressionSystem.deleteCustomTask('${task.id}')">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    // Atualizar display principal
    updateDisplay() {
        // Nível e XP
        document.getElementById('playerLevel').textContent = this.playerData.level;
        document.getElementById('currentXP').textContent = this.playerData.currentXP;
        document.getElementById('maxXP').textContent = this.playerData.maxXP;
        
        // Barra de XP
        const xpPercentage = (this.playerData.currentXP / this.playerData.maxXP) * 100;
        document.getElementById('xpFill').style.width = `${xpPercentage}%`;

        // Avatar baseado no nível
        this.updateAvatar();
    }

    // Atualizar avatar baseado no progresso
    updateAvatar() {
        const avatarImg = document.getElementById('avatarImage');
        const phaseElement = document.querySelector('.phase-name');
        const phaseDesc = document.querySelector('.phase-desc');
        
        if (this.playerData.level >= 50) {
            avatarImg.src = 'optimized_images/avatar_mestre_transparent.webp';
            phaseElement.textContent = 'Internacionalização';
            phaseDesc.textContent = 'Rumo à Irlanda!';
            this.playerData.phase = 4;
        } else if (this.playerData.level >= 25) {
            avatarImg.src = 'optimized_images/avatar_aventureiro_transparent.webp';
            phaseElement.textContent = 'Expansão';
            phaseDesc.textContent = 'Meses 7-18';
            this.playerData.phase = 3;
        } else if (this.playerData.level >= 10) {
            avatarImg.src = 'optimized_images/avatar_guerreiro_transparent.webp';
            phaseElement.textContent = 'Construção';
            phaseDesc.textContent = 'Meses 2-6';
            this.playerData.phase = 2;
        } else {
            avatarImg.src = 'optimized_images/avatar_iniciante_transparent.webp';
            phaseElement.textContent = 'Estabilização';
            phaseDesc.textContent = 'Primeiros 30 dias';
            this.playerData.phase = 1;
        }
    }

    // Atualizar barras de status
    updateStatusBars() {
        const stats = this.playerData.stats;
        
        Object.keys(stats).forEach(stat => {
            const fillElement = document.querySelector(`.${stat} .status-fill`);
            const valueElement = document.querySelector(`.${stat} .status-value`);
            
            if (fillElement && valueElement) {
                fillElement.style.width = `${stats[stat]}%`;
                fillElement.setAttribute('data-value', stats[stat]);
                valueElement.textContent = `${stats[stat]}/100`;
            }
        });
    }

    // Atualizar estado das missões
    updateMissionStates() {
        // Missões diárias (incluindo as novas)
        for (let i = 1; i <= 11; i++) {
            const checkbox = document.getElementById(`mission${i}`);
            if (checkbox) {
                const missionId = `mission${i}`;
                if (this.playerData.dailyMissions[missionId]) {
                    checkbox.checked = true;
                    checkbox.closest('.mission-item').classList.add('completed');
                }
            }
        }

        // Missões mensais
        document.querySelectorAll('.mission-item.monthly').forEach(item => {
            const checkbox = item.querySelector('input[type="checkbox"]');
            const missionId = checkbox.id;
            
            if (this.playerData.monthlyMissions[missionId]) {
                checkbox.checked = true;
                item.classList.add('completed');
            }
        });

        // Missões anuais
        document.querySelectorAll('.mission-item.yearly').forEach(item => {
            const checkbox = item.querySelector('input[type="checkbox"]');
            const missionId = checkbox.id;
            
            if (this.playerData.yearlyMissions[missionId]) {
                checkbox.checked = true;
                item.classList.add('completed');
            }
        });
    }

    // Lidar com conclusão de missão
    handleMissionComplete(checkbox, type) {
        const missionItem = checkbox.closest('.mission-item');
        const missionId = checkbox.id;
        const xpReward = parseInt(missionItem.getAttribute('data-xp'));

        let missionStorage;
        switch(type) {
            case 'daily':
                missionStorage = this.playerData.dailyMissions;
                break;
            case 'monthly':
                missionStorage = this.playerData.monthlyMissions;
                break;
            case 'yearly':
                missionStorage = this.playerData.yearlyMissions;
                break;
        }

        if (checkbox.checked) {
            // Marcar missão como completa
            missionStorage[missionId] = true;
            missionItem.classList.add('completed');
            
            // Adicionar XP
            this.addXP(xpReward);
            
            // Atualizar estatísticas baseadas na missão
            if (type === 'daily') {
                this.updateStatsFromMission(missionId);
            }
            
            // Mostrar feedback visual
            this.showXPGain(missionItem, xpReward);
            
            // Verificar conquistas
            this.checkAchievements();
            
            // Verificar se completou todas as missões diárias
            this.checkDailyCompletion();
            
        } else {
            // Desmarcar missão
            delete missionStorage[missionId];
            missionItem.classList.remove('completed');
            
            // Remover XP (opcional)
            this.removeXP(xpReward);
        }

        // Atualizar calendário
        this.updateCalendarProgress();
        this.savePlayerData();
    }

    // Verificar conclusão diária
    checkDailyCompletion() {
        const totalDailyMissions = 11; // Agora são 11 missões diárias
        const completedDaily = Object.keys(this.playerData.dailyMissions).length;
        const completedCustom = this.playerData.customTasks.filter(task => 
            task.completed && (!task.date || task.date === new Date().toDateString())
        ).length;
        
        if (completedDaily === totalDailyMissions && completedCustom > 0) {
            this.showDailyCompletionEffect();
            this.addXP(100); // Bônus especial por completar tudo
        }
    }

    // Mostrar efeito de conclusão diária
    showDailyCompletionEffect() {
        const effect = document.createElement('div');
        effect.className = 'daily-completion-effect';
        effect.innerHTML = `
            <h2>🎉 DIA PERFEITO! 🎉</h2>
            <p>Todas as missões concluídas!</p>
            <p>+100 XP Bônus</p>
        `;
        
        document.body.appendChild(effect);
        
        setTimeout(() => {
            if (effect.parentNode) {
                effect.parentNode.removeChild(effect);
            }
        }, 3000);
    }

    // Adicionar XP
    addXP(amount) {
        const oldLevel = this.playerData.level;
        this.playerData.currentXP += amount;
        this.playerData.totalXP += amount;

        // Verificar level up
        while (this.playerData.currentXP >= this.playerData.maxXP) {
            this.levelUp();
        }

        // Verificar se desbloqueou novas waifus
        if (this.playerData.level !== oldLevel) {
            this.checkWaifuUnlock(this.playerData.level);
        }

        this.updateDisplay();
    }

    // Remover XP
    removeXP(amount) {
        this.playerData.currentXP = Math.max(0, this.playerData.currentXP - amount);
        this.playerData.totalXP = Math.max(0, this.playerData.totalXP - amount);
        this.updateDisplay();
    }

    // Level up
    levelUp() {
        this.playerData.currentXP -= this.playerData.maxXP;
        this.playerData.level++;
        this.playerData.maxXP = Math.floor(this.playerData.maxXP * 1.2);

        // Aumentar stats aleatoriamente
        this.increaseRandomStats();

        // Mostrar modal de level up
        this.showLevelUpModal();

        // Verificar conquistas de nível
        this.checkLevelAchievements();
    }

    // Aumentar stats aleatoriamente
    increaseRandomStats() {
        const stats = ['health', 'mental', 'career', 'finance'];
        const randomStat = stats[Math.floor(Math.random() * stats.length)];
        this.playerData.stats[randomStat] = Math.min(100, this.playerData.stats[randomStat] + Math.floor(Math.random() * 5) + 1);
        this.updateStatusBars();
    }

    // Atualizar stats baseado na missão
    updateStatsFromMission(missionId) {
        const missionStatMap = {
            'mission1': 'mental',    // Acordar no horário
            'mission2': 'health',    // Exercitar-se
            'mission3': 'career',    // Enviar currículos
            'mission4': 'mental',    // Ler páginas
            'mission5': 'health',    // Beber água
            'mission6': 'mental',    // Anotar no diário
            'mission7': 'mental',    // NoFap
            'mission8': 'health',    // Dormir no horário
            'mission9': 'health',    // Escovar dentes
            'mission10': 'health',   // Skin care
            'mission11': 'health'    // Mewing
        };

        const stat = missionStatMap[missionId];
        if (stat) {
            this.playerData.stats[stat] = Math.min(100, this.playerData.stats[stat] + 1);
            this.updateStatusBars();
        }

        // Contadores especiais
        if (missionId === 'mission2') {
            this.playerData.totalWorkouts++;
        }
        if (missionId === 'mission4') {
            this.playerData.totalPages += 10;
        }
    }

    // Mostrar ganho de XP
    showXPGain(element, amount) {
        const xpPopup = document.createElement('div');
        xpPopup.className = 'xp-popup';
        xpPopup.textContent = `+${amount} XP`;
        xpPopup.style.cssText = `
            position: absolute;
            top: -30px;
            right: 10px;
            color: #ffd700;
            font-weight: bold;
            font-size: 1.2rem;
            pointer-events: none;
            animation: xpFloat 2s ease-out forwards;
            z-index: 1000;
        `;

        // Adicionar animação CSS se não existir
        if (!document.querySelector('#xp-animation-style')) {
            const style = document.createElement('style');
            style.id = 'xp-animation-style';
            style.textContent = `
                @keyframes xpFloat {
                    0% { opacity: 1; transform: translateY(0); }
                    100% { opacity: 0; transform: translateY(-50px); }
                }
            `;
            document.head.appendChild(style);
        }

        element.style.position = 'relative';
        element.appendChild(xpPopup);

        setTimeout(() => {
            if (xpPopup.parentNode) {
                xpPopup.parentNode.removeChild(xpPopup);
            }
        }, 2000);
    }

    // Mostrar modal de level up
    showLevelUpModal() {
        const modal = document.getElementById('levelUpModal');
        const levelDisplay = document.getElementById('newLevel');
        
        levelDisplay.textContent = this.playerData.level;
        modal.classList.add('show');

        // Efeito sonoro (opcional)
        this.playLevelUpSound();
    }

    // Fechar modal de level up
    closeLevelUpModal() {
        const modal = document.getElementById('levelUpModal');
        modal.classList.remove('show');
    }

    // Efeito sonoro de level up (simulado)
    playLevelUpSound() {
        // Aqui você poderia adicionar um arquivo de áudio real
        console.log('🎵 Level Up Sound!');
    }

    // Verificar conquistas
    checkAchievements() {
        const completedToday = Object.keys(this.playerData.dailyMissions).length;
        
        // Primeira missão
        if (completedToday >= 1 && !this.playerData.achievements.includes('primeiro_passo')) {
            this.unlockAchievement('primeiro_passo');
        }

        // Streak de 7 dias
        if (this.playerData.streak >= 7 && !this.playerData.achievements.includes('streak_fogo')) {
            this.unlockAchievement('streak_fogo');
        }

        // 30 treinos
        if (this.playerData.totalWorkouts >= 30 && !this.playerData.achievements.includes('guerreiro_academia')) {
            this.unlockAchievement('guerreiro_academia');
        }

        // 1000 páginas lidas
        if (this.playerData.totalPages >= 1000 && !this.playerData.achievements.includes('devorador_livros')) {
            this.unlockAchievement('devorador_livros');
        }
    }

    // Verificar conquistas de nível
    checkLevelAchievements() {
        if (this.playerData.level >= 10 && !this.playerData.achievements.includes('primeiro_emprego')) {
            this.unlockAchievement('primeiro_emprego');
        }

        if (this.playerData.level >= 50 && !this.playerData.achievements.includes('sonho_irlandes')) {
            this.unlockAchievement('sonho_irlandes');
        }
    }

    // Desbloquear conquista
    unlockAchievement(achievementId) {
        this.playerData.achievements.push(achievementId);
        this.updateAchievements();
        this.showAchievementNotification(achievementId);
        this.savePlayerData();
    }

    // Atualizar display de conquistas
    updateAchievements() {
        const achievementMap = {
            'primeiro_passo': 0,
            'streak_fogo': 1,
            'guerreiro_academia': 2,
            'devorador_livros': 3,
            'primeiro_emprego': 4,
            'sonho_irlandes': 5
        };

        document.querySelectorAll('.achievement-card').forEach((card, index) => {
            const achievementId = Object.keys(achievementMap).find(key => achievementMap[key] === index);
            
            if (this.playerData.achievements.includes(achievementId)) {
                card.classList.remove('locked');
                card.classList.add('unlocked');
            } else {
                card.classList.remove('unlocked');
                card.classList.add('locked');
            }
        });
    }

    // Mostrar notificação de conquista
    showAchievementNotification(achievementId) {
        const achievementNames = {
            'primeiro_passo': 'Primeiro Passo',
            'streak_fogo': 'Streak de Fogo',
            'guerreiro_academia': 'Guerreiro da Academia',
            'devorador_livros': 'Devorador de Livros',
            'primeiro_emprego': 'Primeiro Emprego',
            'sonho_irlandes': 'Sonho Irlandês'
        };

        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <h3>🏆 Conquista Desbloqueada!</h3>
                <p>${achievementNames[achievementId]}</p>
            </div>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.9), rgba(255, 237, 78, 0.9));
            color: #1a1a2e;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 8px 32px rgba(255, 215, 0, 0.4);
            z-index: 1001;
            animation: slideIn 0.5s ease, slideOut 0.5s ease 3s forwards;
        `;

        // Adicionar animações se não existirem
        if (!document.querySelector('#notification-style')) {
            const style = document.createElement('style');
            style.id = 'notification-style';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
                .notification-content h3 {
                    margin: 0 0 5px 0;
                    font-size: 1.1rem;
                }
                .notification-content p {
                    margin: 0;
                    font-size: 1rem;
                    font-weight: 600;
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3500);
    }

    // Atualizar display da fase
    updatePhaseDisplay() {
        document.querySelectorAll('.phase-node').forEach((node, index) => {
            const phase = index + 1;
            
            if (phase <= this.playerData.phase) {
                node.classList.remove('locked');
                node.classList.add('active');
            } else {
                node.classList.remove('active');
                node.classList.add('locked');
            }
        });
    }

    // Mostrar informações da fase
    showPhaseInfo(node) {
        const phase = parseInt(node.getAttribute('data-phase'));
        const phaseInfo = {
            1: {
                title: 'Fase de Estabilização',
                description: 'Foco na criação de rotinas básicas, busca por emprego e estabilização da saúde física e mental.',
                objectives: ['Conseguir emprego', 'Estabelecer rotina de sono', 'Manter NoFap', 'Controlar gastos']
            },
            2: {
                title: 'Fase de Construção',
                description: 'Consolidação da estabilidade, desenvolvimento de habilidades e fortalecimento de relacionamentos.',
                objectives: ['Crescer profissionalmente', 'Aumentar poupança', 'Estudar idiomas', 'Expandir rede social']
            },
            3: {
                title: 'Fase de Expansão',
                description: 'Crescimento profissional, aumento da reserva financeira e preparação para o exterior.',
                objectives: ['Ter reserva de 6 meses', 'Proficiência em inglês', 'Organizar documentos', 'Networking internacional']
            },
            4: {
                title: 'Internacionalização',
                description: 'Execução do plano de migração e adaptação ao novo ambiente na Irlanda.',
                objectives: ['Obter visto', 'Conseguir emprego na Irlanda', 'Adaptar-se à cultura', 'Construir nova vida']
            }
        };

        const info = phaseInfo[phase];
        if (info) {
            alert(`${info.title}\n\n${info.description}\n\nObjetivos:\n${info.objectives.map(obj => `• ${obj}`).join('\n')}`);
        }
    }

    // Atualizar mensagem diária
    updateDailyMessage() {
        const messages = [
            "A jornada de mil milhas começa com um único passo. Cada dia é uma oportunidade de se aproximar do seu sonho na Irlanda.",
            "Consistência é a chave do sucesso. Pequenas ações diárias levam a grandes transformações.",
            "Você tem a força e a determinação necessárias para transformar sua vida. Continue firme no seu propósito.",
            "Cada desafio superado hoje é um degrau a mais na escada rumo à Irlanda.",
            "Sua disciplina de hoje é a liberdade de amanhã. Continue construindo seu futuro.",
            "O sonho irlandês está mais próximo a cada missão completada. Não desista!",
            "Você não está apenas mudando hábitos, está construindo uma nova versão de si mesmo.",
            "Cada 'não' que você recebe te aproxima do 'sim' que mudará sua vida.",
            "A Irlanda te espera. Continue trabalhando duro e mantendo o foco no objetivo.",
            "Sua jornada de transformação é única e especial. Celebre cada pequena vitória."
        ];

        const today = new Date();
        const messageIndex = today.getDate() % messages.length;
        document.getElementById('dailyMessage').textContent = messages[messageIndex];
    }

    // Sistema de Carteira
    updateWalletDisplay() {
        const balanceElement = document.getElementById('walletBalance');
        if (balanceElement) {
            balanceElement.textContent = this.playerData.wallet.balance.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
        this.updateWalletHistory();
    }

    updateWalletHistory() {
        const historyList = document.getElementById('historyList');
        if (!historyList) return;

        if (this.playerData.wallet.transactions.length === 0) {
            historyList.innerHTML = '<div class="no-transactions">Nenhuma transação ainda</div>';
            return;
        }

        const sortedTransactions = [...this.playerData.wallet.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        historyList.innerHTML = sortedTransactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-description">${transaction.description}</div>
                    <div class="transaction-date">${new Date(transaction.date).toLocaleDateString('pt-BR')}</div>
                </div>
                <div class="transaction-amount ${transaction.amount >= 0 ? 'positive' : 'negative'}">
                    ${transaction.amount >= 0 ? '+' : ''}R$ ${Math.abs(transaction.amount).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    })}
                </div>
            </div>
        `).join('');
    }

    // Sistema de Calendário
    initializeCalendar() {
        this.renderCalendar();
    }

    renderCalendar() {
        const calendarDays = document.getElementById('calendarDays');
        const currentMonth = document.getElementById('currentMonth');
        const currentYear = document.getElementById('currentYear');
        
        if (!calendarDays) return;

        const months = [
            'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
            'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ];

        const year = this.currentCalendarDate.getFullYear();
        const month = this.currentCalendarDate.getMonth();

        currentMonth.textContent = months[month];
        currentYear.textContent = year;

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        const today = new Date();
        calendarDays.innerHTML = '';

        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = currentDate.getDate();

            // Verificar se é do mês atual
            if (currentDate.getMonth() !== month) {
                dayElement.classList.add('other-month');
            }

            // Verificar se é hoje
            if (currentDate.toDateString() === today.toDateString()) {
                dayElement.classList.add('today');
            }

            // Verificar progresso do dia
            const dateKey = currentDate.toDateString();
            if (this.playerData.calendar[dateKey]) {
                const progress = this.playerData.calendar[dateKey];
                if (progress.completed >= 11) { // Agora são 11 missões
                    dayElement.classList.add('completed');
                } else if (progress.completed > 0) {
                    dayElement.classList.add('partial');
                }
            }

            calendarDays.appendChild(dayElement);
        }
    }

    updateCalendarProgress() {
        const today = new Date().toDateString();
        const completedDaily = Object.keys(this.playerData.dailyMissions).length;
        
        this.playerData.calendar[today] = {
            completed: completedDaily,
            total: 11 // Agora são 11 missões diárias
        };

        this.renderCalendar();
    }

    // Reset diário
    startDailyReset() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        
        const msUntilMidnight = tomorrow.getTime() - now.getTime();
        
        setTimeout(() => {
            this.dailyReset();
            // Configurar reset diário
            setInterval(() => {
                this.dailyReset();
            }, 24 * 60 * 60 * 1000);
        }, msUntilMidnight);
    }

    // Executar reset diário
    dailyReset() {
        // Verificar se completou todas as missões do dia anterior
        const totalMissions = 11; // Agora são 11 missões
        const completedMissions = Object.keys(this.playerData.dailyMissions).length;
        
        if (completedMissions === totalMissions) {
            this.playerData.streak++;
            this.addXP(50); // Bônus por completar todas as missões
        } else {
            this.playerData.streak = 0;
        }

        // Limpar missões diárias
        this.playerData.dailyMissions = {};
        this.playerData.lastLoginDate = new Date().toDateString();
        
        // Reset tarefas personalizadas
        this.playerData.customTasks.forEach(task => {
            if (!task.date || task.date === new Date().toDateString()) {
                task.completed = false;
            }
        });
        
        // Atualizar display
        this.updateMissionStates();
        this.updateDailyMessage();
        this.renderCalendar();
        this.renderCustomTasks();
        this.savePlayerData();
        
        console.log('Reset diário executado!');
    }

    // Alternar tarefa personalizada
    toggleCustomTask(taskId) {
        const task = this.playerData.customTasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            
            if (task.completed) {
                this.addXP(task.xp);
                this.showXPGain(document.querySelector(`[data-task-id="${taskId}"]`), task.xp);
            } else {
                this.removeXP(task.xp);
            }
            
            this.renderCustomTasks();
            this.checkDailyCompletion();
            this.savePlayerData();
        }
    }

    // Deletar tarefa personalizada
    deleteCustomTask(taskId) {
        if (confirm('Tem certeza que deseja deletar esta tarefa?')) {
            this.playerData.customTasks = this.playerData.customTasks.filter(t => t.id !== taskId);
            this.renderCustomTasks();
            this.savePlayerData();
        }
    }

    // Sistema de Waifus
    initializeWaifuSystem() {
        this.waifuData = [
            { level: 5, name: "Yuki", image: "optimized_images/waifu_level_05.webp", description: "Iniciante Fofa" },
            { level: 10, name: "Sakura", image: "optimized_images/waifu_level_10.webp", description: "Estudante Confiante" },
            { level: 15, name: "Akira", image: "optimized_images/waifu_level_15.webp", description: "Aventureira Corajosa" },
            { level: 20, name: "Rei", image: "optimized_images/waifu_level_20.webp", description: "Profissional Determinada" },
            { level: 25, name: "Miyuki", image: "optimized_images/waifu_level_25.webp", description: "Dama Elegante" },
            { level: 30, name: "Asuka", image: "optimized_images/waifu_level_30.webp", description: "Guerreira Poderosa" },
            { level: 35, name: "Luna", image: "optimized_images/waifu_level_35.webp", description: "Maga Mística" },
            { level: 40, name: "Aria", image: "optimized_images/waifu_level_40.webp", description: "Princesa Real" },
            { level: 45, name: "Seraphina", image: "optimized_images/waifu_level_45.webp", description: "Anjo Divino" },
            { level: 50, name: "Empress", image: "optimized_images/waifu_level_50.webp", description: "Imperatriz Suprema" },
            { level: 55, name: "Valkyrie", image: "optimized_images/waifu_level_55.webp", description: "Guerreira Lendária" },
            { level: 60, name: "Celestia", image: "optimized_images/waifu_level_60.webp", description: "Guardiã Celestial" },
            { level: 65, name: "Shadow", image: "optimized_images/waifu_level_65.webp", description: "Assassina das Sombras" },
            { level: 70, name: "Elementa", image: "optimized_images/waifu_level_70.webp", description: "Feiticeira Elemental" },
            { level: 75, name: "Draconya", image: "optimized_images/waifu_level_75.webp", description: "Imperatriz dos Dragões" },
            { level: 80, name: "Cosmos", image: "optimized_images/waifu_level_80.webp", description: "Deusa Cósmica" }
        ];
        
        this.renderWaifuCollection();
    }

    renderWaifuCollection() {
        const waifuGrid = document.getElementById('waifuGrid');
        if (!waifuGrid) return;

        waifuGrid.innerHTML = this.waifuData.map(waifu => {
            const isUnlocked = this.playerData.waifus.unlockedWaifus.includes(waifu.level);
            const isNew = this.playerData.waifus.newlyUnlocked.includes(waifu.level);
            
            return `
                <div class="waifu-card ${isUnlocked ? 'unlocked' : 'locked'}" data-level="${waifu.level}">
                    ${isNew ? '<div class="waifu-new-badge">NOVA!</div>' : ''}
                    <img src="${waifu.image}" alt="${waifu.name}" class="waifu-image">
                    <div class="waifu-level">Nível ${waifu.level}</div>
                    <div class="waifu-name">${isUnlocked ? waifu.name : '???'}</div>
                    <div class="waifu-unlock-level">
                        ${isUnlocked ? waifu.description : `Desbloqueie no nível ${waifu.level}`}
                    </div>
                </div>
            `;
        }).join('');

        // Remover badges "NOVA!" após 5 segundos
        setTimeout(() => {
            this.playerData.waifus.newlyUnlocked = [];
            this.savePlayerData();
            this.renderWaifuCollection();
        }, 5000);
    }

    checkWaifuUnlock(currentLevel) {
        const waifuToUnlock = this.waifuData.find(waifu => 
            waifu.level === currentLevel && 
            !this.playerData.waifus.unlockedWaifus.includes(waifu.level)
        );

        if (waifuToUnlock) {
            this.unlockWaifu(waifuToUnlock);
        }
    }

    unlockWaifu(waifu) {
        // Adicionar à lista de desbloqueadas
        this.playerData.waifus.unlockedWaifus.push(waifu.level);
        this.playerData.waifus.newlyUnlocked.push(waifu.level);
        
        // Salvar dados
        this.savePlayerData();
        
        // Mostrar efeito de desbloqueio
        this.showWaifuUnlockEffect(waifu);
        
        // Atualizar display
        this.renderWaifuCollection();
    }

    showWaifuUnlockEffect(waifu) {
        const effect = document.createElement('div');
        effect.className = 'waifu-unlock-effect';
        effect.innerHTML = `
            <h2>💖 NOVA WAIFU DESBLOQUEADA! 💖</h2>
            <img src="${waifu.image}" alt="${waifu.name}" class="waifu-unlock-image">
            <div class="waifu-unlock-name">${waifu.name}</div>
            <div class="waifu-unlock-level">Nível ${waifu.level} - ${waifu.description}</div>
            <button onclick="window.progressionSystem.closeWaifuUnlockEffect()">Continuar</button>
        `;
        
        document.body.appendChild(effect);
        
        // Auto-fechar após 10 segundos
        setTimeout(() => {
            this.closeWaifuUnlockEffect();
        }, 10000);
    }

    closeWaifuUnlockEffect() {
        const effect = document.querySelector('.waifu-unlock-effect');
        if (effect && effect.parentNode) {
            effect.parentNode.removeChild(effect);
        }
    }
}

// Funções globais para música
function toggleMusic() {
    const audio = document.getElementById('backgroundMusic');
    const playIcon = document.querySelector('.play-icon');
    const pauseIcon = document.querySelector('.pause-icon');
    
    if (window.progressionSystem.musicPlaying) {
        audio.pause();
        playIcon.style.display = 'inline';
        pauseIcon.style.display = 'none';
        window.progressionSystem.musicPlaying = false;
    } else {
        // Como não temos o arquivo real, simular
        console.log('🎵 Tocando: BIOS - Zorrovian');
        playIcon.style.display = 'none';
        pauseIcon.style.display = 'inline';
        window.progressionSystem.musicPlaying = true;
    }
}

function changeVolume(value) {
    const audio = document.getElementById('backgroundMusic');
    if (audio) {
        audio.volume = value / 100;
    }
    window.progressionSystem.playerData.settings.musicVolume = parseInt(value);
    window.progressionSystem.savePlayerData();
}

// Funções globais para diário
function saveDiaryEntry() {
    const today = new Date().toDateString();
    const diaryText = document.getElementById('diaryText');
    
    if (diaryText && diaryText.value.trim()) {
        window.progressionSystem.playerData.diary.entries[today] = diaryText.value.trim();
        window.progressionSystem.savePlayerData();
        
        // Mostrar feedback
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #50c878;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            z-index: 1002;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = '📖 Entrada do diário salva!';
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
}

function toggleDiaryHistory() {
    const history = document.getElementById('diaryHistory');
    const historyList = document.getElementById('diaryHistoryList');
    
    history.classList.toggle('show');
    
    if (history.classList.contains('show')) {
        // Carregar histórico
        const entries = window.progressionSystem.playerData.diary.entries;
        const sortedEntries = Object.entries(entries).sort((a, b) => new Date(b[0]) - new Date(a[0]));
        
        if (sortedEntries.length === 0) {
            historyList.innerHTML = '<div class="no-diary-entries">Nenhuma entrada ainda</div>';
        } else {
            historyList.innerHTML = sortedEntries.map(([date, text]) => `
                <div class="diary-entry-item">
                    <div class="diary-entry-date">${new Date(date).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                    })}</div>
                    <div class="diary-entry-text">${text}</div>
                </div>
            `).join('');
        }
    }
}

// Funções globais para tarefas personalizadas
function openCustomTaskModal() {
    const modal = document.getElementById('customTaskModal');
    const taskNameInput = document.getElementById('taskNameInput');
    const taskXPInput = document.getElementById('taskXPInput');
    const taskDateInput = document.getElementById('taskDateInput');
    const taskIconInput = document.getElementById('taskIconInput');
    
    // Limpar campos
    taskNameInput.value = '';
    taskXPInput.value = '10';
    taskDateInput.value = '';
    taskIconInput.value = '📚';
    
    modal.classList.add('show');
    taskNameInput.focus();
}

function closeCustomTaskModal() {
    const modal = document.getElementById('customTaskModal');
    modal.classList.remove('show');
}

function createCustomTask() {
    const taskNameInput = document.getElementById('taskNameInput');
    const taskXPInput = document.getElementById('taskXPInput');
    const taskDateInput = document.getElementById('taskDateInput');
    const taskIconInput = document.getElementById('taskIconInput');
    
    const name = taskNameInput.value.trim();
    const xp = parseInt(taskXPInput.value);
    const date = taskDateInput.value;
    const icon = taskIconInput.value;
    
    if (!name) {
        alert('Por favor, insira um nome para a tarefa.');
        return;
    }
    
    if (isNaN(xp) || xp < 1 || xp > 50) {
        alert('O XP deve ser um número entre 1 e 50.');
        return;
    }
    
    const newTask = {
        id: Date.now().toString(),
        name: name,
        xp: xp,
        icon: icon,
        date: date || null,
        completed: false,
        created: new Date().toISOString()
    };
    
    window.progressionSystem.playerData.customTasks.push(newTask);
    window.progressionSystem.renderCustomTasks();
    window.progressionSystem.savePlayerData();
    
    closeCustomTaskModal();
    
    // Mostrar feedback
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ffd700;
        color: #1a1a2e;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 1002;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = `✅ Tarefa "${name}" criada!`;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

// Funções globais para o sistema de carteira
function openWalletModal(action) {
    const modal = document.getElementById('walletModal');
    const title = document.getElementById('walletModalTitle');
    const amountInput = document.getElementById('amountInput');
    const descriptionInput = document.getElementById('descriptionInput');
    
    window.progressionSystem.currentWalletAction = action;
    
    if (action === 'add') {
        title.textContent = 'Adicionar Dinheiro';
        descriptionInput.placeholder = 'Ex: Salário, Freelance, Venda...';
    } else {
        title.textContent = 'Remover Dinheiro';
        descriptionInput.placeholder = 'Ex: Compra, Conta, Transporte...';
    }
    
    amountInput.value = '';
    descriptionInput.value = '';
    modal.classList.add('show');
    amountInput.focus();
}

function closeWalletModal() {
    const modal = document.getElementById('walletModal');
    modal.classList.remove('show');
    window.progressionSystem.currentWalletAction = null;
}

function processWalletTransaction() {
    const amountInput = document.getElementById('amountInput');
    const descriptionInput = document.getElementById('descriptionInput');
    const amount = parseFloat(amountInput.value);
    const description = descriptionInput.value.trim();
    
    if (isNaN(amount) || amount <= 0) {
        alert('Por favor, insira um valor válido maior que zero.');
        return;
    }
    
    if (!description) {
        alert('Por favor, adicione uma descrição para a transação.');
        return;
    }
    
    const action = window.progressionSystem.currentWalletAction;
    const finalAmount = action === 'add' ? amount : -amount;
    
    // Verificar se há saldo suficiente para remoção
    if (action === 'remove' && window.progressionSystem.playerData.wallet.balance < amount) {
        alert('Saldo insuficiente para esta transação.');
        return;
    }
    
    // Adicionar transação
    const transaction = {
        id: Date.now(),
        amount: finalAmount,
        description: description,
        date: new Date().toISOString(),
        type: action
    };
    
    window.progressionSystem.playerData.wallet.transactions.push(transaction);
    window.progressionSystem.playerData.wallet.balance += finalAmount;
    
    // Atualizar display
    window.progressionSystem.updateWalletDisplay();
    window.progressionSystem.savePlayerData();
    
    // Fechar modal
    closeWalletModal();
    
    // Mostrar feedback
    const message = action === 'add' ? 
        `R$ ${amount.toFixed(2)} adicionado com sucesso!` : 
        `R$ ${amount.toFixed(2)} removido com sucesso!`;
    
    // Criar notificação temporária
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${action === 'add' ? '#50c878' : '#dc143c'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 1002;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

function toggleWalletHistory() {
    const history = document.getElementById('walletHistory');
    history.classList.toggle('show');
}

// Funções globais para o calendário
function changeMonth(direction) {
    window.progressionSystem.currentCalendarDate.setMonth(
        window.progressionSystem.currentCalendarDate.getMonth() + direction
    );
    window.progressionSystem.renderCalendar();
}

// Função global para fechar modal
function closeLevelUpModal() {
    const modal = document.getElementById('levelUpModal');
    modal.classList.remove('show');
}

// Inicializar sistema quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.progressionSystem = new ProgressionSystem();
    
    // Adicionar efeitos visuais extras
    addVisualEffects();
});

// Efeitos visuais adicionais
function addVisualEffects() {
    // Efeito de hover nos cards de status
    document.querySelectorAll('.status-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Animação das barras de status
    setTimeout(() => {
        document.querySelectorAll('.status-fill').forEach(fill => {
            const value = fill.getAttribute('data-value');
            fill.style.width = `${value}%`;
        });
    }, 500);

    // Efeito de partículas no fundo
    createParticleEffect();
}

// Criar efeito de partículas
function createParticleEffect() {
    const particlesContainer = document.querySelector('.particles-bg');
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: #ffd700;
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float ${3 + Math.random() * 4}s ease-in-out infinite;
            animation-delay: ${Math.random() * 2}s;
            opacity: ${0.3 + Math.random() * 0.4};
        `;
        
        particlesContainer.appendChild(particle);
    }

    // Adicionar animação de flutuação
    if (!document.querySelector('#particle-style')) {
        const style = document.createElement('style');
        style.id = 'particle-style';
        style.textContent = `
            @keyframes float {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                33% { transform: translateY(-10px) rotate(120deg); }
                66% { transform: translateY(5px) rotate(240deg); }
            }
        `;
        document.head.appendChild(style);
    }
}



// Funções globais para controle de música
function toggleMusic() {
    const audio = document.getElementById("backgroundMusic");
    const playIcon = document.querySelector(".play-icon");
    const pauseIcon = document.querySelector(".pause-icon");

    if (audio.paused) {
        audio.play();
        playIcon.style.display = "none";
        pauseIcon.style.display = "inline-block";
    } else {
        audio.pause();
        playIcon.style.display = "inline-block";
        pauseIcon.style.display = "none";
    }
}

function changeVolume(volume) {
    const audio = document.getElementById("backgroundMusic");
    if (audio) {
        audio.volume = volume / 100;
        // Salvar o volume no playerData
        if (window.progressionSystem) {
            window.progressionSystem.playerData.settings.musicVolume = parseInt(volume);
            window.progressionSystem.savePlayerData();
        }
    }
}

// Inicializar o sistema de progressão quando o DOM estiver carregado
document.addEventListener("DOMContentLoaded", () => {
    window.progressionSystem = new ProgressionSystem();
});





document.addEventListener("click", function() {
    const audio = document.getElementById("backgroundMusic");
    if (audio && !window.progressionSystem.musicPlaying) {
        audio.play().then(() => {
            window.progressionSystem.musicPlaying = true;
            const playPauseBtn = document.getElementById("playPauseBtn");
            if (playPauseBtn) {
                playPauseBtn.querySelector(".play-icon").style.display = "none";
                playPauseBtn.querySelector(".pause-icon").style.display = "inline-block";
            }
        }).catch(error => {
            console.log("Erro ao tentar tocar a música automaticamente:", error);
        });
    }
}, { once: true });

// Função global para toggle da música (já existente, mas garantindo que está acessível)
function toggleMusic() {
    const audio = document.getElementById("backgroundMusic");
    const playPauseBtn = document.getElementById("playPauseBtn");
    if (audio.paused) {
        audio.play();
        window.progressionSystem.musicPlaying = true;
        playPauseBtn.querySelector(".play-icon").style.display = "none";
        playPauseBtn.querySelector(".pause-icon").style.display = "inline-block";
    } else {
        audio.pause();
        window.progressionSystem.musicPlaying = false;
        playPauseBtn.querySelector(".play-icon").style.display = "inline-block";
        playPauseBtn.querySelector(".pause-icon").style.display = "none";
    }
}

function changeVolume(volume) {
    const audio = document.getElementById("backgroundMusic");
    if (audio) {
        audio.volume = volume / 100;
        window.progressionSystem.playerData.settings.musicVolume = volume;
        window.progressionSystem.savePlayerData();
    }
}


