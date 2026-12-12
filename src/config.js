/**
 * ============================================================================
 * CONFIGURATION & CONSTANTS
 * ============================================================================
 */

export const CONFIG = {
  START_DATE: "October 1779",
  LOCATION: "Ohio River near present-day Dayton, Kentucky",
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
    description: "Cannot walk. Uses rifle & hands.",
    injury: "Limited mobility",
    abilities: "Shoot, Start Fire, Cook, Craft with hands",
    stats: { health: 100, hunger: 0, thirst: 0, morale: 60 },
  },
  BROWN: {
    name: "Basil Brown",
    role: "The Provider",
    description: "Cannot use hands. Uses legs & teeth.",
    injury: "Arm injuries",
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
 {day:1,title:"The Ohio River",text:"Dayton’s heritage tour places the attack near a sandbar in October 1779. The expedition was returning with supplies during the American Revolution."},
 {day:2,title:"Two survivors",text:"The city identifies Robert Benham and Basil Brown. Accounts differ about Benham’s exact injuries. Both men adapted to work together."},
 {day:3,title:"Whose account?",text:"Our sources focus on Rogers’s party. What would you need to learn about Native nations and their interests in the Ohio Valley?"},
 {day:5,title:"The rescue",text:"Drake describes a hat signal. Our fire and rescue meter are inventions. A passing boat rescued the men after weeks on shore."},
 {day:7,title:"Local memory",text:"Dayton’s heritage tour links the name of Benham Street to Robert Benham. Who else should a historical marker name?"},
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

