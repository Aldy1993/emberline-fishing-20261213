// EMBERLINE species, spots, bait and gear tables.
export const W = 1280, H = 720;
export const SURFACE_Y = 302, DOCK_X = 212, RAIL_X = 972;
export const DAY_START = 6 * 60, DAY_END = 20 * 60; // minutes, 06:00-20:00
export const MIN_PER_SEC = 2.6; // a full day is about five and a half minutes

export const SPECIES = [
  { id:'dace',    name:'Pearl Dace',      rarity:'Common',    kg:[0.08,0.35], cm:[9,18],   coins:4,   depth:[0.08,0.4],  fight:0.35, body:'#cfe3e8', belly:'#f4fbf7', fin:'#7fb6c4', stripe:'#ffffff', shape:'slim',  spots:[0,1,2,3], bait:['worm','crumb'] },
  { id:'perch',   name:'Reed Perch',      rarity:'Common',    kg:[0.2,0.9],   cm:[14,30],  coins:9,   depth:[0.15,0.55], fight:0.55, body:'#7fae56', belly:'#e8e4b8', fin:'#d98a3d', stripe:'#3d5c33', shape:'deep',  spots:[0,1],     bait:['worm','minnow'] },
  { id:'cinder',  name:'Cinderfin',       rarity:'Common',    kg:[0.3,1.4],   cm:[18,38],  coins:14,  depth:[0.35,0.8],  fight:0.8,  body:'#5b4a68', belly:'#c9a0a8', fin:'#e06a4a', stripe:'#2e2438', shape:'slim',  spots:[1,3],     bait:['minnow','glow'] },
  { id:'sunscale',name:'Sunscale',        rarity:'Uncommon',  kg:[0.5,2.2],   cm:[22,46],  coins:26,  depth:[0.1,0.45],  fight:0.95, body:'#e0a83c', belly:'#f7e3ac', fin:'#c46a2a', stripe:'#fff3cf', shape:'deep',  spots:[0,2],     bait:['crumb','glow'] },
  { id:'glass',   name:'Glass Carp',      rarity:'Uncommon',  kg:[0.8,3.4],   cm:[28,58],  coins:34,  depth:[0.45,0.9],  fight:1.1,  body:'#8fc7c9', belly:'#e6f4ef', fin:'#4e8f9e', stripe:'#d9f2ec', shape:'round', spots:[2,1],     bait:['crumb','worm'] },
  { id:'moon',    name:'Moonbelly',       rarity:'Uncommon',  kg:[0.6,2.6],   cm:[24,50],  coins:42,  depth:[0.55,1],    fight:1.15, body:'#4a5f8f', belly:'#e9ecf7', fin:'#93a7d4', stripe:'#f2f4ff', shape:'round', spots:[2,3],     bait:['glow','minnow'] },
  { id:'velvet',  name:'Velvet Pike',     rarity:'Rare',      kg:[1.4,5.2],   cm:[42,84],  coins:78,  depth:[0.25,0.7],  fight:1.55, body:'#3f6b57', belly:'#d7e6c8', fin:'#27473a', stripe:'#b9d98f', shape:'long',  spots:[1,3],     bait:['minnow'] },
  { id:'bramble', name:'Bramble Catfish', rarity:'Rare',      kg:[1.8,6.8],   cm:[40,88],  coins:92,  depth:[0.7,1],     fight:1.7,  body:'#6b5540', belly:'#cbb493', fin:'#4a3826', stripe:'#2f2115', shape:'long',  spots:[3,1],     bait:['worm','minnow'] },
  { id:'storm',   name:'Storm Eel',       rarity:'Rare',      kg:[1.1,4.4],   cm:[55,110], coins:120, depth:[0.5,1],     fight:1.9,  body:'#33415e', belly:'#9fb4cc', fin:'#6f87ad', stripe:'#cfe0f2', shape:'eel',   spots:[3,2],     bait:['glow'] },
  { id:'ember',   name:'Ember Koi',       rarity:'Legendary', kg:[2.2,7.5],   cm:[45,92],  coins:260, depth:[0.2,0.6],   fight:2.15, body:'#e8e2d4', belly:'#fffaf0', fin:'#d94f30', stripe:'#d94f30', shape:'round', spots:[2,3],     bait:['glow','crumb'] },
];
export const speciesById = id => SPECIES.find(s => s.id === id);

export const SPOTS = [
  { id:0, name:'Reed Shallows', note:'Warm edges. Small fish, quick bites.', tint:'#2e7d86', unlock:0 },
  { id:1, name:'Sunken Orchard', note:'Old branches hide pike and cinderfin.', tint:'#2a6b74', unlock:0 },
  { id:2, name:'Glass Deep', note:'Clear and cold. Carp, moonbelly, koi.', tint:'#1f5f78', unlock:4 },
  { id:3, name:'Ember Channel', note:'Dark current. The heavy ones run here.', tint:'#274b66', unlock:9 },
];

export const BAITS = [
  { id:'worm',   name:'Garden Worms',  price:0,  note:'Honest bait. Everything nibbles.' },
  { id:'crumb',  name:'Honey Crumb',   price:18, note:'Sweet. Dace, sunscale, carp, koi.' },
  { id:'minnow', name:'Silver Minnow', price:30, note:'Predators cannot leave it alone.' },
  { id:'glow',   name:'Glow Grub',     price:55, note:'Shines in deep and dark water.' },
];

export const GEAR = [
  { id:'rod2',  name:'Willow Rod',    price:70,  note:'Cast farther, reach the deep spots.' },
  { id:'line2', name:'Braided Line',  price:90,  note:'Tension climbs slower. Fewer snaps.' },
  { id:'reel2', name:'Brass Reel',    price:120, note:'Reel in faster against a run.' },
  { id:'creel2',name:'Deep Creel',    price:80,  note:'Hold 14 fish instead of 8.' },
  { id:'rod3',  name:'Emberwood Rod', price:240, note:'Full reach. A rod for legends.', needs:'rod2' },
];

export const WEATHERS = [
  { id:'calm',   name:'Still air',   bite:1.0 },
  { id:'breeze', name:'Light breeze',bite:1.12 },
  { id:'rain',   name:'Soft rain',   bite:1.3 },
  { id:'gold',   name:'Golden hour', bite:1.45 },
];

export const RARITY_COLOR = { Common:'#b9c9c4', Uncommon:'#8fd0a8', Rare:'#7fb6e8', Legendary:'#ffb84d' };
