// ============================================================
// POKEMON ADVENTURE - P2P MULTIPLAYER (PeerJS / WebRTC)
// ============================================================

class NetworkManager {
    constructor(game) {
        this.game = game;
        this.peer = null;
        this.conn = null;
        this.isHost = false;
        this.roomCode = '';
        this.opponentName = '';
        this.myTeam = null;
        this.opponentTeam = null;
        this.connected = false;

        // PvP battle state (host resolves turns)
        this.pvpBattle = null;
    }

    // --- Create a room (host) ---
    createRoom(callback) {
        this.isHost = true;
        this.roomCode = this.generateCode();

        this.peer = new Peer('pokemon-' + this.roomCode, {
            debug: 0,
        });

        this.peer.on('open', (id) => {
            console.log('Host room created:', this.roomCode);
            callback(this.roomCode);
        });

        this.peer.on('connection', (conn) => {
            this.conn = conn;
            this.setupConnection();
        });

        this.peer.on('error', (err) => {
            console.error('PeerJS error:', err);
            if (err.type === 'unavailable-id') {
                // Code already in use, generate new
                this.peer.destroy();
                this.roomCode = this.generateCode();
                this.peer = new Peer('pokemon-' + this.roomCode, { debug: 0 });
                this.peer.on('open', () => callback(this.roomCode));
                this.peer.on('connection', (conn) => { this.conn = conn; this.setupConnection(); });
            } else {
                this.game.showDialog('Erro de conexão: ' + err.type);
            }
        });
    }

    // --- Join a room (client) ---
    joinRoom(code, callback) {
        this.isHost = false;
        this.roomCode = code;

        this.peer = new Peer(undefined, { debug: 0 });

        this.peer.on('open', () => {
            this.conn = this.peer.connect('pokemon-' + code, { reliable: true });

            this.conn.on('open', () => {
                this.setupConnection();
                callback(true);
            });

            this.conn.on('error', (err) => {
                console.error('Connection error:', err);
                callback(false);
            });
        });

        this.peer.on('error', (err) => {
            console.error('PeerJS error:', err);
            callback(false);
        });

        // Timeout
        setTimeout(() => {
            if (!this.connected) callback(false);
        }, 10000);
    }

    setupConnection() {
        this.connected = true;

        this.conn.on('data', (data) => {
            this.handleMessage(data);
        });

        this.conn.on('close', () => {
            this.connected = false;
            if (this.pvpBattle) {
                this.game.onPvPDisconnect();
            } else {
                this.game.onLobbyDisconnect();
            }
        });

        // Send our info
        this.send({
            type: 'hello',
            name: this.game.player.name,
            badges: this.game.player.badges.length,
        });
    }

    send(data) {
        if (this.conn && this.conn.open) {
            this.conn.send(data);
        }
    }

    handleMessage(data) {
        switch (data.type) {
            case 'hello':
                this.opponentName = data.name;
                this.game.onOpponentConnected(data.name, data.badges);
                break;

            case 'startBattle':
                this.opponentTeam = data.team;
                this.game.onPvPBattleStart(data.team);
                break;

            case 'teamReady':
                this.opponentTeam = data.team;
                if (this.isHost && this.myTeam) {
                    this.startPvPBattle();
                }
                break;

            case 'pvpAction':
                if (this.isHost) {
                    this.handleOpponentAction(data.action);
                }
                break;

            case 'turnResult':
                // Client receives resolved turn from host
                this.game.pvpBattle.processTurnResults(data.events);
                break;

            case 'forceSwitch':
                this.game.pvpBattle.onOpponentForceSwitch(data.pokemon);
                break;

            case 'surrender':
                this.game.onPvPOpponentSurrender();
                break;

            case 'chat':
                // Future: lobby chat
                break;
        }
    }

    // --- PvP Battle (host-authoritative) ---
    sendMyTeam(team) {
        this.myTeam = team.map(p => ({
            speciesId: p.speciesId, name: p.name, type: p.type, sprite: p.sprite,
            level: p.level, maxHp: p.maxHp, currentHp: p.currentHp,
            atk: p.atk, def: p.def, spd: p.spd,
            moves: [...p.moves],
        }));

        if (this.isHost) {
            this.send({ type: 'startBattle', team: this.myTeam });
        } else {
            this.send({ type: 'teamReady', team: this.myTeam });
        }
    }

    // Host: start the battle once both teams are ready
    startPvPBattle() {
        this.pvpBattle = {
            p1: { // host
                team: deepCopyTeamPvP(this.myTeam),
                activeIndex: 0,
                action: null,
            },
            p2: { // guest
                team: deepCopyTeamPvP(this.opponentTeam),
                activeIndex: 0,
                action: null,
            },
            state: 'choosing',
        };

        // Send start signal to guest with host's team
        this.send({ type: 'startBattle', team: this.myTeam });

        // Start our own battle UI
        this.game.onPvPBattleStart(this.opponentTeam);
    }

    sendAction(action) {
        if (this.isHost) {
            // Host: store own action, check if both ready
            this.pvpBattle.p1.action = action;
            if (this.pvpBattle.p2.action) {
                this.resolveTurn();
            }
        } else {
            // Client: send to host
            this.send({ type: 'pvpAction', action });
        }
    }

