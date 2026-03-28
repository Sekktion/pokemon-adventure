// ============================================================
// POKEMON ADVENTURE - MAIN GAME CONTROLLER
// ============================================================

class Game {
    constructor() {
        this.player = {
            name: '',
            team: [],
            bag: {
                pokebola: 5,
                pocao: 3,
                super_pocao: 0,
                hiper_pocao: 0,
                superbola: 0,
                reviver: 0,
            },
            money: 1000,
            badges: [],
            defeatedTrainers: new Set(),
            lastPokecenter: 'cidade_verdejante',
            locationId: 'cidade_verdejante',
            playerX: 0,
            playerY: 0,
        };

        this.currentScreen = 'login-screen';
        this.currentLocationId = 'cidade_verdejante';
        this.world = new WorldRenderer(this);
        this.battle = new BattleEngine(this);
        this.network = new NetworkManager(this);
        this.pvpBattle = null;
        this.inBattle = false;
        this.currentGym = null;
        this.gymTrainerIndex = 0;
        this._dialogCallback = null;
        this._swapSelection = -1;

        this.setupUI();
        this.showLoginScreen();
    }

    // ==================== UI SETUP ====================
    setupUI() {
        // --- Login / Profile ---
        document.getElementById('btn-create-profile').addEventListener('click', () => this.createProfile());
        document.getElementById('new-profile-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.createProfile();
        });

        // --- Title Screen ---
        document.getElementById('btn-new-game').addEventListener('click', () => {
            this.showScreen('name-screen');
            document.getElementById('player-name-input').focus();
        });
        document.getElementById('btn-continue').addEventListener('click', () => this.continueGame());
        document.getElementById('btn-multiplayer').addEventListener('click', () => this.openMultiplayerLobby());
        document.getElementById('btn-logout').addEventListener('click', () => {
            localStorage.removeItem(SaveManager.ACTIVE_KEY);
            this.showLoginScreen();
        });

