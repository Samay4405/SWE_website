"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import "./HeroConstellation.css";

interface Pioneer {
  n: string;
  f: string;
  d: string;
  img: string;
  h: number;
}

const PIONEERS: Pioneer[] = [
  {
    n: "Ada Lovelace",
    f: "Pioneer of computer programming",
    d: "Published the first algorithm written for a machine, in 1843.",
    img: "/images/hero/ada-lovelace.png",
    h: 86,
  },
  {
    n: "Dr. Kalpana Chawla",
    f: "Astronaut and aerospace engineer",
    d: "First woman of Indian origin in space, aboard Columbia in 1997.",
    img: "/images/hero/kalpana-chawla.png",
    h: 89,
  },
  {
    n: "Marie Curie",
    f: "Physicist and chemist",
    d: "First person to win Nobel Prizes in two different sciences.",
    img: "/images/hero/marie-curie.png",
    h: 88,
  },
  {
    n: "Tessy Thomas",
    f: "Missile scientist",
    d: "Led DRDO’s Agni-IV and Agni-V projects, known as India’s Missile Woman.",
    img: "/images/hero/tessy-thomas.png",
    h: 89,
  },
  {
    n: "Dr. Rajeshwari Chatterjee",
    f: "Microwave engineer",
    d: "Karnataka’s first woman engineer and a microwave pioneer at IISc.",
    img: "/images/hero/rajeshwari-chatterjee.png",
    h: 88,
  },
];

const N = PIONEERS.length;
const STEP = 360 / N;

