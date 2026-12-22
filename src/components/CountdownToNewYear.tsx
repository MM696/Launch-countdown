import React, { useEffect, useState, useRef } from "react";
import Confetti from "react-confetti";
import BackgroundImg from "../assets/Tender Holy Family in Warm Impasto.png";
import HnyVideo from "../assets/hny-3.mp4";
// import WelcomeVideo from "../assets/welcome.mp4";
import IntroVideo from "../assets/ca6986483c30f5e7c07a20d3466c6b6b_720w.mp4";
import BgInterludeVideo from "../assets/81eb5207239d5907a6cb03658bdc3e62_720w.mp4";
import FinalCountdownVideo from "../assets/1222.mp4";
import MclenhubLogo from "../assets/1001192995.png";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

// ============================================
// SET YOUR TARGET DATE HERE
// ============================================
// Format: new Date(year, month - 1, day, hour, minute, second)
// Example: new Date(2026, 0, 1, 0, 0, 0) = January 1, 2026 at 00:00:00
// Example: new Date(2025, 11, 25, 12, 0, 0) = December 25, 2025 at 12:00:00
// Example: new Date(2025, 5, 15, 18, 30, 0) = June 15, 2025 at 18:30:00
const TARGET_DATE = new Date(2027, 0, 1, 0, 0, 0);
// ============================================

const YEAR_START = new Date(TARGET_DATE.getFullYear() - 1, 0, 1, 0, 0, 0);
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const NEW_YEAR_MESSAGE =
  "From all of us at MCLENHUB, we wish all parishioners of Holy Family a happy new year filled with good health, renewed energy, greater opportunites to learn, build and launch your dreams.";

