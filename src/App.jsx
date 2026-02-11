import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Anchor, Target, Flame, Droplets, Utensils, Skull, Trees,
  Waves, Crosshair, Tent, Ship, Users, AlertTriangle, Maximize,
  Sun, Moon, Wind, Heart, Swords, BookOpen, Eye, MessageCircle,
  Shield, Compass, Feather, Sparkles, ChevronRight,
} from "lucide-react";

import { CONFIG, CHARACTERS, CRT_STYLES, WEATHER_EFFECTS, HISTORICAL_FACTS } from "./config";
import { SFX } from "./sounds";
import { useSurvivalGame } from "./useSurvivalGame";

/* ===================================================================
   SCALING ENGINE
   =================================================================== */
const AutoScaler = ({ children }) => {
  const [scale, setScale] = useState(1);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const BASE_W = 1024;
      const BASE_H = 768;
      const availW = window.innerWidth;
      const availH = window.innerHeight;
      const scaleX = availW / BASE_W;
      const scaleY = availH / BASE_H;
      setScale(Math.min(scaleX, scaleY) * 0.95);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className={CRT_STYLES.wrapper} ref={containerRef}>
      <div
        className={CRT_STYLES.container}
        style={{
          width: "1024px",
          height: "768px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        <div className={CRT_STYLES.scanlines} />
        {children}
      </div>
    </div>
  );
};

/* ===================================================================
   UI PRIMITIVES
   =================================================================== */
const ProgressBar = ({ label, value, max, color = "bg-[#33ff00]", icon }) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const isCritical = pct < 25;
  const isDanger = label === "Hunger" ? pct > 75 : false;

  return (
    <div className="w-full mb-1">
      <div className="flex justify-between text-xs mb-0.5 uppercase">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className={isDanger || (isCritical && label !== "Hunger") ? "text-red-400" : ""}>
          {Math.round(value)}/{max}
        </span>
      </div>
      <div className="h-3 w-full border border-[#33ff00]/50 bg-[#002200]">
        <div
          className={`h-full transition-all duration-500 ${
            isDanger
              ? "bg-red-500 animate-pulse"
              : isCritical && label !== "Hunger"
              ? "bg-red-500 animate-pulse"
              : color
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const Toast = ({ message }) => {
  if (!message) return null;
  return (
    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <div
        className={`${CRT_STYLES.panel} text-lg animate-bounce text-center min-w-[300px] max-w-[600px]`}
      >
        {message}
      </div>
    </div>
  );
};

const TypewriterText = ({ text, speed = 30, onComplete }) => {
  const [displayed, setDisplayed] = useState("");
  const idx = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    idx.current = 0;
    doneRef.current = false;
    setDisplayed("");
    const interval = setInterval(() => {
      if (idx.current < text.length) {
        const char = text[idx.current]; // capture the character value
        idx.current++;
        setDisplayed((prev) => prev + char);
      } else if (!doneRef.current) {
        doneRef.current = true;
        clearInterval(interval);
        onComplete?.();
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  // Render newlines as <br/>
  const parts = displayed.split("\n");
  return (
    <span>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < parts.length - 1 && <br />}
        </React.Fragment>
      ))}
      <span className="animate-pulse">▊</span>
    </span>
  );
};

/* ===================================================================
   WEATHER OVERLAY
   =================================================================== */
const WeatherOverlay = ({ weather }) => {
  if (weather === "clear") return null;

  if (weather === "rain") {
    return (
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden opacity-30">
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-px bg-blue-400"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-${Math.random() * 20}%`,
              height: `${10 + Math.random() * 20}px`,
              animation: `rain-fall ${0.5 + Math.random() * 0.5}s linear ${Math.random() * 2}s infinite`,
            }}
          />
        ))}
      </div>
    );
  }

  if (weather === "fog") {
    return (
      <div className="absolute inset-0 pointer-events-none z-20 bg-gray-300/10 backdrop-blur-[1px]" />
    );
  }

  if (weather === "cold") {
    return (
      <div className="absolute inset-0 pointer-events-none z-20 border-4 border-blue-400/20 bg-blue-900/5" />
    );
  }

  return null;
};

/* ===================================================================
   SCENE: INTRO
   =================================================================== */
