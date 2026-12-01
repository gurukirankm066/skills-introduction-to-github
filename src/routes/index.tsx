import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { drawSketch } from "@/lib/pencil-sketch";
import p1 from "@/assets/her-photo-1.jpg.asset.json";
import p2 from "@/assets/her-photo-2.jpg.asset.json";
import p3 from "@/assets/her-photo-3.jpg.asset.json";
import p4 from "@/assets/her-photo-4.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "A Little Surprise For You" },
      { name: "description", content: "A sketchbook of favourite memories, made with love." },
      { property: "og:title", content: "A Little Surprise For You" },
      { property: "og:description", content: "A sketchbook of favourite memories, made with love." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAME = "You";
const memories = [
  { src: p1.url, note: "Nice click!" },
  { src: p2.url, note: "Great vibes here." },
  { src: p3.url, note: "Looking cool." },
  { src: p4.url, note: "Keep smiling!" },
];

function Sketch({ src, note, i }: { src: string; note: string; i: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stop = () => {};
    let alive = true;
    const t = window.setTimeout(() => {
      void drawSketch(canvas, src, reduce).then((s) => {
        if (alive) stop = s;
        else s();
      });
    }, i * 700);
    return () => {
      alive = false;
      window.clearTimeout(t);
      stop();
    };
  }, [src, i]);
  return (
    <figure
      className="sketch-card"
      style={{ animationDelay: `${i * 0.3}s`, rotate: `${[-2, 1.5, -1, 2][i] ?? 0}deg` }}
    >
      <canvas
        ref={ref}
        width={480}
        height={600}
        role="img"
        aria-label="A pencil sketch"
        className="block aspect-[4/5] w-full bg-card"
      />
      <figcaption className="font-hand mt-4 text-center text-2xl text-foreground">{note}</figcaption>
    </figure>
  );
}

function Index() {
  const [open, setOpen] = useState(false);
  return (
    <main className="paper min-h-screen px-6 py-16">
      <svg width="0" height="0" className="absolute">
        <filter id="pencil">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
        </filter>
      </svg>
      {!open ? (
        <section className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center text-center">
          <h1 className="font-hand mt-4 text-6xl text-foreground sm:text-7xl">Hey {NAME}</h1>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-10 rounded-full bg-primary px-8 py-4 text-lg font-medium text-primary-foreground shadow-lg transition-transform hover:scale-105"
          >
            Open your surprise
          </button>
        </section>
      ) : (
        <section className="mx-auto max-w-6xl">
          <h2 className="font-hand fade-up text-center text-5xl text-foreground sm:text-6xl">
            Your sketchbook
          </h2>
          <div className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {memories.map((m, i) => (
              <Sketch key={i} i={i} {...m} />
            ))}
          </div>
          <div className="fade-up mx-auto mt-20 max-w-2xl text-center" style={{ animationDelay: "2.5s" }}>
            <p className="font-hand text-4xl text-foreground">
              Hope this made you smile. Have a great day!
            </p>
            <p className="mt-4 text-muted-foreground">— your friend</p>
          </div>
        </section>
      )}
    </main>
  );
}
