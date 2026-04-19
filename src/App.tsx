/// <reference types="react" />
import { useState, useEffect, useRef } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Choice = "big" | "small" | null;
type Phase = "betting" | "revealing" | "result";

interface Player {
  id: 1 | 2;
  name: string;
  score: number;
  choice: Choice;
  emoji: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const WIN_SCORE = 5;

const FUNNY_LOSE_COMMENTS = [
  "😂 Bruh, even my grandma guesses better — and she's blindfolded!",
  "🤡 Congratulations! You've unlocked the title: 'World's Worst Gambler'!",
  "💀 The dice are literally laughing at you right now. Can you hear them?",
  "🙈 My pet rock has better instincts than you!",
  "🎰 Maybe stick to tic-tac-toe… actually no. Don't.",
  "🪦 R.I.P. your dignity. Gone too soon.",
  "🐔 Even a chicken pecking randomly would've done better!",
  "😬 Have you considered a career that doesn't involve guessing? Ever?",
  "🤦 That was so wrong, it looped around and became wrong again.",
  "🧢 Your brain called — it wants a refund on that decision.",
  "🦧 A confused monkey just filed a complaint. It's offended by the comparison.",
  "🎲 The dice felt embarrassed FOR you. That's a new record.",
  "🫠 Three dice and you still couldn't get it right? Incredible talent!",
  "🎭 I've seen better predictions from a fortune cookie… written in 1987.",
  "🤖 Even a random number generator feels sorry for you right now.",
  "🧊 Ice cold. Not in a cool way. Just… wrong.",
  "📉 Your guessing skills just caused a stock market crash somewhere.",
  "🦆 A duck just waddled past and judged you silently.",
];

const WINNER_REWARDS = [
  {
    title: "🏆 Grand Champion",
    badge: "🥇",
    message: "You are the undisputed ruler of the dice table!",
    color: "from-yellow-400 to-amber-500",
    glow: "shadow-[0_0_60px_rgba(251,191,36,0.6)]",
  },
  {
    title: "👑 Dice King/Queen",
    badge: "👑",
    message: "The dice bow to your superior instincts!",
    color: "from-purple-400 to-violet-600",
    glow: "shadow-[0_0_60px_rgba(167,139,250,0.6)]",
  },
  {
    title: "🎯 Sharp Shooter",
    badge: "🎯",
    message: "Precision, skill, and a touch of luck — you have it all!",
    color: "from-emerald-400 to-teal-500",
    glow: "shadow-[0_0_60px_rgba(52,211,153,0.6)]",
  },
  {
    title: "🔮 The Oracle",
    badge: "🔮",
    message: "Your predictions are almost supernatural. Are you even human?",
    color: "from-pink-400 to-rose-500",
    glow: "shadow-[0_0_60px_rgba(244,114,182,0.6)]",
  },
  {
    title: "⚡ Lightning Mind",
    badge: "⚡",
    message: "Fast thinking, perfect guessing. A true lightning brain!",
    color: "from-cyan-400 to-sky-500",
    glow: "shadow-[0_0_60px_rgba(34,211,238,0.6)]",
  },
];

const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const rollOneDie = () => Math.floor(Math.random() * 6) + 1;
const rollThreeDice = (): [number, number, number] => [
  rollOneDie(),
  rollOneDie(),
  rollOneDie(),
];
const sumDice = (dice: [number, number, number]) =>
  dice[0] + dice[1] + dice[2];
// Sum range: 3–18. Big = 11–18, Small = 3–10
const isBigSum = (sum: number) => sum >= 11;

// ─── Animated Single Die ──────────────────────────────────────────────────────
function DiceFace({
  value,
  rolling,
  size = "text-[clamp(2.25rem,5vw,4rem)]",
}: {
  value: number;
  rolling: boolean;
  size?: string;
}) {
  const [display, setDisplay] = useState(value);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (rolling) {
      intervalRef.current = setInterval(() => {
        setDisplay(Math.floor(Math.random() * 6) + 1);
      }, 80);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setDisplay(value);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [rolling, value]);

  return (
    <span
      className={`${size} select-none transition-transform duration-200 ${
        rolling ? "animate-spin" : "drop-shadow-lg"
      }`}
      style={{ display: "inline-block" }}
    >
      {DICE_FACES[display - 1]}
    </span>
  );
}

// ─── Three Dice Group ─────────────────────────────────────────────────────────
function ThreeDice({
  dice,
  rolling,
}: {
  dice: [number, number, number];
  rolling: boolean;
}) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {dice.map((val, i) => (
        <div
          key={i}
          className={`flex items-center justify-center w-16 h-16 rounded-xl transition-all duration-300 ${
            rolling
              ? "bg-white/10"
              : "bg-white/20 shadow-lg scale-110"
          }`}
        >
          <DiceFace value={val} rolling={rolling} size="text-4xl" />
        </div>
      ))}
    </div>
  );
}

