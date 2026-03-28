// ============================================================
// POKEMON ADVENTURE - BATTLE ENGINE
// ============================================================

class BattleEngine {
    constructor(game) {
        this.game = game;
        this.playerTeam = [];
        this.enemyTeam = [];
        this.currentPlayerPokemon = null;
        this.currentEnemyPokemon = null;
        this.isWild = false;
        this.isGymLeader = false;
        this.trainerName = '';
        this.battleOver = false;
        this.waitingForInput = false;
        this.animating = false;

        this.battleScreen = document.getElementById('battle-screen');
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

        this.setupBattleMenuListeners();
    }

    setupBattleMenuListeners() {
        this.battleMenu.querySelectorAll('.battle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!this.waitingForInput || this.animating) return;
                const action = btn.dataset.action;
                if (action === 'fight') this.showMoveMenu();
                else if (action === 'bag') this.showBagMenu();
                else if (action === 'pokemon') this.showPokemonMenu();
                else if (action === 'run') this.tryRun();
            });
        });
    }

    startWildBattle(wildPokemon) {
        this.isWild = true;
        this.isGymLeader = false;
        this.trainerName = '';
        this.enemyTeam = [wildPokemon];
        this.startBattle();
    }

    startTrainerBattle(trainerName, enemyTeam, isGymLeader = false) {
        this.isWild = false;
        this.isGymLeader = isGymLeader;
        this.trainerName = trainerName;
        this.enemyTeam = enemyTeam.map(p => ({...p, moves: [...p.moves]}));
        this.startBattle();
    }

    startBattle() {
        this.battleOver = false;
        this.playerTeam = this.game.player.team;
        this.currentPlayerPokemon = this.playerTeam.find(p => p.currentHp > 0);
        this.currentEnemyPokemon = this.enemyTeam[0];

        this.game.showScreen('battle-screen');
        this.updateUI();

        const intro = this.isWild
            ? `Um ${this.currentEnemyPokemon.name} selvagem apareceu!`
            : `${this.trainerName} quer batalhar!`;

        this.showMessage(intro, () => {
            this.showMessage(`Vai, ${this.currentPlayerPokemon.name}!`, () => {
                this.showMainMenu();
            });
        });
    }

    updateUI() {
        const ep = this.currentEnemyPokemon;
        const pp = this.currentPlayerPokemon;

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

    showMessage(text, callback) {
        this.waitingForInput = false;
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
        this.waitingForInput = true;
        this.hideAllMenus();
        this.battleMenu.classList.remove('hidden');
        document.getElementById('battle-text').style.display = 'flex';
        this.battleMessage.textContent = `O que ${this.currentPlayerPokemon.name} deve fazer?`;
    }

    hideAllMenus() {
        this.battleMenu.classList.add('hidden');
        this.moveMenu.classList.add('hidden');
        this.pokemonMenu.classList.add('hidden');
        this.bagMenu.classList.add('hidden');
    }

    // --- Move Menu with effectiveness display ---
    showMoveMenu() {
        this.hideAllMenus();
        this.moveMenu.classList.remove('hidden');
        this.moveMenu.innerHTML = '';

        const pp = this.currentPlayerPokemon;
        const enemyType = this.currentEnemyPokemon.type;

        pp.moves.forEach(moveId => {
            const move = MOVES[moveId];
            if (!move) return;

            // Calculate effectiveness against current enemy
            const eff = getTypeEffectiveness(move.type, enemyType);
            let effLabel = '';
            let effClass = 'neutral';
            if (eff >= 2)      { effLabel = 'Super efetivo!'; effClass = 'super'; }
            else if (eff === 0)  { effLabel = 'Sem efeito'; effClass = 'immune'; }
            else if (eff < 1)  { effLabel = 'Pouco efetivo'; effClass = 'not-very'; }
            else               { effLabel = 'Normal'; effClass = 'neutral'; }

            const btn = document.createElement('button');
            btn.className = `battle-btn type-${move.type}`;
            btn.innerHTML = `${move.name}<span class="move-pp">${TYPES[move.type].name} | Poder: ${move.power}</span><span class="move-eff ${effClass}">${effLabel}</span>`;
            btn.addEventListener('click', () => {
                if (this.animating) return;
                this.executeTurn(moveId);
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

        this.playerTeam.forEach((pokemon, i) => {
            const btn = document.createElement('button');
            const isActive = pokemon === this.currentPlayerPokemon;
            const isFainted = pokemon.currentHp <= 0;
            btn.className = 'battle-btn';
            btn.innerHTML = `${pokemon.sprite} ${pokemon.name} Nv.${pokemon.level}<span class="move-pp">HP: ${pokemon.currentHp}/${pokemon.maxHp}</span>`;
            btn.disabled = isActive || isFainted;
            if (isFainted) btn.style.opacity = '0.4';
            if (isActive) btn.style.borderColor = '#ffd700';

            btn.addEventListener('click', () => {
                if (this.animating) return;
                this.switchPokemon(i, forceSwitch);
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

    switchPokemon(index, forceSwitch) {
        const newPokemon = this.playerTeam[index];
        if (newPokemon.currentHp <= 0 || newPokemon === this.currentPlayerPokemon) return;

        this.currentPlayerPokemon = newPokemon;
        this.updateUI();

        this.showMessage(`Vai, ${newPokemon.name}!`, () => {
            if (forceSwitch) {
                this.showMainMenu();
            } else {
                this.enemyTurn(() => {
                    if (!this.battleOver) this.showMainMenu();
                });
            }
        });
    }

    showBagMenu() {
        this.hideAllMenus();
        this.bagMenu.classList.remove('hidden');
        this.bagMenu.innerHTML = '';

        const bag = this.game.player.bag;
        let hasItems = false;

        for (const [itemId, qty] of Object.entries(bag)) {
            if (qty <= 0) continue;
            hasItems = true;
            const item = ITEMS[itemId];
            const btn = document.createElement('button');
            btn.className = 'battle-btn';
            btn.innerHTML = `${item.name} (x${qty})<span class="move-pp">${item.desc}</span>`;

            if (item.type === 'catch' && !this.isWild) {
                btn.disabled = true;
                btn.style.opacity = '0.4';
            }

            btn.addEventListener('click', () => {
                if (this.animating) return;
                this.useItem(itemId);
            });
            this.bagMenu.appendChild(btn);
        }

        if (!hasItems) {
            const emptyBtn = document.createElement('button');
            emptyBtn.className = 'battle-btn';
            emptyBtn.textContent = 'Mochila vazia!';
            emptyBtn.disabled = true;
            this.bagMenu.appendChild(emptyBtn);
        }

        const backBtn = document.createElement('button');
        backBtn.className = 'battle-btn back-btn';
        backBtn.textContent = 'Voltar';
        backBtn.addEventListener('click', () => this.showMainMenu());
        this.bagMenu.appendChild(backBtn);
    }

    useItem(itemId) {
        const item = ITEMS[itemId];
        const bag = this.game.player.bag;
        if (!bag[itemId] || bag[itemId] <= 0) return;

        if (item.type === 'catch') {
            if (!this.isWild) return;
            bag[itemId]--;
            this.tryCatch(item);
        } else if (item.type === 'heal') {
            if (this.currentPlayerPokemon.currentHp >= this.currentPlayerPokemon.maxHp) {
                this.showMessage('HP já está cheio!', () => this.showBagMenu());
                return;
            }
            bag[itemId]--;
            const healed = Math.min(item.healAmount, this.currentPlayerPokemon.maxHp - this.currentPlayerPokemon.currentHp);
            this.currentPlayerPokemon.currentHp += healed;
            this.updateUI();
            this.showMessage(`${this.currentPlayerPokemon.name} recuperou ${healed} HP!`, () => {
                this.enemyTurn(() => {
                    if (!this.battleOver) this.showMainMenu();
                });
            });
        } else if (item.type === 'revive') {
            const fainted = this.playerTeam.find(p => p.currentHp <= 0);
            if (!fainted) {
                this.showMessage('Nenhum Pokemon precisa ser revivido!', () => this.showBagMenu());
                return;
            }
            bag[itemId]--;
            fainted.currentHp = Math.floor(fainted.maxHp / 2);
            this.showMessage(`${fainted.name} foi revivido!`, () => {
                this.enemyTurn(() => {
                    if (!this.battleOver) this.showMainMenu();
                });
            });
        }
    }

    tryCatch(item) {
        this.animating = true;
        const ep = this.currentEnemyPokemon;
        const hpPercent = ep.currentHp / ep.maxHp;
        const catchChance = (1 - hpPercent * 0.5) * item.catchRate * 0.4;

        this.showMessage(`Você arremessou uma ${item.name}!`, () => {
            setTimeout(() => {
                const caught = Math.random() < catchChance;
                if (caught) {
                    this.animating = false;
                    this.showMessage(`Gotcha! ${ep.name} foi capturado!`, () => {
                        if (this.playerTeam.length < 6) {
                            this.playerTeam.push({...ep, moves: [...ep.moves]});
                            this.showMessage(`${ep.name} foi adicionado à equipe!`, () => {
                                this.endBattle(true);
                            });
                        } else {
                            this.showMessage('Equipe cheia! Pokemon liberado.', () => {
                                this.endBattle(true);
                            });
                        }
                    });
                } else {
                    this.animating = false;
                    this.showMessage(`${ep.name} escapou!`, () => {
                        this.enemyTurn(() => {
                            if (!this.battleOver) this.showMainMenu();
                        });
                    });
                }
            }, 800);
        });
    }

    tryRun() {
        if (!this.isWild) {
            this.showMessage('Não pode fugir de batalha de treinador!', () => this.showMainMenu());
            return;
        }
        const escapeChance = (this.currentPlayerPokemon.spd / this.currentEnemyPokemon.spd) * 0.5 + 0.3;
        if (Math.random() < escapeChance) {
            this.showMessage('Fugiu com sucesso!', () => this.endBattle(false));
        } else {
            this.showMessage('Não conseguiu fugir!', () => {
                this.enemyTurn(() => {
                    if (!this.battleOver) this.showMainMenu();
                });
            });
        }
    }

    executeTurn(playerMoveId) {
        this.waitingForInput = false;
        this.hideAllMenus();

        const pp = this.currentPlayerPokemon;
        const ep = this.currentEnemyPokemon;
        const playerMove = MOVES[playerMoveId];

        const enemyMoveId = ep.moves[Math.floor(Math.random() * ep.moves.length)];
        const enemyMove = MOVES[enemyMoveId];

        const playerFirst = pp.spd >= ep.spd;

        if (playerFirst) {
            this.doAttack(pp, ep, playerMove, true, () => {
                if (ep.currentHp <= 0) {
                    this.onEnemyFainted();
                } else {
                    this.doAttack(ep, pp, enemyMove, false, () => {
                        if (pp.currentHp <= 0) {
                            this.onPlayerPokemonFainted();
                        } else if (!this.battleOver) {
                            this.showMainMenu();
                        }
                    });
                }
            });
        } else {
            this.doAttack(ep, pp, enemyMove, false, () => {
                if (pp.currentHp <= 0) {
                    this.onPlayerPokemonFainted();
                } else {
                    this.doAttack(pp, ep, playerMove, true, () => {
                        if (ep.currentHp <= 0) {
                            this.onEnemyFainted();
                        } else if (!this.battleOver) {
                            this.showMainMenu();
                        }
                    });
                }
            });
        }
    }

    enemyTurn(callback) {
        const ep = this.currentEnemyPokemon;
        const pp = this.currentPlayerPokemon;
        const enemyMoveId = ep.moves[Math.floor(Math.random() * ep.moves.length)];
        const enemyMove = MOVES[enemyMoveId];

        this.doAttack(ep, pp, enemyMove, false, () => {
            if (pp.currentHp <= 0) {
                this.onPlayerPokemonFainted();
            } else {
                callback();
            }
        });
    }

    doAttack(attacker, defender, move, isPlayer, callback) {
        this.animating = true;

        const effectiveness = getTypeEffectiveness(move.type, defender.type);
        const atkStat = attacker.atk;
        const defStat = defender.def;

        let damage = Math.floor(
            ((2 * attacker.level / 5 + 2) * move.power * atkStat / defStat / 50 + 2) * effectiveness
        );

        // STAB
        if (move.type === attacker.type) {
            damage = Math.floor(damage * 1.5);
        }

        // Random
        damage = Math.floor(damage * (0.85 + Math.random() * 0.15));
        if (damage < 1 && effectiveness > 0) damage = 1;

        const hits = Math.random() * 100 < move.accuracy;

        this.showMessage(`${attacker.name} usou ${move.name}!`, () => {
            const spriteEl = isPlayer ? this.playerSpriteEl : this.enemySpriteEl;
            const targetEl = isPlayer ? this.enemySpriteEl : this.playerSpriteEl;

            spriteEl.classList.add(isPlayer ? 'sprite-attack' : 'sprite-attack-left');

            setTimeout(() => {
                spriteEl.classList.remove('sprite-attack', 'sprite-attack-left');

                if (!hits) {
                    this.animating = false;
                    this.showMessage('Mas errou!', callback);
                    return;
                }

                targetEl.classList.add('sprite-hit');
                defender.currentHp = Math.max(0, defender.currentHp - damage);
                this.updateUI();
                this.showDamageNumber(damage, !isPlayer);

                setTimeout(() => {
                    targetEl.classList.remove('sprite-hit');
                    this.animating = false;

                    let effectMsg = '';
                    if (effectiveness >= 2) effectMsg = 'É super efetivo!';
                    else if (effectiveness > 0 && effectiveness < 1) effectMsg = 'Não é muito efetivo...';
                    else if (effectiveness === 0) effectMsg = 'Não teve efeito!';

                    if (effectMsg) {
                        this.showMessage(effectMsg, callback);
                    } else {
                        callback();
                    }
                }, 400);
            }, 400);
        });
    }

    showDamageNumber(damage, isLeftSide) {
        const scene = document.getElementById('battle-scene');
        const dmgEl = document.createElement('div');
        dmgEl.className = 'damage-flash';
        dmgEl.textContent = `-${damage}`;
        dmgEl.style.left = isLeftSide ? '100px' : '550px';
        dmgEl.style.top = isLeftSide ? '200px' : '80px';
        scene.appendChild(dmgEl);
        setTimeout(() => dmgEl.remove(), 1000);
    }

    onEnemyFainted() {
        const ep = this.currentEnemyPokemon;
        this.enemySpriteEl.classList.add('sprite-faint');

        this.showMessage(`${ep.name} desmaiou!`, () => {
            this.enemySpriteEl.classList.remove('sprite-faint');

            const expGain = Math.floor(ep.level * 15 * (this.isWild ? 1 : 1.5));
            this.gainExp(expGain, () => {
                const nextEnemy = this.enemyTeam.find(p => p.currentHp > 0 && p !== ep);
                if (nextEnemy) {
                    this.currentEnemyPokemon = nextEnemy;
                    this.updateUI();
                    const msg = this.isWild ? '' : `${this.trainerName} enviou ${nextEnemy.name}!`;
                    this.showMessage(msg, () => this.showMainMenu());
                } else {
                    if (this.isWild) {
                        this.endBattle(true);
                    } else {
                        this.showMessage(`Você venceu ${this.trainerName}!`, () => {
                            const prize = this.enemyTeam.reduce((sum, p) => sum + p.level * 20, 0);
                            this.game.player.money += prize;
                            this.showMessage(`Ganhou $${prize}!`, () => {
                                this.endBattle(true);
                            });
                        });
                    }
                }
            });
        });
    }

    gainExp(amount, callback) {
        const pp = this.currentPlayerPokemon;
        pp.exp += amount;

        this.showMessage(`${pp.name} ganhou ${amount} EXP!`, () => {
            if (pp.exp >= pp.expToNext) {
                pp.exp -= pp.expToNext;
                pp.level++;
                recalcStats(pp);
                this.updateUI();

                const species = POKEDEX[pp.speciesId];
                const newMoves = species.moves[pp.level];
                if (newMoves) {
                    for (const moveId of newMoves) {
                        if (!pp.moves.includes(moveId)) {
                            if (pp.moves.length < 4) {
                                pp.moves.push(moveId);
                            } else {
                                pp.moves.shift();
                                pp.moves.push(moveId);
                            }
                        }
                    }
                }

                this.showMessage(`${pp.name} subiu para o nível ${pp.level}!`, () => {
                    if (species.evolution && pp.level >= species.evolution.level) {
                        const evoSpecies = POKEDEX[species.evolution.into];
                        this.showMessage(`${pp.name} está evoluindo...`, () => {
                            pp.speciesId = species.evolution.into;
                            pp.name = evoSpecies.name;
                            pp.sprite = evoSpecies.sprite;
                            pp.type = evoSpecies.type;
                            recalcStats(pp);
                            this.updateUI();
                            this.showMessage(`Parabéns! Evoluiu para ${pp.name}!`, callback);
                        });
                    } else {
                        callback();
                    }
                });
            } else {
                callback();
            }
        });
    }

    onPlayerPokemonFainted() {
        const pp = this.currentPlayerPokemon;
        this.playerSpriteEl.classList.add('sprite-faint');

        this.showMessage(`${pp.name} desmaiou!`, () => {
            this.playerSpriteEl.classList.remove('sprite-faint');

            const alive = this.playerTeam.find(p => p.currentHp > 0);
            if (!alive) {
                this.showMessage('Todos os seus Pokemon desmaiaram...', () => {
                    this.showMessage('Você correu para o Centro Pokemon!', () => {
                        this.playerTeam.forEach(p => p.currentHp = p.maxHp);
                        this.endBattle(false);
                        this.game.goToLastPokecenter();
                    });
                });
            } else {
                this.showMessage('Escolha o próximo Pokemon!', () => {
                    this.showPokemonMenu(true);
                });
            }
        });
    }

    endBattle(victory) {
        this.battleOver = true;
        this.game.endBattle(victory);
    }
}
