import { ArrowRight, ChevronDown } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const VIDEO_SRC =
  "https://cdn.coverr.co/videos/coverr-abstract-dark-gradient-9172/1080p.mp4";

type CountUpStatProps = {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  active: boolean;
  formatter?: (value: number) => string;
};

function animateOpacity(
  element: HTMLVideoElement,
  from: number,
  to: number,
  duration = 500,
) {
  const start = performance.now();

  const tick = (now: number) => {
    const progress = Math.min((now - start) / duration, 1);
    element.style.opacity = String(from + (to - from) * progress);

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
}

function useVideoFade() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasQueuedFadeOut = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.style.opacity = "0";

    const fadeIn = () => {
      hasQueuedFadeOut.current = false;
      animateOpacity(video, Number(video.style.opacity) || 0, 0.72);
    };

    const resetLoop = () => {
      video.currentTime = 0;
      hasQueuedFadeOut.current = false;
      animateOpacity(video, 0, 0.72);
      void video.play();
    };

    const handleTimeUpdate = () => {
      if (!Number.isFinite(video.duration) || video.duration === 0) return;

      const shouldFadeOut = video.duration - video.currentTime <= 0.5;
      if (shouldFadeOut && !hasQueuedFadeOut.current) {
        hasQueuedFadeOut.current = true;
        animateOpacity(video, 0.72, 0);
      }
    };

    const handleEnded = () => {
      resetLoop();
    };

    video.addEventListener("loadeddata", fadeIn);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("ended", handleEnded);

    if (video.readyState >= 2) {
      fadeIn();
    }

    return () => {
      video.removeEventListener("loadeddata", fadeIn);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  return videoRef;
}

function useInView<T extends HTMLElement>(options?: IntersectionObserverInit) {
  const ref = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.25, ...options },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [options]);

  return { ref, isInView };
}

function CountUpStat({
  value,
  suffix = "",
  prefix = "",
  label,
  active,
  formatter,
}: CountUpStatProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!active) return;

    let frameId = 0;
    const duration = 1200;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(value * eased);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [active, value]);

  const formattedValue = formatter
    ? formatter(displayValue)
    : Math.round(displayValue).toString();

  return (
    <article className="liquid-glass w-[190px] rounded-[2rem] px-7 py-5 text-center">
      <div className="text-3xl font-medium tracking-tight text-garnishii-cream">
        {prefix}
        {formattedValue}
        {suffix}
      </div>
      <p className="mt-2 text-xs uppercase leading-relaxed tracking-[0.18em] text-garnishii-muted/75">
        {label}
      </p>
    </article>
  );
}

