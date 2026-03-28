// ============================================================
// POKEMON ADVENTURE - WORLD RENDERER & NAVIGATION
// ============================================================

class WorldRenderer {
    constructor(game) {
        this.game = game;
        this.canvas = document.getElementById('map-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.tileSize = 32;
        this.currentLocation = null;
        this.playerX = 0;
        this.playerY = 0;
        this.playerDir = 'down';
        this.moving = false;
        this.stepCount = 0;
        this.cameraX = 0;
        this.cameraY = 0;
        this.interactionCooldown = false;

        this.setupControls();
    }

    setupControls() {
        document.querySelectorAll('.dpad-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.moving) return;
                this.movePlayer(btn.dataset.dir);
            });
        });

        document.getElementById('btn-action').addEventListener('click', () => {
            this.interact();
        });

        document.addEventListener('keydown', (e) => {
            if (this.game.currentScreen !== 'map-screen') return;
            if (this.moving) return;

            const keyMap = {
                'ArrowUp': 'up', 'w': 'up', 'W': 'up',
                'ArrowDown': 'down', 's': 'down', 'S': 'down',
                'ArrowLeft': 'left', 'a': 'left', 'A': 'left',
                'ArrowRight': 'right', 'd': 'right', 'D': 'right',
            };

            if (keyMap[e.key]) {
                e.preventDefault();
                this.movePlayer(keyMap[e.key]);
            } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'z' || e.key === 'Z') {
                e.preventDefault();
                this.interact();
            }
        });
    }

    loadLocation(locationId, entrance) {
        this.currentLocation = LOCATIONS[locationId];
        this.game.currentLocationId = locationId;

        if (entrance) {
            this.playerX = entrance.x;
            this.playerY = entrance.y;
        } else {
            this.playerX = this.currentLocation.playerStart.x;
            this.playerY = this.currentLocation.playerStart.y;
        }

        document.getElementById('location-name').textContent = this.currentLocation.name;
        this.updateCamera();
        this.render();
    }

    updateCamera() {
        const loc = this.currentLocation;
        const canvasW = this.canvas.width;
        const canvasH = this.canvas.height;

        this.cameraX = this.playerX * this.tileSize - canvasW / 2 + this.tileSize / 2;
        this.cameraY = this.playerY * this.tileSize - canvasH / 2 + this.tileSize / 2;

        const maxX = loc.width * this.tileSize - canvasW;
        const maxY = loc.height * this.tileSize - canvasH;
        this.cameraX = Math.max(0, Math.min(this.cameraX, maxX));
        this.cameraY = Math.max(0, Math.min(this.cameraY, maxY));
    }

    getTile(x, y) {
        const loc = this.currentLocation;
        if (x < 0 || y < 0 || x >= loc.width || y >= loc.height) return -1;
        return loc.tiles[y * loc.width + x];
    }

    // Check if position is a building the player can interact with by walking into
    isBuildingTile(x, y) {
        const loc = this.currentLocation;
        // Gym
        if (loc.gym && x >= loc.gym.x && x <= loc.gym.xEnd && y >= loc.gym.y && y <= loc.gym.yEnd) {
            return 'gym';
        }
        // Pokecenter
        if (loc.pokecenter && x >= loc.pokecenter.x && x <= loc.pokecenter.xEnd && y >= loc.pokecenter.y && y <= loc.pokecenter.yEnd) {
            return 'pokecenter';
        }
        // Shop
        if (loc.shop && x >= loc.shop.x && x <= loc.shop.xEnd && y >= loc.shop.y && y <= loc.shop.yEnd) {
            return 'shop';
        }
        return null;
    }

    movePlayer(dir) {
        if (this.moving) return;
        this.playerDir = dir;

        let nx = this.playerX;
        let ny = this.playerY;

        if (dir === 'up') ny--;
        else if (dir === 'down') ny++;
        else if (dir === 'left') nx--;
        else if (dir === 'right') nx++;

        const loc = this.currentLocation;

        if (nx < 0 || ny < 0 || nx >= loc.width || ny >= loc.height) {
            this.render();
            return;
        }

        const tile = loc.tiles[ny * loc.width + nx];

        // Check exit
        for (const exit of loc.exits || []) {
            if (exit.x === nx && exit.y === ny) {
                this.moving = true;
                this.game.transition(() => {
                    this.loadLocation(exit.to, exit.entrance);
                    this.moving = false;
                });
                return;
            }
        }

        // Solid tiles
        if (TILE_SOLID.includes(tile)) {
            this.render();
            return;
        }

        // NPC collision
        for (const npc of loc.npcs || []) {
            if (npc.x === nx && npc.y === ny) {
                this.render();
                return;
            }
        }

        // Building interactions: gym, pokecenter, shop
        // These block movement but trigger interaction
        const building = this.isBuildingTile(nx, ny);
        if (building) {
            this.render();
            if (!this.interactionCooldown) {
                this.interactionCooldown = true;
                setTimeout(() => { this.interactionCooldown = false; }, 500);
                if (building === 'gym') this.game.enterGym(loc.gym);
                else if (building === 'pokecenter') this.game.enterPokecenter();
                else if (building === 'shop') this.game.openShop(loc.shop.shopId);
            }
            return;
        }

        // Move
        this.moving = true;
        this.playerX = nx;
        this.playerY = ny;
        this.stepCount++;
        this.updateCamera();
        this.render();

        setTimeout(() => {
            this.moving = false;

            if (tile === 7 && loc.wildPokemon) {
                const rate = loc.wildRate || 15;
                if (Math.random() * 100 < rate) {
                    this.game.wildEncounter(loc.wildPokemon);
                }
            }
        }, 120);
    }

    interact() {
        const loc = this.currentLocation;
        let fx = this.playerX;
        let fy = this.playerY;

        if (this.playerDir === 'up') fy--;
        else if (this.playerDir === 'down') fy++;
        else if (this.playerDir === 'left') fx--;
        else if (this.playerDir === 'right') fx++;

        for (const npc of loc.npcs || []) {
            if (npc.x === fx && npc.y === fy) {
                this.game.talkToNpc(npc);
                return;
            }
        }

        for (const sign of loc.signs || []) {
            if (sign.x === fx && sign.y === fy) {
                this.game.showDialog(sign.text);
                return;
            }
        }

        // Interact with buildings when facing them
        const building = this.isBuildingTile(fx, fy);
        if (building) {
            if (building === 'gym') this.game.enterGym(loc.gym);
            else if (building === 'pokecenter') this.game.enterPokecenter();
            else if (building === 'shop') this.game.openShop(loc.shop.shopId);
        }
    }

    render() {
        const ctx = this.ctx;
        const loc = this.currentLocation;
        const ts = this.tileSize;

        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let y = 0; y < loc.height; y++) {
            for (let x = 0; x < loc.width; x++) {
                const tile = loc.tiles[y * loc.width + x];
                const drawX = x * ts - this.cameraX;
                const drawY = y * ts - this.cameraY;

                if (drawX + ts < 0 || drawX > this.canvas.width || drawY + ts < 0 || drawY > this.canvas.height) continue;

                ctx.fillStyle = TILE_COLORS[tile] || '#000';
                ctx.fillRect(drawX, drawY, ts, ts);

                if (tile === 7) {
                    ctx.font = '18px serif';
                    ctx.fillText('🌿', drawX + 6, drawY + 22);
                } else if (tile === 3) {
                    ctx.font = '24px serif';
                    ctx.fillText('🌲', drawX + 4, drawY + 26);
                } else if (tile === 2) {
                    ctx.fillStyle = 'rgba(255,255,255,0.15)';
                    ctx.fillRect(drawX + 5, drawY + 8, 12, 3);
                    ctx.fillRect(drawX + 15, drawY + 18, 10, 3);
                } else if (tile === 5) {
                    ctx.font = '20px serif';
                    ctx.fillText('🏟️', drawX + 4, drawY + 24);
                } else if (tile === 6) {
                    ctx.font = '20px serif';
                    ctx.fillText('🏥', drawX + 4, drawY + 24);
                } else if (tile === 11) {
                    ctx.font = '20px serif';
                    ctx.fillText('🏪', drawX + 4, drawY + 24);
                } else if (tile === 4) {
                    ctx.fillStyle = '#6b5530';
                    ctx.fillRect(drawX + 2, drawY + 2, ts - 4, ts - 4);
                    ctx.fillStyle = '#c9a96e';
                    ctx.fillRect(drawX + 10, drawY + 18, 12, 14);
                } else if (tile === 8) {
                    ctx.font = '18px serif';
                    ctx.fillText('📋', drawX + 6, drawY + 22);
                } else if (tile === 10) {
                    ctx.font = '18px serif';
                    ctx.fillText('➡️', drawX + 6, drawY + 22);
                }
            }
        }

        // Draw NPCs
        for (const npc of loc.npcs || []) {
            const drawX = npc.x * ts - this.cameraX;
            const drawY = npc.y * ts - this.cameraY;
            ctx.font = '22px serif';
            if (npc.trainer) {
                ctx.fillText('🧑‍🤝‍🧑', drawX + 2, drawY + 24);
            } else {
                ctx.fillText('🧑', drawX + 6, drawY + 24);
            }
        }

        // Draw player
        const px = this.playerX * ts - this.cameraX;
        const py = this.playerY * ts - this.cameraY;

        ctx.font = '24px serif';
        ctx.fillText('🚶', px + 4, py + 26);

        // Direction indicator
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        if (this.playerDir === 'up') {
            ctx.moveTo(px + 16, py - 2);
            ctx.lineTo(px + 12, py + 4);
            ctx.lineTo(px + 20, py + 4);
        } else if (this.playerDir === 'down') {
            ctx.moveTo(px + 16, py + ts + 2);
            ctx.lineTo(px + 12, py + ts - 4);
            ctx.lineTo(px + 20, py + ts - 4);
        } else if (this.playerDir === 'left') {
            ctx.moveTo(px - 2, py + 16);
            ctx.lineTo(px + 4, py + 12);
            ctx.lineTo(px + 4, py + 20);
        } else if (this.playerDir === 'right') {
            ctx.moveTo(px + ts + 2, py + 16);
            ctx.lineTo(px + ts - 4, py + 12);
            ctx.lineTo(px + ts - 4, py + 20);
        }
        ctx.fill();
    }
}
