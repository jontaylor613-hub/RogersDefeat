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
  const isInverse = label === "Hunger" || label === "Thirst"; // high = bad
  const isCritical = pct < 25;
  const isDanger = isInverse ? pct > 75 : false;

  return (
    <div className="w-full mb-1">
      <div className="flex justify-between text-[10px] mb-0.5 uppercase tracking-wider opacity-90">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className={isDanger || (isCritical && !isInverse) ? "text-red-400 font-bold" : ""}>
          {Math.round(value)}/{max}
        </span>
      </div>
      <div className="h-1.5 w-full border border-[#33ff00]/30 bg-[#001100] overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            isDanger
              ? "bg-red-500 animate-pulse"
              : isCritical && !isInverse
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
    <div className="absolute top-16 left-1/2 z-50 pointer-events-none animate-slideDown">
      <div className="border border-[#33ff00]/50 bg-[#0a140a]/95 px-6 py-3 text-base text-center min-w-[280px] max-w-[550px] shadow-[0_0_20px_rgba(51,255,0,0.1)]">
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
      <div className="absolute inset-0 pointer-events-none z-20 bg-gray-400/15" />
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
    <div className="flex flex-col items-center justify-center h-full text-center px-12 z-10 vignette">
      <div className="mb-4 opacity-30">
        <Skull className="w-14 h-14 mx-auto" />
      </div>
      <h1 className="text-6xl mb-1 font-bold animate-glow-pulse tracking-tight">
        ROGERS' DEFEAT
      </h1>
      <div className="w-32 h-px bg-[#33ff00]/30 mx-auto mb-2" />
      <p className="text-xs opacity-50 mb-8 tracking-[0.4em] uppercase">
        A Frontier Survival Game
      </p>
      <div className="text-base mb-10 max-w-xl leading-relaxed opacity-90">
        <TypewriterText
          text={`${CONFIG.START_DATE}. The Ohio River.\n\nCaptain David Rogers is returning upriver with vital Spanish gunpowder for the Revolution. But Simon Girty and 130 Shawnee and Wyandot warriors are waiting in the trees along the Kentucky shore...\n\nTwo wounded soldiers must survive together — one who cannot walk, and one who cannot use his hands.`}
          speed={25}
          onComplete={() => setShowButton(true)}
        />
      </div>
      {showButton && (
        <button
          className={`${CRT_STYLES.btn} text-lg px-10 py-3 animate-fadeInUp`}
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
  const [strokeCount, setStrokeCount] = useState(0);

  // Dynamic sweet spot: changes position & size each stroke to add challenge
  const [sweetSpot, setSweetSpot] = useState({ start: 33, width: 47 });

  const generateSweetSpot = useCallback((strokes) => {
    // As strokes increase, the sweet spot shrinks and moves
    const minWidth = 18;
    const maxWidth = 44;
    const width = Math.max(minWidth, maxWidth - strokes * 2.5);
    const maxStart = 100 - width - 5;
    const start = 5 + Math.random() * Math.max(0, maxStart - 5);
    return { start, width };
  }, []);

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

    // Calculate sweet spot boundaries in terms of holdTime (0-15 range mapped to 0-100%)
    const barPct = Math.min(100, (holdTime / 15) * 100);
    const inSweet = barPct >= sweetSpot.start && barPct <= sweetSpot.start + sweetSpot.width;
    const nearSweet =
      barPct >= sweetSpot.start - 10 && barPct <= sweetSpot.start + sweetSpot.width + 10;

    let gain = 0;
    let msg = "";

    if (inSweet) {
      gain = 12 + combo * 2;
      msg = combo > 2 ? "⚡ PERFECT COMBO!" : "✦ STRONG STROKE!";
      setCombo((c) => c + 1);
      setLastResult("perfect");
      SFX.hit();
    } else if (nearSweet) {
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

    const newStrokeCount = strokeCount + 1;
    setStrokeCount(newStrokeCount);
    setSweetSpot(generateSweetSpot(newStrokeCount));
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
  const inSweet = barWidth >= sweetSpot.start && barWidth <= sweetSpot.start + sweetSpot.width;

  return (
    <div className="flex flex-col h-full p-8 relative z-10">
      {/* Header */}
      <div className="text-center mb-4">
        <h2 className="text-4xl font-bold tracking-wide">THE OHIO RIVER</h2>
        <p className="opacity-60 text-sm mt-1 tracking-wider">
          October 1779 — Poling upstream toward the Licking River
        </p>
      </div>

      {/* Main content area */}
      <div className="flex-grow relative border border-[#33ff00]/40 bg-[#000a00] overflow-hidden flex flex-col items-center justify-between py-8">
        {/* River background animation */}
        <div className="absolute inset-0 opacity-10">
          {Array.from({ length: 10 }).map((_, i) => (
            <Waves
              key={i}
              className="absolute text-blue-400"
              style={{
                left: `${i * 10}%`,
                top: `${30 + Math.sin(i) * 20}%`,
                animation: `pulse ${2 + i * 0.3}s ease-in-out infinite`,
              }}
            />
          ))}
        </div>

        {/* Ship + combo indicator */}
        <div className="flex flex-col items-center z-10">
          <Ship
            className={`w-20 h-20 transition-all duration-300 ${
              isPoling ? "scale-110 text-yellow-400" : "opacity-80"
            }`}
          />
          {combo > 1 && (
            <span className="text-yellow-400 text-xs font-bold animate-pulse mt-1 tracking-widest">
              COMBO ×{combo}
            </span>
          )}
        </div>

        {/* Timing bar — with more vertical spacing */}
        <div className="w-3/4 z-10">
          <div className="text-center text-xs opacity-50 mb-2 uppercase tracking-widest">
            Hold &amp; release in the green zone
          </div>
          <div
            className="h-14 border border-[#33ff00]/60 relative cursor-pointer select-none bg-black/80 overflow-hidden rounded-sm"
            onMouseDown={handleStart}
            onMouseUp={handleStop}
            onMouseLeave={() => {
              if (isPoling) handleStop();
            }}
            onTouchStart={handleStart}
            onTouchEnd={handleStop}
          >
            {/* Sweet spot indicator — dynamic position & size */}
            <div
              className="absolute top-0 h-full bg-green-800/40 border-l border-r border-green-500/70 transition-all duration-500"
              style={{
                left: `${sweetSpot.start}%`,
                width: `${sweetSpot.width}%`,
              }}
            />

            {/* Power bar fill */}
            <div
              className={`absolute bottom-0 left-0 h-full transition-all duration-75 ${
                inSweet
                  ? "bg-green-500/70"
                  : barWidth > 85
                  ? "bg-red-500/60"
                  : "bg-yellow-500/40"
              }`}
              style={{ width: `${barWidth}%` }}
            />

            {/* Instructions */}
            <div className="absolute inset-0 flex items-center justify-center text-lg pointer-events-none font-bold tracking-wider">
              {isPoling ? (
                <span className={inSweet ? "text-green-300" : "text-[#33ff00]/80"}>
                  {inSweet ? "✦ RELEASE! ✦" : "HOLD..."}
                </span>
              ) : (
                <span className="animate-pulse opacity-70">CLICK &amp; HOLD TO POLE</span>
              )}
            </div>
          </div>
          {/* Last stroke feedback */}
          {lastResult && (
            <div className="text-center mt-1 text-xs">
              {lastResult === "perfect" && <span className="text-green-400">● Perfect</span>}
              {lastResult === "ok" && <span className="text-yellow-400">● Close</span>}
              {lastResult === "bad" && <span className="text-red-400">● Missed</span>}
            </div>
          )}
        </div>

        {/* Progress bar — separated clearly below */}
        <div className="w-3/4 z-10">
          <div className="flex justify-between text-xs mb-1 opacity-70 uppercase tracking-wider">
            <span>Distance to Licking River</span>
            <span className="font-bold">{Math.round(progress)}%</span>
          </div>
          <div className="h-2.5 w-full border border-[#33ff00]/50 bg-[#002200]">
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
  <div className="flex flex-col items-center justify-center h-full p-8 text-center z-10 vignette">
    <AlertTriangle className="w-16 h-16 mb-4 text-yellow-500 animate-pulse" />
    <h2 className="text-5xl mb-2 font-bold tracking-tight">CONTACT!</h2>
    <div className="w-24 h-px bg-yellow-500/40 mx-auto mb-6" />
    <p className="text-base mb-8 max-w-2xl leading-relaxed opacity-90">
      You spot a few canoes paddling near the mouth of the Licking River
      on the Kentucky shore. It looks like a small party. You could cut
      them off if you land on the sandbar...
    </p>
    <p className="text-yellow-400/70 text-xs mb-8 italic tracking-wide">
      This moment decided the fate of 70 men.
    </p>
    <div className="flex gap-4">
      <button
        className={`${CRT_STYLES.btn} px-6 py-3 border-yellow-500/60 text-yellow-400 hover:bg-yellow-500 hover:text-black`}
        onClick={() => {
          SFX.click();
          onChoice("LAND");
        }}
      >
        <span className="flex items-center gap-2 text-sm">
          <Swords className="w-4 h-4" />
          LAND &amp; ATTACK
        </span>
        <span className="text-[10px] block opacity-50 mt-1">
          Historical Choice
        </span>
      </button>
      <button
        className={`${CRT_STYLES.btn} px-6 py-3`}
        onClick={() => {
          SFX.click();
          onChoice("RIVER");
        }}
      >
        <span className="flex items-center gap-2 text-sm">
          <Ship className="w-4 h-4" />
          STAY IN RIVER
        </span>
        <span className="text-[10px] block opacity-50 mt-1">Flee Upstream</span>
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
      text: "As your boats hit the sandbar on the Kentucky shore, 130 Shawnee and Wyandot warriors erupt from the treeline. Crossfire shreds the company. Captain Rogers is killed. The gunpowder is lost.",
      color: "text-red-500",
    },
    {
      icon: <Users className="w-20 h-20 text-yellow-500" />,
      title: "THE SURVIVORS",
      text: "In the chaos, two wounded soldiers crawl into the Kentucky woods south of the river. Captain Robert Benham — shot through both hips, cannot walk. Private Basil Brown — shot through both arms, cannot use his hands.",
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
    <div className="flex flex-col items-center justify-center h-full p-8 text-center z-10 vignette">
      <div className="animate-fadeInUp" key={step}>
        {current.icon}
        <h2 className={`text-4xl font-bold mt-4 mb-2 tracking-tight ${current.color}`}>
          {current.title}
        </h2>
        <div className={`w-20 h-px mx-auto mb-6 ${current.color === "text-red-500" ? "bg-red-500/40" : current.color === "text-yellow-500" ? "bg-yellow-500/40" : "bg-green-400/40"}`} />
        <p className="max-w-xl text-base leading-relaxed mb-8 opacity-90">{current.text}</p>
      </div>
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
          className={`${CRT_STYLES.btn} text-lg px-8 py-3 animate-fadeInUp`}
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
    <div className={`${CRT_STYLES.panel} max-w-md w-full mx-4 animate-fadeInUp`}>
      <div className="flex items-center gap-3 mb-4 border-b border-[#33ff00]/30 pb-3">
        <Moon className="w-6 h-6 text-blue-400" />
        <h3 className="text-lg font-bold tracking-wider">NIGHT {day} REPORT</h3>
      </div>

      <div className="space-y-1.5 mb-4 max-h-40 overflow-y-auto">
        {events.map((evt, i) => (
          <div key={i} className="text-xs flex items-start gap-2 leading-relaxed">
            <span className="text-[#33ff00]/50 shrink-0">▸</span>
            <span className="opacity-85">{evt}</span>
          </div>
        ))}
      </div>

      {historicalFact && (
        <div className="border border-yellow-500/30 bg-yellow-900/10 p-3 mb-4">
          <div className="flex items-center gap-2 mb-1.5 text-yellow-400 text-xs font-bold tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            {historicalFact.title}
          </div>
          <p className="text-[11px] text-yellow-200/70 leading-relaxed">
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
    <div className={`${CRT_STYLES.panel} max-w-md w-full mx-4 max-h-[500px] flex flex-col animate-fadeInUp`}>
      <div className="flex items-center justify-between mb-3 border-b border-[#33ff00]/30 pb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 opacity-70" />
          <h3 className="text-base font-bold tracking-wider">SURVIVAL JOURNAL</h3>
        </div>
        <button
          className="text-[10px] border border-[#33ff00]/40 px-2 py-0.5 hover:bg-[#33ff00] hover:text-black transition-all cursor-pointer uppercase tracking-wider"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <div className="flex-grow overflow-y-auto space-y-0.5">
        {journal.length === 0 ? (
          <p className="text-xs opacity-40 italic">No entries yet...</p>
        ) : (
          journal.map((entry, i) => (
            <div key={i} className="text-[11px] flex items-start gap-2 py-1 border-b border-[#33ff00]/10">
              <span className="text-[#33ff00]/40 shrink-0">▸</span>
              <span className="opacity-80">{entry}</span>
            </div>
          ))
        )}
      </div>
    </div>
  </div>
);

/* ===================================================================
   SCENE: SURVIVAL TUTORIAL
   =================================================================== */
const SurvivalTutorial = ({ onDismiss }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "SURVIVAL MODE",
      icon: <Shield className="w-10 h-10 text-[#33ff00]" />,
      content: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            You control two wounded soldiers stranded on the <span className="text-green-300 font-bold">Kentucky shore</span> who must work together to survive
            until rescue arrives.
          </p>
          <p className="opacity-70">
            Each day gives you <span className="text-yellow-400">12 hours of daylight</span>. Every action costs time. 
            When the light is gone, you must end the day.
          </p>
          <p className="opacity-70">
            Watch your <span className="text-cyan-300">thirst</span> — dehydration kills faster than hunger on the frontier.
          </p>
        </div>
      ),
    },
    {
      title: "CPT. BENHAM — THE ARMS",
      icon: <Crosshair className="w-10 h-10 text-yellow-400" />,
      content: (
        <div className="space-y-3 text-sm leading-relaxed">
          <div className="flex items-start gap-3 border border-yellow-500/30 bg-yellow-900/10 p-3 rounded">
            <div className="shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <span className="font-bold text-yellow-400">Shot through both hips</span> — he cannot walk or stand.
              He can only use his <span className="text-green-300 font-bold">arms and hands</span>.
            </div>
          </div>
          <div className="space-y-1.5 ml-1">
            <div className="flex items-center gap-2"><Crosshair className="w-3.5 h-3.5 text-green-400 shrink-0" /> <span><span className="text-green-300">Shoot Rifle</span> — Fires at flushed game</span></div>
            <div className="flex items-center gap-2"><Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" /> <span><span className="text-green-300">Light Fire</span> — Strikes flint to start a fire</span></div>
            <div className="flex items-center gap-2"><Utensils className="w-3.5 h-3.5 text-yellow-400 shrink-0" /> <span><span className="text-green-300">Cook Meat</span> — Roasts raw game over the fire</span></div>
            <div className="flex items-center gap-2"><Feather className="w-3.5 h-3.5 text-blue-400 shrink-0" /> <span><span className="text-green-300">Apply Herbs</span> — Treats wounds with poultices</span></div>
          </div>
        </div>
      ),
    },
    {
      title: "PVT. BROWN — THE LEGS",
      icon: <Users className="w-10 h-10 text-blue-400" />,
      content: (
        <div className="space-y-3 text-sm leading-relaxed">
          <div className="flex items-start gap-3 border border-blue-500/30 bg-blue-900/10 p-3 rounded">
            <div className="shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <span className="font-bold text-blue-400">Shot through both arms</span> — he cannot grip, carry, or use his hands.
              He can only use his <span className="text-green-300 font-bold">legs and feet</span>.
            </div>
          </div>
          <div className="space-y-1.5 ml-1">
            <div className="flex items-center gap-2"><Target className="w-3.5 h-3.5 text-red-400 shrink-0" /> <span><span className="text-green-300">Flush Game</span> — Kicks brush to scare out game</span></div>
            <div className="flex items-center gap-2"><Trees className="w-3.5 h-3.5 text-green-600 shrink-0" /> <span><span className="text-green-300">Kick Wood</span> — Breaks branches with his feet</span></div>
            <div className="flex items-center gap-2"><Droplets className="w-3.5 h-3.5 text-blue-400 shrink-0" /> <span><span className="text-green-300">Fetch Water</span> — Carries a hat to the creek by mouth</span></div>
            <div className="flex items-center gap-2"><Eye className="w-3.5 h-3.5 text-purple-400 shrink-0" /> <span><span className="text-green-300">Scout Area</span> — Walks the perimeter for resources</span></div>
            <div className="flex items-center gap-2"><Skull className="w-3.5 h-3.5 text-gray-400 shrink-0" /> <span><span className="text-green-300">Search Bodies</span> — Search fallen soldiers for ammo &amp; supplies</span></div>
          </div>
        </div>
      ),
    },
    {
      title: "TOGETHER THEY SURVIVE",
      icon: <Heart className="w-10 h-10 text-red-400" />,
      content: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            Neither man can survive alone. <span className="text-yellow-400">Brown flushes the game, Benham shoots it.</span>{" "}
            <span className="text-yellow-400">Brown fetches water, Benham cooks the food.</span>
          </p>
          <div className="space-y-1.5 ml-1">
            <div className="flex items-center gap-2"><Utensils className="w-3.5 h-3.5 text-cyan-400 shrink-0" /> <span><span className="text-cyan-300">Share Food</span> — Split rations between both men</span></div>
            <div className="flex items-center gap-2"><Droplets className="w-3.5 h-3.5 text-cyan-400 shrink-0" /> <span><span className="text-cyan-300">Drink Water</span> — Quench thirst from water supply</span></div>
            <div className="flex items-center gap-2"><Tent className="w-3.5 h-3.5 text-blue-400 shrink-0" /> <span><span className="text-blue-300">Build Shelter</span> — Reduces weather damage at night</span></div>
            <div className="flex items-center gap-2"><Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" /> <span><span className="text-orange-300">Signal Fire</span> — Boosts rescue chance significantly</span></div>
            <div className="flex items-center gap-2"><MessageCircle className="w-3.5 h-3.5 text-purple-400 shrink-0" /> <span><span className="text-purple-300">Talk</span> — Boosts morale to keep fighting</span></div>
          </div>
          <p className="text-xs opacity-60 mt-2 border-t border-gray-700 pt-2">
            Keep both men fed, hydrated, healthy, and hopeful. Build signal fires to attract rescue. Survive long enough, and a passing flatboat on the Ohio will find you.
          </p>
        </div>
      ),
    },
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="absolute inset-0 z-40 bg-black/95 flex items-center justify-center">
      <div className="max-w-lg w-full mx-4">
        {/* Step dots */}
        <div className="flex justify-center gap-2 mb-4">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all ${
                i === step ? "bg-[#33ff00] scale-125" : i < step ? "bg-[#33ff00]/40" : "bg-gray-700"
              }`}
            />
          ))}
        </div>

        <div className={`${CRT_STYLES.panel}`}>
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#33ff00]/30">
            {current.icon}
            <h3 className="text-xl font-bold tracking-wider">{current.title}</h3>
          </div>

          <div className="mb-6 min-h-[180px]">{current.content}</div>

          <div className="flex justify-between items-center">
            {step > 0 ? (
              <button
                className="text-xs border border-[#33ff00]/40 text-[#33ff00]/60 px-3 py-1.5 hover:bg-[#33ff00]/10 transition-all cursor-pointer uppercase tracking-wider"
                onClick={() => setStep((s) => s - 1)}
              >
                ← Back
              </button>
            ) : (
              <div />
            )}
            {isLast ? (
              <button
                className={`${CRT_STYLES.btn} animate-pulse`}
                onClick={() => {
                  SFX.click();
                  onDismiss();
                }}
              >
                BEGIN SURVIVAL
              </button>
            ) : (
              <button
                className={CRT_STYLES.btn}
                onClick={() => {
                  SFX.click();
                  setStep((s) => s + 1);
                }}
              >
                NEXT →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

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
    bodiesSearched,
  } = survivors;

  const [showJournal, setShowJournal] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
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

      {/* Tutorial overlay */}
      {showTutorial && <SurvivalTutorial onDismiss={() => setShowTutorial(false)} />}

      {/* Journal overlay */}
      {showJournal && (
        <JournalPanel journal={journal} onClose={() => setShowJournal(false)} />
      )}

      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-2 bg-[#060e06] border-b border-[#33ff00]/40 shrink-0">
        <div className="flex items-center gap-5">
          <span className="text-sm font-bold tracking-wider">DAY {daysSurvived + 1}</span>
          <span className="text-xs flex items-center gap-1 opacity-80">
            <Sun className="w-3.5 h-3.5 text-yellow-400" />
            {daylight}h remaining
          </span>
          <span className="text-xs opacity-70">{weatherData.icon} {weatherData.label}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-xs flex items-center gap-1 opacity-80">
            <Compass className="w-3.5 h-3.5" />
            Rescue: <span className={rescueProgress > 70 ? "text-green-300 font-bold" : ""}>{Math.round(rescueProgress)}%</span>
          </div>
          {shelterBuilt && (
            <span className="text-[10px] flex items-center gap-1 text-blue-400/80">
              <Tent className="w-3 h-3" /> Shelter
            </span>
          )}
          {signalFireLit && (
            <span className="text-[10px] flex items-center gap-1 text-orange-400 animate-pulse">
              <Flame className="w-3 h-3" /> Signal
            </span>
          )}
          <button
            className="text-[10px] border border-[#33ff00]/40 px-2 py-0.5 hover:bg-[#33ff00] hover:text-black cursor-pointer transition-all tracking-wider uppercase"
            onClick={() => setShowJournal(true)}
          >
            Journal
          </button>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-grow flex p-3 gap-2.5 overflow-hidden">
        {/* Left column: Character cards */}
        <div className="w-52 flex flex-col gap-1.5 shrink-0 overflow-y-auto">
          {/* Benham Card */}
          <div className="border border-[#33ff00]/30 bg-[#0a140a]/90 p-2.5">
            <div className="flex items-center gap-2 border-b border-[#33ff00]/20 pb-1.5 mb-2">
              <Crosshair className="w-4 h-4 opacity-70" />
              <div>
                <h3 className="text-xs font-bold leading-tight tracking-wide">
                  {CHARACTERS.BENHAM.name}
                </h3>
                <div className="text-[9px] text-[#33ff00]/50 uppercase tracking-wider">
                  Arms Only
                </div>
              </div>
            </div>
            <ProgressBar
              label="Health"
              value={benham.health}
              max={100}
              icon={<Heart className="w-2.5 h-2.5" />}
            />
            <ProgressBar
              label="Thirst"
              value={benham.thirst}
              max={100}
              color="bg-cyan-400"
              icon={<Droplets className="w-2.5 h-2.5" />}
            />
            <ProgressBar
              label="Hunger"
              value={benham.hunger}
              max={100}
              color="bg-yellow-500"
              icon={<Utensils className="w-2.5 h-2.5" />}
            />
            <ProgressBar
              label="Morale"
              value={benham.morale}
              max={100}
              color="bg-blue-400"
              icon={<Sparkles className="w-2.5 h-2.5" />}
            />
          </div>

          {/* Brown Card */}
          <div className="border border-[#33ff00]/30 bg-[#0a140a]/90 p-2.5">
            <div className="flex items-center gap-2 border-b border-[#33ff00]/20 pb-1.5 mb-2">
              <Users className="w-4 h-4 opacity-70" />
              <div>
                <h3 className="text-xs font-bold leading-tight tracking-wide">
                  {CHARACTERS.BROWN.name}
                </h3>
                <div className="text-[9px] text-[#33ff00]/50 uppercase tracking-wider">
                  Legs Only
                </div>
              </div>
            </div>
            <ProgressBar
              label="Health"
              value={brown.health}
              max={100}
              icon={<Heart className="w-2.5 h-2.5" />}
            />
            <ProgressBar
              label="Thirst"
              value={brown.thirst}
              max={100}
              color="bg-cyan-400"
              icon={<Droplets className="w-2.5 h-2.5" />}
            />
            <ProgressBar
              label="Hunger"
              value={brown.hunger}
              max={100}
              color="bg-yellow-500"
              icon={<Utensils className="w-2.5 h-2.5" />}
            />
            <ProgressBar
              label="Morale"
              value={brown.morale}
              max={100}
              color="bg-blue-400"
              icon={<Sparkles className="w-2.5 h-2.5" />}
            />
          </div>

          {/* Rescue progress */}
          <div className="border border-[#33ff00]/30 bg-[#0a140a]/90 p-2.5">
            <div className="text-[10px] text-center mb-1 uppercase tracking-wider font-bold opacity-80">
              Rescue Progress
            </div>
            <div className="h-3 w-full border border-[#33ff00]/30 bg-[#001100] overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ${
                  rescueProgress > 70
                    ? "bg-green-400 animate-pulse"
                    : "bg-[#33ff00]"
                }`}
                style={{ width: `${Math.min(100, rescueProgress)}%` }}
              />
            </div>
            <div className="text-center text-[10px] mt-1 opacity-70">
              {Math.round(rescueProgress)}%
            </div>
          </div>
        </div>

        {/* Center: Camp Visualization */}
        <div
          className="flex-grow relative overflow-hidden border border-[#33ff00]/20"
          style={{
            backgroundColor:
              daylight > 8
                ? "#050a05"
                : daylight > 4
                ? "#030603"
                : "#020302",
          }}
        >
          {/* Daylight visual */}
          <div
            className="absolute inset-0 transition-all duration-1000"
            style={{
              background: `radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,${
                1 - daylight / 14
              }) 100%)`,
            }}
          />

          {/* Weather text */}
          <div className="absolute top-3 left-3 text-[10px] opacity-40 italic tracking-wide">
            {weatherData.description}
          </div>

          {/* Daylight meter */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 border border-[#33ff00]/20 px-2 py-0.5 bg-black/50 text-xs">
            {daylight > 6 ? (
              <Sun className="w-3 h-3 text-yellow-400" />
            ) : daylight > 0 ? (
              <Sun className="w-3 h-3 text-orange-400" />
            ) : (
              <Moon className="w-3 h-3 text-blue-400" />
            )}
            <span className={`${daylight <= 2 ? "text-red-400 animate-pulse" : "opacity-80"}`}>
              {daylight}h
            </span>
          </div>

          {/* Scene layout */}
          <div className="relative w-full h-full flex items-end justify-around px-10 pb-8 pt-14">
            {/* Trees / Forest */}
            <div className="absolute top-10 left-6 opacity-20 flex gap-2">
              <Trees className="w-10 h-10" />
              <Trees className="w-12 h-12" />
              <Trees className="w-8 h-8" />
            </div>
            <div className="absolute top-8 right-6 opacity-15 flex gap-2">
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
            <div className="absolute bottom-3 right-3 opacity-15 flex gap-1">
              <Waves className="w-8 h-8 text-blue-400" />
              <Waves className="w-8 h-8 text-blue-400" />
              <Waves className="w-8 h-8 text-blue-400" />
            </div>

            {/* Inventory display */}
            <div className="absolute bottom-3 left-3 p-2.5 bg-black/70 border border-[#33ff00]/15 text-[9px] space-y-0.5">
              <div className="font-bold text-[10px] mb-1 border-b border-[#33ff00]/15 pb-1 uppercase tracking-wider opacity-70">
                Inventory
              </div>
              <div className="flex justify-between gap-3">
                <span className="opacity-60">Bullets</span>
                <span className={inventory.bullets <= 1 ? "text-red-400 font-bold" : ""}>
                  {inventory.bullets}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="opacity-60">Raw Meat</span>
                <span>{inventory.rawMeat}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="opacity-60">Cooked</span>
                <span>{inventory.cookedMeat}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="opacity-60">Water</span>
                <span>{inventory.water}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="opacity-60">Herbs</span>
                <span>{inventory.herbs}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="opacity-60">Wood</span>
                <span>{inventory.wood}</span>
              </div>
              {inventory.bark > 0 && (
                <div className="flex justify-between gap-3">
                  <span className="opacity-60">Bark</span>
                  <span>{inventory.bark}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Action Menu */}
        <div className="w-48 flex flex-col gap-0.5 shrink-0 overflow-y-auto">
          <div className="bg-[#33ff00]/90 text-black text-center font-bold py-1 text-[10px] uppercase tracking-[0.2em]">
            Actions
          </div>

          {/* Brown Actions */}
          <p className="text-[9px] text-center border-b border-[#33ff00]/15 pb-0.5 mt-1 opacity-50 uppercase tracking-wider">
            Brown — Legs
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
          <ActionButton
            label="SEARCH BODIES"
            cost="4h"
            onClick={() => onAction("SEARCH_BODIES")}
            disabled={daylight < 4 || daysSurvived >= 3 || bodiesSearched >= 3}
            icon={<Skull className="w-3 h-3" />}
          />

          {/* Benham Actions */}
          <p className="text-[9px] text-center border-b border-[#33ff00]/15 pb-0.5 mt-1.5 opacity-50 uppercase tracking-wider">
            Benham — Arms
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
          <p className="text-[9px] text-center border-b border-[#33ff00]/15 pb-0.5 mt-1.5 opacity-50 uppercase tracking-wider">
            Together
          </p>
          <ActionButton
            label="SHARE FOOD"
            cost="1h"
            onClick={() => onAction("SHARE_MEAL")}
            disabled={inventory.cookedMeat <= 0}
            accent="cyan"
          />
          <ActionButton
            label="DRINK WATER"
            cost="1h"
            onClick={() => onAction("DRINK_WATER")}
            disabled={inventory.water <= 0}
            accent="cyan"
            icon={<Droplets className="w-3 h-3" />}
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

          <div className="mt-auto pt-1.5">
            <button
              className="w-full text-[10px] py-1.5 bg-[#0a0000] border border-red-600/50 text-red-500 hover:bg-red-600 hover:text-black transition-all duration-150 uppercase tracking-widest active:translate-y-0.5 cursor-pointer"
              onClick={() => {
                SFX.endDay();
                onEndDay();
              }}
            >
              <span className="flex items-center justify-center gap-1.5">
                <Moon className="w-3 h-3" /> End Day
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
    cyan: "border-cyan-600/50 text-cyan-400 hover:bg-cyan-600",
    blue: "border-blue-600/50 text-blue-400 hover:bg-blue-600",
    orange: "border-orange-600/50 text-orange-400 hover:bg-orange-600",
    green: "border-green-600/50 text-green-400 hover:bg-green-600",
    purple: "border-purple-500/50 text-purple-400 hover:bg-purple-500",
  };

  return (
    <button
      className={`w-full text-[10px] py-1 px-2 border bg-[#001100] transition-all duration-100 uppercase tracking-wider active:translate-y-0.5 flex items-center justify-between gap-1 cursor-pointer
        ${
          accent
            ? accentColors[accent]
            : "border-[#33ff00]/40 text-[#33ff00] hover:bg-[#33ff00]"
        }
        ${highlight ? "animate-pulse border-red-500 text-red-400 hover:bg-red-500" : ""}
        hover:text-black
        disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:bg-[#001100] disabled:hover:text-current`}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="flex items-center gap-1">
        {icon}
        {label}
      </span>
      <span className="opacity-40 text-[8px]">{cost}</span>
    </button>
  );
};

/* ===================================================================
   SCENE: GAME OVER
   =================================================================== */
const GameOverScene = ({ stats }) => (
  <div className="flex flex-col items-center justify-center h-full text-center p-8 z-10 vignette">
    <Skull className="w-16 h-16 mb-3 text-red-600/80" />
    <h1 className="text-5xl text-red-600 font-bold mb-2 tracking-tight">
      DIED IN THE WILDERNESS
    </h1>
    <div className="w-24 h-px bg-red-600/30 mx-auto mb-4" />
    <p className="text-sm mb-6 max-w-md opacity-70 leading-relaxed">
      Benham and Brown could not survive their wounds.
      The Kentucky wilderness claims two more souls.
    </p>

    <div className={`${CRT_STYLES.panel} mb-6 text-left max-w-xs`}>
      <h3 className="text-center font-bold mb-3 border-b border-[#33ff00]/30 pb-2 text-xs tracking-wider">
        FINAL RECORD
      </h3>
      <div className="grid grid-cols-2 gap-1.5 text-xs">
        <span className="opacity-60">Days Survived</span>
        <span className="text-right">{stats.totalDays}</span>
        <span className="opacity-60">Turkeys Shot</span>
        <span className="text-right">{stats.turkeysKilled}</span>
        <span className="opacity-60">Shots Fired</span>
        <span className="text-right">{stats.shotsFired}</span>
        <span className="opacity-60">Meals Cooked</span>
        <span className="text-right">{stats.mealsCooked}</span>
        <span className="opacity-60">Fires Lit</span>
        <span className="text-right">{stats.firesLit}</span>
        <span className="opacity-60">Water Fetched</span>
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
  <div className="flex flex-col items-center justify-center h-full text-center p-8 z-10 vignette">
    <Ship className="w-14 h-14 mb-3 text-blue-400 animate-bounce" />
    <h1 className="text-5xl text-blue-400 font-bold mb-2 animate-glow-pulse tracking-tight">
      RESCUED!
    </h1>
    <div className="w-24 h-px bg-blue-400/30 mx-auto mb-5" />
    <p className="text-sm mb-4 max-w-md leading-relaxed opacity-90">
      A passing flatboat on the Ohio River spots your fire on the Kentucky shore and pulls ashore. You are brought to safety.
    </p>
    <div className="max-w-md text-xs leading-relaxed mb-6 space-y-2 opacity-80">
      <p>
        <span className="text-yellow-400 font-bold">Captain Robert Benham</span>{" "}
        recovered and settled near what would become Cincinnati. He lived to old age as a respected
        frontier leader and Kentucky pioneer.
      </p>
      <p>
        <span className="text-yellow-400 font-bold">Private Basil Brown</span>{" "}
        recovered full use of his arms and lived a long life. Their partnership
        became a frontier legend of the Kentucky wilderness.
      </p>
    </div>

    <div className={`${CRT_STYLES.panel} mb-6 text-left max-w-xs`}>
      <h3 className="text-center font-bold mb-3 border-b border-[#33ff00]/30 pb-2 text-xs tracking-wider">
        SURVIVAL RECORD
      </h3>
      <div className="grid grid-cols-2 gap-1.5 text-xs">
        <span className="opacity-60">Days Survived</span>
        <span className="text-right font-bold text-green-300">
          {stats.totalDays}
        </span>
        <span className="opacity-60">Turkeys Shot</span>
        <span className="text-right">{stats.turkeysKilled}</span>
        <span className="opacity-60">Accuracy</span>
        <span className="text-right">
          {stats.shotsFired > 0
            ? Math.round((stats.turkeysKilled / stats.shotsFired) * 100)
            : 0}
          %
        </span>
        <span className="opacity-60">Meals Cooked</span>
        <span className="text-right">{stats.mealsCooked}</span>
        <span className="opacity-60">Fires Lit</span>
        <span className="text-right">{stats.firesLit}</span>
        <span className="opacity-60">Water Fetched</span>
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
        className="absolute top-2 right-2 z-50 p-1 border border-[#33ff00]/30 hover:bg-[#33ff00] hover:text-black opacity-30 hover:opacity-100 transition-all cursor-pointer"
        title="Toggle Fullscreen"
      >
        <Maximize className="w-4 h-4" />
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
