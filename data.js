// ============================================================
// POKEMON ADVENTURE - DATA
// Types, Moves, Pokemon, Items, Trainers, Maps
// ============================================================

// --- TYPE CHART (well-defined counters) ---
// Each type has clear strengths and weaknesses
const TYPES = {
    normal:   { name: 'Normal',   color: '#95a5a6', strong: [],                         weak: ['rock'],              immune: [] },
    fire:     { name: 'Fogo',     color: '#e74c3c', strong: ['grass','ice','poison'],    weak: ['water','rock'],      immune: [] },
    water:    { name: 'Água',     color: '#3498db', strong: ['fire','rock'],             weak: ['grass','electric'],  immune: [] },
    grass:    { name: 'Planta',   color: '#27ae60', strong: ['water','rock'],            weak: ['fire','ice','poison'], immune: [] },
    electric: { name: 'Elétrico', color: '#f39c12', strong: ['water'],                  weak: ['rock','grass'],      immune: [] },
    rock:     { name: 'Pedra',    color: '#8b7355', strong: ['fire','ice','normal','poison'], weak: ['water','grass'],immune: [] },
    ice:      { name: 'Gelo',     color: '#5dade2', strong: ['grass','rock'],            weak: ['fire','rock'],       immune: [] },
    psychic:  { name: 'Psíquico', color: '#e91e9e', strong: ['poison'],                 weak: ['dark'],              immune: [] },
    dark:     { name: 'Sombrio',  color: '#444',    strong: ['psychic'],                weak: ['poison'],            immune: ['psychic'] },
    poison:   { name: 'Veneno',   color: '#8e44ad', strong: ['grass'],                  weak: ['psychic','rock'],    immune: [] },
};

// Summary of counters:
// Fire    -> counters: Grass, Ice, Poison     | countered by: Water, Rock
// Water   -> counters: Fire, Rock             | countered by: Grass, Electric
// Grass   -> counters: Water, Rock            | countered by: Fire, Ice, Poison
// Electric-> counters: Water                  | countered by: Rock, Grass
// Rock    -> counters: Fire, Ice, Normal, Poison | countered by: Water, Grass
// Ice     -> counters: Grass, Rock            | countered by: Fire, Rock
// Psychic -> counters: Poison                 | countered by: Dark
// Dark    -> counters: Psychic (immune too)   | countered by: Poison
// Poison  -> counters: Grass                  | countered by: Psychic, Rock
// Normal  -> counters: nothing                | countered by: Rock

function getTypeEffectiveness(atkType, defType) {
    const atk = TYPES[atkType];
    if (!atk) return 1;
    const def = TYPES[defType];
    if (def && def.immune.includes(atkType)) return 0;
    if (atk.strong.includes(defType)) return 2;
    if (atk.weak.includes(defType)) return 0.5;
    return 1;
}

// --- MOVES ---
const MOVES = {
    // Normal
    investida:   { name: 'Investida',    type: 'normal',   power: 40, accuracy: 100, pp: 35, category: 'physical' },
    arranhao:    { name: 'Arranhão',     type: 'normal',   power: 40, accuracy: 100, pp: 35, category: 'physical' },
    rapidez:     { name: 'Rapidez',      type: 'normal',   power: 60, accuracy: 999, pp: 20, category: 'special' },
    pancada:     { name: 'Pancada',      type: 'normal',   power: 80, accuracy: 90,  pp: 15, category: 'physical' },
    hiperrraio:  { name: 'Hiper Raio',   type: 'normal',   power: 150,accuracy: 90,  pp: 5,  category: 'special' },
    // Fire
    brasas:      { name: 'Brasas',       type: 'fire',     power: 40, accuracy: 100, pp: 25, category: 'special' },
    lanca_chamas:{ name: 'Lança-Chamas', type: 'fire',     power: 90, accuracy: 100, pp: 15, category: 'special' },
    roda_fogo:   { name: 'Roda de Fogo', type: 'fire',     power: 60, accuracy: 100, pp: 25, category: 'physical' },
    explosao_fogo:{ name: 'Explosão',    type: 'fire',     power: 110,accuracy: 85,  pp: 5,  category: 'special' },
    // Water
    pistola_agua:{ name: 'Pistola d\'Água',type: 'water',  power: 40, accuracy: 100, pp: 25, category: 'special' },
    surf:        { name: 'Surf',          type: 'water',   power: 90, accuracy: 100, pp: 15, category: 'special' },
    aqua_jet:    { name: 'Aqua Jet',      type: 'water',   power: 40, accuracy: 100, pp: 20, category: 'physical' },
    hidrobomba:  { name: 'Hidro Bomba',   type: 'water',   power: 110,accuracy: 80,  pp: 5,  category: 'special' },
    // Grass
    folha_navalha:{ name: 'Folha Navalha',type: 'grass',   power: 55, accuracy: 95,  pp: 25, category: 'physical' },
    chicote_vinha:{ name: 'Chicote Vinha', type: 'grass',   power: 45, accuracy: 100, pp: 25, category: 'physical' },
    raio_solar:  { name: 'Raio Solar',    type: 'grass',   power: 120,accuracy: 100, pp: 10, category: 'special' },
    folha_magica:{ name: 'Folha Mágica',  type: 'grass',   power: 60, accuracy: 999, pp: 20, category: 'special' },
    // Electric
    choque:      { name: 'Choque',        type: 'electric',power: 40, accuracy: 100, pp: 30, category: 'special' },
    raio:        { name: 'Raio',           type: 'electric',power: 90, accuracy: 100, pp: 15, category: 'special' },
    trovao:      { name: 'Trovão',         type: 'electric',power: 110,accuracy: 70,  pp: 10, category: 'special' },
    faisca:      { name: 'Faísca',         type: 'electric',power: 65, accuracy: 100, pp: 20, category: 'special' },
    // Rock
    arremesso_pedra:{ name: 'Arremesso',  type: 'rock',    power: 50, accuracy: 90,  pp: 15, category: 'physical' },
    avalanche:   { name: 'Avalanche',     type: 'rock',    power: 75, accuracy: 90,  pp: 10, category: 'physical' },
    tumulo_pedra:{ name: 'Túmulo Pedra',  type: 'rock',    power: 60, accuracy: 95,  pp: 15, category: 'physical' },
    // Ice
    raio_gelo:   { name: 'Raio de Gelo',  type: 'ice',     power: 90, accuracy: 100, pp: 10, category: 'special' },
    vento_gelado:{ name: 'Vento Gelado',   type: 'ice',     power: 55, accuracy: 95,  pp: 15, category: 'special' },
    nevasca:     { name: 'Nevasca',        type: 'ice',     power: 110,accuracy: 70,  pp: 5,  category: 'special' },
    // Psychic
    confusao:    { name: 'Confusão',       type: 'psychic', power: 50, accuracy: 100, pp: 25, category: 'special' },
    psiquico:    { name: 'Psíquico',       type: 'psychic', power: 90, accuracy: 100, pp: 10, category: 'special' },
    pulso_psi:   { name: 'Pulso Psi',      type: 'psychic', power: 70, accuracy: 100, pp: 20, category: 'special' },
    // Dark
    mordida:     { name: 'Mordida',        type: 'dark',    power: 60, accuracy: 100, pp: 25, category: 'physical' },
    pulso_sombrio:{ name: 'Pulso Sombrio', type: 'dark',    power: 80, accuracy: 100, pp: 15, category: 'special' },
    bote:        { name: 'Bote',           type: 'dark',    power: 70, accuracy: 100, pp: 20, category: 'physical' },
    // Poison
    picada_veneno:{ name: 'Picada Venenosa',type: 'poison', power: 40, accuracy: 100, pp: 35, category: 'physical' },
    bomba_lama:  { name: 'Bomba de Lama',  type: 'poison',  power: 65, accuracy: 100, pp: 10, category: 'special' },
    toxico:      { name: 'Tóxico',         type: 'poison',  power: 80, accuracy: 90,  pp: 10, category: 'special' },
};

