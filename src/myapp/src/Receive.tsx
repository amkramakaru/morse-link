import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { decodeMorse } from "./MorseData";
import { MorseWaveDecoder } from "./MorseWave";
import type { MorseWave } from "./MorseWave";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ReceiveMessage = {
    id: number;
    type: "morse_start" | "morse_end";
    timestamp: number
};
type ReceiveProps = {
    unitMs: number;
    messages: ReceiveMessage[];
    onWavesChange: Dispatch<SetStateAction<MorseWave[]>>;
    resetKey: number
};

export function Receive({ unitMs, messages, onWavesChange, resetKey }: ReceiveProps) {
    const [receivedMorse, setReceivedMorse] = useState("");
    const [receivedText, setReceivedText] = useState("");

    const morseDecoderRef = useRef<MorseWaveDecoder | null>(null);
    const receivedWaveRef = useRef<MorseWave | null>(null);
    const remoteTimeOffsetRef = useRef<number | null>(null);
    const receivedCommittedRef = useRef("");
    const lastProcessedMessageIdRef = useRef(0);

    useEffect(() => {
        if (!morseDecoderRef.current) morseDecoderRef.current = new MorseWaveDecoder(unitMs);
        else morseDecoderRef.current.setUnitMs(unitMs);
    }, [unitMs]);

    useEffect(() => {
        setReceivedMorse("");
        setReceivedText("");

        receivedWaveRef.current = null;
        remoteTimeOffsetRef.current = null;
        receivedCommittedRef.current = "";

        morseDecoderRef.current?.reset();

        lastProcessedMessageIdRef.current = messages.length > 0 ? messages[messages.length - 1].id : 0;

    }, [resetKey]);

    useEffect(() => {
        for (const message of messages) {
            if (message.id <= lastProcessedMessageIdRef.current) continue;
            lastProcessedMessageIdRef.current = message.id;
            handleReceivedMessage(message);
        }
    }, [messages]);

    // メッセージ処理
    function handleReceivedMessage(message: ReceiveMessage) {
        switch (message.type) {
            case "morse_start": {
                if (remoteTimeOffsetRef.current === null) {
                    remoteTimeOffsetRef.current = performance.now() - message.timestamp;
                }

                const localStart = message.timestamp + remoteTimeOffsetRef.current;
                const wave: MorseWave = { startedAt: localStart, endedAt: localStart };
                receivedWaveRef.current = wave;
                onWavesChange(prev => [...prev, wave]);
                break;
            }

            case "morse_end": {
                const current = receivedWaveRef.current;
                if (!current) break;

                let localEnd = message.timestamp;
                if (remoteTimeOffsetRef.current !== null) {
                    localEnd = message.timestamp + remoteTimeOffsetRef.current;
                }

                const wave: MorseWave = { startedAt: current.startedAt, endedAt: localEnd };
                receivedWaveRef.current = null;

                onWavesChange(prev => {
                    if (prev.length === 0) return [wave];
                    const next = [...prev];
                    next[next.length - 1] = wave;
                    return next;
                });

                if (!morseDecoderRef.current) {
                    morseDecoderRef.current = new MorseWaveDecoder(unitMs);
                }

                const result = morseDecoderRef.current.receive(wave);
                setReceivedMorse(result.display);

                if (result.decodedCharacter !== null) {
                    receivedCommittedRef.current += result.decodedCharacter;
                }
                if (result.wordGap && !receivedCommittedRef.current.endsWith(" ")) {
                    receivedCommittedRef.current += " ";
                }
                const currentMorse = morseDecoderRef.current.getCurrentMorse();
                const liveDecoded = currentMorse ? decodeMorse(currentMorse) : "";
                setReceivedText(receivedCommittedRef.current + liveDecoded);
                break;
            }
        }
    }

    // 受信データのクリア
    function handleClear() {
        setReceivedMorse("");
        setReceivedText("");
        onWavesChange([]);
        receivedWaveRef.current = null;
        remoteTimeOffsetRef.current = null;
        receivedCommittedRef.current = "";
        if (messages.length > 0) {
            lastProcessedMessageIdRef.current = messages[messages.length - 1].id;
        }
        morseDecoderRef.current?.reset();
    }

    return (
        <Card className="h-fit border-zinc-800 bg-zinc-900">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-xs tracking-widest text-white">RECEIVE</CardTitle>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleClear}
                        className="h-7 border-zinc-700 bg-zinc-900 px-3 text-[10px] tracking-widest text-zinc-300 hover:bg-zinc-800 hover:text-white"
                    >
                        CLEAR
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="rounded-lg border border-zinc-800 bg-black px-4 py-3">
                    <div className="mb-1 text-[10px] tracking-widest text-zinc-500">SIGNAL</div>
                    <div className="min-h-8 break-all font-mono text-lg text-white">
                        {receivedMorse || <span className="text-zinc-600">WAITING...</span>}
                    </div>
                </div>

                <div className="rounded-lg border border-zinc-800 bg-black px-4 py-3">
                    <div className="mb-1 text-[10px] tracking-widest text-zinc-500">DECODED TEXT</div>
                    <div className="min-h-7 font-mono text-base text-white">
                        {receivedText || <span className="text-zinc-600">-</span>}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