// ─── Glass Cover ──────────────────────────────────────────────────────────────
function GlassCover({ lifted }: { lifted: boolean }) {
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center rounded-3xl transition-all duration-700 ease-in-out ${
        lifted
          ? "opacity-0 -translate-y-40 pointer-events-none"
          : "opacity-100 translate-y-0"
      }`}
      style={{
        background:
          "linear-gradient(135deg, rgba(200,230,255,0.20) 0%, rgba(180,220,255,0.08) 50%, rgba(150,200,255,0.18) 100%)",
        backdropFilter: "blur(10px)",
        border: "2px solid rgba(255,255,255,0.35)",
        boxShadow:
          "0 8px 40px rgba(100,180,255,0.2), inset 0 2px 0 rgba(255,255,255,0.5), inset 0 -2px 0 rgba(0,0,0,0.1)",
      }}
    >
      <div className="text-center">
        <div className="text-5xl mb-2 drop-shadow-lg">🫙</div>
        <p className="text-white/80 font-bold text-sm tracking-widest uppercase">
          3 Dice Hidden
        </p>
        <p className="text-white/40 text-xs mt-1">Make your guess!</p>
      </div>
    </div>
  );
}

// ─── Player Card ──────────────────────────────────────────────────────────────
function PlayerCard({
  player,
  isActive,
  hasChosen,
  revealed,
  won,
  lost,
}: {
  player: Player;
  isActive: boolean;
  hasChosen: boolean;
  revealed: boolean;
  won: boolean;
  lost: boolean;
}) {
  return (
    <div
      className={`rounded-3xl p-5 border-2 transition-all duration-500 flex flex-col items-center gap-2 min-w-[150px] max-w-[180px] w-full ${
        won
          ? "border-yellow-400 bg-yellow-400/15 shadow-[0_0_30px_rgba(250,204,21,0.45)]"
          : lost
          ? "border-red-500 bg-red-500/10 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
          : isActive
          ? "border-emerald-400 bg-emerald-400/10 shadow-[0_0_25px_rgba(52,211,153,0.35)]"
          : "border-white/15 bg-white/5"
      }`}
    >
      <div className="text-4xl">{player.emoji}</div>
      <div className="text-white font-bold text-base text-center leading-tight">
        {player.name}
      </div>

      {/* Stars */}
      <div className="flex flex-wrap justify-center gap-0.5 min-h-[24px]">
        {player.score === 0 ? (
          <span className="text-white/25 text-xs">No stars yet</span>
        ) : (
          Array.from({ length: player.score }).map((_, i) => (
            <span key={i} className="text-yellow-400 text-sm">
              ⭐
            </span>
          ))
        )}
      </div>

      {/* Choice badge */}
      {hasChosen && (
        <div
          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            player.choice === "big"
              ? "bg-orange-500/30 text-orange-300 border border-orange-500/50"
              : "bg-blue-500/30 text-blue-300 border border-blue-500/50"
          }`}
        >
          {revealed
            ? player.choice === "big"
              ? "🔥 BIG"
              : "❄️ SMALL"
            : "Locked In ✓"}
        </div>
      )}

      {isActive && !hasChosen && (
        <div className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-bold animate-pulse">
          YOUR TURN
        </div>
      )}

      {won && <div className="text-xl animate-bounce">🏆</div>}
      {lost && <div className="text-xl animate-bounce">😢</div>}
    </div>
  );
}