// --- POKEMON SPECIES ---
const POKEDEX = {
    // STARTERS
    flamarion: {
        name: 'Flamarion', type: 'fire', sprite: '🦎',
        baseHp: 44, baseAtk: 52, baseDef: 43, baseSpd: 65,
        moves: { 1: ['arranhao','brasas'], 10: ['roda_fogo'], 18: ['lanca_chamas'], 28: ['explosao_fogo'] },
        evolution: { level: 16, into: 'flamarex' },
    },
    flamarex: {
        name: 'Flamarex', type: 'fire', sprite: '🐉',
        baseHp: 58, baseAtk: 64, baseDef: 58, baseSpd: 80,
        moves: { 1: ['arranhao','brasas','roda_fogo'], 20: ['lanca_chamas'], 30: ['explosao_fogo'] },
        evolution: null,
    },
    aqualion: {
        name: 'Aqualion', type: 'water', sprite: '🐢',
        baseHp: 50, baseAtk: 48, baseDef: 65, baseSpd: 43,
        moves: { 1: ['investida','pistola_agua'], 10: ['aqua_jet'], 18: ['surf'], 28: ['hidrobomba'] },
        evolution: { level: 16, into: 'aquarex' },
    },
    aquarex: {
        name: 'Aquarex', type: 'water', sprite: '🐊',
        baseHp: 64, baseAtk: 62, baseDef: 80, baseSpd: 58,
        moves: { 1: ['investida','pistola_agua','aqua_jet'], 20: ['surf'], 30: ['hidrobomba'] },
        evolution: null,
    },
    floralis: {
        name: 'Floralis', type: 'grass', sprite: '🌿',
        baseHp: 48, baseAtk: 49, baseDef: 49, baseSpd: 45,
        moves: { 1: ['investida','chicote_vinha'], 10: ['folha_navalha'], 18: ['folha_magica'], 28: ['raio_solar'] },
        evolution: { level: 16, into: 'floranix' },
    },
    floranix: {
        name: 'Floranix', type: 'grass', sprite: '🌳',
        baseHp: 62, baseAtk: 63, baseDef: 63, baseSpd: 60,
        moves: { 1: ['investida','chicote_vinha','folha_navalha'], 20: ['folha_magica'], 30: ['raio_solar'] },
        evolution: null,
    },
    // NORMAL
    ratuno: {
        name: 'Ratuno', type: 'normal', sprite: '🐭',
        baseHp: 30, baseAtk: 56, baseDef: 35, baseSpd: 72,
        moves: { 1: ['investida','arranhao'], 8: ['rapidez'], 16: ['pancada'] },
        evolution: null,
    },
    passario: {
        name: 'Passário', type: 'normal', sprite: '🐦',
        baseHp: 40, baseAtk: 45, baseDef: 40, baseSpd: 56,
        moves: { 1: ['investida'], 6: ['rapidez'], 14: ['pancada'] },
        evolution: null,
    },
    // FIRE
    vulpinho: {
        name: 'Vulpinho', type: 'fire', sprite: '🦊',
        baseHp: 38, baseAtk: 41, baseDef: 40, baseSpd: 65,
        moves: { 1: ['investida','brasas'], 12: ['roda_fogo'], 22: ['lanca_chamas'] },
        evolution: null,
    },
    magmole: {
        name: 'Magmole', type: 'fire', sprite: '🔥',
        baseHp: 50, baseAtk: 55, baseDef: 55, baseSpd: 35,
        moves: { 1: ['brasas','arremesso_pedra'], 14: ['lanca_chamas'], 24: ['explosao_fogo'] },
        evolution: null,
    },
    // WATER
    pinguelo: {
        name: 'Pinguelo', type: 'water', sprite: '🐧',
        baseHp: 45, baseAtk: 40, baseDef: 50, baseSpd: 45,
        moves: { 1: ['investida','pistola_agua'], 10: ['vento_gelado'], 18: ['surf'] },
        evolution: null,
    },
    maremoto: {
        name: 'Maremoto', type: 'water', sprite: '🐋',
        baseHp: 80, baseAtk: 70, baseDef: 65, baseSpd: 40,
        moves: { 1: ['pistola_agua','investida'], 15: ['surf'], 25: ['hidrobomba'] },
        evolution: null,
    },
    // GRASS
    cogumelo: {
        name: 'Cogumelo', type: 'grass', sprite: '🍄',
        baseHp: 45, baseAtk: 35, baseDef: 55, baseSpd: 30,
        moves: { 1: ['investida','chicote_vinha'], 10: ['picada_veneno'], 18: ['folha_magica'] },
        evolution: null,
    },
    cacturne: {
        name: 'Cacturne', type: 'grass', sprite: '🌵',
        baseHp: 55, baseAtk: 60, baseDef: 50, baseSpd: 42,
        moves: { 1: ['folha_navalha','picada_veneno'], 14: ['folha_magica'], 24: ['raio_solar'] },
        evolution: null,
    },
    // ELECTRIC
    sparkito: {
        name: 'Sparkito', type: 'electric', sprite: '⚡',
        baseHp: 35, baseAtk: 55, baseDef: 30, baseSpd: 90,
        moves: { 1: ['investida','choque'], 10: ['faisca'], 18: ['raio'], 28: ['trovao'] },
        evolution: null,
    },
    voltalion: {
        name: 'Voltalion', type: 'electric', sprite: '🦁',
        baseHp: 55, baseAtk: 65, baseDef: 50, baseSpd: 70,
        moves: { 1: ['investida','choque'], 12: ['faisca'], 20: ['raio'], 30: ['trovao'] },
        evolution: null,
    },
    // ROCK
    pedrinho: {
        name: 'Pedrinho', type: 'rock', sprite: '🪨',
        baseHp: 50, baseAtk: 60, baseDef: 80, baseSpd: 20,
        moves: { 1: ['investida','arremesso_pedra'], 12: ['tumulo_pedra'], 22: ['avalanche'] },
        evolution: null,
    },
    golemito: {
        name: 'Golemito', type: 'rock', sprite: '⛰️',
        baseHp: 70, baseAtk: 75, baseDef: 90, baseSpd: 25,
        moves: { 1: ['investida','arremesso_pedra','tumulo_pedra'], 20: ['avalanche'], 28: ['pancada'] },
        evolution: null,
    },
    // ICE
    gelinho: {
        name: 'Gelinho', type: 'ice', sprite: '❄️',
        baseHp: 40, baseAtk: 40, baseDef: 45, baseSpd: 50,
        moves: { 1: ['investida','vento_gelado'], 12: ['raio_gelo'], 24: ['nevasca'] },
        evolution: null,
    },
    frostbear: {
        name: 'Frostbear', type: 'ice', sprite: '🐻‍❄️',
        baseHp: 65, baseAtk: 60, baseDef: 65, baseSpd: 45,
        moves: { 1: ['investida','vento_gelado'], 14: ['raio_gelo'], 26: ['nevasca'] },
        evolution: null,
    },
    // PSYCHIC
    mentalis: {
        name: 'Mentalis', type: 'psychic', sprite: '🔮',
        baseHp: 40, baseAtk: 35, baseDef: 40, baseSpd: 80,
        moves: { 1: ['investida','confusao'], 12: ['pulso_psi'], 22: ['psiquico'] },
        evolution: null,
    },
    lunaris: {
        name: 'Lunaris', type: 'psychic', sprite: '🌙',
        baseHp: 55, baseAtk: 60, baseDef: 55, baseSpd: 70,
        moves: { 1: ['confusao','rapidez'], 14: ['pulso_psi'], 24: ['psiquico'] },
        evolution: null,
    },
    // DARK
    sombrix: {
        name: 'Sombrix', type: 'dark', sprite: '🐺',
        baseHp: 45, baseAtk: 60, baseDef: 40, baseSpd: 65,
        moves: { 1: ['investida','mordida'], 12: ['bote'], 20: ['pulso_sombrio'] },
        evolution: null,
    },
    corvux: {
        name: 'Corvux', type: 'dark', sprite: '🦇',
        baseHp: 50, baseAtk: 55, baseDef: 45, baseSpd: 70,
        moves: { 1: ['mordida','bote'], 14: ['pulso_sombrio'], 22: ['rapidez'] },
        evolution: null,
    },
    // POISON
    serpox: {
        name: 'Serpox', type: 'poison', sprite: '🐍',
        baseHp: 45, baseAtk: 50, baseDef: 40, baseSpd: 55,
        moves: { 1: ['investida','picada_veneno'], 10: ['mordida'], 16: ['bomba_lama'], 24: ['toxico'] },
        evolution: null,
    },
    toxigel: {
        name: 'Toxigel', type: 'poison', sprite: '🟣',
        baseHp: 55, baseAtk: 45, baseDef: 50, baseSpd: 48,
        moves: { 1: ['picada_veneno','bomba_lama'], 14: ['confusao'], 22: ['toxico'] },
        evolution: null,
    },
};