export function Hero() {
  const [cur, setCur] = useState(0);
  const [prevCur, setPrevCur] = useState<number | null>(null);
  const [turn, setTurn] = useState(0);
  const [isSwapping, setIsSwapping] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const capRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Switch pioneer
  const go = useCallback(
    (k: number) => {
      setCur((current) => {
        if (k === current) return current;
        let dl = (k - current + N) % N;
        if (dl > N / 2) dl -= N;
        setTurn((t) => t + dl);
        setPrevCur(current);
        setIsSwapping(true);

        setTimeout(() => {
          setIsSwapping(false);
        }, 450);

        return k;
      });
    },
    []
  );

  // Auto-advance
  useEffect(() => {
    const startTimer = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        if (!document.hidden) {
          setCur((current) => {
            const next = (current + 1) % N;
            setTurn((t) => t + 1);
            setPrevCur(current);
            setIsSwapping(true);
            setTimeout(() => {
              setIsSwapping(false);
            }, 450);
            return next;
          });
        }
      }, 6500);
    };

    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Fit caption box to prevent layout jump
  useEffect(() => {
    const fit = () => {
      if (!capRef.current) return;
      // create hidden measurer
      const measurer = document.createElement("div");
      measurer.style.position = "absolute";
      measurer.style.visibility = "hidden";
      measurer.style.width = getComputedStyle(capRef.current).width;
      measurer.style.padding = "16px 18px";
      measurer.style.boxSizing = "border-box";
      measurer.style.fontSize = "13px";
      measurer.style.lineHeight = "1.55";

      document.body.appendChild(measurer);
      let maxHeight = 0;

      PIONEERS.forEach((p) => {
        measurer.innerHTML = `
          <p style="font-size:clamp(1.18rem, 1.65vw, 1.48rem);font-weight:700;letter-spacing:-0.025em;line-height:1.1;margin:0;">${p.n}</p>
          <p style="font-family:var(--serif);font-style:italic;font-size:1.22rem;line-height:1.2;margin:6px 0 0;color:var(--pu);">${p.f}</p>
          <p style="font-size:13px;line-height:1.55;color:#374151;margin:12px 0 0;padding-top:12px;border-top:1px solid #e5e5e5;">${p.d}</p>
        `;
        maxHeight = Math.max(maxHeight, measurer.offsetHeight);
      });

      document.body.removeChild(measurer);
      if (maxHeight > 0 && capRef.current) {
        capRef.current.style.minHeight = `${maxHeight}px`;
      }
    };

    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // Canvas interactive grid logic
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let mx = -999;
    let my = -999;
    let tx = -999;
    let ty = -999;
    let vis = true;
    let reach = 0;
    let rt = 0;
    let EXT = 0;
    let SH = 0;
    let SW = 0;
    let X0 = 0;
    let RX = 0;
    let animId: number;

    const step = () => (window.innerWidth < 900 ? 52 : 44);
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const s = stage.getBoundingClientRect();
      const header = document.querySelector("header");
      const nb = header ? header.getBoundingClientRect().bottom : 0;
      SW = s.width;
      SH = s.height;
      X0 = 0;
      RX = Math.max(0, Math.min(56, window.innerWidth - s.right));
      canvas.style.left = -X0 + "px";
      canvas.style.width = X0 + SW + RX + "px";
      EXT = fine ? Math.max(0, Math.round(s.top - nb)) : Math.round(SH * 0.06);
      canvas.style.top = -EXT + "px";
      canvas.style.height = SH + EXT + "px";
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const d = (px: number, py: number): [number, number, number] => {
      const dx = px - mx;
      const dy = py - my;
      const q = dx * dx + dy * dy;
      const k = Math.exp(-q / 19600) * 9;
      const m = Math.sqrt(q) || 1;
      return [px + (dx / m) * k, py + (dy / m) * k, Math.exp(-q / 32400)];
    };

    const rr = (a: number, b: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      if (typeof (ctx as any).roundRect === "function") {
        (ctx as any).roundRect(a, b, w, h, r);
      } else {
        ctx.rect(a, b, w, h);
      }
      ctx.fill();
    };

    const fade = () => {
      const cx = X0 + SW * 0.97 - Math.min(0.56 * SW, 440) / 2;
      const cy = EXT + 0.491 * SH;
      const rx = 1.1 * SW;
      const ry0 = 0.9 * SH;
      const ry = ry0 + (Math.max(ry0, cy / 0.6) - ry0) * reach;

      ctx.globalCompositeOperation = "destination-in";
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(rx, ry);

      let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "#000");
      g.addColorStop(0.38, "#000");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-1000, -1000, 2000, 2000);
      ctx.restore();

      g = ctx.createLinearGradient(0, 0, W * 0.22, 0);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "#000");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      const yc = (1 - reach) * Math.max(0, EXT - 0.06 * SH);
      const fd = 2 + 68 * reach;
      g = ctx.createLinearGradient(0, yc, 0, yc + fd);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "#000");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = "destination-out";
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(Math.max(40, X0 + SW + RX - cx), 0.85 * SH);
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.8, "rgba(0,0,0,0)");
      g.addColorStop(1, "#000");
      ctx.fillStyle = g;
      ctx.fillRect(0, -1000, 1000, 2000);
      ctx.restore();

      // Clear soft halo behind text and caption card so lines never intersect content
      const cr = canvas.getBoundingClientRect();
      const selectors = [
        ".hero-editorial .eyebrow",
        ".hero-editorial .tag",
        ".hero-editorial .lede",
        ".hero-editorial h1",
        ".hero-editorial .cta .btn",
        ".hero-editorial .cap",
      ];
      const rects: DOMRect[] = [];
      selectors.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          rects.push(el.getBoundingClientRect());
        });
      });

      for (const r of rects) {
        const l = r.left - cr.left;
        const tp = r.top - cr.top;
        for (const [p, a] of [
          [34, 0.16],
          [26, 0.18],
          [18, 0.2],
          [10, 0.25],
          [4, 0.35],
        ]) {
          ctx.fillStyle = `rgba(0,0,0,${a})`;
          rr(l - p, tp - p, r.width + 2 * p, r.height + 2 * p, 12 + p);
        }
        ctx.fillStyle = "#000";
        rr(l - 2, tp - 2, r.width + 4, r.height + 4, 12);
      }

      ctx.globalCompositeOperation = "source-over";
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      const S = step();
      const live = fine && !reduce;

      ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t / 1700);
      ctx.strokeStyle = "#eaeaea";
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let gx = 0; gx <= W; gx += S) {
        for (let y = 0; y <= H; y += 12) {
          const p = live ? d(gx, y) : [gx, y];
          if (y) ctx.lineTo(p[0], p[1]);
          else ctx.moveTo(p[0], p[1]);
        }
      }

      for (let gy = 0; gy <= H; gy += S) {
        for (let xx = 0; xx <= W; xx += 12) {
          const p = live ? d(xx, gy) : [xx, gy];
          if (xx) ctx.lineTo(p[0], p[1]);
          else ctx.moveTo(p[0], p[1]);
        }
      }

      ctx.stroke();
      ctx.globalAlpha = 1;

      for (let gx = 0; gx <= W; gx += S) {
        for (let gy = 0; gy <= H; gy += S) {
          const p = live ? d(gx, gy) : [gx, gy, 0];
          const a = p[2];
          const s = 2 + a * 3;
          ctx.fillStyle =
            a > 0.03 ? `rgba(109,40,217,${0.14 + a * 0.6})` : "#dcdcdc";
          ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
        }
      }

      fade();
    };

    const loop = (t: number) => {
      if (vis && !document.hidden) {
        reach += (rt - reach) * 0.07;
        mx += (tx - mx) * 0.12;
        my += (ty - my) * 0.12;
        draw(t);
      }
      if (!reduce) animId = requestAnimationFrame(loop);
    };

    size();
    draw(0);

    const onResize = () => {
      size();
      draw(0);
    };

    window.addEventListener("resize", onResize);

    const onPointerMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
    };

    const onPointerLeave = () => {
      tx = ty = -999;
    };

    const onMouseEnterStage = () => {
      rt = 1;
    };

    const onMouseLeaveStage = () => {
      rt = 0;
    };

    if (fine && !reduce) {
      window.addEventListener("pointermove", onPointerMove);
      document.addEventListener("pointerleave", onPointerLeave);
      stage.addEventListener("mouseenter", onMouseEnterStage);
      stage.addEventListener("mouseleave", onMouseLeaveStage);
    }

    const observer = new IntersectionObserver((entries) => {
      vis = entries[0].isIntersecting;
    });
    observer.observe(canvas);

    if (!reduce) animId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", onResize);
      if (fine && !reduce) {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onPointerLeave);
        stage.removeEventListener("mouseenter", onMouseEnterStage);
        stage.removeEventListener("mouseleave", onMouseLeaveStage);
      }
      observer.disconnect();
      cancelAnimationFrame(animId);
    };
  }, []);

  const currentPioneer = PIONEERS[cur];

  return (
    <main className={`hero-editorial ${isSwapping ? "swap" : ""}`}>
      {/* Left Column: Typography, 3D Flip, Content */}
      <section>
        <p className="eyebrow fade">Society of Women Engineers, MIT-WPU Pune</p>

        <h1
          className="fade"
          style={{ animationDelay: ".05s" }}
          aria-label="SWE, Society of Women Engineers"
          onMouseEnter={() => setIsFlipped(true)}
          onMouseLeave={() => setIsFlipped(false)}
          onClick={() => setIsFlipped((prev) => !prev)}
        >
          <span className={`swe ${isFlipped ? "flipped" : ""}`} aria-hidden="true">
            <span className="ch" style={{ "--i": 0 } as React.CSSProperties}>
              <span className="f">S</span>
              <span className="b">S</span>
            </span>
            <span className="ch" style={{ "--i": 1 } as React.CSSProperties}>
              <span className="f">W</span>
              <span className="b">W</span>
            </span>
            <span className="ch" style={{ "--i": 2 } as React.CSSProperties}>
              <span className="f">E</span>
              <span className="b">E</span>
            </span>
            <i>.</i>
          </span>
        </h1>

        <p className="tag fade">Empowering futures, engineered.</p>

        <p className="lede fade">
          A community driven by innovation, collaboration, and the belief that the
          future of engineering belongs to everyone.
        </p>

        <div className="cta fade">
          <Link className="btn solid" href="/events">
            Check out our events{" "}
            <svg
              width="16"
              height="10"
              viewBox="0 0 16 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d="M0 5h14M10 1l4 4-4 4" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Right Column: Canvas Grid, Orbit SVG, 3D Drum, Frosted Caption */}
      <section
        className="right"
        id="stage"
        ref={stageRef}
        aria-label="Women in STEM"
      >
        <canvas id="hero-stage-grid" ref={canvasRef} aria-hidden="true" />

        {/* Orbit SVG with clean concentric rings (no circular dots) */}
        <div className="orbit" aria-hidden="true">
          <svg viewBox="0 0 400 400">
            <circle
              className="spin"
              cx="200"
              cy="200"
              r="196"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="1"
              strokeOpacity="0.5"
            />
            <g
              id="ring"
              style={{
                transform: `rotate(${-turn * STEP}deg)`,
              }}
            >
              <circle
                cx="200"
                cy="200"
                r="170"
                fill="none"
                stroke="#ddd6fe"
                strokeWidth="1.2"
              />
            </g>
          </svg>
        </div>

        {/* Vertical Drum 3D perspective window for cutout portraits */}
        <div
          className="win"
          onClick={() => go((cur + 1) % N)}
          title="Click to view next pioneer"
          style={{ cursor: "pointer" }}
        >
          {PIONEERS.map((p, i) => (
            <div
              key={p.n}
              className={`slot ${
                i === cur ? "in" : i === prevCur ? "out" : ""
              }`}
            >
              <img src={p.img} alt={p.n} style={{ height: `${p.h}%` }} />
            </div>
          ))}
        </div>

        {/* Baseline gradient accent */}
        <div className="base" />

        {/* Frosted Glass Caption Card */}
        <div
          className="cap"
          ref={capRef}
          aria-live="polite"
          onClick={() => go((cur + 1) % N)}
          title="Click to view next pioneer"
          style={{ cursor: "pointer" }}
        >
          <p className="nm">{currentPioneer.n}</p>
          <p className="fd">{currentPioneer.f}</p>
          <p className="ds">{currentPioneer.d}</p>
        </div>
      </section>
    </main>
  );
}