        // --- Name Input ---
        document.getElementById('btn-confirm-name').addEventListener('click', () => this.confirmName());
        document.getElementById('player-name-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.confirmName();
        });

        // --- Map buttons ---
        document.getElementById('btn-team').addEventListener('click', () => this.showTeamOverlay());
        document.getElementById('btn-close-team').addEventListener('click', () => {
            this._swapSelection = -1;
            document.getElementById('team-overlay').classList.add('hidden');
        });
        document.getElementById('btn-bag').addEventListener('click', () => this.showBagOverlay());
        document.getElementById('btn-close-bag').addEventListener('click', () => {
            document.getElementById('bag-overlay').classList.add('hidden');
        });
        document.getElementById('btn-close-shop').addEventListener('click', () => {
            document.getElementById('shop-overlay').classList.add('hidden');
        });
        document.getElementById('btn-save').addEventListener('click', () => this.saveGame());

        // --- Dialog ---
        document.getElementById('btn-dialog-ok').addEventListener('click', () => {
            document.getElementById('dialog-overlay').classList.add('hidden');
            if (this._dialogCallback) {
                const cb = this._dialogCallback;
                this._dialogCallback = null;
                cb();
            }
        });

        // --- Multiplayer Lobby ---
        document.getElementById('btn-create-room').addEventListener('click', () => this.createRoom());
        document.getElementById('btn-join-room').addEventListener('click', () => this.joinRoom());
        document.getElementById('join-code-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.joinRoom();
        });
        document.getElementById('btn-back-lobby').addEventListener('click', () => {
            this.network.disconnect();
            this.showScreen('title-screen');
        });

        // --- PvP Lobby ---
        document.getElementById('btn-start-pvp').addEventListener('click', () => this.startPvPFromLobby());
        document.getElementById('btn-leave-pvp').addEventListener('click', () => {
            this.network.disconnect();
            this.showScreen('title-screen');
        });
    }

    // ==================== PROFILE / LOGIN ====================
    showLoginScreen() {
        this.showScreen('login-screen');
        this.renderProfileList();
    }

    renderProfileList() {
        const list = document.getElementById('profile-list');
        list.innerHTML = '';
        const profiles = SaveManager.getProfileList();

        if (profiles.length === 0) {
            list.innerHTML = '<p style="font-size:9px;color:#889;padding:8px">Nenhum perfil encontrado.</p>';
            return;
        }

        profiles.forEach(p => {
            const div = document.createElement('div');
            div.className = 'profile-item';

            const info = document.createElement('div');
            info.className = 'profile-info';
            const badgeText = p.hasSave ? ` | ${p.badges} insignia(s)` : '';
            info.innerHTML = `<span class="profile-name">${p.displayName}</span><span class="profile-detail">${p.hasSave ? 'Tem save' : 'Novo'}${badgeText}</span>`;

            const btns = document.createElement('div');
            btns.className = 'profile-actions';

            const selectBtn = document.createElement('button');
            selectBtn.className = 'menu-btn small-btn';
            selectBtn.textContent = 'Selecionar';
            selectBtn.addEventListener('click', () => {
                SaveManager.setActiveProfile(p.key);
                this.showTitleScreen();
            });

            const delBtn = document.createElement('button');
            delBtn.className = 'menu-btn small-btn';
            delBtn.textContent = 'X';
            delBtn.style.cssText = 'background:#a33;width:24px;padding:2px';
            delBtn.addEventListener('click', () => {
                if (confirm(`Deletar perfil "${p.displayName}"?`)) {
                    SaveManager.deleteProfile(p.key);
                    this.renderProfileList();
                }
            });

            btns.appendChild(selectBtn);
            btns.appendChild(delBtn);
            div.appendChild(info);
            div.appendChild(btns);
            list.appendChild(div);
        });
    }

    createProfile() {
        const input = document.getElementById('new-profile-input');
        const name = input.value.trim();
        if (!name) return;

        if (SaveManager.profileExists(name)) {
            alert('Perfil já existe!');
            return;
        }

        SaveManager.createProfile(name);
        input.value = '';
        this.showTitleScreen();
    }

    showTitleScreen() {
        const activeKey = SaveManager.getActiveProfile();
        if (!activeKey) {
            this.showLoginScreen();
            return;
        }

        const profiles = SaveManager.getAllProfiles();
        const profile = profiles[activeKey];
        if (!profile) {
            this.showLoginScreen();
            return;
        }

        document.getElementById('welcome-text').textContent = `Bem-vindo, ${profile.displayName}!`;

        const continueBtn = document.getElementById('btn-continue');
        if (SaveManager.hasSave()) {
            continueBtn.classList.remove('hidden');
        } else {
            continueBtn.classList.add('hidden');
        }

        this.showScreen('title-screen');
    }

    // ==================== CONTINUE / NEW GAME ====================
    continueGame() {
        const saveData = SaveManager.loadGame();
        if (!saveData) {
            this.showDialog('Nenhum save encontrado!');
            return;
        }

        this.player.name = saveData.name;
        this.player.team = saveData.team;
        this.player.bag = saveData.bag;
        this.player.money = saveData.money;
        this.player.badges = saveData.badges;
        this.player.defeatedTrainers = saveData.defeatedTrainers;
        this.player.lastPokecenter = saveData.lastPokecenter;
        this.player.locationId = saveData.locationId;
        this.player.playerX = saveData.playerX;
        this.player.playerY = saveData.playerY;

        this.currentLocationId = saveData.locationId;
        this.showScreen('map-screen');
        this.world.loadLocation(saveData.locationId, { x: saveData.playerX, y: saveData.playerY });
    }

    confirmName() {
        const name = document.getElementById('player-name-input').value.trim();
        if (name.length === 0) return;
        this.player.name = name;

        // Reset player state for new game
        this.player.team = [];
        this.player.bag = { pokebola: 5, pocao: 3, super_pocao: 0, hiper_pocao: 0, superbola: 0, reviver: 0 };
        this.player.money = 1000;
        this.player.badges = [];
        this.player.defeatedTrainers = new Set();
        this.player.lastPokecenter = 'cidade_verdejante';
        this.player.locationId = 'cidade_verdejante';

        this.showStarterSelection();
    }

    showStarterSelection() {
        this.showScreen('starter-screen');
        document.getElementById('professor-text').textContent =
            `Professor Cedro: ${this.player.name}, escolha seu primeiro Pokemon!`;

        const container = document.getElementById('starter-options');
        container.innerHTML = '';

        const starters = [
            { id: 'flamarion', type: 'fire' },
            { id: 'aqualion', type: 'water' },
            { id: 'floralis', type: 'grass' },
        ];

        starters.forEach(s => {
            const species = POKEDEX[s.id];
            const card = document.createElement('div');
            card.className = 'starter-card';
            card.innerHTML = `
                <div class="sprite">${species.sprite}</div>
                <div class="name">${species.name}</div>
                <span class="type-badge type-${s.type}">${TYPES[s.type].name}</span>
            `;
            card.addEventListener('click', () => this.chooseStarter(s.id));
            container.appendChild(card);
        });
    }

    chooseStarter(speciesId) {
        const pokemon = createPokemon(speciesId, 5);
        this.player.team.push(pokemon);

        this.showDialog(`Você escolheu ${pokemon.name}! Boa sorte na sua jornada!`, () => {
            this.currentLocationId = 'cidade_verdejante';
            this.showScreen('map-screen');
            this.world.loadLocation('cidade_verdejante');
        });
    }

    // ==================== SAVE ====================
    saveGame() {
        // Sync world position into player state
        this.player.locationId = this.currentLocationId;
        this.player.playerX = this.world.playerX;
        this.player.playerY = this.world.playerY;

        const success = SaveManager.saveGame({
            name: this.player.name,
            team: this.player.team,
            bag: this.player.bag,
            money: this.player.money,
            badges: this.player.badges,
            defeatedTrainers: [...this.player.defeatedTrainers],
            lastPokecenter: this.player.lastPokecenter,
            locationId: this.player.locationId,
            playerX: this.player.playerX,
            playerY: this.player.playerY,
        });

        if (success) {
            const toast = document.getElementById('save-toast');
            toast.classList.remove('hidden');
            setTimeout(() => toast.classList.add('hidden'), 2000);
        } else {
            this.showDialog('Erro ao salvar! Selecione um perfil primeiro.');
        }
    }

    // ==================== MULTIPLAYER LOBBY ====================
    openMultiplayerLobby() {
        if (!SaveManager.hasSave()) {
            this.showDialog('Você precisa ter um save para jogar online! Comece uma aventura primeiro.');
            return;
        }

        // Load save data if not already loaded
        if (!this.player.name || this.player.team.length === 0) {
            const saveData = SaveManager.loadGame();
            if (saveData) {
                this.player.name = saveData.name;
                this.player.team = saveData.team;
                this.player.bag = saveData.bag;
                this.player.money = saveData.money;
                this.player.badges = saveData.badges;
                this.player.defeatedTrainers = saveData.defeatedTrainers;
                this.player.lastPokecenter = saveData.lastPokecenter;
            }
        }

        // Reset lobby UI
        document.getElementById('room-code-display').classList.add('hidden');
        document.getElementById('join-status').classList.add('hidden');
        document.getElementById('join-code-input').value = '';
        this.showScreen('lobby-screen');
    }

    createRoom() {
        document.getElementById('btn-create-room').disabled = true;
        document.getElementById('lobby-status').textContent = 'Conectando...';
        document.getElementById('room-code-display').classList.remove('hidden');

        this.network.createRoom((code) => {
            document.getElementById('room-code-text').textContent = code;
            document.getElementById('lobby-status').textContent = 'Aguardando jogador...';
            document.getElementById('btn-create-room').disabled = false;
        });
    }

    joinRoom() {
        const code = document.getElementById('join-code-input').value.trim().toUpperCase();
        if (code.length !== 5) {
            document.getElementById('join-status').textContent = 'Código deve ter 5 caracteres!';
            document.getElementById('join-status').classList.remove('hidden');
            return;
        }

        document.getElementById('btn-join-room').disabled = true;
        document.getElementById('join-status').textContent = 'Conectando...';
        document.getElementById('join-status').classList.remove('hidden');
        document.getElementById('join-status').style.color = '#ffa';

        this.network.joinRoom(code, (success) => {
            document.getElementById('btn-join-room').disabled = false;
            if (!success) {
                document.getElementById('join-status').textContent = 'Falha ao conectar. Verifique o código.';
                document.getElementById('join-status').style.color = '#f44';
            }
        });
    }

    // Called by NetworkManager when opponent connects and sends hello
    onOpponentConnected(name, badges) {
        document.getElementById('pvp-my-name').textContent = this.player.name;
        document.getElementById('pvp-my-badges').textContent = `${this.player.badges.length} insignia(s)`;
        document.getElementById('pvp-opp-name').textContent = name;
        document.getElementById('pvp-opp-badges').textContent = `${badges} insignia(s)`;
        this.showScreen('pvp-lobby-screen');
    }

    onLobbyDisconnect() {
        this.showDialog('Oponente desconectou.', () => {
            this.showScreen('title-screen');
        });
    }

    // ==================== PVP BATTLE ====================
    startPvPFromLobby() {
        // Send our team to the opponent
        this.network.sendMyTeam(this.player.team);

        // If we're not the host, we wait for the startBattle message
        if (!this.network.isHost) {
            document.getElementById('btn-start-pvp').disabled = true;
            document.getElementById('btn-start-pvp').textContent = 'Aguardando...';
        }
    }

    // Called by NetworkManager when PvP battle should start
    onPvPBattleStart(opponentTeam) {
        // Reset PvP lobby button
        document.getElementById('btn-start-pvp').disabled = false;
        document.getElementById('btn-start-pvp').textContent = 'Iniciar Batalha!';

        // Create PvP battle handler
        this.pvpBattle = new PvPBattleHandler(this, opponentTeam);
        this.inBattle = true;
        this.showScreen('battle-screen');
        this.pvpBattle.start();
    }

    onPvPDisconnect() {
        if (this.pvpBattle) {
            this.pvpBattle = null;
            this.inBattle = false;
            this.showDialog('Oponente desconectou! Você venceu por W.O.', () => {
                this.showScreen('title-screen');
            });
        }
    }

    onPvPOpponentSurrender() {
        if (this.pvpBattle) {
            this.pvpBattle = null;
            this.inBattle = false;
            this.showDialog(`${this.network.opponentName} desistiu! Você venceu!`, () => {
                this.showScreen('title-screen');
            });
        }
    }

    // ==================== SCREEN MANAGEMENT ====================
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
        this.currentScreen = screenId;
    }

    transition(callback) {
        const container = document.getElementById('game-container');
        const flash = document.createElement('div');
        flash.className = 'screen-transition';
        container.appendChild(flash);
        setTimeout(() => {
            callback();
            setTimeout(() => flash.remove(), 600);
        }, 300);
    }

    // ==================== DIALOG ====================
    showDialog(text, callback) {
        document.getElementById('dialog-text').textContent = text;
        document.getElementById('dialog-overlay').classList.remove('hidden');
        this._dialogCallback = callback || null;
    }

    closeDialog() {
        document.getElementById('dialog-overlay').classList.add('hidden');
        this._dialogCallback = null;
    }

    // ==================== NPCs ====================
    talkToNpc(npc) {
        if (npc.giveItems && !this.player.defeatedTrainers.has('gift_' + npc.name)) {
            this.player.defeatedTrainers.add('gift_' + npc.name);
            for (const [itemId, qty] of Object.entries(npc.giveItems)) {
                this.player.bag[itemId] = (this.player.bag[itemId] || 0) + qty;
            }
            const itemNames = Object.entries(npc.giveItems)
                .map(([id, qty]) => `${ITEMS[id].name} x${qty}`)
                .join(', ');
            this.showDialog(`${npc.name}: ${npc.dialog}`, () => {
                this.showDialog(`Recebeu: ${itemNames}!`);
            });
            return;
        }

        if (npc.trainer && !this.player.defeatedTrainers.has(npc.name)) {
            this.showDialog(`${npc.name}: ${npc.dialog}`, () => {
                this._pendingTrainer = npc;
                this.startTrainerBattle(npc.name, npc.team);
            });
            return;
        }

        const msg = npc.trainer && this.player.defeatedTrainers.has(npc.name)
            ? `${npc.name}: Você já me venceu!`
            : `${npc.name}: ${npc.dialog}`;
        this.showDialog(msg);
    }

    // ==================== POKECENTER ====================
    enterPokecenter() {
        this.player.lastPokecenter = this.currentLocationId;
        this.player.team.forEach(p => p.currentHp = p.maxHp);
        this.showDialog('Bem-vindo ao Centro Pokemon! Seus Pokemon foram completamente curados!');
    }

    goToLastPokecenter() {
        this.showScreen('map-screen');
        this.world.loadLocation(this.player.lastPokecenter);
        this.player.team.forEach(p => p.currentHp = p.maxHp);
    }

    // ==================== SHOP ====================
    openShop(shopId) {
        const shop = SHOPS[shopId];
        if (!shop) return;
        document.getElementById('shop-title').textContent = shop.name;
        this.renderShop(shop);
        document.getElementById('shop-overlay').classList.remove('hidden');
    }

    renderShop(shop) {
        const list = document.getElementById('shop-list');
        list.innerHTML = '';
        document.getElementById('shop-money').textContent = `Seu dinheiro: $${this.player.money}`;

        shop.items.forEach(itemId => {
            const item = ITEMS[itemId];
            if (!item) return;

            const div = document.createElement('div');
            div.className = 'shop-item';
            const owned = this.player.bag[itemId] || 0;
            const canAfford = this.player.money >= item.price;

            div.innerHTML = `
                <div class="shop-item-info">
                    <div class="shop-item-name">${item.name} <span style="font-size:7px;color:#888">(tem: ${owned})</span></div>
                    <div class="shop-item-desc">${item.desc}</div>
                </div>
            `;

            const btn = document.createElement('button');
            btn.className = 'shop-buy-btn';
            btn.textContent = `$${item.price}`;
            btn.disabled = !canAfford;
            btn.addEventListener('click', () => {
                if (this.player.money >= item.price) {
                    this.player.money -= item.price;
                    this.player.bag[itemId] = (this.player.bag[itemId] || 0) + 1;
                    this.renderShop(shop);
                }
            });

            div.appendChild(btn);
            list.appendChild(div);
        });
    }

    // ==================== WILD ENCOUNTER ====================
    wildEncounter(wildTable) {
        const totalWeight = wildTable.reduce((sum, e) => sum + e.weight, 0);
        let roll = Math.random() * totalWeight;
        let chosen = wildTable[0];
        for (const entry of wildTable) {
            roll -= entry.weight;
            if (roll <= 0) { chosen = entry; break; }
        }

        const level = chosen.minLv + Math.floor(Math.random() * (chosen.maxLv - chosen.minLv + 1));
        const wildPokemon = createPokemon(chosen.id, level);

        const container = document.getElementById('game-container');
        const flash = document.createElement('div');
        flash.className = 'encounter-flash';
        container.appendChild(flash);

        setTimeout(() => {
            flash.remove();
            this.inBattle = true;
            this.battle.startWildBattle(wildPokemon);
        }, 800);
    }

    startTrainerBattle(name, team) {
        this.inBattle = true;
        const battleTeam = team.map(p => ({ ...p, moves: [...p.moves] }));
        this.battle.startTrainerBattle(name, battleTeam);
    }

    // ==================== GYM ====================
    enterGym(gym) {
        if (this.player.badges.includes(gym.badge)) {
            this.showDialog(`Você já tem a ${gym.badge}!`);
            return;
        }

        this.currentGym = gym;
        this.gymTrainerIndex = 0;

        this.showDialog(`Bem-vindo ao ${gym.name}!`, () => {
            this.processGymStep();
        });
    }

    processGymStep() {
        const gym = this.currentGym;
        if (!gym) return;

        while (this.gymTrainerIndex < gym.trainers.length) {
            const trainer = gym.trainers[this.gymTrainerIndex];
            const trainerKey = gym.name + '_' + trainer.name;

            if (this.player.defeatedTrainers.has(trainerKey)) {
                this.gymTrainerIndex++;
                continue;
            }

            this.showDialog(`${trainer.name}: ${trainer.dialog}`, () => {
                this._pendingGymTrainer = trainerKey;
                this.inBattle = true;
                const battleTeam = trainer.team.map(p => ({ ...p, moves: [...p.moves] }));
                this.battle.startTrainerBattle(trainer.name, battleTeam);
            });
            return;
        }

        const leader = gym.leader;
        this.showDialog(leader.dialog_before, () => {
            this._pendingGymLeader = true;
            this.inBattle = true;
            const battleTeam = leader.team.map(p => ({ ...p, moves: [...p.moves] }));
            this.battle.startTrainerBattle(leader.name, battleTeam, true);
        });
    }

    // ==================== END BATTLE ====================
    endBattle(victory) {
        this.inBattle = false;

        if (this._pendingTrainer) {
            if (victory) this.player.defeatedTrainers.add(this._pendingTrainer.name);
            this._pendingTrainer = null;
            this.showScreen('map-screen');
            this.world.render();
            return;
        }

        if (this._pendingGymLeader) {
            this._pendingGymLeader = null;
            this.showScreen('map-screen');
            this.world.render();
            if (victory) {
                const gym = this.currentGym;
                this.player.badges.push(gym.badge);
                this.showDialog(gym.leader.dialog_after, () => {
                    this.showDialog(`Recebeu a ${gym.badge}!`, () => {
                        this.currentGym = null;
                        if (this.player.badges.length >= 3) {
                            this.showDialog(`Parabens, ${this.player.name}! Voce coletou todas as 3 insignias e se tornou o CAMPEAO DE KANTARA!`, () => {
                                this.showDialog('Obrigado por jogar Pokemon Adventure!');
                            });
                        }
                    });
                });
            } else {
                this.currentGym = null;
            }
            return;
        }

        if (this._pendingGymTrainer) {
            this.showScreen('map-screen');
            this.world.render();
            if (victory) {
                this.player.defeatedTrainers.add(this._pendingGymTrainer);
                this._pendingGymTrainer = null;
                this.gymTrainerIndex++;
                this.processGymStep();
            } else {
                this._pendingGymTrainer = null;
                this.currentGym = null;
            }
            return;
        }

        this.showScreen('map-screen');
        this.world.render();
    }

    // ==================== TEAM OVERLAY ====================
    showTeamOverlay() {
        this._swapSelection = -1;
        this.renderTeamOverlay();
        document.getElementById('team-overlay').classList.remove('hidden');
    }

    renderTeamOverlay() {
        const list = document.getElementById('team-list');
        list.innerHTML = '';

        this.player.team.forEach((pokemon, i) => {
            const div = document.createElement('div');
            div.className = 'team-pokemon';
            if (i === this._swapSelection) div.classList.add('selected-swap');

            const hpPct = (pokemon.currentHp / pokemon.maxHp) * 100;

            div.innerHTML = `
                <div class="sprite">${pokemon.sprite}</div>
                <div class="info">
                    <div class="name">${pokemon.name} <span style="font-size:9px;color:#888">Nv.${pokemon.level}</span></div>
                    <div class="details">Tipo: ${TYPES[pokemon.type].name} | ATK: ${pokemon.atk} | DEF: ${pokemon.def} | SPD: ${pokemon.spd}</div>
                    <div class="details">Moves: ${pokemon.moves.map(m => MOVES[m]?.name || m).join(', ')}</div>
                    <div class="details">EXP: ${pokemon.exp}/${pokemon.expToNext}</div>
                </div>
                <div class="hp-display">
                    <div style="font-size:9px;color:#333">HP</div>
                    <div class="hp-bar-container">
                        <div class="hp-bar" style="width:${hpPct}%"></div>
                    </div>
                    <div style="font-size:8px;color:#666">${pokemon.currentHp}/${pokemon.maxHp}</div>
                </div>
            `;

            div.addEventListener('click', () => {
                if (this._swapSelection === -1) {
                    this._swapSelection = i;
                    this.renderTeamOverlay();
                } else if (this._swapSelection === i) {
                    this._swapSelection = -1;
                    this.renderTeamOverlay();
                } else {
                    const team = this.player.team;
                    const temp = team[this._swapSelection];
                    team[this._swapSelection] = team[i];
                    team[i] = temp;
                    this._swapSelection = -1;
                    this.renderTeamOverlay();
                }
            });

            list.appendChild(div);
        });

        if (this.player.badges.length > 0) {
            const badgeDiv = document.createElement('div');
            badgeDiv.style.cssText = 'margin-top:15px;font-size:10px;color:#333;';
            badgeDiv.innerHTML = `<strong>Insignias:</strong> ${this.player.badges.join(', ')}`;
            list.appendChild(badgeDiv);
        }
    }

    showBagOverlay() {
        const list = document.getElementById('bag-list');
        list.innerHTML = '';

        let hasItems = false;
        for (const [itemId, qty] of Object.entries(this.player.bag)) {
            if (qty <= 0) continue;
            hasItems = true;
            const item = ITEMS[itemId];
            const div = document.createElement('div');
            div.className = 'bag-item';
            div.innerHTML = `
                <span>${item.name} - ${item.desc}</span>
                <span class="quantity">x${qty}</span>
            `;
            list.appendChild(div);
        }

        if (!hasItems) {
            list.innerHTML = '<p style="font-size:11px;color:#666;padding:20px">Mochila vazia!</p>';
        }

        const moneyDiv = document.createElement('div');
        moneyDiv.className = 'bag-item';
        moneyDiv.innerHTML = `<span>Dinheiro</span><span class="quantity">$${this.player.money}</span>`;
        list.appendChild(moneyDiv);

        document.getElementById('bag-overlay').classList.remove('hidden');
    }
}