// --- ITEMS ---
const ITEMS = {
    pokebola:    { name: 'Pokébola',    desc: 'Captura Pokemon selvagens.',  type: 'catch', catchRate: 1.0, price: 200 },
    superbola:   { name: 'Super Bola',   desc: 'Melhor taxa de captura.',     type: 'catch', catchRate: 1.5, price: 600 },
    pocao:       { name: 'Poção',        desc: 'Restaura 20 HP.',            type: 'heal',  healAmount: 20, price: 100 },
    super_pocao: { name: 'Super Poção',  desc: 'Restaura 50 HP.',            type: 'heal',  healAmount: 50, price: 300 },
    hiper_pocao: { name: 'Hiper Poção',  desc: 'Restaura 120 HP.',           type: 'heal',  healAmount: 120,price: 600 },
    reviver:     { name: 'Reviver',      desc: 'Revive com metade do HP.',   type: 'revive', price: 800 },
};

// --- SHOP DATA ---
const SHOPS = {
    loja_verdejante: {
        name: 'Loja de Cidade Verdejante',
        items: ['pokebola', 'pocao'],
    },
    loja_rochosa: {
        name: 'Loja de Vila Rochosa',
        items: ['pokebola', 'superbola', 'pocao', 'super_pocao'],
    },
    loja_eletrica: {
        name: 'Loja de Cidade Elétrica',
        items: ['pokebola', 'superbola', 'pocao', 'super_pocao', 'hiper_pocao', 'reviver'],
    },
    loja_glacial: {
        name: 'Loja de Porto Glacial',
        items: ['superbola', 'super_pocao', 'hiper_pocao', 'reviver'],
    },
};

