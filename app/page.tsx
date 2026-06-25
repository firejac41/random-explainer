"use client";

import { useState, useCallback } from "react";

// ─── LCG seeded PRNG ───────────────────────────────────────────
function makeLCG(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

type Tab = 0 | 1 | 2;

export default function Home() {
  const [tab, setTab] = useState<Tab>(0);

  return (
    <main className="min-h-screen bg-[#0f0f13] text-[#e8e8f0] font-sans">
      <h1 className="sr-only">컴퓨터의 랜덤 — 인터랙티브 설명서</h1>

      {/* Tabs */}
      <nav className="flex border-b-2 border-[#2a2a3a] bg-[#12121a] px-4 gap-1">
        {(["🎭 진짜 vs 가짜 랜덤", "🌱 씨앗(Seed) 실험", "📊 분포 실험"] as const).map(
          (label, i) => (
            <button
              key={i}
              onClick={() => setTab(i as Tab)}
              className={`px-4 py-3 text-sm border-b-2 -mb-[2px] transition-all whitespace-nowrap ${
                tab === i
                  ? "text-[#a78bfa] border-[#a78bfa] font-semibold"
                  : "text-[#888] border-transparent hover:text-[#ccc]"
              }`}
            >
              {label}
            </button>
          )
        )}
      </nav>

      <div className="p-6 max-w-2xl mx-auto">
        {tab === 0 && <PanelTrueVsFake />}
        {tab === 1 && <PanelSeed />}
        {tab === 2 && <PanelDistribution />}
      </div>
    </main>
  );
}

// ══════════════════════════════════════════════════════════════
// PANEL 1 — 진짜 vs 가짜
// ══════════════════════════════════════════════════════════════
function PanelTrueVsFake() {
  const [pseudoNum, setPseudoNum] = useState<number | null>(null);
  const [trueNum, setTrueNum] = useState<number | null>(null);
  const [showTrick, setShowTrick] = useState(false);

  function genBoth() {
    setPseudoNum(Math.floor(Math.random() * 10000));
    try {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      setTrueNum(arr[0] % 10000);
    } catch {
      setTrueNum(Math.floor(Math.random() * 10000));
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-[#a78bfa] font-semibold mb-2">🤔 컴퓨터는 &quot;랜덤&quot;을 어떻게 만들까?</h2>
        <p className="text-[#bbb] text-sm leading-relaxed">
          주사위를 던지면 진짜 물리적 불확실성이 있어요. 하지만 컴퓨터는{" "}
          <span className="text-[#a78bfa] font-semibold">수학 계산기</span>예요 — 같은 입력엔
          항상 같은 결과가 나와요. 그렇다면 컴퓨터의 랜덤은 진짜일까요?
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#1a1a2a] border border-[#f59e0b44] rounded-xl p-4 text-center">
          <div className="text-[#f59e0b] text-[11px] uppercase tracking-widest mb-2">
            ⚙️ 유사 난수 (Pseudo-random)
          </div>
          <div className="text-4xl font-bold font-mono my-3">{pseudoNum ?? "?"}</div>
          <div className="text-[#777] text-[11px] leading-relaxed">
            수학 공식으로 만든 랜덤<br />사실 <b>예측 가능</b>해요
          </div>
        </div>
        <div className="bg-[#1a1a2a] border border-[#34d39944] rounded-xl p-4 text-center">
          <div className="text-[#34d399] text-[11px] uppercase tracking-widest mb-2">
            🎲 진짜 난수 (True random)
          </div>
          <div className="text-4xl font-bold font-mono my-3">{trueNum ?? "?"}</div>
          <div className="text-[#777] text-[11px] leading-relaxed">
            물리적 노이즈에서 추출<br />(마우스 움직임, 전기 잡음 등)
          </div>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Btn onClick={genBoth}>🎰 둘 다 생성해보기</Btn>
        <Btn secondary onClick={() => setShowTrick((v) => !v)}>🔍 속임수 보기</Btn>
      </div>

      {showTrick && (
        <div className="bg-[#12121a] border border-[#3a3a50] rounded-lg p-4 text-sm leading-relaxed space-y-3">
          <p>
            💡 <span className="text-[#f59e0b] font-semibold">유사 난수의 비밀:</span> 씨앗값(seed)을
            넣으면 <b>항상 똑같은 수열</b>이 나와요!
          </p>
          <p>예를 들어 씨앗 = <span className="text-[#a78bfa] font-semibold">42</span>이면:</p>
          <div className="bg-[#0f0f1a] border border-[#2a2a40] rounded-lg p-3 font-mono text-[#f59e0b] text-sm">
            42 → 729 → 93823 → 15 → 4721 → ... (항상 동일!)
          </div>
          <p className="text-[#f59e0b]">
            ⚠️ 그래서 보안이 중요한 곳(비밀번호, 복권)에선 유사 난수를 쓰면 위험해요!
          </p>
          <p className="text-[#34d399]">
            ✅ 반면 진짜 난수는 CPU 온도, 마우스 이동 속도, 하드디스크 진동 같은 물리 현상에서
            값을 뽑아요.
          </p>
        </div>
      )}

      <BottomNote>
        JavaScript의 <code className="text-[#a78bfa]">Math.random()</code>은 유사 난수예요.
        게임·시뮬레이션엔 충분하지만, 암호학에선{" "}
        <code className="text-[#a78bfa]">crypto.getRandomValues()</code>를 사용해야 해요.
      </BottomNote>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// PANEL 2 — 씨앗 실험
// ══════════════════════════════════════════════════════════════
function PanelSeed() {
  const [seedVal, setSeedVal] = useState(42);
  const [mainNums, setMainNums] = useState<number[]>([]);
  const [repeatNums, setRepeatNums] = useState<number[]>([]);
  const [repeatMsg, setRepeatMsg] = useState("");

  function genFromSeed(seed: number) {
    const rng = makeLCG(seed);
    return Array.from({ length: 10 }, () => Math.floor(rng() * 1000));
  }

  function handleGen() {
    setMainNums(genFromSeed(seedVal));
  }

  function handleRandomSeed() {
    const s = Math.floor(Math.random() * 9999999);
    setSeedVal(s);
    setMainNums(genFromSeed(s));
  }

  function proveRepeat() {
    setSeedVal(42);
    setMainNums(genFromSeed(42));
    setRepeatNums(genFromSeed(42));
    setRepeatMsg("");
    setTimeout(() => setRepeatMsg("← 씨앗 42 결과와 완전히 같죠?"), 600);
  }

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-[#a78bfa] font-semibold mb-2">🌱 씨앗(Seed)이란?</h2>
        <p className="text-[#bbb] text-sm leading-relaxed">
          유사 난수 생성기에 넣는{" "}
          <span className="text-[#a78bfa] font-semibold">시작 숫자</span>예요. 같은 씨앗 →
          항상 같은 숫자들이 나와요. 마인크래프트 월드 씨앗도 이 원리예요!
        </p>
      </Card>

      <div className="bg-[#1a1a2a] border border-[#2a2a40] rounded-xl p-5 space-y-3">
        <div className="flex gap-3 items-center flex-wrap">
          <label className="text-[#aaa] text-sm min-w-[60px]">씨앗값</label>
          <input
            type="number"
            value={seedVal}
            onChange={(e) => setSeedVal(Number(e.target.value))}
            className="bg-[#12121a] border border-[#3a3a50] text-[#e8e8f0] px-3 py-2 rounded-lg font-mono text-sm w-36"
          />
          <Btn onClick={handleGen}>생성 (10개)</Btn>
          <Btn secondary onClick={handleRandomSeed}>🎲 씨앗 랜덤</Btn>
        </div>
        <NumChips nums={mainNums} />
      </div>

      <div className="bg-[#1a1a2a] border border-[#2a2a40] rounded-xl p-5 space-y-3">
        <p className="text-sm text-[#aaa]">
          씨앗 42를 다시 넣으면 →{" "}
          <span className="text-[#a78bfa] font-semibold">완전히 같은 결과!</span>
        </p>
        <div className="flex gap-3 items-center flex-wrap">
          <Btn warn onClick={proveRepeat}>🔁 씨앗 42로 고정 재현</Btn>
          <span className="text-[#777] text-xs">{repeatMsg}</span>
        </div>
        <NumChips nums={repeatNums} color="#f59e0b" />
      </div>

      <div className="bg-[#0f0f1a] border border-[#2a2a40] rounded-lg p-4 font-mono text-sm leading-loose">
        <div className="text-[#555] text-xs mb-1">// LCG (선형 합동법) — 가장 단순한 유사 난수 공식</div>
        <span className="text-[#e8e8f0]">다음수 = (</span>
        <span className="bg-[#f59e0b22] text-[#f59e0b] px-1 rounded">현재수 × 1664525</span>
        <span className="text-[#e8e8f0]"> + </span>
        <span className="text-[#34d399]">1013904223</span>
        <span className="text-[#e8e8f0]">) % </span>
        <span className="text-[#f87171]">2³²</span>
      </div>

      <BottomNote>
        실제 씨앗은 보통 <b>현재 시간(타임스탬프)</b>을 사용해요. 매 밀리초마다 달라지니까
        사람 눈엔 랜덤처럼 보이죠.
      </BottomNote>
    </div>
  );
}

function NumChips({ nums, color = "#a78bfa" }: { nums: number[]; color?: string }) {
  if (nums.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-1">
      {nums.map((n, i) => (
        <div
          key={i}
          className="bg-[#2a2a3a] border border-[#3a3a50] rounded-md px-3 py-1 text-sm font-mono"
          style={{ color }}
        >
          {n}
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// PANEL 3 — 분포 실험
// ══════════════════════════════════════════════════════════════
function PanelDistribution() {
  const [counts, setCounts] = useState<number[]>(new Array(10).fill(0));
  const [total, setTotal] = useState(0);

  const addSamples = useCallback((n: number) => {
    setCounts((prev) => {
      const next = [...prev];
      for (let i = 0; i < n; i++) next[Math.floor(Math.random() * 10)]++;
      return next;
    });
    setTotal((t) => t + n);
  }, []);

  function reset() {
    setCounts(new Array(10).fill(0));
    setTotal(0);
  }

  const maxCount = Math.max(...counts, 1);
  const nonZero = counts.filter((c) => c > 0);
  const fairness =
    nonZero.length > 0 ? Math.round((Math.min(...nonZero) / maxCount) * 100) : 0;
  const avg = total > 0 ? Math.round(total / 10) : 0;
  const fillColor = fairness > 80 ? "#34d399" : fairness > 50 ? "#f59e0b" : "#f87171";

  let insight = "";
  if (total > 0) {
    if (fairness > 85)
      insight = `✅ ${total.toLocaleString()}번 뽑으니 꽤 균등해졌어요! 기대값(${avg})에 수렴하고 있어요. 이게 대수의 법칙이에요.`;
    else if (fairness > 50)
      insight = `📈 ${total.toLocaleString()}번으로는 아직 편차가 있어요. 10,000번 이상 뽑으면 훨씬 균등해져요!`;
    else
      insight = `💡 횟수가 적으면 "운"의 영향이 커요. 많이 뽑을수록 진짜 확률에 가까워져요!`;
  }

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-[#a78bfa] font-semibold mb-2">📊 진짜 랜덤이라면 고르게 퍼져야 한다</h2>
        <p className="text-[#bbb] text-sm leading-relaxed">
          1~10 사이 숫자를 수천 번 뽑으면 각 숫자가 비슷한 횟수로 나와야 해요. 직접 실험해봐요!
        </p>
      </Card>

      <div className="flex gap-2 flex-wrap items-center">
        <Btn onClick={() => addSamples(100)}>+100번</Btn>
        <Btn onClick={() => addSamples(1000)}>+1,000번</Btn>
        <Btn onClick={() => addSamples(10000)}>+10,000번</Btn>
        <Btn secondary onClick={reset}>초기화</Btn>
        <span className="text-sm text-[#aaa]">총 <b>{total.toLocaleString()}</b>번 뽑음</span>
      </div>

      {/* Bar chart */}
      <div className="relative h-44 pb-7 border-b border-[#3a3a50]">
        <div className="flex items-end gap-1 h-full">
          {counts.map((c, i) => {
            const pct = (c / maxCount) * 100;
            return (
              <div key={i} className="flex-1 flex flex-col items-center justify-end h-full relative">
                {c > 0 && (
                  <span className="absolute top-0 text-[9px] text-[#666] font-mono">{c}</span>
                )}
                <div
                  className="w-full bg-[#a78bfa] rounded-t transition-all duration-100"
                  style={{ height: `${pct}%`, minHeight: c > 0 ? 2 : 0 }}
                />
                <span className="absolute bottom-[-22px] text-[10px] text-[#666] font-mono">
                  {i + 1}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { val: total > 0 ? Math.max(...counts).toLocaleString() : "-", lbl: "최다 출현" },
          { val: total > 0 ? Math.min(...counts).toLocaleString() : "-", lbl: "최소 출현" },
          { val: total > 0 ? avg.toLocaleString() : "-", lbl: "평균 횟수" },
          { val: total > 0 ? fairness + "%" : "-%", lbl: "공정도" },
        ].map((s) => (
          <div key={s.lbl} className="bg-[#1a1a2a] border border-[#2a2a40] rounded-lg p-3 text-center">
            <div className="text-xl font-bold font-mono text-[#a78bfa]">{s.val}</div>
            <div className="text-[11px] text-[#666] mt-1">{s.lbl}</div>
          </div>
        ))}
      </div>

      {/* Fairness bar */}
      <div>
        <div className="bg-[#2a2a3a] rounded h-2 overflow-hidden">
          <div
            className="h-full rounded transition-all duration-300"
            style={{ width: `${fairness}%`, background: fillColor }}
          />
        </div>
        <p className="text-xs text-[#aaa] mt-2">
          {total === 0
            ? "아직 뽑지 않았어요"
            : fairness > 85
            ? `🟢 공정해요! (${fairness}%) — 많이 뽑을수록 균등해져요`
            : fairness > 50
            ? `🟡 아직 조금 편향됨 (${fairness}%) — 더 뽑아봐요`
            : `🔴 편향이 크네요 (${fairness}%) — 횟수가 적어요`}
        </p>
      </div>

      {insight && (
        <div className="bg-[#1a2a1a] border border-[#34d39933] rounded-lg p-3 text-[#34d399] text-xs leading-relaxed">
          {insight}
        </div>
      )}

      <BottomNote>
        많이 뽑을수록 분포가 고르게 수렴해요 — 이게{" "}
        <b>대수의 법칙(Law of Large Numbers)</b>이에요.
      </BottomNote>
    </div>
  );
}

// ─── Shared UI ─────────────────────────────────────────────────
function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-[#1a1a2a] border border-[#2a2a40] rounded-xl p-5">{children}</div>
  );
}

function Btn({
  children,
  onClick,
  secondary,
  warn,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  secondary?: boolean;
  warn?: boolean;
}) {
  const base = "px-4 py-2 rounded-lg text-sm font-semibold transition-opacity hover:opacity-85 cursor-pointer border-none";
  const style = warn
    ? "bg-[#f59e0b] text-[#0f0f13]"
    : secondary
    ? "bg-[#2a2a3a] text-[#ccc]"
    : "bg-[#a78bfa] text-[#0f0f13]";
  return (
    <button className={`${base} ${style}`} onClick={onClick}>
      {children}
    </button>
  );
}

function BottomNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs text-[#555] border-t border-[#2a2a3a] pt-4 leading-relaxed">
      {children}
    </p>
  );
}