const IntroScene = ({ onStart }) => {
  const [showButton, setShowButton] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-12 z-10">
      <div className="mb-6">
        <Skull className="w-16 h-16 mx-auto mb-4 opacity-40" />
      </div>
      <h1 className={`text-7xl mb-2 font-bold animate-glow-pulse`}>
        ROGERS' DEFEAT
      </h1>
      <p className="text-sm opacity-60 mb-6 tracking-[0.3em] uppercase">
        A Frontier Survival Game
      </p>
      <div className="text-lg mb-8 max-w-2xl leading-relaxed">
        <TypewriterText
          text={`${CONFIG.START_DATE}. The Ohio River.\n\nCaptain David Rogers is returning upriver with vital Spanish gunpowder for the Revolution. But Simon Girty and 130 warriors are waiting in the trees...\n\nTwo wounded soldiers must survive together — one who cannot walk, and one who cannot use his hands.`}
          speed={25}
          onComplete={() => setShowButton(true)}
        />
      </div>
      {showButton && (
        <button
          className={`${CRT_STYLES.btn} text-xl px-8 py-3 animate-pulse`}
          onClick={() => {
            SFX.click();
            onStart();
          }}
        >
          BEGIN EXPEDITION
        </button>
      )}
    </div>
  );
};

/* ===================================================================
   SCENE: JOURNEY (Rhythm Poling Minigame)
   =================================================================== */