// --- HELPER: Create a Pokemon instance ---
function createPokemon(speciesId, level) {
    const species = POKEDEX[speciesId];
    if (!species) return null;

    const pokemon = {
        speciesId: speciesId,
        name: species.name,
        type: species.type,
        sprite: species.sprite,
        level: level,
        exp: 0,
        expToNext: level * level * 5,
        maxHp:  Math.floor((species.baseHp * 2 * level / 100) + level + 10),
        atk:    Math.floor((species.baseAtk * 2 * level / 100) + 5),
        def:    Math.floor((species.baseDef * 2 * level / 100) + 5),
        spd:    Math.floor((species.baseSpd * 2 * level / 100) + 5),
        moves: [],
        currentHp: 0,
    };

    const moveLevels = Object.keys(species.moves).map(Number).sort((a,b) => a - b);
    const learnedMoves = [];
    for (const lvl of moveLevels) {
        if (lvl <= level) {
            for (const moveId of species.moves[lvl]) {
                learnedMoves.push(moveId);
            }
        }
    }
    pokemon.moves = learnedMoves.slice(-4);
    pokemon.currentHp = pokemon.maxHp;
    return pokemon;
}

function recalcStats(pokemon) {
    const species = POKEDEX[pokemon.speciesId];
    const level = pokemon.level;
    const oldMaxHp = pokemon.maxHp;
    pokemon.maxHp = Math.floor((species.baseHp * 2 * level / 100) + level + 10);
    pokemon.atk   = Math.floor((species.baseAtk * 2 * level / 100) + 5);
    pokemon.def   = Math.floor((species.baseDef * 2 * level / 100) + 5);
    pokemon.spd   = Math.floor((species.baseSpd * 2 * level / 100) + 5);
    pokemon.currentHp += (pokemon.maxHp - oldMaxHp);
    if (pokemon.currentHp > pokemon.maxHp) pokemon.currentHp = pokemon.maxHp;
    pokemon.expToNext = level * level * 5;
}

// --- WORLD DATA ---
// Tile types: 0=grass, 1=path, 2=water, 3=tree, 4=building, 5=gym, 6=pokecenter, 7=tall_grass, 8=sign, 9=npc, 10=exit, 11=shop
const TILE_COLORS = {
    0: '#4a8c3f',  // grass
    1: '#c9a96e',  // path
    2: '#3b82c4',  // water
    3: '#2d6a2e',  // tree
    4: '#8b6f47',  // building
    5: '#c0392b',  // gym
    6: '#e74c3c',  // pokecenter
    7: '#5ca04e',  // tall grass
    8: '#a0a0a0',  // sign
    9: '#f0c040',  // npc
    10: '#ddd',    // exit arrow
    11: '#2980b9', // shop
};

const TILE_SOLID = [2, 3, 4];
// NOTE: tiles 5 (gym), 6 (pokecenter), 11 (shop) are NOT solid - handled by interaction