// ============================================================
// PVP BATTLE HANDLER (client-side UI for PvP battles)
// ============================================================

class PvPBattleHandler {
    constructor(game, opponentTeam) {
        this.game = game;
        this.myTeam = game.player.team.map(p => ({
            speciesId: p.speciesId, name: p.name, type: p.type, sprite: p.sprite,
            level: p.level, maxHp: p.maxHp, currentHp: p.currentHp,
            atk: p.atk, def: p.def, spd: p.spd, moves: [...p.moves],
        }));
        this.opponentTeam = opponentTeam;
        this.myActive = this.myTeam[0];
        this.oppActive = this.opponentTeam[0];
        this.waitingForResult = false;
        this.battleOver = false;
        this.eventQueue = [];
        this.processingEvents = false;

        this.battleMessage = document.getElementById('battle-message');
        this.battleMenu = document.getElementById('battle-menu');
        this.moveMenu = document.getElementById('move-menu');
        this.pokemonMenu = document.getElementById('pokemon-menu');
        this.bagMenu = document.getElementById('bag-menu');

        this.enemyNameEl = document.getElementById('enemy-name');
        this.enemyLevelEl = document.getElementById('enemy-level');
        this.enemyHpBar = document.getElementById('enemy-hp-bar');
        this.enemyHpText = document.getElementById('enemy-hp-text');
        this.enemySpriteEl = document.getElementById('enemy-sprite');
        this.enemyTypeBadge = document.getElementById('enemy-type-badge');

        this.playerNameEl = document.getElementById('player-pokemon-name');
        this.playerLevelEl = document.getElementById('player-pokemon-level');
        this.playerHpBar = document.getElementById('player-hp-bar');
        this.playerHpText = document.getElementById('player-hp-text');
        this.playerSpriteEl = document.getElementById('player-sprite');
        this.playerTypeBadge = document.getElementById('player-type-badge');
    }