const JourneyScene = ({ onComplete, showToast }) => {
  const [progress, setProgress] = useState(0);
  const [isPoling, setIsPoling] = useState(false);
  const [holdTime, setHoldTime] = useState(0);
  const timerRef = useRef(null);
  const [combo, setCombo] = useState(0);
  const [lastResult, setLastResult] = useState("");

  const handleStart = () => {
    setIsPoling(true);
    setHoldTime(0);
    timerRef.current = setInterval(() => {
      setHoldTime((t) => t + 1);
    }, 100);
  };

  const handleStop = () => {
    if (!isPoling) return;
    setIsPoling(false);
    clearInterval(timerRef.current);

    // Sweet spot: 5-12 (0.5s - 1.2s). Too short or too long = weak.
    let gain = 0;
    let msg = "";

    if (holdTime >= 5 && holdTime <= 12) {
      gain = 12 + combo * 2;
      msg = combo > 2 ? "PERFECT COMBO!" : "STRONG STROKE!";
      setCombo((c) => c + 1);
      setLastResult("perfect");
      SFX.hit();
    } else if (holdTime >= 3 && holdTime <= 15) {
      gain = 7;
      msg = "Decent push.";
      setCombo(0);
      setLastResult("ok");
      SFX.click();
    } else {
      gain = 3;
      msg = holdTime < 3 ? "Too quick!" : "Lost your grip!";
      setCombo(0);
      setLastResult("bad");
      SFX.miss();
    }

    setProgress((p) => Math.min(100, p + gain));
    showToast(msg);
    setHoldTime(0);
  };

  useEffect(() => {
    if (progress >= 100) {
      setTimeout(onComplete, 1200);
    }
  }, [progress, onComplete]);

  // Cleanup timer
  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  const barWidth = Math.min(100, (holdTime / 15) * 100);
  const isSweet = holdTime >= 5 && holdTime <= 12;

  return (
    <div className="flex flex-col h-full p-8 relative z-10">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold">THE OHIO RIVER</h2>
        <p className="opacity-70">
          Pole the keelboats upstream. Hold and release in the sweet spot!
        </p>
        {combo > 1 && (
          <span className="text-yellow-400 text-sm animate-pulse">
            COMBO x{combo}!
          </span>
        )}
      </div>

      <div className="flex-grow relative border-4 border-[#33ff00] bg-[#001100] overflow-hidden flex flex-col items-center justify-center">
        {/* River background animation */}
        <div className="absolute inset-0 opacity-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <Waves
              key={i}
              className="absolute text-blue-400"
              style={{
                left: `${i * 13}%`,
                top: `${30 + Math.sin(i) * 20}%`,
                animation: `pulse ${2 + i * 0.3}s ease-in-out infinite`,
              }}
            />
          ))}
        </div>

        <Ship
          className={`w-28 h-28 mb-6 transition-all duration-300 ${
            isPoling ? "scale-110 text-yellow-400" : ""
          }`}
        />

        {/* Timing bar */}
        <div className="w-3/4 relative mb-4">
          <div
            className="h-16 border-2 border-[#33ff00] relative cursor-pointer select-none bg-black overflow-hidden"
            onMouseDown={handleStart}
            onMouseUp={handleStop}
            onMouseLeave={() => {
              if (isPoling) handleStop();
            }}
            onTouchStart={handleStart}
            onTouchEnd={handleStop}
          >
            {/* Sweet spot indicator */}
            <div
              className="absolute top-0 h-full bg-green-900/40 border-l-2 border-r-2 border-dashed border-green-500"
              style={{ left: "33%", width: "47%" }}
            />
            <div className="absolute top-1 left-[33%] text-xs text-green-600 ml-1">
              SWEET
            </div>

            {/* Power bar fill */}
            <div
              className={`absolute bottom-0 left-0 h-full transition-all duration-100 ${
                isSweet
                  ? "bg-green-500/60"
                  : barWidth > 80
                  ? "bg-red-500/60"
                  : "bg-yellow-500/40"
              }`}
              style={{ width: `${barWidth}%` }}
            />

            {/* Instructions */}
            <div className="absolute inset-0 flex items-center justify-center text-xl pointer-events-none">
              {isPoling ? (
                <span className={isSweet ? "text-green-300 font-bold" : ""}>
                  {isSweet ? "✦ RELEASE NOW! ✦" : "HOLD..."}
                </span>
              ) : (
                <span className="animate-pulse">HOLD CLICK TO POLE</span>
              )}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-3/4">
          <div className="flex justify-between text-sm mb-1">
            <span>DISTANCE TO LICKING RIVER</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-3 w-full border border-[#33ff00] bg-[#002200]">
            <div
              className="h-full bg-[#33ff00] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ===================================================================
   SCENE: AMBUSH DECISION
   =================================================================== */
const AmbushScene = ({ onChoice }) => (
  <div className="flex flex-col items-center justify-center h-full p-8 text-center z-10">
    <AlertTriangle className="w-24 h-24 mb-6 text-yellow-500 animate-pulse" />
    <h2 className="text-5xl mb-4 font-bold">CONTACT!</h2>
    <p className="text-xl mb-8 max-w-3xl leading-relaxed">
      You spot a few canoes paddling near the mouth of the Licking River.
      <br />
      It looks like a small party. You could cut them off if you land on the
      sandbar...
      <br />
      <span className="text-yellow-400 text-sm">
        (This moment decided the fate of 70 men.)
      </span>
    </p>
    <div className="flex gap-6">
      <button
        className={`${CRT_STYLES.btn} text-lg px-6 py-3`}
        onClick={() => {
          SFX.click();
          onChoice("LAND");
        }}
      >
        <span className="flex items-center gap-2">
          <Swords className="w-5 h-5" />
          LAND & ATTACK
        </span>
        <span className="text-xs block opacity-50 mt-1">
          (Historical Choice)
        </span>
      </button>
      <button
        className={`${CRT_STYLES.btn} text-lg px-6 py-3`}
        onClick={() => {
          SFX.click();
          onChoice("RIVER");
        }}
      >
        <span className="flex items-center gap-2">
          <Ship className="w-5 h-5" />
          STAY IN RIVER
        </span>
        <span className="text-xs block opacity-50 mt-1">(Flee Upstream)</span>
      </button>
    </div>
  </div>
);

/* ===================================================================
   SCENE: DISASTER NARRATIVE
   =================================================================== */
const DisasterScene = ({ onContinue }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: <Skull className="w-20 h-20 text-red-500 animate-pulse" />,
      title: "AMBUSH!",
      text: "As your boats hit the sandbar, 130 Shawnee and Wyandot warriors erupt from the treeline. Crossfire shreds the company. Captain Rogers is killed. The gunpowder is lost.",
      color: "text-red-500",
    },
    {
      icon: <Users className="w-20 h-20 text-yellow-500" />,
      title: "THE SURVIVORS",
      text: "In the chaos, two wounded soldiers crawl into the deep woods. Captain Robert Benham — shot through both hips, cannot walk. Private Basil Brown — shot through both arms, cannot use his hands.",
      color: "text-yellow-500",
    },
    {
      icon: <Heart className="w-20 h-20 text-green-400" />,
      title: "AN UNLIKELY ALLIANCE",
      text: "Alone they would die within hours. Together — Benham's hands and Brown's legs — they might have a chance. One man becomes the arms. The other becomes the legs. Survival depends on trust.",
      color: "text-green-400",
    },
  ];

  const current = steps[step];

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center z-10">
      {current.icon}
      <h2 className={`text-5xl font-bold my-4 ${current.color}`}>
        {current.title}
      </h2>
      <p className="max-w-2xl text-lg leading-relaxed mb-8">{current.text}</p>
      {step < steps.length - 1 ? (
        <button
          className={CRT_STYLES.btn}
          onClick={() => {
            SFX.click();
            setStep((s) => s + 1);
          }}
        >
          <span className="flex items-center gap-2">
            CONTINUE <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      ) : (
        <button
          className={`${CRT_STYLES.btn} text-xl px-8 py-3 animate-pulse`}
          onClick={() => {
            SFX.click();
            onContinue();
          }}
        >
          ENTER SURVIVAL MODE
        </button>
      )}
    </div>
  );
};

/* ===================================================================
   SCENE: NIGHT REPORT
   =================================================================== */