function Navbar() {
  const links = ["Scanner", "Jobs", "Prep", "Pricing"];

  return (
    <nav className="fixed inset-x-0 top-0 z-20 px-6 py-5">
      <div className="liquid-glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-6 py-3">
        <a
          href="#top"
          className="group flex items-center gap-2 text-lg font-medium tracking-tight text-garnishii-cream"
          aria-label="Garnishii home"
        >
          Garnishii
          <span className="h-2 w-2 rounded-full bg-garnishii-green shadow-[0_0_18px_rgba(111,166,68,0.9)] transition-transform group-hover:scale-125" />
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className="text-sm text-garnishii-muted transition-colors hover:text-garnishii-cream"
            >
              {link}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button className="text-sm font-medium text-garnishii-cream transition-colors hover:text-white">
            Log in
          </button>
          <button className="liquid-glass rounded-full px-4 py-2 text-sm font-medium text-garnishii-cream transition-colors hover:text-garnishii-green">
            Get started
          </button>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  const videoRef = useVideoFade();
  const statStrip = useInView<HTMLDivElement>();

  const statOptions = useMemo(
    () => ({ rootMargin: "0px 0px -10% 0px" }),
    [],
  );
  const belowHero = useInView<HTMLDivElement>(statOptions);

  return (
    <main
      id="top"
      className="relative min-h-screen overflow-hidden bg-garnishii-bg text-garnishii-cream"
    >
      <video
        ref={videoRef}
        className="fixed inset-0 z-0 h-full w-full translate-y-[15%] scale-125 object-cover"
        src={VIDEO_SRC}
        muted
        autoPlay
        playsInline
        preload="auto"
      />
      <div className="fixed inset-0 z-[1] bg-[radial-gradient(circle_at_50%_45%,rgba(239,237,231,0.08),transparent_34%),linear-gradient(180deg,rgba(20,20,26,0.18)_0%,rgba(20,20,26,0.76)_72%,#14141A_100%)]" />
      <div className="pointer-events-none fixed -left-24 top-40 z-[1] h-72 w-72 rounded-full bg-garnishii-green/10 blur-3xl animate-slow-drift" />
      <div className="pointer-events-none fixed -right-32 bottom-16 z-[1] h-96 w-96 rounded-full bg-white/5 blur-3xl" />

      <Navbar />

      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pb-28 pt-32 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.32em] text-garnishii-muted">
          Built for Indian freshers
        </p>
        <h1 className="mt-5 max-w-5xl text-5xl font-medium tracking-[-0.055em] text-garnishii-cream md:text-6xl lg:text-7xl">
          Stop applying blind.
          <span className="block text-garnishii-green">
            Start getting hired.
          </span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-garnishii-muted">
          Fix ATS rejection, dodge fake listings, and structure your interview
          prep in one sharp fresher-first workspace.
        </p>

        <button className="liquid-glass group mt-8 inline-flex items-center gap-3 rounded-full px-8 py-3 text-sm font-medium text-garnishii-cream transition-all duration-300 hover:shadow-[0_0_36px_rgba(111,166,68,0.25)]">
          Join the waitlist
          <ArrowRight
            size={18}
            className="transition-transform duration-300 group-hover:translate-x-1 group-hover:text-garnishii-green"
          />
        </button>
        <p className="mt-4 text-xs text-garnishii-muted">
          240+ students already in
        </p>

        <div
          ref={statStrip.ref}
          className="relative z-10 mt-16 flex flex-wrap justify-center gap-8"
        >
          <CountUpStat
            value={75}
            suffix="%"
            label="resumes rejected by ATS"
            active={statStrip.isInView}
          />
          <CountUpStat
            value={3}
            prefix="1 in "
            label="job listings are fake"
            active={statStrip.isInView}
          />
          <CountUpStat
            value={45}
            label="average fresher job search"
            suffix=" days"
            active={statStrip.isInView}
          />
        </div>

        <div className="relative z-10 mt-10 flex justify-center pb-10">
          <ChevronDown
            size={20}
            className="animate-soft-bounce text-garnishii-muted"
            aria-hidden="true"
          />
        </div>
      </section>

      <section
        ref={belowHero.ref}
        id="scanner"
        className={`relative z-10 mx-auto -mt-20 grid max-w-5xl gap-5 px-6 pb-28 transition-all duration-[600ms] ease-out md:grid-cols-3 ${
          belowHero.isInView
            ? "translate-y-0 opacity-100"
            : "translate-y-5 opacity-0"
        }`}
      >
        {[
          ["ATS scanner", "Know why your resume disappears before a recruiter ever sees it."],
          ["Fake-job filter", "Spot sketchy listings, bond traps, and low-signal roles faster."],
          ["Prep map", "Turn scattered prep into a focused daily route to interview readiness."],
        ].map(([title, copy]) => (
          <article
            key={title}
            className="liquid-glass rounded-[2rem] p-6 text-left"
          >
            <h2 className="text-lg font-medium tracking-tight text-garnishii-cream">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-garnishii-muted">
              {copy}
            </p>
          </article>
        ))}
      </section>

    </main>
  );
}

export default function App() {
  return <Hero />;
}
