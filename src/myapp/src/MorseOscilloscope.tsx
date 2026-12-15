import { useEffect, useRef } from "react";
import type { MorseWave } from "./MorseWave";

type MorseOscilloscopeProps = {
    waves: MorseWave[];
    unitMs: number;
    label?: string;
    sound?: boolean;
    height?: number;
};

const DISPLAY_TIME = 3000;

export function MorseOscilloscope({
    waves,
    unitMs,
    label = "SIGNAL",
    sound = true,
    height = 120,
}: MorseOscilloscopeProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const wavesRef = useRef<MorseWave[]>([]);
    const audioContextRef = useRef<AudioContext | null>(null);
    const oscillatorRef = useRef<OscillatorNode | null>(null);
    const lastSoundWaveIdRef = useRef<string | null>(null);

    useEffect(() => {
        wavesRef.current = Array.isArray(waves) ? waves : []
    }, [waves]);

    //サウンド
    function startSound() {
        try {
            let audioContext = audioContextRef.current;

            if (!audioContext) {
                audioContext = new AudioContext();
                audioContextRef.current = audioContext;
            }
            if (audioContext.state === "suspended") {
                void audioContext.resume();
            }

            // 前の音を停止
            const oldOscillator = oscillatorRef.current;
            if (oldOscillator) {
                try {
                    oldOscillator.stop();
                }
                catch {
                    // 停止
                }
                oscillatorRef.current = null;
            }

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = 700;
            gain.gain.value = 0.08;

            oscillator.connect(gain);
            gain.connect(audioContext.destination);
            oscillatorRef.current = oscillator;

            oscillator.onended = () => {
                if (oscillatorRef.current === oscillator) {
                    oscillatorRef.current = null;
                }
            };

            oscillator.start();
        }
        catch (error) {
            console.warn("Audio playback failed:", error);
        }
    }

    // ----------------------------------------
    // Audio 停止
    // ----------------------------------------
    function stopSound() {
        const oscillator = oscillatorRef.current;
        if (!oscillator) return;

        try {
            oscillator.stop();
        }
        catch {
            // 停止済み
        }

        oscillatorRef.current = null;
    }

    useEffect(() => {
        if (!sound) {
            stopSound();
            return;
        }

        const latest = waves.length > 0 ? waves[waves.length - 1] : null;
        if (!latest) return;

        if (latest.endedAt === latest.startedAt) {
            const id = String(latest.startedAt);

            if (lastSoundWaveIdRef.current !== id) {
                lastSoundWaveIdRef.current = id;
                startSound();
            }
            return;
        }

        stopSound();
    }, [waves, sound]);




    // Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animationFrame = 0;
        let rect = canvas.getBoundingClientRect();
        let width = rect.width;
        let height = rect.height;

        const resizeCanvas = () => {
            rect = canvas.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            const dpr = window.devicePixelRatio || 1;
            canvas.width = Math.max(1, Math.floor(width * dpr));
            canvas.height = Math.max(1, Math.floor(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resizeCanvas();

        const resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(canvas);

        const drawGrid = () => {
            const zeroY = height * 0.72;
            const oneY = height * 0.28;

            ctx.clearRect(0, 0, width, height);

            // 基準線
            ctx.strokeStyle = "rgba(113,113,122,0.25)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, zeroY);
            ctx.lineTo(width, zeroY);
            ctx.stroke();

            ctx.strokeStyle = "rgba(113,113,122,0.12)";
            ctx.beginPath();
            ctx.moveTo(0, oneY);
            ctx.lineTo(width, oneY);
            ctx.stroke();

            // グリッド
            const gridUnit = Math.max(20, (unitMs / DISPLAY_TIME) * width);
            ctx.strokeStyle = "rgba(113,113,122,0.12)";

            for (let x = width; x >= 0; x -= gridUnit) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, height);
                ctx.stroke();
            }
        };

        // -----------------------------
        // Draw waves
        // -----------------------------
        const drawWaves = () => {
            const zeroY = height * 0.72;
            const oneY = height * 0.28;
            const now = performance.now();
            const startTime = now - DISPLAY_TIME;
            const waves = wavesRef.current;

            ctx.beginPath();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "rgb(100,250,100)";

            let currentValue: 0 | 1 = 0;
            ctx.moveTo(0, zeroY);

            for (const wave of waves) {
                if (!wave) continue;
                const { startedAt, endedAt } = wave;
                if (!Number.isFinite(startedAt) || !Number.isFinite(endedAt)) {
                    continue;
                }
                const waveEnd = endedAt > startedAt ? endedAt : now;
                if (waveEnd < startTime) {
                    continue;
                }

                const rawStartX = ((startedAt - startTime) / DISPLAY_TIME) * width;
                const rawEndX = ((waveEnd - startTime) / DISPLAY_TIME) * width;
                const startX = Math.max(0, rawStartX);
                const endX = Math.min(width, rawEndX);
                if (endX < 0 || startX > width || endX < startX) continue;


                ctx.lineTo(startX, currentValue === 1 ? oneY : zeroY);
                ctx.lineTo(startX, oneY);
                currentValue = 1;

                // 1 → 1
                ctx.lineTo(endX, oneY);

                // 1 → 0
                if (endedAt > startedAt) {
                    ctx.lineTo(endX, zeroY);
                    currentValue = 0;
                }
            }

            ctx.lineTo(width, currentValue === 1 ? oneY : zeroY);
            ctx.stroke();
            ctx.beginPath();
            ctx.strokeStyle = "rgba(255,255,255,0.35)";
            ctx.lineWidth = 1;
            ctx.moveTo(width - 1, 0);
            ctx.lineTo(width - 1, height);
            ctx.stroke();
        };

        const draw = () => {
            drawGrid();
            drawWaves();
            animationFrame = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            cancelAnimationFrame(animationFrame);
            resizeObserver.disconnect();
        };
    }, [unitMs]);


    useEffect(() => {
        return () => {
            stopSound();

            const audioContext = audioContextRef.current;
            if (audioContext) {
                void audioContext.close();
                audioContextRef.current = null;
            }
        };
    }, []);

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <div className="text-[10px] tracking-[0.2em] text-zinc-500">{label}</div>
                <div className="font-mono text-[10px] text-zinc-600">0 / 1</div>
            </div>

            <div className="overflow-hidden rounded-lg border border-zinc-800 bg-black">
                <canvas
                    ref={canvasRef}
                    className="block w-full"
                    style={{ height }}
                />
            </div>
        </div>
    );
}