const NightReport = ({ events, day, onDismiss, historicalFact }) => (
  <div className="absolute inset-0 z-30 bg-black/90 flex items-center justify-center">
    <div className={`${CRT_STYLES.panel} max-w-lg w-full mx-4`}>
      <div className="flex items-center gap-3 mb-4 border-b border-[#33ff00] pb-3">
        <Moon className="w-8 h-8 text-blue-400" />
        <h3 className="text-2xl font-bold">NIGHT {day} REPORT</h3>
      </div>

      <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
        {events.map((evt, i) => (
          <div key={i} className="text-sm flex items-start gap-2">
            <span className="text-[#33ff00]">▸</span>
            <span>{evt}</span>
          </div>
        ))}
      </div>

      {historicalFact && (
        <div className="border border-yellow-500/50 bg-yellow-900/10 p-3 mb-4">
          <div className="flex items-center gap-2 mb-2 text-yellow-400 text-sm font-bold">
            <BookOpen className="w-4 h-4" />
            HISTORICAL NOTE: {historicalFact.title}
          </div>
          <p className="text-xs text-yellow-200/80 leading-relaxed">
            {historicalFact.text}
          </p>
        </div>
      )}

      <button
        className={`${CRT_STYLES.btn} w-full`}
        onClick={() => {
          SFX.click();
          onDismiss();
        }}
      >
        BEGIN DAY {day + 1}
      </button>
    </div>
  </div>
);

/* ===================================================================
   SCENE: JOURNAL
   =================================================================== */
const JournalPanel = ({ journal, onClose }) => (
  <div className="absolute inset-0 z-30 bg-black/90 flex items-center justify-center">
    <div className={`${CRT_STYLES.panel} max-w-lg w-full mx-4 max-h-[600px] flex flex-col`}>
      <div className="flex items-center justify-between mb-4 border-b border-[#33ff00] pb-3">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6" />
          <h3 className="text-xl font-bold">SURVIVAL JOURNAL</h3>
        </div>
        <button className={CRT_STYLES.btn + " text-xs py-1 px-2"} onClick={onClose}>
          CLOSE
        </button>
      </div>
      <div className="flex-grow overflow-y-auto space-y-1">
        {journal.length === 0 ? (
          <p className="text-sm opacity-50">No entries yet...</p>
        ) : (
          journal.map((entry, i) => (
            <div key={i} className="text-xs flex items-start gap-2 py-1 border-b border-gray-800">
              <span className="text-[#33ff00] shrink-0">▸</span>
              <span>{entry}</span>
            </div>
          ))
        )}
      </div>
    </div>
  </div>
);

/* ===================================================================
   SCENE: SURVIVAL MODE (Main Game Loop)
   =================================================================== */
