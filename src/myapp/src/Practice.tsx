import { useEffect, useMemo, useState } from "react";
import { MORSE_TIMING } from "./MorseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// current: 現在の信号位置
// correct: 正しい信号
// wrong: 間違った信号

type SignalState = "pending" | "correct" | "wrong";

type DisplayUnit = {
  value: "・" | "ー" | "/" | " ";
  state: SignalState | "gap";
  length: number;
};

type MorseComparisonProps = {
  sampleText: string;
  setSampleText: (value: string) => void;
  expected: string;
  actual: string;
  unitMs: number;
};

// 文字列と値の変換
function parseDisplayUnits(value: string): DisplayUnit[] {
  const normalized = value;
  const result: DisplayUnit[] = [];

  for (const char of normalized) {
    if (char === "・") {
      result.push({ value: "・", state: "pending", length: MORSE_TIMING.DOT });
      continue;
    }

    if (char === "ー") {
      result.push({ value: "ー", state: "pending", length: MORSE_TIMING.DASH });
      continue;
    }

    if (char === "/") {
      result.push({ value: "/", state: "gap", length: MORSE_TIMING.WORD_GAP });
      continue;
    }

    if (/\s/.test(char)) {
      result.push({ value: " ", state: "gap", length: MORSE_TIMING.CHARACTER_GAP });
      continue;
    }
  }

  return result;
}

function isSignal(value: string): boolean {
  return value === "・" || value === "ー";
}

function isGap(value: string): boolean {
  return value === " " || value === "/";
}

//手本と入力の比較
function compareUnits(
  expected: string,
  actual: string
): DisplayUnit[] {
  const expectedUnits = parseDisplayUnits(expected);
  const actualUnits = parseDisplayUnits(actual);
  const result: DisplayUnit[] = [];

  let actualIndex = 0;

  for (let expectedIndex = 0; expectedIndex < expectedUnits.length; expectedIndex++) {
    const expectedUnit = expectedUnits[expectedIndex];

    // 信号
    if (isSignal(expectedUnit.value)) {
      while (actualIndex < actualUnits.length && isGap(actualUnits[actualIndex].value)) {
        actualIndex++;
      }

      const actualUnit = actualUnits[actualIndex];

      if (actualUnit && isSignal(actualUnit.value)) {
        result.push({
          ...expectedUnit,
          state: actualUnit.value === expectedUnit.value ? "correct" : "wrong"
        });

        actualIndex++;
      }
      else {
        result.push({ ...expectedUnit, state: "pending" });
      }

      continue;
    }

    // 文字間
    if (expectedUnit.value === " ") {
      if (actualIndex < actualUnits.length && actualUnits[actualIndex].value === " ") {
        actualIndex++;
      }
      result.push({ ...expectedUnit, state: "gap" });
      continue;
    }

    // 単語間
    if (expectedUnit.value === "/") {
      if (actualIndex < actualUnits.length && actualUnits[actualIndex].value === "/") {
        actualIndex++;
      }
      result.push({ ...expectedUnit, state: "gap" });
      continue;
    }
  }

  return result;
}


export function MorseComparison({
  sampleText,
  setSampleText,
  expected,
  actual,
  unitMs,
}: MorseComparisonProps) {
  const units = useMemo(() => compareUnits(expected, actual), [expected, actual]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // CURRENT同期
  useEffect(() => {
    if (!units.length) {
      setCurrentIndex(0);
      return;
    }

    if (actual.trim() === "") {
      setCurrentIndex(0);
      return;
    }

    setCurrentIndex((current) => {
      if (current >= units.length) {
        return current;
      }

      let nextIndex = current;

      while (nextIndex < units.length) {
        const unit = units[nextIndex];

        if (isSignal(unit.value) && (unit.state === "correct" || unit.state === "wrong")) {
          nextIndex++;
          continue;
        }
        break;
      }

      return nextIndex;
    });
  }, [actual, units]);

  useEffect(() => {
    if (!units.length) return;
    if (currentIndex >= units.length) return;

    const current = units[currentIndex];
    if (!current) return;

    if (isSignal(current.value)) {
      return;
    }

    if (isGap(current.value)) {
      const timer = window.setTimeout(() => {
        setCurrentIndex((prev) => {
          if (prev >= units.length) {
            return prev;
          }

          if (prev >= units.length - 1) {
            return units.length;
          }

          return prev + 1;
        });
      }, unitMs * current.length);

      return () => clearTimeout(timer);
    }
  }, [currentIndex, units, unitMs]);


  const actualSignalCount =
    units.filter((unit) => (unit.state === "correct" || unit.state === "wrong") && isSignal(unit.value)).length;

  const expectedSignalCount =
    units.filter((unit) => isSignal(unit.value)).length;

  const isCompleted = expectedSignalCount > 0 && actualSignalCount >= expectedSignalCount;

  return (
    <Card className="border-zinc-800 bg-zinc-900">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm tracking-widest text-white">
          PRACTICE
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">

        {/* SAMPLE TEXT */}
        <Input
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          placeholder="Enter sample text"
          className="border-zinc-700 bg-zinc-950 text-sm text-white caret-white placeholder:text-zinc-600"
        />

        {/* MORSE INPUT */}
        <div className="space-y-3">

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="text-[10px] tracking-[0.2em] text-zinc-500">
              MORSE INPUT
            </div>

            <div className="font-mono text-xs text-zinc-500">
              {Math.min(actualSignalCount, expectedSignalCount)}{" "} / {expectedSignalCount}
            </div>
          </div>

          {/* Preview */}
          <div className="overflow-visible rounded-lg border border-zinc-800 bg-black px-4 py-3">
            <div className="flex min-h-8 flex-wrap items-center overflow-visible whitespace-normal break-words font-mono text-lg">

              {units.map((unit, index) => {
                const isCurrent = !isCompleted && index === currentIndex;
                let className = "text-zinc-600";

                if (isCurrent) className = "text-blue-400";
                else if (unit.state === "correct") className = "text-white";
                else if (unit.state === "wrong") className = "text-red-500";

                if (unit.value === " ") {
                  let gapClass = "text-zinc-700";
                  if (isCurrent) {
                    gapClass = "text-blue-400";
                  }

                  return (
                    <span
                      key={index}
                      className="inline-block w-4 shrink-0 text-center"
                    >
                      <span className={gapClass}>
                        _
                      </span>
                    </span>
                  );
                }

                // 信号 / 単語区切り
                return (
                  <span
                    key={index}
                    className={`inline-block shrink-0 ${className} transition-colors duration-100`}
                  >
                    {unit.value}
                  </span>
                );
              })}

            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[10px] tracking-wider">

            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              <span className="text-zinc-400">
                CURRENT
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-white" />
              <span className="text-zinc-400">
                CORRECT
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              <span className="text-zinc-400">
                WRONG
              </span>
            </div>

          </div>
        </div>

      </CardContent>
    </Card>
  );
}