/**
 * ============================================================================
 * CONFIGURATION & CONSTANTS
 * ============================================================================
 */

export const CONFIG = {
  START_DATE: "October 4, 1779",
  LOCATION: "Mouth of the Licking River, Kentucky",
  INITIAL_STATS: {
    men: 70,
    morale: 100,
    distance: 0,
    fatigue: 0,
  },
  SURVIVAL_INIT: {
    daylight: 12,
    daysSurvived: 0,
    rescueProgress: 0,
    gameSpotted: false,
    shelterBuilt: false,
    signalFireLit: false,
    bodiesSearched: 0,
    weather: 'clear', // clear, rain, cold, fog
    weatherDuration: 0,
    inventory: {
      bullets: 5,
      wood: 0,
      water: 0,
      rawMeat: 0,
      cookedMeat: 0,
      herbs: 0,
      bark: 0,
      fireLit: false,
    },
  },
};

export const CHARACTERS = {
  BENHAM: {
    name: "Cpt. Robert Benham",
    role: "The Hunter",
    description: "Shot through hips. Cannot walk. Uses rifle & hands.",
    injury: "Shattered Hips",
    abilities: "Shoot, Start Fire, Cook, Craft with hands",
    stats: { health: 100, hunger: 0, thirst: 0, morale: 60 },
  },
  BROWN: {
    name: "Pvt. Basil Brown",
    role: "The Provider",
    description: "Shot through arms. Cannot use hands. Uses legs & teeth.",
    injury: "Useless Arms",
    abilities: "Flush game, Gather wood, Fetch water, Scout",
    stats: { health: 100, hunger: 0, thirst: 0, morale: 60 },
  },
};

export const WEATHER_EFFECTS = {
  clear: {
    label: "Clear",
    icon: "☀️",
    flushMod: 0,
    healthDrain: 0,
    fireMod: 0,
    description: "A clear autumn day.",
  },
  rain: {
    label: "Rain",
    icon: "🌧️",
    flushMod: -0.15,
    healthDrain: 3,
    fireMod: -0.3,
    description: "Cold rain pelts down. Everything is harder.",
  },
  cold: {
    label: "Bitter Cold",
    icon: "🥶",
    flushMod: -0.1,
    healthDrain: 5,
    fireMod: 0,
    description: "Frost bites at exposed wounds. Fire is essential.",
  },
  fog: {
    label: "Dense Fog",
    icon: "🌫️",
    flushMod: 0.1,
    healthDrain: 0,
    fireMod: 0,
    description: "Thick fog. Game moves slower, easier to flush.",
  },
};

export const RANDOM_EVENTS = [
  {
    id: "wolf_howl",
    text: "Wolves howl in the darkness. Neither man sleeps well.",
    effect: (state) => ({
      ...state,
      benham: { ...state.benham, morale: state.benham.morale - 10 },
      brown: { ...state.brown, morale: state.brown.morale - 10 },
    }),
    chance: 0.2,
  },
  {
    id: "find_berries",
    text: "Brown finds wild berries within kicking distance!",
    effect: (state) => ({
      ...state,
      benham: { ...state.benham, hunger: Math.max(0, state.benham.hunger - 10) },
      brown: { ...state.brown, hunger: Math.max(0, state.brown.hunger - 10) },
    }),
    chance: 0.15,
  },
  {
    id: "find_bullets",
    text: "Benham finds 2 musket balls in his coat lining!",
    effect: (state) => ({
      ...state,
      inventory: { ...state.inventory, bullets: state.inventory.bullets + 2 },
    }),
    chance: 0.08,
  },
  {
    id: "rainstorm",
    text: "A sudden downpour fills their hat with water!",
    effect: (state) => ({
      ...state,
      inventory: { ...state.inventory, water: state.inventory.water + 2 },
    }),
    chance: 0.12,
  },
  {
    id: "native_patrol",
    text: "They hear voices — a war party passes nearby. They hold their breath...",
    effect: (state) => ({
      ...state,
      benham: { ...state.benham, morale: state.benham.morale - 15 },
      brown: { ...state.brown, morale: state.brown.morale - 15 },
    }),
    chance: 0.18,
  },
  {
    id: "sunrise_hope",
    text: "A beautiful sunrise lifts their spirits.",
    effect: (state) => ({
      ...state,
      benham: { ...state.benham, morale: Math.min(100, state.benham.morale + 15) },
      brown: { ...state.brown, morale: Math.min(100, state.brown.morale + 15) },
    }),
    chance: 0.15,
  },
  {
    id: "infection",
    text: "Benham's hip wound shows signs of infection.",
    effect: (state) => ({
      ...state,
      benham: { ...state.benham, health: state.benham.health - 8 },
    }),
    chance: 0.12,
  },
  {
    id: "fish_spotted",
    text: "Fish are jumping in the shallows nearby!",
    effect: (state) => ({
      ...state,
      inventory: { ...state.inventory, rawMeat: state.inventory.rawMeat + 1 },
    }),
    chance: 0.1,
  },
  {
    id: "brown_stumble",
    text: "Brown stumbles and reopens an arm wound.",
    effect: (state) => ({
      ...state,
      brown: { ...state.brown, health: state.brown.health - 5 },
    }),
    chance: 0.1,
  },
  {
    id: "good_conversation",
    text: "The two share stories of home. It helps them both.",
    effect: (state) => ({
      ...state,
      benham: { ...state.benham, morale: Math.min(100, state.benham.morale + 10) },
      brown: { ...state.brown, morale: Math.min(100, state.brown.morale + 10) },
    }),
    chance: 0.2,
  },
  {
    id: "herbs_found",
    text: "Brown finds medicinal herbs growing near the creek.",
    effect: (state) => ({
      ...state,
      inventory: { ...state.inventory, herbs: state.inventory.herbs + 2 },
    }),
    chance: 0.1,
  },
];

