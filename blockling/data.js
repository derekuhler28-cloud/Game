// Blockling Isles: game data (all creatures and regions are original)
'use strict';
var TYPES = {
  fire:  {name:'Fire',  col:'#ff6a3d'}, water:{name:'Water', col:'#3d9bff'},
  grass: {name:'Grass', col:'#4cc95a'}, spark:{name:'Spark', col:'#ffd23d'},
  rock:  {name:'Rock',  col:'#a8865a'}, ice:  {name:'Ice',   col:'#8fe3ff'},
  ghost: {name:'Ghost', col:'#8a6ad8'}, mind: {name:'Mind',  col:'#ff6ac1'},
  brawl: {name:'Brawl', col:'#d8543d'}, wind: {name:'Wind',  col:'#9fe0c8'}
};
// attacker type -> list of types it is strong against
var STRONG = {
  fire:['grass','ice'], water:['fire','rock'], grass:['water','rock'], spark:['water','wind'],
  rock:['fire','wind','ice'], ice:['grass','wind'], ghost:['mind','ghost'], mind:['brawl'],
  brawl:['rock','ice'], wind:['grass','brawl']
};
function typeMult(a, d) {
  if (STRONG[a].indexOf(d) >= 0) return 1.5;
  if (STRONG[d].indexOf(a) >= 0) return 0.67;
  return 1;
}
var MOVES = {
  fire:  {name:'Flame Burst', cd:7,  desc:'Explodes around the target'},
  water: {name:'Tidal Wave',  cd:7,  desc:'Hits every enemy in front'},
  grass: {name:'Leaf Heal',   cd:9,  desc:'Heals the whole team'},
  spark: {name:'Chain Zap',   cd:7,  desc:'Zaps 3 enemies and stuns'},
  rock:  {name:'Boulder Slam',cd:7,  desc:'One huge hit'},
  ice:   {name:'Frost Ring',  cd:8,  desc:'Hits and slows nearby foes'},
  ghost: {name:'Hex Drain',   cd:7,  desc:'Steals HP from a foe'},
  mind:  {name:'Psi Shield',  cd:10, desc:'Shields the whole team'},
  brawl: {name:'Rush Combo',  cd:6,  desc:'Three fast punches'},
  wind:  {name:'Cyclone',     cd:8,  desc:'Spins and hits all around'}
};
var INGREDIENTS = [
  {id:'red',    name:'Ember Berry',    col:'#ff4f4f', types:['fire','brawl'], val:1},
  {id:'blue',   name:'Tide Bulb',      col:'#4f8dff', types:['water','ice'],  val:1},
  {id:'green',  name:'Leafsprout',     col:'#4fd36a', types:['grass','wind'], val:1},
  {id:'yellow', name:'Glimmer Honey',  col:'#ffcf3d', types:['spark','mind'], val:1},
  {id:'gray',   name:'Stone Mushroom', col:'#9a8f86', types:['rock','ghost'], val:1},
  {id:'gem',    name:'Rainbow Gem',    col:'#e070ff', types:[],              val:3}
];
// shape, body color, accent color, features, role, names
var LINES = [];
var REGIONS = [];
function region(name, biome, rec, legend, lines) {
  var r = {name:name, biome:biome, rec:rec, lines:[], legend:-1, idx:REGIONS.length};
  lines.forEach(function (l) {
    var base = SPECIES.length;
    for (var s = 0; s < 3; s++) {
      SPECIES.push({id:SPECIES.length, name:l[6][s], type:l[0], shape:l[1], col:l[2], col2:l[3],
        feats:l[4].slice(0, 1 + s + (s === 2 ? 1 : 0)), role:l[5], stage:s + 1, line:base, region:r.idx,
        evo: s < 2 ? SPECIES.length + 1 : -1, burst: s === 2});
    }
    r.lines.push(base);
  });
  r.legend = SPECIES.length;
  SPECIES.push({id:SPECIES.length, name:legend[0], type:legend[1], shape:legend[2], col:legend[3], col2:legend[4],
    feats:legend[5], role:legend[6], stage:4, line:SPECIES.length, region:r.idx, evo:-1, burst:true, legendary:true});
  REGIONS.push(r);
}
var SPECIES = [];
region('Sprout Meadow', 'meadow', 3, ['Gaiacube','grass','quad','#5fbf4a','#ffd9f0',['leaf','horn','tail','crown'],'melee'], [
  ['grass','quad','#7bd66a','#f7a8c8',['leaf','ears','tail'],'melee',['Sproutle','Bloomhorn','Verdatusk']],
  ['fire','quad','#ff8a4c','#ffe14d',['flame','ears','tail'],'melee',['Cindpup','Blazehound','Infernox']],
  ['water','blob','#5ab0ff','#d8f1ff',['fin','antenna','spikes'],'ranged',['Drippet','Puddlop','Tsunamaw']]
]);
region('Ember Coast', 'coast', 12, ['Magmaron','fire','biped','#d8402a','#ffb33d',['horn','flame','spikes','crown'],'melee'], [
  ['fire','bird','#ff7a3d','#ffd84d',['flame','wings','tail'],'ranged',['Sparrash','Flarewing','Pyrocondor']],
  ['water','blob','#3dc0c8','#f2e6c2',['shell','antenna','spikes'],'melee',['Shellby','Clampion','Tidecrush']],
  ['rock','quad','#a8865a','#7a6a5a',['spikes','horn','tail'],'melee',['Pebblit','Bouldox','Cragmaul']]
]);
region('Frostpeak', 'snow', 22, ['Aurorix','ice','bird','#bff4ff','#8a6ad8',['wings','crown','tail','antenna'],'ranged'], [
  ['ice','quad','#c8f0ff','#6ab8ff',['ears','tail','spikes'],'ranged',['Snowpip','Frostail','Glaciarch']],
  ['brawl','biped','#e8a070','#d8402a',['ears','horn','spikes'],'melee',['Punchub','Knuckler','Titanfist']],
  ['wind','bird','#e8f4ff','#7ac8a8',['wings','tail','antenna'],'ranged',['Breezle','Gustowl','Galehawk']]
]);
region('Thunder Plateau', 'plateau', 32, ['Fulgurex','spark','quad','#ffe04d','#3d3d6a',['horn','spikes','tail','crown'],'ranged'], [
  ['spark','quad','#ffd84d','#3d3d3d',['ears','tail','spikes'],'melee',['Zapkit','Voltlynx','Thundrake']],
  ['spark','bird','#fff08a','#4d8dff',['antenna','wings','tail'],'ranged',['Buzzbit','Arcwing','Stormroc']],
  ['rock','biped','#8a8a96','#ffb84d',['horn','spikes','shell'],'melee',['Gritling','Stonard','Monolord']]
]);
region('Mistwood', 'forest', 42, ['Umbravale','ghost','blob','#5a3d8a','#7dffd8',['antenna','crown','spikes','wings'],'ranged'], [
  ['ghost','blob','#a88ae8','#ffffff',['antenna','wings','tail'],'ranged',['Wisplet','Phantoad','Spectrolith']],
  ['grass','biped','#4a8a4a','#8a5a3a',['leaf','horn','spikes'],'melee',['Mosskin','Barkbeard','Elderoot']],
  ['mind','quad','#e8a8ff','#ffffff',['ears','tail','antenna'],'ranged',['Dozzle','Lucidoe','Oraclynx']]
]);
region('Coral Reef', 'reef', 52, ['Abyssor','water','blob','#2a4ab8','#7dffe8',['fin','spikes','crown','antenna'],'melee'], [
  ['water','quad','#4dc8ff','#ffffff',['ears','fin','tail'],'melee',['Splashkit','Wavecat','Riptigris']],
  ['water','bird','#ffffff','#3d9bff',['wings','tail','fin'],'ranged',['Gullup','Spraywing','Monsoonix']],
  ['mind','blob','#ffb8e0','#fff0f8',['shell','antenna','spikes'],'ranged',['Orblet','Psiglobe','Cerebrum']]
]);
region('Skyspire', 'sky', 62, ['Zephyrion','wind','bird','#c8fff0','#ffd84d',['wings','crown','tail','antenna'],'ranged'], [
  ['wind','quad','#ffffff','#a8e8ff',['ears','tail','wings'],'melee',['Fluffin','Cloudram','Cyclonox']],
  ['brawl','quad','#a8683d','#ffd8a8',['ears','tail','spikes'],'melee',['Chompaw','Brawlbear','Ursamight']],
  ['spark','biped','#ffe86a','#4a4a6a',['antenna','spikes','horn'],'ranged',['Ampkid','Dynamo','Teslarch']]
]);
region('Dune Ruins', 'desert', 72, ['Sphinxar','rock','quad','#e8c070','#3d6ad8',['ears','crown','tail','wings'],'melee'], [
  ['rock','blob','#e8c88a','#a8865a',['spikes','antenna','shell'],'melee',['Dustbun','Sandlump','Duneking']],
  ['ghost','biped','#f0e8d8','#8a6ad8',['antenna','horn','crown'],'ranged',['Wrapling','Mummox','Pharaohst']],
  ['fire','quad','#ffb84d','#ff5a3d',['horn','flame','tail'],'melee',['Sunscar','Solhorn','Helioram']]
]);
region('Starfall Crater', 'crater', 82, ['Celestara','mind','biped','#3d2a6a','#ffe86a',['wings','crown','antenna','tail'],'ranged'], [
  ['mind','bird','#6a5ad8','#ffe86a',['antenna','wings','tail'],'ranged',['Cometit','Nebuloon','Astrafal']],
  ['ice','blob','#d8f4ff','#b88aff',['spikes','antenna','shell'],'ranged',['Frostbit','Crystump','Prismoth']],
  ['brawl','biped','#4a4a8a','#ff6a3d',['horn','spikes','ears'],'melee',['Metekid','Cosmauler','Galaxtus']]
]);
// base stats
SPECIES.forEach(function (s) {
  var mult = [0, 1, 1.35, 1.75, 2.15][s.stage];
  var b = {quad:[1,1,1,1], biped:[1,1.15,0.95,0.9], bird:[0.85,1.05,0.85,1.25], blob:[1.25,0.9,1.15,0.8]}[s.shape];
  var roleHp = s.role === 'melee' ? 1.12 : 0.92;
  s.base = {hp:b[0] * mult * roleHp, atk:b[1] * mult, def:b[2] * mult * (s.role === 'melee' ? 1.1 : 0.95), spd:b[3]};
});
var BIOMES = {
  meadow: {ground:'#7ed36a', ground2:'#6bc25a', water:'#4fb8ff', sky:'#bfe8ff', deco:['tree','flower','bush','rock']},
  coast:  {ground:'#f0d890', ground2:'#e4c878', water:'#3da8e8', sky:'#ffd8b8', deco:['palm','rock','shell','bush']},
  snow:   {ground:'#f4fbff', ground2:'#dceef8', water:'#7ab8e8', sky:'#d8ecff', deco:['pine','ice','rock','pine']},
  plateau:{ground:'#c8b870', ground2:'#b8a860', water:'#5a8ab8', sky:'#e8e0b8', deco:['rock','rod','bush','rock']},
  forest: {ground:'#4a7a5a', ground2:'#3f6a4f', water:'#3a5a7a', sky:'#9ab8b0', deco:['bigtree','mushroom','bush','bigtree']},
  reef:   {ground:'#f8e0b0', ground2:'#f0d098', water:'#2ac8d8', sky:'#b8fff8', deco:['coral','palm','shell','coral']},
  sky:    {ground:'#ffffff', ground2:'#eef4ff', water:'#a8d8ff', sky:'#c8e4ff', deco:['cloud','pillar','flower','cloud']},
  desert: {ground:'#f0c878', ground2:'#e0b868', water:'#4ab8c8', sky:'#ffe8b0', deco:['cactus','pillar','rock','cactus']},
  crater: {ground:'#3a3456', ground2:'#322c4a', water:'#1a1a3a', sky:'#2a2448', deco:['crystal','rock','crystal','star']},
  camp:   {ground:'#8ad870', ground2:'#7ac860', water:'#4fb8ff', sky:'#bfe8ff', deco:['tree','flower','bush','palm']}
};
