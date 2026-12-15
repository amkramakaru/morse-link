import { decodeMorse } from "./MorseData";
import { MORSE_TIMING } from "./MorseData";
export type MorseWave = {
    startedAt: number;
    endedAt: number;
};


// signal: 同じ文字内
// character: 文字終了
// word: 単語終了

export type MorseWaveResult = {
    duration: number;
    signal: "dot" | "dash";
    symbol: "・" | "ー";
    gap: number | null;
    gapType: "none" | "signal" | "character" | "word";
    decodedCharacter: string | null;
    wordGap: boolean;
    display: string;
};

export class MorseWaveDecoder {
    private unitMs: number;
    private currentMorse = "";
    private previousEndedAt: number | null = null;
    private displayMorse = "";

    constructor(unitMs: number) {
        this.unitMs = unitMs;
    }
    setUnitMs(unitMs: number) {
        this.unitMs = unitMs;
    }
    reset() {
        this.currentMorse = "";
        this.previousEndedAt = null;
        this.displayMorse = "";
    }

    //
    receive(wave: MorseWave): MorseWaveResult {
        const duration = wave.endedAt - wave.startedAt;
        const gap = this.previousEndedAt === null ? null : wave.startedAt - this.previousEndedAt;
        const signal = duration < this.unitMs * MORSE_TIMING.DASH ? "dot" : "dash";
        const symbol = signal === "dot" ? "・" : "ー";

        let gapType: "none" | "signal" | "character" | "word";
        let decodedCharacter: string | null = null;
        let wordGap = false;

        if (gap === null) {
            gapType = "none";
        }
        else {
            const gapUnits = gap / this.unitMs;

            if (gapUnits < MORSE_TIMING.CHARACTER_GAP) {
                gapType = "signal";
            }
            else if (gapUnits < MORSE_TIMING.WORD_GAP + (MORSE_TIMING.CHARACTER_GAP * 2)) {
                gapType = "character";
                decodedCharacter = this.commitCharacter();

                if (this.displayMorse && !this.displayMorse.endsWith(" ")) {
                    this.displayMorse += " ";
                }
            }
            else {
                gapType = "word";
                decodedCharacter = this.commitCharacter();

                if (this.displayMorse && !this.displayMorse.endsWith("/")) {
                    this.displayMorse += " / ";
                }
                wordGap = true;
            }
        }

        this.currentMorse += symbol;
        this.displayMorse += symbol;
        this.previousEndedAt = wave.endedAt;

        return {
            duration,
            signal,
            symbol,
            gap,
            gapType,
            decodedCharacter,
            wordGap,
            display: this.displayMorse
        };
    }

    commitCharacter(): string | null {
        if (!this.currentMorse) return null;

        const morse = this.currentMorse;
        this.currentMorse = "";

        const decoded = decodeMorse(morse);
        return decoded || "?";
    }

    flush(): string | null {
        return this.commitCharacter();
    }

    getCurrentMorse(): string {
        return this.currentMorse;
    }

    getDisplayMorse(): string {
        return this.displayMorse;
    }
}