export const HISTORICAL_FACTS = [
  {
    day: 1,
    title: "The Ambush",
    text: "On October 4, 1779, Captain David Rogers and his company of ~70 soldiers were ambushed by Simon Girty and approximately 130 Shawnee and Wyandot warriors near the mouth of the Licking River on the Kentucky bank of the Ohio. The ambush was devastating — Rogers and most of his men were killed.",
  },
  {
    day: 2,
    title: "The Survivors",
    text: "Captain Robert Benham was shot through both hips and could not walk. Private Basil Brown was shot through both arms and could not use his hands. Together, stranded on the Kentucky shore, they combined what abilities they had left to survive the wilderness.",
  },
  {
    day: 3,
    title: "An Unlikely Partnership",
    text: "Benham could shoot and use his hands but couldn't walk. Brown could walk and kick but couldn't grip anything. Brown would flush game with his feet, and Benham would shoot it. Brown carried water in a hat gripped by his teeth.",
  },
  {
    day: 5,
    title: "Simon Girty",
    text: "Simon Girty was a notorious American frontier renegade who fought alongside the British and their Native American allies. He planned the ambush at the mouth of the Licking River on the Kentucky side, knowing Rogers would pass through with Spanish gunpowder.",
  },
  {
    day: 7,
    title: "The Spanish Gunpowder",
    text: "Rogers was transporting gunpowder obtained from the Spanish in New Orleans — vital supplies for George Rogers Clark's campaigns in the Illinois Country. The loss of this gunpowder was a significant setback for the American frontier war effort.",
  },
  {
    day: 10,
    title: "Frontier Medicine",
    text: "Wounded frontiersmen relied on what nature provided: tree bark for splints, moss for bandages, and various herbs for infection. Without these crude remedies, even minor wounds could prove fatal in the Kentucky wilderness.",
  },
  {
    day: 14,
    title: "Rescue",
    text: "After surviving for days in the Kentucky wilderness along the Ohio River, Benham and Brown were eventually rescued by a passing flatboat. Both men recovered and went on to live long lives — Benham eventually settled in the area that would become Cincinnati.",
  },
];

export const CRT_STYLES = {
  wrapper:
    "w-full h-full bg-black flex items-center justify-center overflow-hidden relative font-mono select-none",
  container:
    "relative bg-[#080e08] text-[#33ff00] shadow-[0_0_80px_rgba(0,0,0,0.9),inset_0_0_80px_rgba(0,0,0,0.3)] flex flex-col overflow-hidden rounded-sm border-2 border-[#33ff00]/10 ring-1 ring-[#33ff00]/5 ring-inset",
  scanlines:
    "absolute inset-0 pointer-events-none z-40 bg-[linear-gradient(to_bottom,rgba(255,255,255,0),rgba(255,255,255,0)_50%,rgba(0,0,0,0.06)_50%,rgba(0,0,0,0.06))] bg-[length:100%_3px]",
  btn: "bg-[#001100] border border-[#33ff00] text-[#33ff00] px-4 py-2 hover:bg-[#33ff00] hover:text-black transition-all duration-150 uppercase tracking-widest active:translate-y-0.5 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer text-sm",
  btnDanger:
    "bg-[#110000] border border-red-600/80 text-red-500 px-4 py-2 hover:bg-red-600 hover:text-black transition-all duration-150 uppercase tracking-widest active:translate-y-0.5 cursor-pointer",
  panel:
    "border border-[#33ff00]/60 bg-[#0a140a]/95 p-4 shadow-[0_0_15px_rgba(51,255,0,0.05)]",
  textGlow: "drop-shadow-[0_0_5px_rgba(51,255,0,0.8)]",
};

