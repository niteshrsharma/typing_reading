import { useEffect, useRef, useState } from "react";
import styles from "./Practice.module.css";
import lessons from "../../lessons";

const MIN_WPM = 20;
const MIN_ACCURACY = 95;

export default function Practice() {
  const [lessonId] = useState(1);
  const lesson = lessons.find((l) => l.id === lessonId) || lessons[0];

  const [partIndex, setPartIndex] = useState(0);
  const [wordPointer, setWordPointer] = useState(0);
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState(null);

  const [learnReading, setLearnReading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [stats, setStats] = useState({ wpm: 0, netWpm: 0, acc: 100 });
  const [errors, setErrors] = useState(0);
  const [totalTyped, setTotalTyped] = useState(0);
  const [message, setMessage] = useState("");

  const inputRef = useRef(null);

  /** 🔊 Speed Optimized Caches */
  const letterCache = useRef(new Map());
  const wordCache = useRef(new Map());
  const errorAudio = useRef(null);

  const allWords = lesson.words[partIndex].trim().split(/\s+/);
  const remainingWords = allWords.slice(wordPointer);
  const currentTarget = remainingWords[0];

  /* ---------------------------------------
      HEAVY PREPROCESSING (BACKGROUND CACHING)
  --------------------------------------- */
  useEffect(() => {
    // 1. Pre-load Error Sound (The "Ting")
    errorAudio.current = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
    errorAudio.current.volume = 0.3;

    if (!learnReading) return;

    // Clear caches to refresh for new lesson
    window.speechSynthesis.cancel();
    letterCache.current.clear();
    wordCache.current.clear();

    // 2. Pre-process Letters (Static cache for instant firing)
    "abcdefghijklmnopqrstuvwxyz1234567890,.!?' ".split("").forEach((char) => {
      const u = new SpeechSynthesisUtterance(char);
      u.rate = 1.0; 
      u.pitch = 1.1;
      u.onstart = () => setIsSpeaking(true);
      u.onend = () => setIsSpeaking(false);
      letterCache.current.set(char.toLowerCase(), u);
    });

    // 3. Background Word Caching (Entire Lesson Look-ahead)
    // We process ALL parts of the current lesson so the voice is ready immediately
    lesson.words.forEach((part) => {
      part.split(/\s+/).forEach((word) => {
        const clean = word.toLowerCase().trim();
        if (clean && !wordCache.current.has(clean)) {
          const u = new SpeechSynthesisUtterance(word);
          u.rate = 0.8;
          u.pitch = 1.1;
          u.onstart = () => setIsSpeaking(true);
          u.onend = () => setIsSpeaking(false);
          wordCache.current.set(clean, u);
        }
      });
    });
  }, [learnReading, lesson]);

  const speakCached = (cache, key) => {
    const utterance = cache.get(key.toLowerCase());
    if (!utterance) return;
    
    // Kill previous sounds to make the new one feel instant
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const playErrorTing = () => {
    if (errorAudio.current) {
      errorAudio.current.currentTime = 0; // Rewind to start for rapid clicks
      errorAudio.current.play().catch(() => {});
    }
  };

  /* ---------------------------------------
      PROGRESS & STATS
  --------------------------------------- */
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("typing_mastery_progress"));
    if (saved && saved[lessonId]) {
      setPartIndex(saved[lessonId]);
    }
  }, [lessonId]);

  useEffect(() => {
    if (!startTime || wordPointer === 0) return;
    const interval = setInterval(() => {
      const timeElapsed = (Date.now() - startTime) / 60000;
      const grossWpm = Math.round(wordPointer / timeElapsed);
      const errorRate = errors / timeElapsed;
      const netWpm = Math.max(0, Math.round(grossWpm - errorRate));
      const acc = totalTyped > 0 ? Math.round(((totalTyped - errors) / totalTyped) * 100) : 100;
      setStats({ wpm: grossWpm, netWpm, acc });
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, wordPointer, errors, totalTyped]);

  /* ---------------------------------------
      INPUT HANDLING (DICTATOR ENGINE)
  --------------------------------------- */
  const handleKeyDown = (e) => {
    // Start timer on first valid keypress
    if (!startTime && e.key.length === 1) setStartTime(Date.now());

    // 1. Handle Word Submission (Space/Enter)
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      const typed = input.trim();
      if (!typed) return;

      setTotalTyped((prev) => prev + 1);

      if (typed === currentTarget) {
        // Correct Word!
        if (learnReading) speakCached(wordCache.current, typed);
        setInput("");
        const nextPointer = wordPointer + 1;
        if (nextPointer >= allWords.length) {
          checkCompletion();
        } else {
          setWordPointer(nextPointer);
        }
      } else {
        // Wrong Word: Play "Ting", wipe input, count error
        setErrors((prev) => prev + 1);
        playErrorTing();
        setInput("");
      }
      return;
    }

    // 2. Handle Character Typing (Instant Dictation)
    if (e.key.length === 1) {
      const nextCharIndex = input.length;
      const expectedChar = currentTarget[nextCharIndex];

      if (e.key === expectedChar) {
        // CORRECT KEY: Dictate letter instantly from cache
        if (learnReading) speakCached(letterCache.current, e.key);
      } else {
        // WRONG KEY: Block input, play Ting, record error
        e.preventDefault();
        setErrors((prev) => prev + 1);
        setTotalTyped((prev) => prev + 1);
        playErrorTing();
      }
    }
  };

  /* ---------------------------------------
      COMPLETION & RESET
  --------------------------------------- */
  const checkCompletion = () => {
    const speedPass = learnReading || stats.netWpm >= MIN_WPM;
    const accuracyPass = stats.acc >= MIN_ACCURACY;

    if (speedPass && accuracyPass) {
      const nextPart = partIndex + 1;
      const progress = JSON.parse(localStorage.getItem("typing_mastery_progress")) || {};
      progress[lessonId] = nextPart;
      localStorage.setItem("typing_mastery_progress", JSON.stringify(progress));

      if (nextPart < lesson.words.length) {
        setPartIndex(nextPart);
        resetSession("Great job! You finished this part.");
      } else {
        setMessage("Lesson Fully Mastered! 🏆");
      }
    } else {
      const reason = !accuracyPass 
        ? "Try to be a bit more careful! Accuracy is key." 
        : `Great accuracy, but try to reach ${MIN_WPM} WPM to build speed!`;
      resetSession(reason);
    }
  };

  const resetSession = (msg) => {
    setMessage(msg);
    setWordPointer(0);
    setStartTime(null);
    setErrors(0);
    setTotalTyped(0);
    setInput("");
    setStats({ wpm: 0, netWpm: 0, acc: 100 });
  };

  const sectionRemaining = allWords.length - wordPointer;
  const totalParts = lesson.words.length;
  const overallPartsRemaining = totalParts - partIndex;

  return (
    <div className={styles.practice}>
      <button 
        className={`${styles.learnReadingBtn} ${learnReading ? styles.active : ""}`}
        onClick={() => {
            setLearnReading(!learnReading);
            resetSession(learnReading ? "Speed mode active." : "Reading mode active: Speed goal disabled.");
        }}
      >
        {learnReading ? "Reading Mode: ON" : "Learn Reading"}
      </button>

      <h1 style={{textAlign: "center", padding: "20px"}}>Press "Tab" to start typing</h1>
      
      <div className={styles.dashboard}>
        <div className={styles.statGroup}>
          <span className={styles.label}>GROSS WPM</span>
          <span className={styles.value}>{stats.wpm}</span>
        </div>
        <div className={styles.statGroup}>
          <span className={styles.label}>NET SPEED</span>
          <span className={styles.value + " " + styles.highlight}>{stats.netWpm}</span>
        </div>
        <div className={styles.statGroup}>
          <span className={styles.label}>ACCURACY</span>
          <span className={styles.value}>{stats.acc}%</span>
        </div>
      </div>

      <div className={styles.horizontalWrapper}>
        <div className={styles.wordStream}>
          {remainingWords.slice(0, 10).map((word, i) => (
            <span key={i} className={i === 0 ? styles.activeWord : styles.inactiveWord}>
              {word}
            </span>
          ))}
        </div>
      </div>

      <input
        ref={inputRef}
        type="text"
        className={styles.minimalInput}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type the word..."
        spellCheck="false"
        autoComplete="off"
        autoFocus
      />

      <div className={styles.progressFooter}>
        <p>Words left in section: <strong>{sectionRemaining}</strong></p>
        <p>Parts remaining in lesson: <strong>{overallPartsRemaining} of {totalParts}</strong></p>
      </div>
      
      {message && <div className={styles.toast}>{message}</div>}
    </div>
  );
}