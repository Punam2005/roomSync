import React, { useEffect, useState, useRef } from "react";
import { Pause, Play } from "lucide-react";

export const lines = {
  pages: [
    "Let's get cozy!",
    "I'll do the math!",
    "Paws on deck!",
    "Snack patrol!",
  ],
  taps: [
    "You found my tickle spot!",
    "I pay rent in purrs.",
    "High paw!",
    "Is it snack time?",
  ],
  tips: ["What's new?", "Split a bill?", "Who's on duty?", "More snacks?"],
  saved: "Saved! High paw!",
  done: "Purrfect teamwork!",
  empty: "Where do we start?",
};

export function Pip({ mood = "normal" }) {
  const curious = mood === "curious";
  return (
    <svg
      className={"pip " + mood}
      viewBox="0 0 300 260"
      aria-hidden="true"
      fill="#fffcf4"
      stroke="var(--ink)"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g className="tail">
        <path
          d="M195 231C294 250 291 129 250 154C228 168 272 205 187 206Z"
          fill="#ff9b4d"
        />
        <path
          d="M253 186l22 6M246 202l20 13"
          stroke="#bf6335"
          strokeWidth="8"
        />
      </g>
      <path d="M67 266Q64 159 145 155Q222 155 224 266" />
      <path
        d="M86 179Q135 201 202 174L172 229Q167 235 159 231Z"
        fill="#ff675c"
      />
      <circle cx="148" cy="209" r="13" fill="#ffce48" />
      <path d="M143 211h10m-5 1v9" strokeWidth="3" />
      <g className="head">
        <path d="M46 95Q34 5 62 16Q84 23 110 47Q141 39 171 46Q210 10 225 17Q239 23 231 96C273 170 205 194 140 194C58 194 5 166 46 95Z" />
        <path
          fill="#ffa453"
          stroke="none"
          d="M48 94Q37 8 61 19Q86 28 109 50L132 46Q129 101 82 108Q56 111 39 114Z"
        />
        <path
          fill="#54475c"
          stroke="none"
          d="M174 47Q210 14 224 20Q237 26 228 96L235 110Q178 107 174 47Z"
        />
        <path
          fill="#ffadac"
          stroke="none"
          d="M59 74Q54 35 63 36L90 57ZM194 55L217 36Q222 39 217 74Z"
        />
        <g className="face">
          <g className="eyes" fill="var(--ink)" stroke="none">
            {[95, 182].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy="119" rx="12" ry="16" />
                <circle cx={x - 3} cy="113" r="4.5" fill="white" />
              </g>
            ))}
          </g>
          <path
            className="joy"
            fill="none"
            d="M82 122q13-20 26 0M169 122q13-20 26 0"
          />
          <g stroke="none" fill="#ffaaa1">
            <ellipse cx="75" cy="143" rx="14" ry="8" />
            <ellipse cx="202" cy="143" rx="14" ry="8" />
          </g>
          <path d="M134 131h10l-5 4Z" fill="var(--ink)" />
          {curious ? (
            <>
              <ellipse cx="139" cy="150" rx="6" ry="7" fill="#fd9689" />
              <path d="M83 93l14-5M179 87l13 6" />
            </>
          ) : (
            <>
              <path
                d="M127 148Q140 181 151 148"
                fill="#ff8a91"
                strokeWidth="4"
              />
              <path
                d="M118 143q9 12 21-6q12 18 21 6"
                fill="#fffcf4"
                strokeWidth="4"
              />
            </>
          )}
        </g>
        <path
          d="M54 132l-32-8m32 21-31 5m201-18 30-8m-30 21 30 5"
          strokeWidth="4"
        />
      </g>
      <path d="M176 260q-2-36 24-36q25 0 24 36" />
      <g className="paw">
        <path d="M110 241C88 264 25 229 23 191Q18 176 30 173Q32 160 45 164Q58 153 66 167Q82 165 79 187L101 204" />
        <g stroke="none" fill="#ff9b99">
          <circle cx="39" cy="184" r="6" />
          <circle cx="52" cy="175" r="6" />
          <circle cx="66" cy="181" r="6" />
          <ellipse cx="54" cy="200" rx="14" ry="11" />
        </g>
      </g>
    </svg>
  );
}

export function useGuide(page) {
  const [paused, pause] = useState(() => localStorage.pipPause === "1");
  const [note, setNote] = useState(null),
    [dock, setDock] = useState(false);
  const [topic, setTopic] = useState("");
  const timer = useRef(),
    index = useRef(0);
  function say(text, mood = "normal") {
    clearTimeout(timer.current);
    setNote({ text, mood, key: Date.now() });
    timer.current = setTimeout(() => setNote(null), 2600);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const root = document.documentElement,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      point;
    function draw() {
      frame = 0;
      const hero = document.querySelector("aside").getBoundingClientRect();
      const small = hero.bottom < 135;
      setDock(small);
      if (small) {
        const section = [...document.querySelectorAll("article section")].find(
          (el) => el.getBoundingClientRect().bottom > innerHeight * 0.38,
        );
        setTopic(section?.querySelector("h2")?.textContent || "");
      }
      root.style.setProperty(
        "--progress-page",
        scrollY / Math.max(1, root.scrollHeight - innerHeight),
      );
      const calm = paused || media.matches;
      root.style.setProperty(
        "--drift",
        calm ? "0px" : Math.min(28, scrollY * 0.16) + "px",
      );
      const box = document
        .querySelector(small ? ".mini" : ".friend")
        .getBoundingClientRect();
      const x =
        calm || !point
          ? 0
          : Math.tanh((point.clientX - box.left - box.width / 2) / 220);
      const y =
        calm || !point
          ? 0
          : Math.tanh((point.clientY - box.top - box.height / 2) / 180);
      root.style.setProperty("--look", x * 9 + "px");
      root.style.setProperty("--up", y * 6 + "px");
      root.style.setProperty("--turn", x * 5 + "deg");
    }
    function schedule(e) {
      if (e.type.startsWith("pointer")) point = e;
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const events = ["resize", "scroll", "pointermove", "pointerdown"];
    events.forEach((k) =>
      window.addEventListener(k, schedule, { passive: true }),
    );
    media.addEventListener("change", schedule);
    draw();
    return () => {
      events.forEach((k) => window.removeEventListener(k, schedule));
      media.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, [paused, page]);
  const tap = () =>
    say(lines.taps[index.current++ % lines.taps.length], "happy");
  const mood = note?.mood;
  return {
    say,
    paused,
    note,
    dock,
    control: (
      <button
        className="motion"
        aria-pressed={paused}
        aria-label="Pause animations"
        title={paused ? "Resume animations" : "Pause animations"}
        onClick={() => {
          localStorage.pipPause = paused ? "0" : "1";
          pause(!paused);
        }}
      >
        {paused ? <Play size={17} /> : <Pause size={17} />}
      </button>
    ),
    buddy: (
      <button
        type="button"
        aria-label="Say hi to Pip"
        className="friend"
        onClick={tap}
      >
        <span className="bubble">{note?.text || lines.pages[page]}</span>
        <span className="float">
          <Pip mood={mood} />
        </span>
        {mood === "happy" && (
          <span className="burst" key={note.key}>
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ "--a": i * 30 + "deg" }} />
            ))}
          </span>
        )}
      </button>
    ),
    mini: (
      <button
        type="button"
        className="mini"
        aria-label="Say hi to Pip"
        onClick={tap}
      >
        <Pip mood={mood} />
        {dock && <span>{note?.text || topic || "Hi again!"}</span>}
      </button>
    ),
  };
}