    handleOpponentAction(action) {
        // Host only
        if (!this.pvpBattle) return;

        // Handle force switch separately (outside normal turn flow)
        if (action.type === 'forceSwitch') {
            this.pvpBattle.p2.activeIndex = action.index;
            const mon = this.pvpBattle.p2.team[action.index];
            this.send({ type: 'forceSwitch', pokemon: pvpSanitize(mon) });
            this.game.pvpBattle.onOpponentForceSwitch(pvpSanitize(mon));
            return;
        }

        this.pvpBattle.p2.action = action;
        if (this.pvpBattle.p1.action) {
            this.resolveTurn();
        }
    }

    resolveTurn() {
        if (!this.pvpBattle) return;
        const battle = this.pvpBattle;
        const events = [];

        let p1Mon = battle.p1.team[battle.p1.activeIndex];
        let p2Mon = battle.p2.team[battle.p2.activeIndex];

        // Switches first
        if (battle.p1.action.type === 'switch') {
            battle.p1.activeIndex = battle.p1.action.index;
            p1Mon = battle.p1.team[battle.p1.activeIndex];
            events.push({ type: 'switch', side: 'p1', pokemon: pvpSanitize(p1Mon) });
        }
        if (battle.p2.action.type === 'switch') {
            battle.p2.activeIndex = battle.p2.action.index;
            p2Mon = battle.p2.team[battle.p2.activeIndex];
            events.push({ type: 'switch', side: 'p2', pokemon: pvpSanitize(p2Mon) });
        }

        // Attacks sorted by speed
        const attacks = [];
        if (battle.p1.action.type === 'move') {
            attacks.push({ side: 'p1', mon: p1Mon, targetGetter: () => battle.p2.team[battle.p2.activeIndex], targetSide: 'p2', moveId: battle.p1.action.moveId });
        }
        if (battle.p2.action.type === 'move') {
            attacks.push({ side: 'p2', mon: p2Mon, targetGetter: () => battle.p1.team[battle.p1.activeIndex], targetSide: 'p1', moveId: battle.p2.action.moveId });
        }
        attacks.sort((a, b) => b.mon.spd - a.mon.spd);

        for (const atk of attacks) {
            if (atk.mon.currentHp <= 0) continue;
            const target = atk.targetGetter();
            if (target.currentHp <= 0) continue;

            const move = MOVES[atk.moveId];
            if (!move) continue;

            events.push({ type: 'attack', side: atk.side, attackerName: atk.mon.name, moveName: move.name, moveType: move.type });

            const effectiveness = getTypeEffectiveness(move.type, target.type);
            let damage = Math.floor(((2 * atk.mon.level / 5 + 2) * move.power * atk.mon.atk / target.def / 50 + 2) * effectiveness);
            if (move.type === atk.mon.type) damage = Math.floor(damage * 1.5);
            damage = Math.floor(damage * (0.85 + Math.random() * 0.15));
            if (damage < 1 && effectiveness > 0) damage = 1;

            const hits = Math.random() * 100 < move.accuracy;

            if (hits) {
                target.currentHp = Math.max(0, target.currentHp - damage);
                let effText = null;
                if (effectiveness >= 2) effText = 'É super efetivo!';
                else if (effectiveness > 0 && effectiveness < 1) effText = 'Não é muito efetivo...';
                else if (effectiveness === 0) effText = 'Não teve efeito!';

                events.push({ type: 'damage', targetSide: atk.targetSide, amount: damage, newHp: target.currentHp, maxHp: target.maxHp, effText });

                if (target.currentHp <= 0) {
                    events.push({ type: 'faint', side: atk.targetSide, name: target.name });
                    const tp = atk.targetSide === 'p1' ? battle.p1 : battle.p2;
                    const hasMore = tp.team.some(p => p.currentHp > 0);
                    if (hasMore) {
                        events.push({ type: 'forceSwitch', side: atk.targetSide });
                    } else {
                        events.push({ type: 'battleEnd', winner: atk.side, loser: atk.targetSide });
                    }
                }
            } else {
                events.push({ type: 'miss', side: atk.side, attackerName: atk.mon.name });
            }
        }

        battle.p1.action = null;
        battle.p2.action = null;

        // Send results to both
        this.game.pvpBattle.processTurnResults(events); // host
        this.send({ type: 'turnResult', events }); // guest
    }

    sendForceSwitch(index) {
        if (this.isHost) {
            this.pvpBattle.p1.activeIndex = index;
            const mon = this.pvpBattle.p1.team[index];
            this.send({ type: 'forceSwitch', pokemon: pvpSanitize(mon) });
            this.game.pvpBattle.onForceSwitchComplete('p1', pvpSanitize(mon));
        } else {
            this.send({ type: 'pvpAction', action: { type: 'forceSwitch', index } });
        }
    }

    sendSurrender() {
        this.send({ type: 'surrender' });
    }

    disconnect() {
        if (this.conn) this.conn.close();
        if (this.peer) this.peer.destroy();
        this.connected = false;
        this.pvpBattle = null;
        this.myTeam = null;
        this.opponentTeam = null;
    }

    generateCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
        return code;
    }
}

function pvpSanitize(p) {
    return { name: p.name, sprite: p.sprite, type: p.type, level: p.level, currentHp: p.currentHp, maxHp: p.maxHp };
}

function deepCopyTeamPvP(team) {
    return team.map(p => ({ ...p, moves: [...p.moves] }));
}
