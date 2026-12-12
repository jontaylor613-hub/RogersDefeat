/**
 * ============================================================================
 * SURVIVAL ENGINE HOOK
 * All game logic separated from visuals.
 * ============================================================================
 */
import { useState, useCallback, useRef } from "react";
import { CONFIG, CHARACTERS, RANDOM_EVENTS, WEATHER_EFFECTS } from "./config";
import { SFX } from "./sounds";

const WEATHER_TYPES = ["clear", "rain", "cold", "fog"];

function rollWeather(currentDay) {
  // First day always clear. After that, weighted random.
  if (currentDay <= 1) return "clear";
  const roll = Math.random();
  if (roll < 0.4) return "clear";
  if (roll < 0.6) return "rain";
  if (roll < 0.8) return "cold";
  return "fog";
}

function rollEvents(state) {
  const events = [];
  for (const evt of RANDOM_EVENTS) {
    if (Math.random() < evt.chance) {
      events.push(evt);
    }
  }
  // Max 2 events per night
  return events.slice(0, 2);
}

export function useSurvivalGame(onGameOver, onVictory, showToast, addJournal) {
  const [survivors, setSurvivors] = useState({
    benham: { ...CHARACTERS.BENHAM.stats },
    brown: { ...CHARACTERS.BROWN.stats },
    ...CONFIG.SURVIVAL_INIT,
  });

  // Resolve once per action. React may replay functional state updaters.
  const live = useRef(survivors);
  const locked = useRef(false);
  const takeTurn = useCallback(resolve => {
    if (locked.current) return;
    live.current = resolve(live.current);
    setSurvivors(live.current);
  }, []);
  const [journal, setJournal] = useState([]);
  const [nightEvents, setNightEvents] = useState([]);
  const [showNightReport, setShowNightReport] = useState(false);
  const [stats, setStats] = useState({
    turkeysKilled: 0,
    shotsFired: 0,
    mealsCooked: 0,
    firesLit: 0,
    waterFetched: 0,
    totalDays: 0,
  });

  const addToJournal = useCallback((entry) => {
    setJournal((prev) => [...prev, entry]);
    if (addJournal) addJournal(entry);
  }, [addJournal]);

  const performAction = useCallback((actionType) => {
    takeTurn((prev) => {
      let next = JSON.parse(JSON.stringify(prev)); // deep clone
      let cost = 0;
      let msg = "";
      let sfx = "click";

      if (next.daylight <= 0) {
        showToast("⚠ Too dark! You must end the day.");
        return prev;
      }

      const weatherMod = WEATHER_EFFECTS[next.weather] || WEATHER_EFFECTS.clear;

      switch (actionType) {
        case "FLUSH": {
          cost = 3;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          next.brown.hunger += 5;
          next.brown.thirst += 3;
          const flushChance = 0.6 + weatherMod.flushMod;
          if (Math.random() < flushChance) {
            next.gameSpotted = true;
            msg = "🦃 Brown kicks the brush... A Turkey flies out!";
            sfx = "alert";
          } else {
            msg = "Brown kicks around, but finds nothing.";
          }
          break;
        }

        case "SHOOT": {
          cost = 1;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          if (!next.gameSpotted) {
            msg = "Nothing to shoot at!";
            showToast(msg); return prev;
          }
          if (next.inventory.bullets <= 0) {
            msg = "Click. No ammo!";
            showToast(msg); return prev;
          }

          next.inventory.bullets--;
          setStats((s) => ({ ...s, shotsFired: s.shotsFired + 1 }));

          // Morale affects accuracy
          const moraleMod = next.benham.morale > 50 ? 0.1 : -0.1;
          if (Math.random() < 0.75 + moraleMod) {
            next.inventory.rawMeat += 2;
            next.gameSpotted = false;
            next.benham.morale = Math.min(100, next.benham.morale + 5);
            next.brown.morale = Math.min(100, next.brown.morale + 5);
            msg = "💥 BANG! Benham drops the bird!";
            sfx = "hit";
            setStats((s) => ({ ...s, turkeysKilled: s.turkeysKilled + 1 }));
            addToJournal(`Day ${next.daysSurvived + 1}: Benham shot a turkey.`);
          } else {
            next.gameSpotted = false;
            msg = "Benham missed! The game escaped.";
            sfx = "miss";
          }
          SFX.shoot();
          break;
        }

        case "GATHER_WOOD": {
          cost = 2;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          next.brown.hunger += 5;
          next.brown.thirst += 3;
          const woodAmt = 2 + Math.floor(Math.random() * 3);
          next.inventory.wood += woodAmt;
          msg = `🪵 Brown kicks driftwood into a pile. (+${woodAmt} wood)`;
          sfx = "gather";
          break;
        }

        case "FETCH_WATER": {
          cost = 4;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          next.brown.health -= 3;
          next.brown.hunger += 8;
          next.brown.thirst += 5;
          const waterAmt = 3 + Math.floor(Math.random() * 3);
          next.inventory.water += waterAmt;
          msg = `💧 Brown carries water in Benham's hat. (+${waterAmt} water)`;
          sfx = "water";
          setStats((s) => ({ ...s, waterFetched: s.waterFetched + 1 }));
          break;
        }

        case "SCOUT": {
          cost = 3;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          next.brown.hunger += 6;
          next.brown.thirst += 4;
          // Scouting can find various things or spot rescue
          const roll = Math.random();
          if (roll < 0.2) {
            next.rescueProgress = Math.min(100,next.rescueProgress+8);
            msg = "🔭 Brown spots smoke downriver! Someone is out there!";
            sfx = "alert";
          } else if (roll < 0.4) {
            next.inventory.herbs += 2;
            msg = "🌿 Brown finds medicinal herbs!";
            sfx = "gather";
          } else if (roll < 0.6) {
            next.inventory.bark += 2;
            msg = "🌲 Brown finds useful bark for bandages.";
            sfx = "gather";
          } else {
            msg = "Brown scouts the area but finds nothing useful.";
          }
          break;
        }

        case "SEARCH_BODIES": {
          cost = 4;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          if (next.daysSurvived >= 3) {
            msg = "Too dangerous — the enemy may have returned to the battlefield.";
            showToast(msg); return prev;
          }
          if (next.bodiesSearched >= 3) {
            msg = "The battlefield has been thoroughly searched.";
            showToast(msg); return prev;
          }

          next.brown.hunger += 8;
          next.brown.thirst += 5;
          next.brown.morale = Math.max(0, next.brown.morale - 5);
          next.benham.morale = Math.max(0, next.benham.morale - 3);

          const searchRoll = Math.random();
          if (searchRoll < 0.12) {
            next.brown.health -= 5;
            next.benham.morale = Math.max(0, next.benham.morale - 10);
            next.brown.morale = Math.max(0, next.brown.morale - 10);
            msg = "⚠ Brown hears a war party near the bodies and barely escapes!";
            sfx = "alert";
          } else {
            const foundBullets = 1 + Math.floor(Math.random() * 3);
            next.inventory.bullets += foundBullets;
            let extras = [];
            if (Math.random() < 0.5) {
              const w = 1 + Math.floor(Math.random() * 2);
              next.inventory.water += w;
              extras.push(`${w} water`);
            }
            if (Math.random() < 0.3) {
              next.inventory.herbs += 1;
              extras.push("medical supplies");
            }
            if (Math.random() < 0.3) {
              next.inventory.rawMeat += 1;
              extras.push("rations");
            }
            const extraStr = extras.length > 0 ? `, ${extras.join(", ")}` : "";
            msg = `Brown searches a fallen soldier... Found ${foundBullets} musket balls${extraStr}.`;
            sfx = "gather";
            addToJournal(`Day ${next.daysSurvived + 1}: Searched fallen comrades. Found supplies.`);
          }
          next.bodiesSearched++;
          break;
        }

        case "BUILD_FIRE": {
          cost = 2;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          if (next.inventory.wood < 2) {
            msg = "Need at least 2 wood!";
            showToast(msg); return prev;
          }
          next.inventory.wood -= 2;

          // Rain makes fire harder
          const fireChance = 0.9 + weatherMod.fireMod;
          if (Math.random() < fireChance) {
            next.inventory.fireLit = true;
            msg = "🔥 Benham strikes flint. Fire is lit!";
            sfx = "fire";
            setStats((s) => ({ ...s, firesLit: s.firesLit + 1 }));
            addToJournal(`Day ${next.daysSurvived + 1}: Fire lit successfully.`);
          } else {
            msg = "The rain snuffs out the sparks. Wood wasted!";
          }
          break;
        }

        case "COOK": {
          cost = 2;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          if (!next.inventory.fireLit) {
            msg = "Need a fire first!";
            showToast(msg); return prev;
          }
          if (next.inventory.rawMeat <= 0) {
            msg = "No raw meat to cook!";
            showToast(msg); return prev;
          }
          next.inventory.rawMeat--;
          next.inventory.cookedMeat += 2; // Cooking doubles food value
          msg = "🍖 Benham roasts the meat over the fire.";
          sfx = "fire";
          setStats((s) => ({ ...s, mealsCooked: s.mealsCooked + 1 }));
          break;
        }

        case "SHARE_MEAL": {
          cost = 1;
          if (next.inventory.cookedMeat <= 0) {
            msg = "No cooked meat to eat!";
            showToast(msg); return prev;
          }
          next.inventory.cookedMeat--;
          next.benham.hunger = Math.max(0, next.benham.hunger - 35);
          next.brown.hunger = Math.max(0, next.brown.hunger - 35);
          next.benham.health = Math.min(100, next.benham.health + 5);
          next.brown.health = Math.min(100, next.brown.health + 5);
          next.benham.morale = Math.min(100, next.benham.morale + 5);
          next.brown.morale = Math.min(100, next.brown.morale + 5);
          msg = "🍖 They share the cooked meat. Strength returns.";
          sfx = "eat";
          break;
        }

        case "DRINK_WATER": {
          cost = 1;
          if (next.inventory.water <= 0) {
            msg = "No water to drink!";
            showToast(msg); return prev;
          }
          next.inventory.water--;
          next.benham.thirst = Math.max(0, next.benham.thirst - 30);
          next.brown.thirst = Math.max(0, next.brown.thirst - 30);
          next.benham.health = Math.min(100, next.benham.health + 2);
          next.brown.health = Math.min(100, next.brown.health + 2);
          msg = "💧 They share water from the hat. Thirst eased.";
          sfx = "water";
          break;
        }

        case "APPLY_HERBS": {
          cost = 1;
          if (next.inventory.herbs <= 0) {
            msg = "No herbs available!";
            showToast(msg); return prev;
          }
          next.inventory.herbs--;
          next.benham.health = Math.min(100, next.benham.health + 12);
          next.brown.health = Math.min(100, next.brown.health + 12);
          msg = "🌿 Benham applies herb poultice to their wounds.";
          sfx = "eat";
          break;
        }

        case "BUILD_SHELTER": {
          cost = 4;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          if (next.inventory.wood < 5) {
            msg = "Need at least 5 wood for a shelter!";
            showToast(msg); return prev;
          }
          if (next.shelterBuilt) {
            msg = "Shelter is already built!";
            showToast(msg); return prev;
          }
          next.inventory.wood -= 5;
          next.shelterBuilt = true;
          msg = "🏚️ They build a crude lean-to shelter!";
          sfx = "gather";
          addToJournal(`Day ${next.daysSurvived + 1}: Built a shelter.`);
          break;
        }

        case "SIGNAL_FIRE": {
          if(next.signalFireLit){showToast("Already signaled today.");return prev;}
          cost = 3;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          if (!next.inventory.fireLit) {
            msg = "Need a fire first!";
            showToast(msg); return prev;
          }
          if (next.inventory.wood < 3) {
            msg = "Need at least 3 extra wood for signal fire!";
            showToast(msg); return prev;
          }
          next.inventory.wood -= 3;
          next.signalFireLit = true;
          next.rescueProgress = Math.min(100,next.rescueProgress+12);
          msg = "🔥 They pile green branches on — thick smoke rises high!";
          sfx = "fire";
          addToJournal(`Day ${next.daysSurvived + 1}: Signal fire sent up!`);
          break;
        }

        case "REST": {
          cost = 3;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          next.benham.health = Math.min(100, next.benham.health + 5);
          next.brown.health = Math.min(100, next.brown.health + 5);
          next.benham.morale = Math.min(100, next.benham.morale + 8);
          next.brown.morale = Math.min(100, next.brown.morale + 8);
          msg = "😴 They rest and tend to their wounds.";
          break;
        }

        case "TALK": {
          cost = 1;
          if (next.daylight < cost) {
            msg = "Not enough daylight!";
            showToast(msg); return prev;
          }
          next.benham.morale = Math.min(100, next.benham.morale + 12);
          next.brown.morale = Math.min(100, next.brown.morale + 12);
          const topics = [
            "They talk about home and family back east.",
            "Benham tells of hunting bear in the Virginia mountains.",
            "Brown speaks of his sweetheart waiting in Pennsylvania.",
            "They argue about the best tobacco — then laugh.",
            "They plan what they'll eat when they reach the settlements.",
            "They recall their fallen comrades with heavy hearts.",
            "Benham speaks of the Kentucky land he hopes to settle one day.",
          ];
          msg = `💬 ${topics[Math.floor(Math.random() * topics.length)]}`;
          break;
        }

        default:
          msg = "Unknown action.";
      }

      if (msg) showToast(msg);
      if (sfx !== "click") {
        SFX[sfx]?.();
      } else {
        SFX.click();
      }
      if (cost > 0) next.daylight -= cost;

      return next;
    });
  }, [takeTurn, showToast, addToJournal]);

  const endDay = useCallback(() => {
    takeTurn((prev) => {
      let next = JSON.parse(JSON.stringify(prev));
      locked.current = true;
      next.daysSurvived++;
      next.daylight = 12;
      next.signalFireLit = false;

      // Generate night events
      const events = rollEvents(next);
      const eventLog = [];

      // Apply night events
      for (const evt of events) {
        const result = evt.effect(next);
        Object.assign(next, result);
        eventLog.push(evt.text);
        addToJournal(`Night ${next.daysSurvived}: ${evt.text}`);
      }

      // Weather change
      next.weather = rollWeather(next.daysSurvived);
      const weather = WEATHER_EFFECTS[next.weather];
      eventLog.push(`Weather: ${weather.icon} ${weather.label} — ${weather.description}`);

      // Hunger accumulation
      next.benham.hunger += 15;
      next.brown.hunger += 15;

      // Thirst accumulation — dehydration is faster in clear/hot weather
      const thirstRate = next.weather === "rain" ? 8 : next.weather === "cold" ? 10 : 12;
      next.benham.thirst += thirstRate;
      next.brown.thirst += thirstRate;
      // Rain provides a tiny bit of water relief
      if (next.weather === "rain") {
        eventLog.push("The rain lets them catch a little water.");
      }

      // Shelter reduces health loss from weather
      const shelterMod = next.shelterBuilt ? 0.5 : 1.0;
      next.benham.health -= Math.round(weather.healthDrain * shelterMod);
      next.brown.health -= Math.round(weather.healthDrain * shelterMod);

      // Fire overnight bonus
      if (prev.inventory.fireLit && next.shelterBuilt) {
        next.benham.health = Math.min(100, next.benham.health + 3);
        next.brown.health = Math.min(100, next.brown.health + 3);
        eventLog.push("The fire and shelter keep them warm through the night.");
      } else if (prev.inventory.fireLit) {
        eventLog.push("The fire provides some warmth through the night.");
      }

      // Fire dies at dawn
      next.inventory.fireLit = false;

      // Starvation damage
      if (next.benham.hunger >= 100) {
        next.benham.health -= 12;
        eventLog.push("Benham is starving. His wounds fester.");
      }
      if (next.brown.hunger >= 100) {
        next.brown.health -= 12;
        eventLog.push("Brown is starving. He grows weaker.");
      }

      // Dehydration damage
      if (next.benham.thirst >= 80) {
        const dehydrationDmg = next.benham.thirst >= 100 ? 10 : 5;
        next.benham.health -= dehydrationDmg;
        eventLog.push(next.benham.thirst >= 100
          ? "Benham is severely dehydrated. His body is failing."
          : "Benham's mouth is parched. Dehydration weakens him.");
      }
      if (next.brown.thirst >= 80) {
        const dehydrationDmg = next.brown.thirst >= 100 ? 10 : 5;
        next.brown.health -= dehydrationDmg;
        eventLog.push(next.brown.thirst >= 100
          ? "Brown is severely dehydrated. He can barely stand."
          : "Brown's lips are cracked and dry. He needs water.");
      }

      // Morale decay
      next.benham.morale = Math.max(0, next.benham.morale - 5);
      next.brown.morale = Math.max(0, next.brown.morale - 5);

      // Low morale penalty
      if (next.benham.morale <= 15) {
        next.benham.health -= 3;
        eventLog.push("Benham is losing the will to live...");
      }
      if (next.brown.morale <= 15) {
        next.brown.health -= 3;
        eventLog.push("Brown stares blankly into the darkness...");
      }

      // Clamp values
      next.benham.health = Math.max(0, Math.min(100, next.benham.health));
      next.brown.health = Math.max(0, Math.min(100, next.brown.health));
      next.benham.hunger = Math.min(100, Math.max(0, next.benham.hunger));
      next.brown.hunger = Math.min(100, Math.max(0, next.brown.hunger));
      next.benham.thirst = Math.min(100, Math.max(0, next.benham.thirst));
      next.brown.thirst = Math.min(100, Math.max(0, next.brown.thirst));
      next.benham.morale = Math.max(0, Math.min(100, next.benham.morale));
      next.brown.morale = Math.max(0, Math.min(100, next.brown.morale));

      // Rescue progress
      let progress = 4;
      if (prev.inventory.fireLit) progress += 5;
      if (prev.signalFireLit) progress += 10;
      if (next.daysSurvived >= 7) progress += 3; // More traffic on river over time
      next.rescueProgress = Math.min(100, next.rescueProgress + progress);

      eventLog.push(
        `Rescue signal strength: ${Math.round(next.rescueProgress)}%`
      );

      setNightEvents(eventLog);
      setShowNightReport(true);

      setStats((s) => ({ ...s, totalDays: next.daysSurvived }));

      SFX.endDay();

      return next;
    });
  }, [takeTurn, addToJournal]);

  const dismissNightReport = useCallback(() => {
    if (!locked.current) return;
    const n = live.current;
    if (n.benham.health <= 0 || n.brown.health <= 0) { SFX.death(); onGameOver(); return; }
    if (n.rescueProgress >= 100) { SFX.victory(); onVictory(); return; }
    locked.current = false;
    setShowNightReport(false);
    setNightEvents([]);
  }, [onGameOver,onVictory]);

  return {
    survivors,
    journal,
    stats,
    nightEvents,
    showNightReport,
    dismissNightReport,
    performAction,
    endDay,
  };
}