    start() {
        this.updateUI();
        this.showMessage(`Batalha PvP contra ${this.game.network.opponentName}!`, () => {
            this.showMessage(`Vai, ${this.myActive.name}!`, () => {
                this.showMainMenu();
            });
        });
    }

    updateUI() {
        const ep = this.oppActive;
        const pp = this.myActive;

        this.enemyNameEl.textContent = ep.name;
        this.enemyLevelEl.textContent = `Nv. ${ep.level}`;
        this.updateHpBar(this.enemyHpBar, this.enemyHpText, ep);
        this.enemySpriteEl.textContent = ep.sprite;
        this.enemyTypeBadge.textContent = TYPES[ep.type].name;
        this.enemyTypeBadge.className = `type-badge-small type-${ep.type}`;

        this.playerNameEl.textContent = pp.name;
        this.playerLevelEl.textContent = `Nv. ${pp.level}`;
        this.updateHpBar(this.playerHpBar, this.playerHpText, pp);
        this.playerSpriteEl.textContent = pp.sprite;
        this.playerTypeBadge.textContent = TYPES[pp.type].name;
        this.playerTypeBadge.className = `type-badge-small type-${pp.type}`;
    }

    updateHpBar(barEl, textEl, pokemon) {
        const pct = Math.max(0, (pokemon.currentHp / pokemon.maxHp) * 100);
        barEl.style.width = pct + '%';
        barEl.className = 'hp-bar';
        if (pct <= 20) barEl.classList.add('red');
        else if (pct <= 50) barEl.classList.add('yellow');
        textEl.textContent = `${Math.max(0, pokemon.currentHp)}/${pokemon.maxHp}`;
    }

