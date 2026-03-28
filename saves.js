// ============================================================
// POKEMON ADVENTURE - SAVE SYSTEM (localStorage)
// ============================================================

const SaveManager = {
    PROFILES_KEY: 'pokemon_adventure_profiles',
    ACTIVE_KEY: 'pokemon_adventure_active',

    getAllProfiles() {
        try {
            return JSON.parse(localStorage.getItem(this.PROFILES_KEY)) || {};
        } catch { return {}; }
    },

    getActiveProfile() {
        return localStorage.getItem(this.ACTIVE_KEY) || null;
    },

    setActiveProfile(name) {
        localStorage.setItem(this.ACTIVE_KEY, name);
    },

    profileExists(name) {
        const profiles = this.getAllProfiles();
        return !!profiles[name.toLowerCase()];
    },

    createProfile(name) {
        const profiles = this.getAllProfiles();
        const key = name.toLowerCase();
        if (profiles[key]) return false;
        profiles[key] = { displayName: name, saveData: null, createdAt: Date.now() };
        localStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));
        this.setActiveProfile(key);
        return true;
    },

    saveGame(playerState) {
        const activeKey = this.getActiveProfile();
        if (!activeKey) return false;

        const profiles = this.getAllProfiles();
        if (!profiles[activeKey]) return false;

        // Serialize game state
        const saveData = {
            name: playerState.name,
            team: playerState.team.map(p => ({
                speciesId: p.speciesId, name: p.name, type: p.type, sprite: p.sprite,
                level: p.level, exp: p.exp, expToNext: p.expToNext,
                maxHp: p.maxHp, atk: p.atk, def: p.def, spd: p.spd,
                currentHp: p.currentHp, moves: [...p.moves],
            })),
            bag: { ...playerState.bag },
            money: playerState.money,
            badges: [...playerState.badges],
            defeatedTrainers: [...playerState.defeatedTrainers],
            lastPokecenter: playerState.lastPokecenter,
            locationId: playerState.locationId,
            playerX: playerState.playerX,
            playerY: playerState.playerY,
            savedAt: Date.now(),
        };

        profiles[activeKey].saveData = saveData;
        localStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));
        return true;
    },

    loadGame() {
        const activeKey = this.getActiveProfile();
        if (!activeKey) return null;

        const profiles = this.getAllProfiles();
        if (!profiles[activeKey] || !profiles[activeKey].saveData) return null;

        const data = profiles[activeKey].saveData;
        return {
            name: data.name,
            team: data.team.map(p => ({ ...p, moves: [...p.moves] })),
            bag: { ...data.bag },
            money: data.money,
            badges: [...data.badges],
            defeatedTrainers: new Set(data.defeatedTrainers),
            lastPokecenter: data.lastPokecenter,
            locationId: data.locationId,
            playerX: data.playerX,
            playerY: data.playerY,
        };
    },

    hasSave() {
        const activeKey = this.getActiveProfile();
        if (!activeKey) return false;
        const profiles = this.getAllProfiles();
        return !!(profiles[activeKey] && profiles[activeKey].saveData);
    },

    deleteProfile(name) {
        const profiles = this.getAllProfiles();
        delete profiles[name.toLowerCase()];
        localStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));
        if (this.getActiveProfile() === name.toLowerCase()) {
            localStorage.removeItem(this.ACTIVE_KEY);
        }
    },

    getProfileList() {
        const profiles = this.getAllProfiles();
        return Object.entries(profiles).map(([key, val]) => ({
            key,
            displayName: val.displayName,
            hasSave: !!val.saveData,
            badges: val.saveData ? val.saveData.badges.length : 0,
            savedAt: val.saveData ? val.saveData.savedAt : null,
        }));
    },
};