const getTimeLeft = (): TimeLeft => {
  const timeDiff = Math.max(0, TARGET_DATE.getTime() - Date.now());
  return {
    days: Math.floor(timeDiff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((timeDiff % (1000 * 60)) / 1000),
  };
};

const getYearProgress = () => {
  const total = TARGET_DATE.getTime() - YEAR_START.getTime();
  const elapsed = Date.now() - YEAR_START.getTime();
  return Math.min(100, Math.max(0, (elapsed / total) * 100));
};

const RollingDigit: React.FC<{ digit: number }> = ({ digit }) => (
  <span className="digit-window">
    <span className="digit-strip" style={{ transform: `translateY(-${digit * 10}%)` }}>
      {DIGITS.map((d) => (
        <span key={d}>{d}</span>
      ))}
    </span>
  </span>
);

const TimeUnit: React.FC<{ value: number; label: string; accent?: boolean }> = ({
  value,
  label,
  accent,
}) => {
  const digits = String(value).padStart(2, "0").split("").map(Number);
  return (
    <div className="flex flex-col items-center">
      <div
        className={`flex font-display font-medium leading-none tracking-tight text-[clamp(3.5rem,10vw,9.5rem)] ${
          accent ? "digits-accent" : "text-white"
        }`}
      >
        {digits.map((d, i) => (
          <RollingDigit key={digits.length - i} digit={d} />
        ))}
      </div>
      <span className="mt-3 md:mt-5 text-[0.65rem] md:text-xs font-medium uppercase tracking-[0.4em] text-white/45">
        {label}
      </span>
    </div>
  );
};

const Separator = () => (
  <span className="hidden sm:block font-display font-light text-[clamp(2.5rem,7vw,7rem)] leading-none text-white/20 animate-blink -mt-8">
    :
  </span>
);

const CountdownToNewYear: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);
  const [yearProgress, setYearProgress] = useState(getYearProgress);
  const [showIntro, setShowIntro] = useState(true);
  const [showBgVideo, setShowBgVideo] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  // const [showWelcomeVideo, setShowWelcomeVideo] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const videoRef = useRef<HTMLVideoElement>(null);
  const bgVideoRef = useRef<HTMLVideoElement>(null);
  const finalVideoRef = useRef<HTMLVideoElement>(null);
  // const welcomeVideoRef = useRef<HTMLVideoElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateWindowSize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", updateWindowSize);
    return () => window.removeEventListener("resize", updateWindowSize);
  }, []);

  useEffect(() => {
    let timer: number;

    const updateCountdown = () => {
      const next = getTimeLeft();
      setTimeLeft(next);
      setYearProgress(getYearProgress());
      setShowConfetti(
        next.days === 0 && next.hours === 0 && next.minutes === 0 && next.seconds === 0
      );

      // Re-tick exactly when the displayed second changes (not 1s after mount),
      // so "00" appears on time instead of up to a second late.
      const remaining = TARGET_DATE.getTime() - Date.now();
      const delay = remaining > 0 ? remaining % 1000 || 1000 : 1000;
      timer = window.setTimeout(updateCountdown, delay + 5);
    };

    updateCountdown();
    return () => window.clearTimeout(timer);
  }, []);

  const handlePanelMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    panel.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const isNewYear = timeLeft.days === 0 && timeLeft.hours === 0 &&
                   timeLeft.minutes === 0 && timeLeft.seconds === 0;

  // Final 10 seconds before New Year (00:00:00:10 down to 00:00:00:01)
  const isFinalTenSeconds = timeLeft.days === 0 && timeLeft.hours === 0 &&
                            timeLeft.minutes === 0 && timeLeft.seconds >= 1 && timeLeft.seconds <= 10;

  // Play final 10-second countdown video
  useEffect(() => {
    if (isFinalTenSeconds && finalVideoRef.current) {
      finalVideoRef.current.currentTime = 0;
      finalVideoRef.current.play().catch((error) => {
        console.error("Error playing final countdown video:", error);
      });
    }
  }, [isFinalTenSeconds]);

  // Play video when countdown finishes
  useEffect(() => {
    if (isNewYear && videoRef.current) {
      videoRef.current.play().catch((error) => {
        console.error("Error playing video:", error);
      });
    }
  }, [isNewYear]);

  // After 5 seconds of Happy New Year display, reveal message letter by letter
  useEffect(() => {
    if (!isNewYear) {
      setTypedCount(0);
      return;
    }

    let typeInterval: number | undefined;
    setTypedCount(0);
    const startTimer = window.setTimeout(() => {
      typeInterval = window.setInterval(() => {
        setTypedCount((prev) => {
          if (prev >= NEW_YEAR_MESSAGE.length) {
            window.clearInterval(typeInterval);
            return prev;
          }
          return prev + 1;
        });
      }, 40);
    }, 5000);

    return () => {
      window.clearTimeout(startTimer);
      if (typeInterval !== undefined) window.clearInterval(typeInterval);
    };
  }, [isNewYear, NEW_YEAR_MESSAGE]);

  // Trigger background interlude video every minute when seconds hit 08
  useEffect(() => {
    if (showIntro || isNewYear || isFinalTenSeconds) return;

    if (timeLeft.seconds === 8 && !showBgVideo) {
      setShowBgVideo(true);
    }
  }, [showIntro, isNewYear, isFinalTenSeconds, timeLeft.seconds, showBgVideo]);

  useEffect(() => {
    if (showBgVideo && bgVideoRef.current) {
      bgVideoRef.current.currentTime = 0;
      bgVideoRef.current.play().catch((error) => {
        console.error("Error playing background video:", error);
      });
    }
  }, [showBgVideo]);

  // // Handle hny-3 video end - play welcome video
  // const handleHnyVideoEnd = () => {
  //   setShowWelcomeVideo(true);
  //   if (welcomeVideoRef.current) {
  //     welcomeVideoRef.current.play().catch((error) => {
  //       console.error("Error playing welcome video:", error);
  //     });
  //   }
  // };

  // // Play welcome video when it should be shown
  // useEffect(() => {
  //   if (showWelcomeVideo && welcomeVideoRef.current) {
  //     welcomeVideoRef.current.play().catch((error) => {
  //       console.error("Error playing welcome video:", error);
  //     });
  //   }
  // }, [showWelcomeVideo]);

  const targetYear = TARGET_DATE.getFullYear();

  return (
    <div
      className="min-h-screen w-full relative overflow-hidden flex items-center justify-center bg-[#07060d] text-white"
      data-interlude={showBgVideo && !showIntro && !isNewYear}
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${BackgroundImg})` }}
      />
      {/* Periodic background interlude video (every 1 minute) */}
      <video
        ref={bgVideoRef}
        src={BgInterludeVideo}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 pointer-events-none ${
          showBgVideo && !showIntro && !isNewYear ? "opacity-100" : "opacity-0"
        }`}
        muted
        playsInline
        onEnded={() => setShowBgVideo(false)}
      />
      {/* Warm dark scrim for readability */}
      <div className="scrim absolute inset-0 bg-gradient-to-b from-[#07060d]/45 via-[#07060d]/25 to-[#07060d]/60" />

      {/* Aurora */}
      <div className="aurora" aria-hidden>
        <span className="aurora-blob aurora-violet" />
        <span className="aurora-blob aurora-rose" />
        <span className="aurora-blob aurora-amber" />
      </div>

      {/* Grid + grain */}
      <div className="absolute inset-0 bg-grid pointer-events-none" aria-hidden />
      <div className="absolute inset-0 grain pointer-events-none" aria-hidden />

      {/* Giant outlined year watermark */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
        aria-hidden
      >
        <span className="year-watermark font-display font-bold">{targetYear}</span>
      </div>

      {/* Confetti */}
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={500}
          gravity={0.3}
        />
      )}

      {/* New Year Video - always preloaded, revealed at 00:00:00 */}
      <div className={`fixed inset-0 z-50 bg-black ${isNewYear ? "" : "invisible pointer-events-none"}`}>
          <video
            ref={videoRef}
            src={HnyVideo}
            preload="auto"
            className="w-full h-full object-cover"
            loop
            muted
            playsInline
            // onEnded={handleHnyVideoEnd}
          />
          {/* Happy New Year Text Overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center z-[60] px-6 py-8 text-center overflow-y-auto">
            <h1 className={`text-6xl md:text-8xl lg:text-9xl font-bold text-center ${isNewYear ? "animate-hny-text" : "opacity-0"}`}>
              <span className="block bg-gradient-to-r from-yellow-300 via-pink-300 via-purple-300 to-yellow-300 bg-clip-text text-transparent drop-shadow-2xl" style={{
                fontFamily: "'Playfair Display', serif",
                textShadow: '0 0 40px rgba(255, 255, 255, 0.5), 0 0 80px rgba(255, 255, 255, 0.3)',
                letterSpacing: '0.1em',
                fontWeight: 700
              }}>
                HAPPY NEW YEAR
              </span>
            </h1>

            {typedCount > 0 && (
              <p
                className="mt-8 max-w-3xl text-lg md:text-2xl lg:text-3xl font-light leading-relaxed text-white/95 drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {NEW_YEAR_MESSAGE.slice(0, typedCount)}
                {typedCount < NEW_YEAR_MESSAGE.length && (
                  <span className="inline-block w-[2px] h-[1em] ml-1 align-middle bg-yellow-300 animate-blink" />
                )}
              </p>
            )}

            {typedCount >= NEW_YEAR_MESSAGE.length && (
              <img
                src={MclenhubLogo}
                alt="mclenhub"
                className="animate-fade-in mt-10 h-16 md:h-24 w-auto object-contain"
              />
            )}
          </div>
      </div>

      {/* Welcome Video - Plays after hny-3 (disabled: welcome.mp4 is missing)
      {showWelcomeVideo && (
        <div className="fixed inset-0 z-50 bg-black">
          <video
            ref={welcomeVideoRef}
            src={WelcomeVideo}
            className="w-full h-full object-cover"
            autoPlay
            loop
            muted
            playsInline
          />
        </div>
      )} */}

      {/* Intro Video */}
      {showIntro && !isNewYear && (
        <div className="fixed inset-0 z-50 bg-black">
          <video
            src={IntroVideo}
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
            onEnded={() => setShowIntro(false)}
          />
          <button
            type="button"
            onClick={() => setShowIntro(false)}
            className="absolute bottom-8 right-8 z-10 rounded-full border border-white/20 bg-black/50 px-5 py-2 text-xs font-medium uppercase tracking-[0.25em] text-white/80 backdrop-blur-md transition hover:border-white/40 hover:bg-black/70 hover:text-white cursor-pointer"
          >
            Skip
          </button>
        </div>
      )}

      {/* Main Content */}
      {!isNewYear && !showIntro && (
        <main className="relative z-10 w-full max-w-6xl px-5 py-12 flex flex-col items-center animate-throw-in">
          {/* Title */}
          <h1 className="text-center font-display font-medium tracking-tight text-3xl md:text-5xl lg:text-6xl">
            <span className="text-white/60">Countdown to </span>
            <span className="title-gradient">{targetYear}</span>
          </h1>

          {/* Countdown panel */}
          <div
            ref={panelRef}
            onMouseMove={handlePanelMouseMove}
            className="countdown-panel mt-10 md:mt-14 w-full rounded-[2rem] px-6 py-10 md:px-12 md:py-14"
          >
            <div className="relative grid grid-cols-2 gap-y-10 sm:flex sm:items-center sm:justify-between">
              <TimeUnit value={timeLeft.days} label="Days" />
              <Separator />
              <TimeUnit value={timeLeft.hours} label="Hours" />
              <Separator />
              <TimeUnit value={timeLeft.minutes} label="Minutes" />
              <Separator />
              <TimeUnit value={timeLeft.seconds} label="Seconds" accent />
            </div>
          </div>

          {/* Year progress */}
          <div className="mt-10 md:mt-12 w-full max-w-xl">
            <div className="flex items-baseline justify-between text-xs md:text-sm text-white/50">
              <span className="uppercase tracking-[0.25em]">{targetYear - 1} complete</span>
              <span className="font-display tabular-nums text-white/80">
                {yearProgress.toFixed(2)}%
              </span>
            </div>
            <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="progress-fill h-full rounded-full"
                style={{ width: `${yearProgress}%` }}
              />
            </div>
            <p className="mt-6 text-center text-xs md:text-sm tracking-wide text-white/35">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </main>
      )}

      {/* Final 10-Second Countdown Video (00:00:00:10 -> 00:00:00:01) - preloaded, shown when due */}
      <div className={`fixed inset-0 z-50 bg-black ${isFinalTenSeconds ? "" : "invisible pointer-events-none"}`}>
        <video
          ref={finalVideoRef}
          src={FinalCountdownVideo}
          preload="auto"
          className="w-full h-full object-cover"
          muted
          playsInline
        />
      </div>
    </div>
  );
};

export default CountdownToNewYear;
