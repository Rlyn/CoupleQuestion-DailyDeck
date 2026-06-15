import { useMemo, useState } from "react";
import "./App.css";
import { PACKS, getPack } from "./data/packs";
import { QUESTIONS_PER_DAY, dayKey, getDailyQuestions } from "./lib/daily";
import { useProgress } from "./lib/storage";

function formatToday(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function App() {
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const { progress, setPackProgress, resetPack } = useProgress();

  const activePack = activePackId ? getPack(activePackId) : null;

  return (
    <div className="app">
      <Header />
      {activePack ? (
        <DailyDeck
          packId={activePack.id}
          answered={progress[activePack.id] ?? 0}
          onAnswered={(n) => setPackProgress(activePack.id, n)}
          onReset={() => resetPack(activePack.id)}
          onBack={() => setActivePackId(null)}
        />
      ) : (
        <PackGrid
          progress={progress}
          onSelect={(id) => setActivePackId(id)}
        />
      )}
    </div>
  );
}

function Header() {
  return (
    <header className="header">
      <div className="brand">
        <span className="brand-logo">{"\uD83C\uDCCF"}</span>
        <span className="brand-name">Daily Deck</span>
      </div>
      <p className="header-date">{formatToday()}</p>
      <p className="header-sub">
        10 fresh questions every day across {PACKS.length} packs
      </p>
    </header>
  );
}

function PackGrid({
  progress,
  onSelect,
}: {
  progress: Record<string, number>;
  onSelect: (id: string) => void;
}) {
  return (
    <main className="grid">
      {PACKS.map((pack, i) => {
        const done = progress[pack.id] ?? 0;
        const complete = done >= QUESTIONS_PER_DAY;
        return (
          <button
            key={pack.id}
            className="pack-card"
            style={
              {
                "--accent": pack.accent,
                animationDelay: `${i * 45}ms`,
              } as React.CSSProperties
            }
            onClick={() => onSelect(pack.id)}
          >
            <span className="pack-emoji">{pack.emoji}</span>
            <span className="pack-info">
              <span className="pack-name">{pack.name}</span>
              <span className="pack-tagline">{pack.tagline}</span>
            </span>
            <span className={`pack-badge${complete ? " is-complete" : ""}`}>
              {complete ? "Done \u2713" : `${done}/${QUESTIONS_PER_DAY}`}
            </span>
          </button>
        );
      })}
    </main>
  );
}

function DailyDeck({
  packId,
  answered,
  onAnswered,
  onReset,
  onBack,
}: {
  packId: string;
  answered: number;
  onAnswered: (n: number) => void;
  onReset: () => void;
  onBack: () => void;
}) {
  const pack = getPack(packId)!;
  const questions = useMemo(
    () => getDailyQuestions(packId, new Date()),
    [packId]
  );
  const [index, setIndex] = useState(() =>
    Math.min(answered, questions.length - 1)
  );

  const total = questions.length;
  const atEnd = index >= total - 1;
  const finished = answered >= total;

  const goNext = () => {
    const next = Math.min(index + 1, total - 1);
    setIndex(next);
    onAnswered(next + 1);
  };

  const goPrev = () => setIndex((i) => Math.max(i - 1, 0));

  const restart = () => {
    onReset();
    setIndex(0);
  };

  const accentStyle = { "--accent": pack.accent } as React.CSSProperties;

  return (
    <main className="deck" style={accentStyle}>
      <div className="deck-top">
        <button className="ghost-btn" onClick={onBack}>
          {"\u2190"} Packs
        </button>
        <span className="deck-title">
          {pack.emoji} {pack.name}
        </span>
        <span className="deck-count">
          {index + 1}/{total}
        </span>
      </div>

      <div className="progress-track" aria-hidden>
        <div
          className="progress-fill"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      <div className="card-area">
        <article key={index} className="question-card">
          <span className="question-number">Question {index + 1}</span>
          <p className="question-text">{questions[index]}</p>
        </article>
      </div>

      <div className="deck-controls">
        <button className="ghost-btn" onClick={goPrev} disabled={index === 0}>
          Previous
        </button>
        {atEnd ? (
          <button className="primary-btn" onClick={restart}>
            {"\u21BB"} Start over
          </button>
        ) : (
          <button className="primary-btn" onClick={goNext}>
            Next {"\u2192"}
          </button>
        )}
      </div>

      {finished && (
        <p className="deck-done-note">
          You finished today's {pack.name} deck. Come back tomorrow for 10 more!
        </p>
      )}

      <p className="deck-footer">Resets at local midnight {"\u00B7"} {dayKey()}</p>
    </main>
  );
}