    hideAllMenus() {
        this.battleMenu.classList.add('hidden');
        this.moveMenu.classList.add('hidden');
        this.pokemonMenu.classList.add('hidden');
        this.bagMenu.classList.add('hidden');
    }

    showMessage(text, callback) {
        this.hideAllMenus();
        this.battleMessage.textContent = text;
        document.getElementById('battle-text').style.display = 'flex';

        if (callback) {
            const handler = () => {
                document.getElementById('battle-text').removeEventListener('click', handler);
                callback();
            };
            setTimeout(() => {
                document.getElementById('battle-text').addEventListener('click', handler);
            }, 300);
        }
    }

    showMainMenu() {
        if (this.battleOver) return;
        this.hideAllMenus();
        this.battleMenu.classList.remove('hidden');
        document.getElementById('battle-text').style.display = 'flex';
        this.battleMessage.textContent = `O que ${this.myActive.name} deve fazer?`;

        // Rebind PvP-specific menu
        const btns = this.battleMenu.querySelectorAll('.battle-btn');
        btns.forEach(btn => {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);

            newBtn.addEventListener('click', () => {
                if (this.waitingForResult) return;
                const action = newBtn.dataset.action;
                if (action === 'fight') this.showMoveMenu();
                else if (action === 'pokemon') this.showPokemonMenu();
                else if (action === 'run') this.surrender();
                else if (action === 'bag') {
                    this.showMessage('Mochila desabilitada em PvP!', () => this.showMainMenu());
                }
            });
        });
    }

    showMoveMenu() {
        this.hideAllMenus();
        this.moveMenu.classList.remove('hidden');
        this.moveMenu.innerHTML = '';

        const pp = this.myActive;
        const enemyType = this.oppActive.type;

        pp.moves.forEach(moveId => {
            const move = MOVES[moveId];
            if (!move) return;

            const eff = getTypeEffectiveness(move.type, enemyType);
            let effLabel = '';
            let effClass = 'neutral';
            if (eff >= 2) { effLabel = 'Super efetivo!'; effClass = 'super'; }
            else if (eff === 0) { effLabel = 'Sem efeito'; effClass = 'immune'; }
            else if (eff < 1) { effLabel = 'Pouco efetivo'; effClass = 'not-very'; }
            else { effLabel = 'Normal'; effClass = 'neutral'; }

            const btn = document.createElement('button');
            btn.className = `battle-btn type-${move.type}`;
            btn.innerHTML = `${move.name}<span class="move-pp">${TYPES[move.type].name} | Poder: ${move.power}</span><span class="move-eff ${effClass}">${effLabel}</span>`;
            btn.addEventListener('click', () => {
                if (this.waitingForResult) return;
                this.selectMove(moveId);
            });
            this.moveMenu.appendChild(btn);
        });

        const backBtn = document.createElement('button');
        backBtn.className = 'battle-btn back-btn';
        backBtn.textContent = 'Voltar';
        backBtn.addEventListener('click', () => this.showMainMenu());
        this.moveMenu.appendChild(backBtn);
    }

    showPokemonMenu(forceSwitch = false) {
        this.hideAllMenus();
        this.pokemonMenu.classList.remove('hidden');
        this.pokemonMenu.innerHTML = '';

        this.myTeam.forEach((pokemon, i) => {
            const btn = document.createElement('button');
            const isActive = pokemon === this.myActive;
            const isFainted = pokemon.currentHp <= 0;
            btn.className = 'battle-btn';
            btn.innerHTML = `${pokemon.sprite} ${pokemon.name} Nv.${pokemon.level}<span class="move-pp">HP: ${pokemon.currentHp}/${pokemon.maxHp}</span>`;
            btn.disabled = isActive || isFainted;
            if (isFainted) btn.style.opacity = '0.4';
            if (isActive) btn.style.borderColor = '#ffd700';

            btn.addEventListener('click', () => {
                if (this.waitingForResult && !forceSwitch) return;
                if (forceSwitch) {
                    this.forceSwitch(i);
                } else {
                    this.selectSwitch(i);
                }
            });
            this.pokemonMenu.appendChild(btn);
        });

        if (!forceSwitch) {
            const backBtn = document.createElement('button');
            backBtn.className = 'battle-btn back-btn';
            backBtn.textContent = 'Voltar';
            backBtn.addEventListener('click', () => this.showMainMenu());
            this.pokemonMenu.appendChild(backBtn);
        }
    }

    selectMove(moveId) {
        this.waitingForResult = true;
        this.hideAllMenus();
        this.battleMessage.textContent = 'Aguardando oponente...';
        this.game.network.sendAction({ type: 'move', moveId });
    }

    selectSwitch(index) {
        const pokemon = this.myTeam[index];
        if (pokemon.currentHp <= 0 || pokemon === this.myActive) return;

        this.waitingForResult = true;
        this.hideAllMenus();
        this.battleMessage.textContent = 'Aguardando oponente...';
        this.game.network.sendAction({ type: 'switch', index });
    }

    forceSwitch(index) {
        const pokemon = this.myTeam[index];
        if (pokemon.currentHp <= 0 || pokemon === this.myActive) return;

        this.myActive = pokemon;
        this.updateUI();
        this.game.network.sendForceSwitch(index);
    }

    surrender() {
        this.game.network.sendSurrender();
        this.battleOver = true;
        this.game.pvpBattle = null;
        this.game.inBattle = false;
        this.game.showDialog('Você desistiu da batalha.', () => {
            this.game.showScreen('title-screen');
        });
    }

    // ==================== PROCESS TURN RESULTS ====================
    // Called by NetworkManager with array of events from host
    processTurnResults(events) {
        this.waitingForResult = false;
        this.eventQueue = [...events];
        this.processNextEvent();
    }

    processNextEvent() {
        if (this.eventQueue.length === 0) {
            if (!this.battleOver) {
                this.showMainMenu();
            }
            return;
        }

        const event = this.eventQueue.shift();
        const mySide = this.game.network.isHost ? 'p1' : 'p2';

        switch (event.type) {
            case 'switch': {
                if (event.side === mySide) {
                    // Find the matching pokemon in our team
                    const p = this.myTeam.find(t => t.name === event.pokemon.name && t.currentHp > 0);
                    if (p) this.myActive = p;
                } else {
                    this.oppActive = event.pokemon;
                }
                this.updateUI();
                const name = event.side === mySide ? this.myActive.name : this.oppActive.name;
                this.showMessage(`${name} entrou em batalha!`, () => this.processNextEvent());
                break;
            }

            case 'attack': {
                const attackerName = event.attackerName;
                this.showMessage(`${attackerName} usou ${event.moveName}!`, () => {
                    // Show attack animation
                    const isMyAttack = event.side === mySide;
                    const spriteEl = isMyAttack ? this.playerSpriteEl : this.enemySpriteEl;
                    spriteEl.classList.add(isMyAttack ? 'sprite-attack' : 'sprite-attack-left');
                    setTimeout(() => {
                        spriteEl.classList.remove('sprite-attack', 'sprite-attack-left');
                        this.processNextEvent();
                    }, 400);
                });
                break;
            }

            case 'damage': {
                const isMyDamage = event.targetSide === mySide;
                const targetEl = isMyDamage ? this.playerSpriteEl : this.enemySpriteEl;
                targetEl.classList.add('sprite-hit');

                // Update HP
                if (isMyDamage) {
                    this.myActive.currentHp = event.newHp;
                } else {
                    this.oppActive.currentHp = event.newHp;
                }
                this.updateUI();

                // Show damage number
                const scene = document.getElementById('battle-scene');
                const dmgEl = document.createElement('div');
                dmgEl.className = 'damage-flash';
                dmgEl.textContent = `-${event.amount}`;
                dmgEl.style.left = isMyDamage ? '100px' : '550px';
                dmgEl.style.top = isMyDamage ? '200px' : '80px';
                scene.appendChild(dmgEl);
                setTimeout(() => dmgEl.remove(), 1000);

                setTimeout(() => {
                    targetEl.classList.remove('sprite-hit');
                    if (event.effText) {
                        this.showMessage(event.effText, () => this.processNextEvent());
                    } else {
                        this.processNextEvent();
                    }
                }, 500);
                break;
            }

            case 'miss': {
                this.showMessage(`${event.attackerName} errou!`, () => this.processNextEvent());
                break;
            }

            case 'faint': {
                const isMine = event.side === mySide;
                const spriteEl = isMine ? this.playerSpriteEl : this.enemySpriteEl;
                spriteEl.classList.add('sprite-faint');
                this.showMessage(`${event.name} desmaiou!`, () => {
                    spriteEl.classList.remove('sprite-faint');
                    this.processNextEvent();
                });
                break;
            }

            case 'forceSwitch': {
                if (event.side === mySide) {
                    // We need to switch - show pokemon menu
                    this.showMessage('Escolha o proximo Pokemon!', () => {
                        this.showPokemonMenu(true);
                    });
                    // Don't process next event - wait for user choice
                    // onForceSwitchComplete will resume
                } else {
                    // Opponent needs to switch - wait
                    this.showMessage('Oponente escolhendo Pokemon...', () => {
                        // Wait for opponent's switch, processNextEvent called from onOpponentForceSwitch
                    });
                }
                break;
            }

            case 'battleEnd': {
                this.battleOver = true;
                const iWon = event.winner === mySide;
                const msg = iWon ? 'Voce venceu a batalha PvP!' : 'Voce perdeu a batalha PvP...';
                this.showMessage(msg, () => {
                    this.game.pvpBattle = null;
                    this.game.inBattle = false;
                    this.game.network.disconnect();
                    this.game.showDialog(msg, () => {
                        this.game.showScreen('title-screen');
                    });
                });
                break;
            }

            default:
                this.processNextEvent();
        }
    }

    // Called when our force switch is confirmed (host side)
    onForceSwitchComplete(side, pokemon) {
        if (side === (this.game.network.isHost ? 'p1' : 'p2')) {
            const p = this.myTeam.find(t => t.name === pokemon.name);
            if (p) this.myActive = p;
        } else {
            this.oppActive = pokemon;
        }
        this.updateUI();
        this.showMessage(`${pokemon.name} entrou em batalha!`, () => {
            this.processNextEvent();
        });
    }

    // Called when opponent sends their force switch
    onOpponentForceSwitch(pokemon) {
        const mySide = this.game.network.isHost ? 'p1' : 'p2';
        // If we're the host, update p2's active
        // If we're the guest, update the opponent's display
        this.oppActive = pokemon;
        this.updateUI();
        this.showMessage(`${pokemon.name} entrou em batalha!`, () => {
            this.processNextEvent();
        });
    }
}

// --- Start the game ---
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
