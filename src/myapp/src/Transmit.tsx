import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { sendMorse } from "./RoomManager";
import { MORSE_TIMING } from "./MorseData";
import type { MorseWave } from "./MorseWave";

type TransmitProps = {
  joinedRoomId: string;
  clientId: string;
  unitMs: number;
  onMorseChange: (morse: string) => void;
  onWavesChange: Dispatch<SetStateAction<MorseWave[]>>;
  resetKey: number;
};

export function Transmit({
  joinedRoomId,
  clientId,
  unitMs,
  onMorseChange,
  onWavesChange,
  resetKey,
}: TransmitProps) {
  const pressedRef = useRef(false);
  const myWaveRef = useRef<MorseWave | null>(null);
  const lastWaveEndRef = useRef<number | null>(null);

  const [pressed, setPressed] = useState(false);
  const [input, setInput] = useState("");


  //信号の送信開始
  async function handleStart(timestamp: number) {
    if (!joinedRoomId) return;

    if (lastWaveEndRef.current !== null) {
      const gap = timestamp - lastWaveEndRef.current;
      const characterGap = unitMs * MORSE_TIMING.CHARACTER_GAP;
      const wordGap = 2 * unitMs * MORSE_TIMING.CHARACTER_GAP + unitMs * MORSE_TIMING.WORD_GAP;

      if (gap >= wordGap) {
        setInput(prev => {
          const next = prev + " / ";
          onMorseChange(next);
          return next;
        });
      }
      else if (gap >= characterGap) {
        setInput(prev => {
          const next = prev + " ";
          onMorseChange(next);
          return next;
        });
      }
    }

    const wave: MorseWave = { startedAt: timestamp, endedAt: timestamp };
    myWaveRef.current = wave;
    onWavesChange(waves => [...waves, wave]);

    try {
      await sendMorse(joinedRoomId, clientId, "morse_start", timestamp);
    }
    catch (error) {
      console.error("Failed to send morse_start:", error);
    }
  }

  useEffect(() => {
    setInput("");
    setPressed(false);
    pressedRef.current = false;
    myWaveRef.current = null;
    lastWaveEndRef.current = null;
  }, [resetKey]);

  //終了
  async function handleEnd(timestamp: number) {
    const current = myWaveRef.current;
    if (!current) return;

    const completedWave: MorseWave = {
      startedAt: current.startedAt,
      endedAt: timestamp,
    };

    myWaveRef.current = null;

    onWavesChange(waves => {
      if (waves.length === 0) return [completedWave];
      const next = [...waves];
      next[next.length - 1] = completedWave;
      return next;
    });

    const duration = timestamp - current.startedAt;
    const symbol = duration < unitMs * MORSE_TIMING.DASH ? "・" : "ー";

    setInput(prev => {
      const next = prev + symbol;
      onMorseChange(next);
      return next;
    });

    lastWaveEndRef.current = timestamp;

    if (!joinedRoomId) return;

    try {
      await sendMorse(joinedRoomId, clientId, "morse_end", timestamp);
    }
    catch (error) {
      console.error("Failed to send morse_end:", error);
    }
  }

  //morseキーの押下開始
  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (pressedRef.current || event.button !== 0) return;

    pressedRef.current = true;
    setPressed(true);

    const timestamp = performance.now();
    void handleStart(timestamp);

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  //morseキーの押下終了
  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    if (!pressedRef.current) return;

    pressedRef.current = false;
    setPressed(false);

    const timestamp = performance.now();
    void handleEnd(timestamp);

    try { event.currentTarget.releasePointerCapture(event.pointerId); }
    catch { }
  }

  function handlePointerCancel() {
    if (!pressedRef.current) return;

    pressedRef.current = false;
    setPressed(false);

    const timestamp = performance.now();
    void handleEnd(timestamp);
  }

  function handleClear() {
    setInput("");
    myWaveRef.current = null;
    lastWaveEndRef.current = null;
    onMorseChange("");
    onWavesChange([]);
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900">
      <CardContent>
        <div className="mb-4 flex items-center justify-between">
          <CardTitle className="text-xs tracking-widest text-white">TRANSMIT</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            className="h-7 border-zinc-700 bg-zinc-900 px-3 text-[10px] tracking-widest text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            CLEAR
          </Button>
        </div>

        <div className="mb-4 rounded-lg border border-zinc-800 bg-black px-4 py-3">
          <div className="text-[10px] tracking-widest text-zinc-500">YOUR INPUT</div>
          <div className="mt-1 min-h-8 break-all font-mono text-lg text-white">
            {input || <span className="text-zinc-600">—</span>}
          </div>
        </div>

        <button
          type="button"
          className={`
            relative flex h-44 w-full select-none touch-none items-center justify-center
            rounded-2xl border bg-zinc-950 transition-all duration-100
            ${pressed
              ? "scale-[0.985] border-zinc-300 bg-zinc-900 shadow-inner"
              : "border-zinc-700 shadow-xl hover:border-zinc-500 hover:bg-zinc-900"
            }
          `}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <div className="text-center">
            <div
              className={`
                text-2xl font-semibold tracking-[0.25em]
                ${pressed ? "text-white" : "text-zinc-300"}
              `}
            >
              MORSE KEY
            </div>
            <div className="mt-3 font-mono text-xs text-zinc-500">
              {pressed ? "TRANSMITTING..." : "PRESS TO INPUT"}
            </div>
          </div>
        </button>

        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs">
          <div className="text-zinc-400">
            SHORT <span className="ml-2 text-white">・</span>
          </div>
          <div className="text-zinc-400">
            LONG <span className="ml-2 text-white">ー</span>
          </div>
        </div>

        <div className="mt-2 text-[11px] text-zinc-500">1 UNIT = {unitMs}ms</div>
      </CardContent>
    </Card>
  );
}