// ─── Confetti Burst Component ─────────────────────────────────────────────────
function ConfettiBurst() {
  const pieces = ["🎉", "🎊", "⭐", "✨", "🥳", "🏆", "🎈", "💫", "🎆", "🌟"];
  return (
    <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="absolute text-2xl animate-bounce"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 80}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${1 + Math.random() * 2}s`,
            opacity: 0.7 + Math.random() * 0.3,
          }}
        >
          {pieces[i % pieces.length]}
        </div>
      ))}
    </div>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────
function ScoreBar({ p1, p2 }: { p1: Player; p2: Player }) {
  const total = WIN_SCORE;
  return (
    <div className="w-full max-w-[min(95vw,24rem)]">
      <div className="flex justify-between text-xs text-white/50 mb-1 px-1">
        <span>{p1.name}</span>
        <span>First to {total} ⭐</span>
        <span>{p2.name}</span>
      </div>
      <div className="relative h-4 bg-white/10 rounded-full border border-white/10 overflow-hidden">
        {/* P1 bar from left */}
        <div
          className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full transition-all duration-500"
          style={{ width: `${(p1.score / total) * 50}%` }}
        />
        {/* P2 bar from right */}
        <div
          className="absolute right-0 top-0 h-full bg-gradient-to-l from-blue-500 to-indigo-400 rounded-full transition-all duration-500"
          style={{ width: `${(p2.score / total) * 50}%` }}
        />
        {/* Center divider */}
        <div className="absolute left-1/2 top-0 h-full w-0.5 bg-white/20" />
      </div>
      <div className="flex justify-between text-sm font-bold mt-1 px-1">
        <span className="text-emerald-400">{p1.score} ⭐</span>
        <span className="text-blue-400">{p2.score} ⭐</span>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [players, setPlayers] = useState<Player[]>([
    { id: 1, name: "Player 1", score: 0, choice: null, emoji: "🧑" },
    { id: 2, name: "Player 2", score: 0, choice: null, emoji: "🧔" },
  ]);
  const [names, setNames] = useState({ p1: "", p2: "" });
  const [emojis] = useState({ p1: "🧑", p2: "🧔" });
  const [namesSet, setNamesSet] = useState(false);

  const [dice, setDice] = useState<[number, number, number]>([1, 1, 1]);
  const [rolling, setRolling] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [phase, setPhase] = useState<Phase>("betting");
  const [activePlayer, setActivePlayer] = useState<1 | 2>(1);
  const [loseComment, setLoseComment] = useState("");
  const [winner, setWinner] = useState<1 | 2 | null>(null);
  const [reward, setReward] = useState<(typeof WINNER_REWARDS)[0] | null>(null);
  const [round, setRound] = useState(1);
  const [roundResult, setRoundResult] = useState<{
    winner: 1 | 2 | "tie";
    label: "big" | "small";
    diceValues: [number, number, number];
    sum: number;
  } | null>(null);

  const p1 = players.find((p) => p.id === 1)!;
  const p2 = players.find((p) => p.id === 2)!;

  // ── Name Setup ──────────────────────────────────────────────────────────────
  function handleStartGame() {
    const name1 = names.p1.trim() || "Player 1";
    const name2 = names.p2.trim() || "Player 2";
    setPlayers([
      { id: 1, name: name1, score: 0, choice: null, emoji: emojis.p1 },
      { id: 2, name: name2, score: 0, choice: null, emoji: emojis.p2 },
    ]);
    setNamesSet(true);
  }

  // ── Make Choice ─────────────────────────────────────────────────────────────
  function makeChoice(choice: Choice) {
    if (phase !== "betting") return;
    setPlayers((prev) =>
      prev.map((p) => (p.id === activePlayer ? { ...p, choice } : p))
    );
    if (activePlayer === 1) {
      setActivePlayer(2);
    } else {
      revealDice(choice);
    }
  }

  // ── Roll & Reveal ───────────────────────────────────────────────────────────
  function revealDice(p2Choice: Choice) {
    setPhase("revealing");
    setRolling(true);

    setTimeout(() => {
      const newDice = rollThreeDice();
      setDice(newDice);
      setRolling(false);

      setTimeout(() => {
        setLifted(true);

        setTimeout(() => {
          const sum = sumDice(newDice);
          const label: "big" | "small" = isBigSum(sum) ? "big" : "small";

          setPlayers((prev) => {
            const p1State = prev.find((p) => p.id === 1)!;
            const p1Correct = p1State.choice === label;
            const p2Correct = p2Choice === label;

            let rWinner: 1 | 2 | "tie";
            if (p1Correct && !p2Correct) rWinner = 1;
            else if (!p1Correct && p2Correct) rWinner = 2;
            else rWinner = "tie";

            const comment =
              FUNNY_LOSE_COMMENTS[
                Math.floor(Math.random() * FUNNY_LOSE_COMMENTS.length)
              ];
            setLoseComment(comment);
            setRoundResult({
              winner: rWinner,
              label,
              diceValues: newDice,
              sum,
            });

            const updated = prev.map((p) => {
              const isWon =
                (rWinner === 1 && p.id === 1) ||
                (rWinner === 2 && p.id === 2);
              return { ...p, score: isWon ? p.score + 1 : p.score };
            });

            const u1 = updated.find((p) => p.id === 1)!;
            const u2 = updated.find((p) => p.id === 2)!;

            if (u1.score >= WIN_SCORE) {
              setWinner(1);
              setReward(
                WINNER_REWARDS[Math.floor(Math.random() * WINNER_REWARDS.length)]
              );
            } else if (u2.score >= WIN_SCORE) {
              setWinner(2);
              setReward(
                WINNER_REWARDS[Math.floor(Math.random() * WINNER_REWARDS.length)]
              );
            }

            return updated;
          });

          setPhase("result");
        }, 800);
      }, 600);
    }, 2000);
  }

  // ── Next Round ──────────────────────────────────────────────────────────────
  function nextRound() {
    setLifted(false);
    setPhase("betting");
    setActivePlayer(1);
    setRound((r) => r + 1);
    setRoundResult(null);
    setLoseComment("");
    setPlayers((prev) => prev.map((p) => ({ ...p, choice: null })));
  }

  // ── Reset Game ──────────────────────────────────────────────────────────────
  function resetGame() {
    setLifted(false);
    setPhase("betting");
    setActivePlayer(1);
    setRound(1);
    setRoundResult(null);
    setLoseComment("");
    setWinner(null);
    setReward(null);
    setNamesSet(false);
    setDice([1, 1, 1]);
    setPlayers([
      { id: 1, name: "Player 1", score: 0, choice: null, emoji: "🧑" },
      { id: 2, name: "Player 2", score: 0, choice: null, emoji: "🧔" },
    ]);
    setNames({ p1: "", p2: "" });
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // NAME SETUP SCREEN
  // ══════════════════════════════════════════════════════════════════════════════
  if (!namesSet) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-4"
        style={{
          background:
            "radial-gradient(ellipse at 60% 30%, #1a3a2a 0%, #0d1f17 50%, #060e0b 100%)",
        }}
      >
        {/* Decorative dice */}
        <div className="flex gap-3 mb-6 animate-bounce">
          <span className="text-5xl">⚃</span>
          <span className="text-5xl">⚄</span>
          <span className="text-5xl">⚅</span>
        </div>

        <div
          className="bg-white/8 backdrop-blur-xl border border-white/15 rounded-3xl p-8 w-full max-w-md shadow-2xl"
          style={{ background: "rgba(255,255,255,0.06)" }}
        >
          <div className="text-center mb-8">
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
              🎲 Dice Under Glass
            </h1>
            <p className="text-white/50 mt-2 text-sm">
              3 dice · Big or Small · Winner takes the crown
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="text-white/60 text-xs font-semibold mb-1.5 block uppercase tracking-widest">
                🧑 Player 1 Name
              </label>
              <input
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-emerald-400 focus:bg-white/15 transition text-sm"
                placeholder="Enter your name..."
                value={names.p1}
                onChange={(e) => setNames((n) => ({ ...n, p1: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && handleStartGame()}
              />
            </div>
            <div>
              <label className="text-white/60 text-xs font-semibold mb-1.5 block uppercase tracking-widest">
                🧔 Player 2 Name
              </label>
              <input
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-emerald-400 focus:bg-white/15 transition text-sm"
                placeholder="Enter your name..."
                value={names.p2}
                onChange={(e) => setNames((n) => ({ ...n, p2: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && handleStartGame()}
              />
            </div>
          </div>

          {/* How to play */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 space-y-2 text-sm">
            <p className="text-white/80 font-bold mb-3 flex items-center gap-2">
              <span>📖</span> How to Play
            </p>
            <div className="flex items-start gap-2 text-white/55">
              <span>🫙</span>
              <span>3 dice are hidden under a glass cup.</span>
            </div>
            <div className="flex items-start gap-2 text-white/55">
              <span>🎯</span>
              <span>
                Each player secretly guesses:{" "}
                <strong className="text-orange-300">BIG (sum 11–18)</strong> or{" "}
                <strong className="text-blue-300">SMALL (sum 3–10)</strong>
              </span>
            </div>
            <div className="flex items-start gap-2 text-white/55">
              <span>⭐</span>
              <span>
                Correct guess = 1 star. First to{" "}
                <strong className="text-yellow-300">{WIN_SCORE} stars</strong> wins!
              </span>
            </div>
            <div className="flex items-start gap-2 text-white/55">
              <span>🏆</span>
              <span>
                Winner receives an{" "}
                <strong className="text-emerald-300">exclusive reward!</strong>
              </span>
            </div>
            <div className="flex items-start gap-2 text-white/55">
              <span>😂</span>
              <span>
                The loser gets a{" "}
                <strong className="text-red-300">savage roast!</strong>
              </span>
            </div>
          </div>

          <button
            onClick={handleStartGame}
            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-extrabold py-4 rounded-2xl text-lg tracking-wide transition-all duration-200 shadow-lg hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98]"
          >
            🎮 Start Game
          </button>
        </div>

        <p className="text-white/20 text-xs mt-6">
          🌐 Play with anyone — share the link!
        </p>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // WINNER / REWARD SCREEN
  // ══════════════════════════════════════════════════════════════════════════════
  if (winner && reward) {
    const winnerPlayer = players.find((p) => p.id === winner)!;
    const loserPlayer = players.find((p) => p.id !== winner)!;

    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden"
        style={{
          backgroundImage: "url('/images/reward-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        <ConfettiBurst />

        <div className="relative z-20 max-w-lg w-full flex flex-col items-center gap-5">
          {/* Winner announcement */}
          <div className="text-center">
            <div className="text-7xl mb-3 animate-bounce">{reward.badge}</div>
            <div
              className={`inline-block bg-gradient-to-r ${reward.color} bg-clip-text text-transparent text-5xl font-extrabold tracking-tight`}
            >
              {winnerPlayer.name}
            </div>
            <p className="text-white/80 text-xl mt-1">🎊 Wins the Game! 🎊</p>
          </div>

          {/* Reward Card */}
          <div
            className={`w-full bg-gradient-to-br ${reward.color} p-1 rounded-3xl ${reward.glow}`}
          >
            <div className="bg-black/70 backdrop-blur-xl rounded-[22px] p-6 text-center">
              <p className="text-white/50 text-xs uppercase tracking-widest mb-1">
                🏅 Reward Unlocked
              </p>
              <h2 className="text-3xl font-extrabold text-white mb-2">
                {reward.title}
              </h2>
              <p className="text-white/70 text-sm italic leading-relaxed">
                "{reward.message}"
              </p>
              <div className="mt-4 flex justify-center gap-1">
                {Array.from({ length: WIN_SCORE }).map((_, i) => (
                  <span
                    key={i}
                    className="text-yellow-400 text-xl animate-bounce"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    ⭐
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Final Score */}
          <div className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5">
            <p className="text-white/50 text-xs text-center uppercase tracking-widest mb-4">
              📊 Final Score
            </p>
            <div className="flex justify-around items-center">
              {players.map((p) => (
                <div key={p.id} className="text-center">
                  <div className="text-4xl mb-1">{p.emoji}</div>
                  <div className="text-white font-bold text-sm">{p.name}</div>
                  <div
                    className={`text-2xl font-extrabold mt-1 ${
                      p.id === winner ? "text-yellow-400" : "text-white/40"
                    }`}
                  >
                    {p.score} ⭐
                  </div>
                  {p.id === winner && (
                    <div className="text-emerald-400 text-xs font-bold mt-1">
                      WINNER 🏆
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Loser Roast */}
          <div className="w-full bg-red-950/60 border border-red-500/30 backdrop-blur-md rounded-2xl p-5">
            <p className="text-red-400 font-bold text-xs uppercase tracking-widest mb-2 text-center">
              💀 Final Roast for {loserPlayer.name}
            </p>
            <p className="text-white text-sm italic text-center leading-relaxed">
              {loseComment || FUNNY_LOSE_COMMENTS[0]}
            </p>
          </div>

          <button
            onClick={resetGame}
            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-extrabold py-4 rounded-2xl text-lg tracking-wide transition-all duration-200 shadow-lg hover:scale-[1.02] active:scale-[0.98]"
          >
            🔄 Play Again
          </button>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // MAIN GAME SCREEN
  // ══════════════════════════════════════════════════════════════════════════════
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start pt-6 pb-10 px-4 gap-5"
      style={{
        backgroundImage: "url('/images/table-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundBlendMode: "overlay",
        backgroundColor: "#0d1f17",
      }}
    >
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold text-white drop-shadow-lg tracking-tight">
          🎲 Dice Under Glass
        </h1>
        <p className="text-white/40 text-xs mt-1">
          Round{" "}
          <span className="text-emerald-400 font-bold">{round}</span> &nbsp;·&nbsp;
          First to{" "}
          <span className="text-yellow-400 font-bold">{WIN_SCORE} ⭐</span> wins
        </p>
      </div>

      {/* Player Cards */}
      <div className="flex gap-4 flex-wrap justify-center w-full max-w-[min(95vw,48rem)] sm:flex-nowrap">
        <PlayerCard
          player={p1}
          isActive={activePlayer === 1 && phase === "betting"}
          hasChosen={!!p1.choice}
          revealed={phase === "result"}
          won={roundResult?.winner === 1 && phase === "result"}
          lost={
            roundResult !== null &&
            roundResult.winner !== 1 &&
            roundResult.winner !== "tie" &&
            phase === "result"
          }
        />
        <div className="flex items-center justify-center flex-1">
          <span className="text-white/20 text-2xl font-black">VS</span>
        </div>
        <PlayerCard
          player={p2}
          isActive={activePlayer === 2 && phase === "betting"}
          hasChosen={!!p2.choice}
          revealed={phase === "result"}
          won={roundResult?.winner === 2 && phase === "result"}
          lost={
            roundResult !== null &&
            roundResult.winner !== 2 &&
            roundResult.winner !== "tie" &&
            phase === "result"
          }
        />
      </div>

      {/* Score Bar */}
      <ScoreBar p1={p1} p2={p2} />

      {/* Dice Box — 3 dice under glass */}
      <div
        className="relative rounded-3xl flex items-center justify-center"
        style={{
          width: "min(92vw, 340px)",
          height: "min(44vw, 180px)",
          background:
            "radial-gradient(ellipse at center, #2d5a3d 0%, #1a3a27 100%)",
          border: "2px solid rgba(255,255,255,0.12)",
          boxShadow:
            "0 20px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      >
        <ThreeDice dice={dice} rolling={rolling} />
        <GlassCover lifted={lifted} />
      </div>

      {/* Sum label when revealed */}
      {phase === "result" && roundResult && (
        <div className="text-center -mt-2">
          <span className="text-white/50 text-xs">Total sum: </span>
          <span className="text-white font-bold">{roundResult.sum}</span>
          <span className="text-white/50 text-xs"> (range: 3–18)</span>
        </div>
      )}

      {/* ── Phase UI ── */}
      <div className="w-full max-w-[min(95vw,28rem)] space-y-3">

        {/* BETTING */}
        {phase === "betting" && (
          <div className="space-y-3">
            <div
              className="text-center rounded-2xl p-4 border border-white/10"
              style={{ background: "rgba(255,255,255,0.07)" }}
            >
              <p className="text-white/50 text-xs mb-1">
                {activePlayer === 1
                  ? `${p1.name}, make your secret guess first!`
                  : `Now it's ${p2.name}'s turn — choose wisely!`}
              </p>
              <p className="text-white font-bold text-base">
                {activePlayer === 1 ? p1.emoji : p2.emoji} What's the total of the 3 dice?
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => makeChoice("big")}
                className="flex-1 bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white font-extrabold py-5 rounded-2xl text-base tracking-wide transition-all duration-200 shadow-lg hover:scale-105 active:scale-95 flex flex-col items-center gap-1"
              >
                <span className="text-3xl">🔥</span>
                <span>BIG</span>
                <span className="text-xs font-normal opacity-70">Sum 11 – 18</span>
              </button>
              <button
                onClick={() => makeChoice("small")}
                className="flex-1 bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-extrabold py-5 rounded-2xl text-base tracking-wide transition-all duration-200 shadow-lg hover:scale-105 active:scale-95 flex flex-col items-center gap-1"
              >
                <span className="text-3xl">❄️</span>
                <span>SMALL</span>
                <span className="text-xs font-normal opacity-70">Sum 3 – 10</span>
              </button>
            </div>
          </div>
        )}

        {/* REVEALING */}
        {phase === "revealing" && (
          <div
            className="text-center rounded-2xl p-6 border border-white/10 animate-pulse"
            style={{ background: "rgba(255,255,255,0.07)" }}
          >
            <p className="text-white text-lg font-bold">🎲 Rolling 3 dice...</p>
            <p className="text-white/40 text-sm mt-1">Lifting the glass...</p>
          </div>
        )}

        {/* RESULT */}
        {phase === "result" && roundResult && (
          <div className="space-y-3">
            {/* Dice result */}
            <div
              className="rounded-2xl p-4 text-center border border-white/10"
              style={{ background: "rgba(255,255,255,0.07)" }}
            >
              <p className="text-white/40 text-xs mb-1">The 3 dice showed</p>
              <div className="flex justify-center gap-2 mb-2">
                {roundResult.diceValues.map((v, i) => (
                  <span key={i} className="text-3xl">
                    {DICE_FACES[v - 1]}
                  </span>
                ))}
              </div>
              <p className="text-white font-bold text-sm">
                Sum:{" "}
                <span className="text-2xl font-extrabold text-white">
                  {roundResult.sum}
                </span>
              </p>
              <p
                className={`font-extrabold text-2xl mt-1 ${
                  roundResult.label === "big"
                    ? "text-orange-400"
                    : "text-blue-400"
                }`}
              >
                {roundResult.label === "big" ? "🔥 BIG!" : "❄️ SMALL!"}
              </p>
            </div>

            {/* Tie */}
            {roundResult.winner === "tie" && (
              <div
                className="rounded-2xl p-4 text-center border border-yellow-500/30"
                style={{ background: "rgba(234,179,8,0.1)" }}
              >
                <p className="text-yellow-300 font-bold text-lg">🤝 It's a TIE!</p>
                <p className="text-white/50 text-xs mt-1">
                  Both players guessed the same — no stars awarded!
                </p>
              </div>
            )}

            {/* Winner of round */}
            {roundResult.winner !== "tie" && (
              <>
                <div
                  className="rounded-2xl p-4 text-center border border-emerald-500/30"
                  style={{ background: "rgba(52,211,153,0.08)" }}
                >
                  <p className="text-emerald-300 font-bold text-lg">
                    🏆{" "}
                    {players.find((p) => p.id === roundResult.winner)?.name}{" "}
                    gets a ⭐!
                  </p>
                </div>

                {/* Roast */}
                <div
                  className="rounded-2xl p-4 text-center border border-red-500/25"
                  style={{ background: "rgba(127,29,29,0.25)" }}
                >
                  <p className="text-red-400 font-bold text-xs uppercase tracking-wider mb-2">
                    😂 Roast for{" "}
                    {players.find((p) => p.id !== roundResult.winner)?.name}
                  </p>
                  <p className="text-white text-sm italic leading-relaxed">
                    {loseComment}
                  </p>
                </div>
              </>
            )}

            <button
              onClick={nextRound}
              className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold py-4 rounded-2xl text-base tracking-wide transition-all duration-200 shadow-lg hover:scale-[1.02] active:scale-[0.98]"
            >
              ➡️ Next Round
            </button>
          </div>
        )}
      </div>

      {/* Reset */}
      <button
        onClick={resetGame}
        className="text-white/25 hover:text-white/55 text-xs transition-colors mt-1"
      >
        🔄 Reset & Change Players
      </button>

      {/* Footer */}
      <div className="text-center mt-2">
        <p className="text-white/15 text-xs">
          🌐 Dice Under Glass · Multiplayer Web Game · Share &amp; Play!
        </p>
      </div>
    </div>
  );
}