const SurvivalScene = ({
  survivors,
  onAction,
  onEndDay,
  nightEvents,
  showNightReport,
  dismissNightReport,
  journal,
  stats,
}) => {
  const {
    benham,
    brown,
    inventory,
    daylight,
    gameSpotted,
    daysSurvived,
    rescueProgress,
    weather,
    shelterBuilt,
    signalFireLit,
  } = survivors;

  const [showJournal, setShowJournal] = useState(false);
  const weatherData = WEATHER_EFFECTS[weather] || WEATHER_EFFECTS.clear;
  const historicalFact = HISTORICAL_FACTS.find((f) => f.day === daysSurvived);

  return (
    <div className="flex flex-col h-full w-full relative z-10">
      <WeatherOverlay weather={weather} />

      {/* Night report overlay */}
      {showNightReport && (
        <NightReport
          events={nightEvents}
          day={daysSurvived}
          onDismiss={dismissNightReport}
          historicalFact={historicalFact}
        />
      )}

      {/* Journal overlay */}
      {showJournal && (
        <JournalPanel journal={journal} onClose={() => setShowJournal(false)} />
      )}

      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#001100] border-b-2 border-[#33ff00] shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold">DAY {daysSurvived + 1}</span>
          <span className="text-sm flex items-center gap-1">
            <Sun className="w-4 h-4 text-yellow-400" />
            {daylight}h light
          </span>
          <span className="text-sm">{weatherData.icon} {weatherData.label}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm flex items-center gap-1">
            <Compass className="w-4 h-4" />
            Rescue: <span className={rescueProgress > 70 ? "text-green-300 font-bold" : ""}>{Math.round(rescueProgress)}%</span>
          </div>
          {shelterBuilt && (
            <span className="text-xs flex items-center gap-1 text-blue-400">
              <Tent className="w-3 h-3" /> Shelter
            </span>
          )}
          {signalFireLit && (
            <span className="text-xs flex items-center gap-1 text-orange-400 animate-pulse">
              <Flame className="w-3 h-3" /> Signal
            </span>
          )}
          <button
            className="text-xs border border-[#33ff00] px-2 py-1 hover:bg-[#33ff00] hover:text-black cursor-pointer"
            onClick={() => setShowJournal(true)}
          >
            📖 JOURNAL
          </button>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-grow flex p-3 gap-3 overflow-hidden">
        {/* Left column: Character cards */}
        <div className="w-56 flex flex-col gap-2 shrink-0 overflow-y-auto">
          {/* Benham Card */}
          <div className={`${CRT_STYLES.panel} p-3`}>
            <div className="flex items-center gap-2 border-b border-[#33ff00]/40 pb-2 mb-2">
              <Crosshair className="w-5 h-5" />
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  {CHARACTERS.BENHAM.name}
                </h3>
                <div className="text-[10px] text-green-400/70">
                  {CHARACTERS.BENHAM.role} — Arms Only
                </div>
              </div>
            </div>
            <ProgressBar
              label="Health"
              value={benham.health}
              max={100}
              icon={<Heart className="w-3 h-3" />}
            />
            <ProgressBar
              label="Hunger"
              value={benham.hunger}
              max={100}
              color="bg-yellow-500"
              icon={<Utensils className="w-3 h-3" />}
            />
            <ProgressBar
              label="Morale"
              value={benham.morale}
              max={100}
              color="bg-blue-400"
              icon={<Sparkles className="w-3 h-3" />}
            />
          </div>

          {/* Brown Card */}
          <div className={`${CRT_STYLES.panel} p-3`}>
            <div className="flex items-center gap-2 border-b border-[#33ff00]/40 pb-2 mb-2">
              <Users className="w-5 h-5" />
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  {CHARACTERS.BROWN.name}
                </h3>
                <div className="text-[10px] text-green-400/70">
                  {CHARACTERS.BROWN.role} — Legs Only
                </div>
              </div>
            </div>
            <ProgressBar
              label="Health"
              value={brown.health}
              max={100}
              icon={<Heart className="w-3 h-3" />}
            />
            <ProgressBar
              label="Hunger"
              value={brown.hunger}
              max={100}
              color="bg-yellow-500"
              icon={<Utensils className="w-3 h-3" />}
            />
            <ProgressBar
              label="Morale"
              value={brown.morale}
              max={100}
              color="bg-blue-400"
              icon={<Sparkles className="w-3 h-3" />}
            />
          </div>

          {/* Rescue progress */}
          <div className={`${CRT_STYLES.panel} p-3`}>
            <div className="text-xs text-center mb-1 uppercase font-bold">
              Rescue Progress
            </div>
            <div className="h-4 w-full border border-[#33ff00] bg-[#002200]">
              <div
                className={`h-full transition-all duration-1000 ${
                  rescueProgress > 70
                    ? "bg-green-400 animate-pulse"
                    : "bg-[#33ff00]"
                }`}
                style={{ width: `${Math.min(100, rescueProgress)}%` }}
              />
            </div>
            <div className="text-center text-xs mt-1">
              {Math.round(rescueProgress)}%
            </div>
          </div>
        </div>

        {/* Center: Camp Visualization */}
        <div
          className={`${CRT_STYLES.panel} flex-grow relative bg-[#000800] overflow-hidden`}
          style={{
            backgroundColor:
              daylight > 8
                ? "#000a00"
                : daylight > 4
                ? "#000600"
                : "#000300",
          }}
        >
          {/* Daylight visual */}
          <div
            className="absolute inset-0 transition-all duration-1000"
            style={{
              background: `radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,${
                1 - daylight / 12
              }) 100%)`,
            }}
          />

          {/* Weather text */}
          <div className="absolute top-3 left-3 text-xs opacity-60">
            {weatherData.description}
          </div>

          {/* Daylight meter */}
          <div className="absolute top-3 right-3 flex items-center gap-2 border border-[#33ff00]/40 px-2 py-1 bg-black/60">
            {daylight > 6 ? (
              <Sun className="w-4 h-4 text-yellow-400" />
            ) : daylight > 0 ? (
              <Sun className="w-4 h-4 text-orange-400" />
            ) : (
              <Moon className="w-4 h-4 text-blue-400" />
            )}
            <span className={`text-sm ${daylight <= 2 ? "text-red-400 animate-pulse" : ""}`}>
              {daylight}h
            </span>
          </div>

          {/* Scene layout */}
          <div className="relative w-full h-full flex items-end justify-around px-8 pb-6 pt-12">
            {/* Trees / Forest */}
            <div className="absolute top-8 left-4 opacity-20 flex gap-2">
              <Trees className="w-10 h-10" />
              <Trees className="w-12 h-12" />
              <Trees className="w-8 h-8" />
            </div>
            <div className="absolute top-6 right-4 opacity-15 flex gap-2">
              <Trees className="w-8 h-8" />
              <Trees className="w-14 h-14" />
            </div>

            {/* Shelter */}
            {shelterBuilt && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 flex flex-col items-center opacity-70">
                <Tent className="w-12 h-12 text-blue-300" />
                <span className="text-[9px] text-blue-300 mt-1">SHELTER</span>
              </div>
            )}

            {/* Campfire spot */}
            <div className="flex flex-col items-center z-10">
              {inventory.fireLit ? (
                <div className="flex flex-col items-center">
                  <Flame className="w-16 h-16 text-orange-500 animate-fire" />
                  {signalFireLit && (
                    <div className="absolute -top-8 text-xs text-orange-300 animate-pulse">
                      SMOKE ↑
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-14 h-14 border-2 border-dashed border-gray-700 rounded-full flex items-center justify-center text-[9px] opacity-40">
                  Fire Pit
                </div>
              )}
              <span className="text-[9px] mt-1 opacity-60">
                Wood: {inventory.wood}
              </span>
            </div>

            {/* Game target zone */}
            <div className="flex flex-col items-center z-10">
              {gameSpotted ? (
                <div className="animate-bounce flex flex-col items-center">
                  <span className="text-xs text-yellow-400 font-bold mb-1 animate-pulse">
                    ⚠ GAME SPOTTED ⚠
                  </span>
                  <Target className="w-14 h-14 text-red-500" />
                  <span className="text-[10px] mt-1 text-red-400 font-bold">
                    SHOOT NOW!
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center opacity-20">
                  <Trees className="w-14 h-14" />
                  <span className="text-[9px] mt-1">Brush</span>
                </div>
              )}
            </div>

            {/* River */}
            <div className="absolute bottom-0 right-0 opacity-15 flex gap-1">
              <Waves className="w-8 h-8 text-blue-400" />
              <Waves className="w-8 h-8 text-blue-400" />
              <Waves className="w-8 h-8 text-blue-400" />
            </div>

            {/* Inventory display */}
            <div className="absolute bottom-2 left-2 p-2 bg-black/80 border border-green-900/60 text-[10px] space-y-0.5">
              <div className="font-bold text-xs mb-1 border-b border-green-900 pb-1">
                INVENTORY
              </div>
              <div className="flex justify-between gap-4">
                <span>🔫 Bullets:</span>
                <span className={inventory.bullets <= 1 ? "text-red-400" : ""}>
                  {inventory.bullets}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span>🥩 Raw Meat:</span>
                <span>{inventory.rawMeat}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>🍖 Cooked:</span>
                <span>{inventory.cookedMeat}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>💧 Water:</span>
                <span>{inventory.water}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>🌿 Herbs:</span>
                <span>{inventory.herbs}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>🪵 Wood:</span>
                <span>{inventory.wood}</span>
              </div>
              {inventory.bark > 0 && (
                <div className="flex justify-between gap-4">
                  <span>🌲 Bark:</span>
                  <span>{inventory.bark}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Action Menu */}
        <div className="w-52 flex flex-col gap-1 shrink-0 overflow-y-auto">
          <div className="bg-[#33ff00] text-black text-center font-bold py-1 text-sm">
            ACTIONS
          </div>

          {/* Brown Actions */}
          <p className="text-[10px] text-center border-b border-gray-800 pb-1 mt-1 opacity-70">
            BROWN (LEGS)
          </p>
          <ActionButton
            label="FLUSH GAME"
            cost="3h"
            onClick={() => onAction("FLUSH")}
            disabled={daylight < 3}
          />
          <ActionButton
            label="KICK WOOD"
            cost="2h"
            onClick={() => onAction("GATHER_WOOD")}
            disabled={daylight < 2}
          />
          <ActionButton
            label="FETCH WATER"
            cost="4h"
            onClick={() => onAction("FETCH_WATER")}
            disabled={daylight < 4}
          />
          <ActionButton
            label="SCOUT AREA"
            cost="3h"
            onClick={() => onAction("SCOUT")}
            disabled={daylight < 3}
            icon={<Eye className="w-3 h-3" />}
          />

          {/* Benham Actions */}
          <p className="text-[10px] text-center border-b border-gray-800 pb-1 mt-2 opacity-70">
            BENHAM (ARMS)
          </p>
          <ActionButton
            label="SHOOT RIFLE"
            cost="1h"
            onClick={() => onAction("SHOOT")}
            disabled={!gameSpotted || inventory.bullets <= 0 || daylight < 1}
            highlight={gameSpotted}
            icon={<Crosshair className="w-3 h-3" />}
          />
          <ActionButton
            label="LIGHT FIRE"
            cost="2h"
            onClick={() => onAction("BUILD_FIRE")}
            disabled={inventory.wood < 2 || daylight < 2}
            icon={<Flame className="w-3 h-3" />}
          />
          <ActionButton
            label="COOK MEAT"
            cost="2h"
            onClick={() => onAction("COOK")}
            disabled={!inventory.fireLit || inventory.rawMeat <= 0 || daylight < 2}
          />
          <ActionButton
            label="APPLY HERBS"
            cost="1h"
            onClick={() => onAction("APPLY_HERBS")}
            disabled={inventory.herbs <= 0 || daylight < 1}
            icon={<Feather className="w-3 h-3" />}
          />

          {/* Joint Actions */}
          <p className="text-[10px] text-center border-b border-gray-800 pb-1 mt-2 opacity-70">
            TOGETHER
          </p>
          <ActionButton
            label="SHARE FOOD"
            cost="1h"
            onClick={() => onAction("SHARE_MEAL")}
            disabled={
              inventory.cookedMeat <= 0 && inventory.water <= 0
            }
            accent="cyan"
          />
          <ActionButton
            label="BUILD SHELTER"
            cost="4h"
            onClick={() => onAction("BUILD_SHELTER")}
            disabled={shelterBuilt || inventory.wood < 5 || daylight < 4}
            accent="blue"
            icon={<Tent className="w-3 h-3" />}
          />
          <ActionButton
            label="SIGNAL FIRE"
            cost="3h"
            onClick={() => onAction("SIGNAL_FIRE")}
            disabled={!inventory.fireLit || inventory.wood < 3 || daylight < 3}
            accent="orange"
            icon={<Flame className="w-3 h-3" />}
          />
          <ActionButton
            label="REST"
            cost="3h"
            onClick={() => onAction("REST")}
            disabled={daylight < 3}
            accent="green"
          />
          <ActionButton
            label="TALK"
            cost="1h"
            onClick={() => onAction("TALK")}
            disabled={daylight < 1}
            accent="purple"
            icon={<MessageCircle className="w-3 h-3" />}
          />

          <div className="mt-auto pt-2">
            <button
              className={`${CRT_STYLES.btnDanger} w-full text-sm py-2`}
              onClick={() => {
                SFX.endDay();
                onEndDay();
              }}
            >
              <span className="flex items-center justify-center gap-2">
                <Moon className="w-4 h-4" /> END DAY
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* Action button component */
const ActionButton = ({
  label,
  cost,
  onClick,
  disabled,
  highlight,
  accent,
  icon,
}) => {
  const accentColors = {
    cyan: "border-cyan-500 text-cyan-400 hover:bg-cyan-500",
    blue: "border-blue-500 text-blue-400 hover:bg-blue-500",
    orange: "border-orange-500 text-orange-400 hover:bg-orange-500",
    green: "border-green-500 text-green-400 hover:bg-green-500",
    purple: "border-purple-400 text-purple-400 hover:bg-purple-400",
  };

  return (
    <button
      className={`w-full text-[11px] py-1 px-2 border-2 bg-[#001100] transition-all uppercase tracking-wider active:translate-y-0.5 flex items-center justify-between gap-1 cursor-pointer
        ${
          accent
            ? accentColors[accent]
            : "border-[#33ff00] text-[#33ff00] hover:bg-[#33ff00]"
        }
        ${highlight ? "animate-pulse border-red-500 text-red-400 hover:bg-red-500" : ""}
        hover:text-black
        disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:bg-[#001100] disabled:hover:text-current`}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="flex items-center gap-1">
        {icon}
        {label}
      </span>
      <span className="opacity-50 text-[9px]">{cost}</span>
    </button>
  );
};

/* ===================================================================
   SCENE: GAME OVER
   =================================================================== */
const GameOverScene = ({ stats }) => (
  <div className="flex flex-col items-center justify-center h-full text-center p-8 z-10">
    <Skull className="w-24 h-24 mb-4 text-red-600" />
    <h1 className="text-6xl text-red-600 font-bold mb-4">
      DIED IN THE WILDERNESS
    </h1>
    <p className="text-xl mb-6 max-w-xl opacity-80">
      Benham and Brown could not survive their wounds.
      <br />
      The Ohio frontier claims two more souls.
    </p>

    <div className={`${CRT_STYLES.panel} mb-6 text-left max-w-sm`}>
      <h3 className="text-center font-bold mb-3 border-b border-[#33ff00] pb-2">
        FINAL RECORD
      </h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <span>Days Survived:</span>
        <span className="text-right">{stats.totalDays}</span>
        <span>Turkeys Shot:</span>
        <span className="text-right">{stats.turkeysKilled}</span>
        <span>Shots Fired:</span>
        <span className="text-right">{stats.shotsFired}</span>
        <span>Meals Cooked:</span>
        <span className="text-right">{stats.mealsCooked}</span>
        <span>Fires Lit:</span>
        <span className="text-right">{stats.firesLit}</span>
        <span>Water Fetched:</span>
        <span className="text-right">{stats.waterFetched}</span>
      </div>
    </div>

    <button
      className={CRT_STYLES.btn}
      onClick={() => window.location.reload()}
    >
      TRY AGAIN
    </button>
  </div>
);

/* ===================================================================
   SCENE: VICTORY
   =================================================================== */
const VictoryScene = ({ stats }) => (
  <div className="flex flex-col items-center justify-center h-full text-center p-8 z-10">
    <Ship className="w-20 h-20 mb-4 text-blue-400 animate-bounce" />
    <h1 className="text-6xl text-blue-400 font-bold mb-4 animate-glow-pulse">
      RESCUED!
    </h1>
    <p className="text-lg mb-6 max-w-xl leading-relaxed">
      A passing flatboat spots your fire and pulls ashore. You are brought to
      safety.
      <br />
      <br />
      <span className="text-yellow-400">
        Captain Robert Benham
      </span>{" "}
      recovered and settled near Cincinnati. He lived to old age as a respected
      frontier leader.
      <br />
      <br />
      <span className="text-yellow-400">
        Private Basil Brown
      </span>{" "}
      recovered full use of his arms and lived a long life. Their partnership
      became a frontier legend.
    </p>

    <div className={`${CRT_STYLES.panel} mb-6 text-left max-w-sm`}>
      <h3 className="text-center font-bold mb-3 border-b border-[#33ff00] pb-2">
        SURVIVAL RECORD
      </h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <span>Days Survived:</span>
        <span className="text-right font-bold text-green-300">
          {stats.totalDays}
        </span>
        <span>Turkeys Shot:</span>
        <span className="text-right">{stats.turkeysKilled}</span>
        <span>Accuracy:</span>
        <span className="text-right">
          {stats.shotsFired > 0
            ? Math.round((stats.turkeysKilled / stats.shotsFired) * 100)
            : 0}
          %
        </span>
        <span>Meals Cooked:</span>
        <span className="text-right">{stats.mealsCooked}</span>
        <span>Fires Lit:</span>
        <span className="text-right">{stats.firesLit}</span>
        <span>Water Fetched:</span>
        <span className="text-right">{stats.waterFetched}</span>
      </div>
    </div>

    <button
      className={CRT_STYLES.btn}
      onClick={() => window.location.reload()}
    >
      PLAY AGAIN
    </button>
  </div>
);

/* ===================================================================
   MAIN APP
   =================================================================== */
export default function RogersDefeatGame() {
  const [phase, setPhase] = useState("INTRO");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const {
    survivors,
    journal,
    stats,
    nightEvents,
    showNightReport,
    dismissNightReport,
    performAction,
    endDay,
  } = useSurvivalGame(
    () => setPhase("GAME_OVER"),
    () => setPhase("VICTORY"),
    showToast,
    null
  );

  return (
    <AutoScaler>
      {/* Fullscreen Toggle */}
      <button
        onClick={() => {
          if (document.fullscreenElement) {
            document.exitFullscreen?.();
          } else {
            document.documentElement.requestFullscreen?.();
          }
        }}
        className="absolute top-3 right-3 z-50 p-1.5 border border-[#33ff00] hover:bg-[#33ff00] hover:text-black opacity-40 hover:opacity-100 transition-opacity cursor-pointer"
        title="Toggle Fullscreen"
      >
        <Maximize className="w-5 h-5" />
      </button>

      {/* Toast */}
      <Toast message={toast} />

      {/* Phase Router */}
      {phase === "INTRO" && (
        <IntroScene onStart={() => setPhase("JOURNEY")} />
      )}

      {phase === "JOURNEY" && (
        <JourneyScene showToast={showToast} onComplete={() => setPhase("AMBUSH")} />
      )}

      {phase === "AMBUSH" && (
        <AmbushScene
          onChoice={(choice) => {
            if (choice === "LAND") {
              showToast("HISTORICALLY ACCURATE CHOICE... BUT FATAL.");
            } else {
              showToast("The river current drags you to the sandbar anyway...");
            }
            setTimeout(() => setPhase("DISASTER"), 2500);
          }}
        />
      )}

      {phase === "DISASTER" && (
        <DisasterScene onContinue={() => setPhase("SURVIVAL")} />
      )}

      {phase === "SURVIVAL" && (
        <SurvivalScene
          survivors={survivors}
          onAction={performAction}
          onEndDay={endDay}
          nightEvents={nightEvents}
          showNightReport={showNightReport}
          dismissNightReport={dismissNightReport}
          journal={journal}
          stats={stats}
        />
      )}

      {phase === "GAME_OVER" && <GameOverScene stats={stats} />}

      {phase === "VICTORY" && <VictoryScene stats={stats} />}
    </AutoScaler>
  );
}
