import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

export type RoomStatusMessage = {
    type: "room_status";
    roomId: string;
    exists: boolean;
    peerCount: number;
    unitMs: number | null;
};


type CreateRoomDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    roomId: string;
    initialUnitMs: number;
    onCreate: (unitMs: number) => void;
};

function playMorsePreview(unitMs: number) {
    const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & {
            webkitAudioContext?: typeof AudioContext;
        }).webkitAudioContext;

    if (!AudioContextClass) return;

    const audioContext = new AudioContextClass();
    const morse = "... --- ...";
    const frequency = 650;
    let currentTime = audioContext.currentTime;

    for (let i = 0; i < morse.length; i++) {
        const symbol = morse[i];

        if (symbol === " ") {
            currentTime += (unitMs * 3) / 1000;
            continue;
        }

        const duration = symbol === "." ? unitMs : unitMs * 3;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        const start = currentTime;
        const end = start + duration / 1000;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.15, start + 0.01);
        gain.gain.setValueAtTime(0.15, Math.max(start + 0.01, end - 0.01));
        gain.gain.exponentialRampToValueAtTime(0.0001, end);

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(start);
        oscillator.stop(end);

        currentTime = end + unitMs / 1000;
    }

    window.setTimeout(() => {
        audioContext.close();
    }, Math.max(1000, (currentTime - audioContext.currentTime) * 1000 + 300));
}

export function CreateRoomDialog({
    open,
    onOpenChange,
    roomId,
    initialUnitMs,
    onCreate,
}: CreateRoomDialogProps) {
    const [unitMs, setUnitMs] = useState(initialUnitMs);

    function handleSliderChange(value: number | readonly number[]) {
        const nextValue = Array.isArray(value) ? value[0] : value;
        if (typeof nextValue === "number" && Number.isFinite(nextValue)) {
            setUnitMs(nextValue);
        }
    }

    function handleOpenChange(value: boolean) {
        onOpenChange(value);
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-h-[85vh] w-[calc(100vw-2rem)] overflow-y-auto border-zinc-800 bg-zinc-950 text-white sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="tracking-[0.2em]">
                        CREATE ROOM
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-5 pt-2">
                    <section>
                        <div className="mb-2 text-[10px] tracking-[0.2em] text-zinc-500">
                            ROOM ID
                        </div>
                        <div className="break-all rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 py-3 font-mono text-sm text-white">
                            {roomId || "---"}
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 flex items-end justify-between gap-4">
                            <div>
                                <div className="text-[10px] tracking-[0.2em] text-zinc-500">
                                    UNIT TIME
                                </div>
                                <div className="mt-1 text-xs text-zinc-500">
                                    モールス信号の基準時間
                                </div>
                            </div>
                            <div className="shrink-0 font-mono text-lg text-white">
                                {unitMs}
                                <span className="ml-1 text-xs text-zinc-500">
                                    ms
                                </span>
                            </div>
                        </div>

                        <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-4">
                            <Slider
                                value={[unitMs]}
                                min={10}
                                max={500}
                                step={5}
                                onValueChange={handleSliderChange}
                                className="data-[orientation=horizontal]:bg-zinc-800"
                            />

                            <div className="mt-3 flex justify-between font-mono text-[10px] text-zinc-600">
                                <span>10ms</span>
                                <span>250ms</span>
                                <span>500ms</span>
                            </div>
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 text-[10px] tracking-[0.2em] text-zinc-500">
                            TIMING PREVIEW
                        </div>

                        <div className="rounded-lg border border-zinc-800 bg-black p-4">
                            <div className="space-y-3 font-mono text-xs">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-zinc-500">
                                        DOT ・
                                    </span>
                                    <span className="text-white">
                                        {unitMs} ms
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-zinc-500">
                                        DASH ー
                                    </span>
                                    <span className="text-white">
                                        {unitMs * 3} ms
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-zinc-500">
                                        SIGNAL GAP
                                    </span>
                                    <span className="text-zinc-300">
                                        {unitMs} ms
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-zinc-500">
                                        CHARACTER GAP
                                    </span>
                                    <span className="text-zinc-300">
                                        {unitMs * 3} ms
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-zinc-500">
                                        WORD GAP
                                    </span>
                                    <span className="text-zinc-300">
                                        {unitMs * 7} ms
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 text-[10px] tracking-[0.2em] text-zinc-500">
                            SAMPLE SIGNAL
                        </div>

                        <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-zinc-900/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <div className="text-xs text-zinc-300">
                                    モールス信号のサンプル
                                </div>
                                <div className="mt-1 font-mono text-[10px] text-zinc-600">
                                    ... --- ...
                                </div>
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => playMorsePreview(unitMs)}
                                className="w-full shrink-0 border-zinc-700 bg-zinc-950 text-xs tracking-widest text-zinc-300 hover:bg-zinc-800 hover:text-white sm:w-auto"
                            >
                                ▶ TEST SOUND
                            </Button>
                        </div>
                    </section>

                    <Button
                        type="button"
                        onClick={() => onCreate(unitMs)}
                        className="w-full"
                    >
                        CREATE ROOM
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}