const LOCATIONS = {
    // --- CIDADE VERDEJANTE (starter city) ---
    cidade_verdejante: {
        name: 'Cidade Verdejante',
        width: 20, height: 15,
        playerStart: { x: 10, y: 12 },
        wildPokemon: null,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,3,
            3,0,4,4,0,0,1,0,1,0,0,11,11,0,0,6,6,0,0,3,
            3,0,4,4,0,0,1,0,1,0,0,11,11,0,0,6,6,0,0,3,
            3,0,0,9,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,0,1,1,1,0,1,1,1,1,1,1,1,1,0,0,0,3,
            3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,3,
            3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,3,
            3,0,0,0,1,0,0,0,8,0,0,0,0,0,0,1,0,0,0,3,
            3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,3,
            3,0,0,0,1,1,1,1,1,1,0,0,0,0,0,1,0,0,0,3,
            3,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,3,
            3,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,10,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 18, y: 13, to: 'rota_1', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 3, y: 4, name: 'Vizinho', dialog: 'Bem-vindo a Cidade Verdejante! Siga pela rota ao leste.' },
        ],
        signs: [
            { x: 8, y: 8, text: 'Cidade Verdejante - Onde tudo começa!' },
        ],
        pokecenter: { x: 15, y: 2, xEnd: 16, yEnd: 3 },
        shop: { x: 11, y: 2, xEnd: 12, yEnd: 3, shopId: 'loja_verdejante' },
    },

    // --- ROTA 1 ---
    rota_1: {
        name: 'Rota 1',
        width: 25, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: [
            { id: 'ratuno', minLv: 3, maxLv: 6, weight: 30 },
            { id: 'passario', minLv: 3, maxLv: 6, weight: 25 },
            { id: 'cogumelo', minLv: 4, maxLv: 6, weight: 15 },
            { id: 'serpox', minLv: 3, maxLv: 5, weight: 15 },
            { id: 'sparkito', minLv: 4, maxLv: 6, weight: 15 },
        ],
        wildRate: 15,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,0,7,7,0,0,0,3,3,7,7,7,0,0,0,3,3,0,7,7,7,0,0,0,3,
            3,0,7,7,0,0,0,0,0,7,7,7,0,0,0,0,0,0,7,7,7,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,0,1,1,1,1,1,0,0,0,0,3,3,0,0,0,0,0,0,0,0,0,3,
            3,7,7,0,1,0,0,0,1,0,0,0,0,3,3,0,1,1,1,1,1,0,7,7,3,
            3,7,7,0,1,0,0,0,1,0,0,9,0,0,0,0,1,0,0,0,1,0,7,7,3,
            10,0,0,1,1,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,1,1,0,0,10,
            3,7,7,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,7,7,3,
            3,7,7,0,1,0,0,0,1,0,0,0,0,3,3,0,1,1,1,1,1,0,7,7,3,
            3,0,0,0,1,1,1,1,1,0,0,0,0,3,3,0,0,0,0,0,0,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,7,7,0,0,0,0,0,7,7,7,0,0,0,0,0,0,7,7,7,0,0,0,3,
            3,0,7,7,0,0,0,3,3,7,7,7,0,0,0,3,3,0,7,7,7,0,0,0,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'cidade_verdejante', entrance: { x: 17, y: 13 } },
            { x: 24, y: 7, to: 'rota_1b', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 11, y: 6, name: 'Treinador Tiago', dialog: 'Cuidado com a grama alta!', trainer: true,
              team: [ createPokemon('ratuno', 5), createPokemon('passario', 5) ] },
        ],
        signs: [],
    },

    // --- ROTA 1B (new intermediate route) ---
    rota_1b: {
        name: 'Rota 1B - Floresta',
        width: 25, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: [
            { id: 'cogumelo', minLv: 5, maxLv: 8, weight: 25 },
            { id: 'serpox', minLv: 5, maxLv: 8, weight: 20 },
            { id: 'vulpinho', minLv: 6, maxLv: 9, weight: 15 },
            { id: 'ratuno', minLv: 5, maxLv: 8, weight: 20 },
            { id: 'sombrix', minLv: 6, maxLv: 8, weight: 20 },
        ],
        wildRate: 18,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,0,0,7,7,7,3,3,0,0,7,7,7,0,0,3,3,7,7,0,0,0,0,0,3,
            3,0,0,7,7,7,0,0,0,0,7,7,7,0,0,0,0,7,7,0,0,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,7,7,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,7,3,
            3,7,7,0,1,0,1,0,0,3,3,0,9,0,3,3,0,0,0,1,0,1,0,7,3,
            3,0,0,0,1,0,1,1,1,0,0,0,0,0,0,0,1,1,1,1,0,1,0,0,3,
            10,0,0,1,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1,1,0,10,
            3,0,0,0,1,0,1,1,1,0,0,0,0,0,0,0,1,1,1,1,0,1,0,0,3,
            3,7,7,0,1,0,1,0,0,3,3,0,9,0,3,3,0,0,0,1,0,1,0,7,3,
            3,7,7,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,7,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,7,7,7,0,0,0,0,7,7,7,0,0,0,0,7,7,0,0,0,0,0,3,
            3,0,0,7,7,7,3,3,0,0,7,7,7,0,0,3,3,7,7,0,0,0,0,0,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'rota_1', entrance: { x: 23, y: 7 } },
            { x: 24, y: 7, to: 'vila_rochosa', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 12, y: 5, name: 'Treinadora Mel', dialog: 'A floresta está cheia de Pokemon venenosos!', trainer: true,
              team: [ createPokemon('serpox', 7), createPokemon('cogumelo', 8) ] },
            { x: 12, y: 9, name: 'Bug Catcher Leo', dialog: 'Eu treino aqui todo dia!', trainer: true,
              team: [ createPokemon('ratuno', 7), createPokemon('vulpinho', 7), createPokemon('passario', 8) ] },
        ],
        signs: [],
    },

    // --- VILA ROCHOSA ---
    vila_rochosa: {
        name: 'Vila Rochosa',
        width: 20, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: null,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,5,5,0,0,0,1,0,0,0,6,6,0,0,11,11,0,0,3,
            3,0,5,5,0,0,0,1,0,0,0,6,6,0,0,11,11,0,0,3,
            3,0,0,9,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,3,
            3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,3,
            10,0,0,1,1,0,0,0,8,0,0,0,0,0,0,1,1,0,0,10,
            3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,3,
            3,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'rota_1b', entrance: { x: 23, y: 7 } },
            { x: 19, y: 7, to: 'rota_2', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 3, y: 4, name: 'Guia', dialog: 'O Ginásio de Vila Rochosa é especializado em tipo Pedra! Use Água ou Planta contra eles.' },
        ],
        signs: [
            { x: 8, y: 7, text: 'Vila Rochosa - Forte como a montanha!' },
        ],
        pokecenter: { x: 11, y: 2, xEnd: 12, yEnd: 3 },
        shop: { x: 15, y: 2, xEnd: 16, yEnd: 3, shopId: 'loja_rochosa' },
        gym: {
            x: 2, y: 2, xEnd: 3, yEnd: 3,
            name: 'Ginásio de Vila Rochosa',
            badge: 'Insígnia da Rocha',
            leader: {
                name: 'Líder Petra',
                sprite: '👩',
                dialog_before: 'Sou Petra, líder deste ginásio! Meus Pokemon de pedra são inabaláveis!',
                dialog_after: 'Você me venceu... Tome a Insígnia da Rocha!',
                team: [ createPokemon('pedrinho', 12), createPokemon('golemito', 14) ],
            },
            trainers: [
                {
                    name: 'Alpinista Rui',
                    dialog: 'Pedras são indestrutíveis!',
                    team: [ createPokemon('pedrinho', 10) ],
                },
            ],
        },
    },

    // --- ROTA 2 ---
    rota_2: {
        name: 'Rota 2',
        width: 25, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: [
            { id: 'vulpinho', minLv: 10, maxLv: 13, weight: 20 },
            { id: 'pinguelo', minLv: 10, maxLv: 13, weight: 20 },
            { id: 'sombrix', minLv: 10, maxLv: 13, weight: 15 },
            { id: 'gelinho', minLv: 10, maxLv: 12, weight: 15 },
            { id: 'mentalis', minLv: 11, maxLv: 13, weight: 15 },
            { id: 'toxigel', minLv: 10, maxLv: 12, weight: 15 },
        ],
        wildRate: 15,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,0,0,7,7,0,0,0,3,2,2,2,2,2,2,3,0,0,0,7,7,0,0,0,3,
            3,0,0,7,7,0,0,0,0,2,2,2,2,2,2,0,0,0,0,7,7,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,3,
            3,7,7,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,9,0,0,7,7,3,
            3,7,7,0,0,1,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,0,7,7,3,
            3,0,0,0,0,1,0,0,0,0,0,0,1,1,1,1,1,0,0,0,1,0,0,0,3,
            10,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,10,
            3,0,0,0,0,1,0,0,0,0,0,0,1,1,1,1,1,0,0,0,1,0,0,0,3,
            3,7,7,0,0,1,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,0,7,7,3,
            3,7,7,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,7,7,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,7,7,0,0,0,0,2,2,2,2,2,2,0,0,0,0,7,7,0,0,0,3,
            3,0,0,7,7,0,0,0,3,2,2,2,2,2,2,3,0,0,0,7,7,0,0,0,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'vila_rochosa', entrance: { x: 18, y: 7 } },
            { x: 24, y: 7, to: 'rota_2b', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 19, y: 4, name: 'Treinadora Luna', dialog: 'Meus Pokemon sombrios vão te surpreender!', trainer: true,
              team: [ createPokemon('sombrix', 13), createPokemon('corvux', 14) ] },
        ],
        signs: [],
    },

    // --- ROTA 2B (new intermediate route) ---
    rota_2b: {
        name: 'Rota 2B - Caverna',
        width: 25, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: [
            { id: 'pedrinho', minLv: 12, maxLv: 15, weight: 20 },
            { id: 'corvux', minLv: 12, maxLv: 15, weight: 20 },
            { id: 'toxigel', minLv: 12, maxLv: 15, weight: 15 },
            { id: 'sparkito', minLv: 13, maxLv: 16, weight: 15 },
            { id: 'mentalis', minLv: 13, maxLv: 15, weight: 15 },
            { id: 'voltalion', minLv: 13, maxLv: 16, weight: 15 },
        ],
        wildRate: 20,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,0,0,0,0,3,3,0,0,7,7,7,3,3,7,7,7,0,0,3,3,0,0,0,3,
            3,0,0,0,0,0,0,0,0,7,7,7,0,0,7,7,7,0,0,0,0,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,1,1,1,0,0,3,3,0,0,9,0,0,3,3,0,0,1,1,1,0,0,3,
            3,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,3,
            3,0,0,1,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,0,1,0,0,3,
            10,0,0,1,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,1,1,0,10,
            3,0,0,1,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,0,1,0,0,3,
            3,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,3,
            3,0,0,1,1,1,0,0,3,3,0,0,9,0,0,3,3,0,0,1,1,1,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,0,0,0,0,0,0,7,7,7,0,0,7,7,7,0,0,0,0,0,0,0,3,
            3,0,0,0,0,3,3,0,0,7,7,7,3,3,7,7,7,0,0,3,3,0,0,0,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'rota_2', entrance: { x: 23, y: 7 } },
            { x: 24, y: 7, to: 'cidade_eletrica', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 12, y: 4, name: 'Montanhista Rui', dialog: 'A caverna é perigosa! Meus Pokemon são resistentes.', trainer: true,
              team: [ createPokemon('pedrinho', 14), createPokemon('golemito', 15) ] },
            { x: 12, y: 10, name: 'Treinador Eletro', dialog: 'A eletricidade me guia na escuridão!', trainer: true,
              team: [ createPokemon('sparkito', 14), createPokemon('voltalion', 15) ] },
        ],
        signs: [],
    },

    // --- CIDADE ELÉTRICA ---
    cidade_eletrica: {
        name: 'Cidade Elétrica',
        width: 20, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: null,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,11,11,0,0,6,6,0,0,0,4,4,0,0,5,5,0,0,3,
            3,0,11,11,0,0,6,6,0,0,0,4,4,0,0,5,5,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,9,0,0,0,0,0,0,3,
            3,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            10,0,0,0,0,0,0,0,8,0,0,0,0,0,0,0,0,0,0,10,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,4,4,0,0,0,0,0,0,0,0,0,4,4,0,0,0,0,3,
            3,0,4,4,0,0,0,9,0,0,0,0,0,4,4,0,0,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'rota_2b', entrance: { x: 23, y: 7 } },
            { x: 19, y: 7, to: 'rota_3', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 12, y: 4, name: 'Cientista', dialog: 'O líder Volt usa Pokemon elétricos. Use Pedra ou Planta contra eles!' },
            { x: 7, y: 12, name: 'Menino', dialog: 'Cuidado com o Trovão do Volt!' },
        ],
        signs: [
            { x: 8, y: 7, text: 'Cidade Elétrica - Energia que pulsa!' },
        ],
        pokecenter: { x: 6, y: 2, xEnd: 7, yEnd: 3 },
        shop: { x: 2, y: 2, xEnd: 3, yEnd: 3, shopId: 'loja_eletrica' },
        gym: {
            x: 15, y: 2, xEnd: 16, yEnd: 3,
            name: 'Ginásio de Cidade Elétrica',
            badge: 'Insígnia do Trovão',
            leader: {
                name: 'Líder Volt',
                sprite: '⚡',
                dialog_before: 'Sou Volt! Meus Pokemon são rápidos como um relâmpago!',
                dialog_after: 'Impressionante velocidade! Aqui está a Insígnia do Trovão!',
                team: [ createPokemon('sparkito', 20), createPokemon('voltalion', 22) ],
            },
            trainers: [
                {
                    name: 'Eletricista Edu',
                    dialog: 'A corrente vai te pegar!',
                    team: [ createPokemon('sparkito', 17), createPokemon('sparkito', 18) ],
                },
            ],
        },
    },

    // --- ROTA 3 ---
    rota_3: {
        name: 'Rota 3',
        width: 25, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: [
            { id: 'corvux', minLv: 17, maxLv: 20, weight: 15 },
            { id: 'magmole', minLv: 17, maxLv: 20, weight: 15 },
            { id: 'maremoto', minLv: 17, maxLv: 20, weight: 10 },
            { id: 'lunaris', minLv: 18, maxLv: 21, weight: 15 },
            { id: 'cacturne', minLv: 17, maxLv: 20, weight: 15 },
            { id: 'frostbear', minLv: 18, maxLv: 21, weight: 10 },
            { id: 'golemito', minLv: 17, maxLv: 20, weight: 10 },
        ],
        wildRate: 18,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,0,7,7,7,0,0,3,3,0,0,7,7,7,0,0,3,3,0,0,7,7,7,0,3,
            3,0,7,7,7,0,0,0,0,0,0,7,7,7,0,0,0,0,0,0,7,7,7,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,7,7,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,0,7,7,3,
            3,7,7,0,1,0,0,1,0,0,9,0,0,0,0,0,0,0,1,0,1,0,7,7,3,
            3,0,0,0,1,0,0,1,1,1,1,1,1,1,0,9,0,0,1,0,1,0,0,0,3,
            10,0,0,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,1,1,0,0,10,
            3,0,0,0,1,0,0,1,1,1,1,1,1,1,0,0,0,0,1,0,1,0,0,0,3,
            3,7,7,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,1,0,7,7,3,
            3,7,7,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,0,7,7,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,7,7,7,0,0,0,0,0,0,7,7,7,0,0,0,0,0,0,7,7,7,0,3,
            3,0,7,7,7,0,0,3,3,0,0,7,7,7,0,0,3,3,0,0,7,7,7,0,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'cidade_eletrica', entrance: { x: 18, y: 7 } },
            { x: 24, y: 7, to: 'rota_3b', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 10, y: 5, name: 'Treinador Max', dialog: 'Treino aqui todos os dias!', trainer: true,
              team: [ createPokemon('magmole', 19), createPokemon('lunaris', 20), createPokemon('cacturne', 19) ] },
            { x: 15, y: 6, name: 'Treinadora Iris', dialog: 'Meus Pokemon psíquicos preveem seus movimentos!', trainer: true,
              team: [ createPokemon('mentalis', 20), createPokemon('lunaris', 21) ] },
        ],
        signs: [],
    },

    // --- ROTA 3B (new intermediate route) ---
    rota_3b: {
        name: 'Rota 3B - Costa Gelada',
        width: 25, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: [
            { id: 'gelinho', minLv: 20, maxLv: 23, weight: 20 },
            { id: 'frostbear', minLv: 20, maxLv: 24, weight: 15 },
            { id: 'pinguelo', minLv: 20, maxLv: 23, weight: 20 },
            { id: 'maremoto', minLv: 20, maxLv: 23, weight: 15 },
            { id: 'corvux', minLv: 20, maxLv: 23, weight: 15 },
            { id: 'golemito', minLv: 20, maxLv: 23, weight: 15 },
        ],
        wildRate: 18,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,2,2,0,0,0,0,2,2,2,0,0,0,0,2,2,2,0,0,0,0,2,2,2,3,
            3,2,0,0,0,0,0,0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,2,2,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,0,0,1,1,1,0,0,0,0,0,0,9,0,0,0,0,0,0,1,1,1,0,0,3,
            3,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,3,
            3,0,0,1,0,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,0,1,0,0,3,
            10,0,0,1,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,1,1,0,10,
            3,0,0,1,0,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,0,1,0,0,3,
            3,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,3,
            3,0,0,1,1,1,0,0,0,0,0,0,9,0,0,0,0,0,0,1,1,1,0,0,3,
            3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,
            3,2,0,0,0,0,0,0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,2,2,3,
            3,2,2,0,0,0,0,2,2,2,0,0,0,0,2,2,2,0,0,0,0,2,2,2,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'rota_3', entrance: { x: 23, y: 7 } },
            { x: 24, y: 7, to: 'porto_glacial', entrance: { x: 1, y: 7 } },
        ],
        npcs: [
            { x: 12, y: 4, name: 'Pescador Gelo', dialog: 'As águas geladas criam Pokemon poderosos!', trainer: true,
              team: [ createPokemon('pinguelo', 22), createPokemon('maremoto', 22), createPokemon('gelinho', 23) ] },
            { x: 12, y: 10, name: 'Alpinista Neve', dialog: 'O frio não me afeta!', trainer: true,
              team: [ createPokemon('frostbear', 23), createPokemon('golemito', 22) ] },
        ],
        signs: [],
    },

    // --- PORTO GLACIAL ---
    porto_glacial: {
        name: 'Porto Glacial',
        width: 20, height: 15,
        playerStart: { x: 1, y: 7 },
        wildPokemon: null,
        tiles: [
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
            3,2,2,2,2,0,0,0,0,0,0,0,0,0,2,2,2,2,2,3,
            3,2,2,2,0,0,11,11,0,0,0,5,5,0,0,2,2,2,2,3,
            3,2,2,0,0,0,11,11,0,0,0,5,5,0,0,0,2,2,2,3,
            3,2,0,0,0,0,0,9,0,0,0,0,9,0,0,0,0,2,2,3,
            3,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,2,3,
            3,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,3,
            10,0,0,1,0,0,0,0,8,0,0,0,0,6,6,1,0,0,0,3,
            3,0,0,1,0,0,0,0,0,0,0,0,0,6,6,1,0,0,0,3,
            3,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,2,3,
            3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,3,
            3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,3,
            3,2,2,2,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,3,
            3,2,2,2,2,0,0,0,0,0,0,0,0,0,2,2,2,2,2,3,
            3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,
        ],
        exits: [
            { x: 0, y: 7, to: 'rota_3b', entrance: { x: 23, y: 7 } },
        ],
        npcs: [
            { x: 7, y: 4, name: 'Pescador', dialog: 'A líder Cristal é a mais forte da região! Use Fogo contra o Gelo!' },
            { x: 12, y: 4, name: 'Marinheiro', dialog: 'Quem vence todos os 3 ginásios se torna o Campeão!' },
        ],
        signs: [
            { x: 8, y: 7, text: 'Porto Glacial - Onde o mar encontra o gelo!' },
        ],
        pokecenter: { x: 13, y: 7, xEnd: 14, yEnd: 8 },
        shop: { x: 6, y: 2, xEnd: 7, yEnd: 3, shopId: 'loja_glacial' },
        gym: {
            x: 11, y: 2, xEnd: 12, yEnd: 3,
            name: 'Ginásio de Porto Glacial',
            badge: 'Insígnia do Gelo',
            leader: {
                name: 'Líder Cristal',
                sprite: '❄️',
                dialog_before: 'Sou Cristal, a mais forte de Kantara! Prepare-se para o frio!',
                dialog_after: 'Incrível... Você é o novo Campeão de Kantara! Tome a Insígnia do Gelo!',
                team: [ createPokemon('gelinho', 26), createPokemon('frostbear', 28), createPokemon('pinguelo', 27) ],
            },
            trainers: [
                {
                    name: 'Patinadora Neve',
                    dialog: 'O gelo é lindo e perigoso!',
                    team: [ createPokemon('gelinho', 23), createPokemon('pinguelo', 24) ],
                },
                {
                    name: 'Esquiador Floco',
                    dialog: 'Meus Pokemon vão te congelar!',
                    team: [ createPokemon('frostbear', 25) ],
                },
            ],
        },
    },
};

const GYM_ORDER = ['vila_rochosa', 'cidade_eletrica', 'porto_glacial'];
