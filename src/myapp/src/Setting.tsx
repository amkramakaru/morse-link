import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export type FeatureVisibility = {
    practice: boolean;
    morseKey: boolean;
    waveform: boolean;
    received: boolean;
};

type SettingsProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    unitMs: number;
    connected: boolean;
    joinedRoom: string;
    peerCount: number;
    featureVisibility: FeatureVisibility;
    setFeatureVisibility: Dispatch<SetStateAction<FeatureVisibility>>;
};

const FEATURES = [
    { key: "practice", name: "PRACTICE" },
    { key: "morseKey", name: "MORSE KEY" },
    { key: "waveform", name: "WAVEFORM" },
    { key: "received", name: "RECEIVED" },
] as const;

export function Settings({
    open,
    onOpenChange,
    featureVisibility,
    setFeatureVisibility,
}: SettingsProps) {
    const [explanationOpen, setExplanationOpen] = useState(false);

    function toggleFeature(key: keyof FeatureVisibility, value: boolean) {
        setFeatureVisibility((prev) => ({ ...prev, [key]: value }));
    }

    function enableAllFeatures() {
        setFeatureVisibility({ practice: true, morseKey: true, waveform: true, received: true });
    }

    function disableAllFeatures() {
        setFeatureVisibility({ practice: false, morseKey: false, waveform: false, received: false });
    }

    const visibleCount = Object.values(featureVisibility).filter(Boolean).length;

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-h-[85vh] overflow-y-auto border-zinc-700 bg-zinc-950 text-white sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-semibold tracking-[0.2em] text-white">SYSTEM SETTINGS</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6 pt-3">
                        <section>
                            <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">01 / ABOUT MORSE LINK</div>
                            <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                                <p className="text-sm leading-7 text-zinc-200">MORSE LINK は、モールス信号を使ってリアルタイムに通信するためのシステムです。</p>
                                <p className="mt-4 text-sm leading-7 text-zinc-400">MORSE KEY を押している時間から「・」または「ー」を判定し、PHPによるWeb通信 を通じて同じ ROOM に接続している相手へ送信します。</p>
                            </div>
                        </section>

                        <section>
                            <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">02 / EXPLANATION</div>
                            <Button type="button" variant="outline" onClick={() => setExplanationOpen(true)} className="h-11 w-full justify-between border-zinc-700 bg-zinc-900 text-sm tracking-widest text-zinc-200 hover:bg-zinc-800 hover:text-white">
                                <span>OPEN EXPLANATION</span><span className="text-zinc-400">→</span>
                            </Button>
                        </section>

                        <section>
                            <div className="mb-2 flex items-center justify-between">
                                <div className="text-xs font-medium tracking-[0.2em] text-zinc-400">03 / FEATURE VISIBILITY</div>
                                <div className="font-mono text-xs text-zinc-400">{visibleCount}/{FEATURES.length}</div>
                            </div>

                            <div className="overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900">
                                {FEATURES.map((feature, index) => {
                                    const enabled = featureVisibility[feature.key];
                                    return (
                                        <div key={feature.key} className={`flex items-center justify-between p-4 ${index !== FEATURES.length - 1 ? "border-b border-zinc-700" : ""}`}>
                                            <div>
                                                <div className="text-sm font-medium tracking-[0.12em] text-white">{feature.name}</div>
                                                <div className="mt-1 text-xs text-zinc-400">{enabled ? "DISPLAY ENABLED" : "DISPLAY DISABLED"}</div>
                                            </div>
                                            <Switch checked={enabled} onCheckedChange={(value) => toggleFeature(feature.key, value)} className="border-zinc-600 data-checked:!bg-emerald-500 data-unchecked:!bg-red-700" />
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-3 flex gap-2">
                                <Button type="button" variant="outline" size="sm" onClick={enableAllFeatures} className="h-9 flex-1 border-zinc-700 bg-zinc-900 text-xs tracking-widest text-zinc-300 hover:bg-zinc-800 hover:text-white">ENABLE ALL</Button>
                                <Button type="button" variant="outline" size="sm" onClick={disableAllFeatures} className="h-9 flex-1 border-zinc-700 bg-zinc-900 text-xs tracking-widest text-zinc-300 hover:bg-zinc-800 hover:text-white">DISABLE ALL</Button>
                            </div>
                        </section>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={explanationOpen} onOpenChange={setExplanationOpen}>
                <DialogContent className="max-h-[85vh] overflow-y-auto border-zinc-700 bg-zinc-950 text-white sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-semibold tracking-[0.2em] text-white">EXPLANATION</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-7 pt-3">
                        <section>
                            <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">MORE INFORMATION</div>
                            <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                                <div className="space-y-4 text-sm leading-7 text-zinc-300">
                                    <p>モールス信号は、<span className="font-semibold text-white">短音・長音・信号間隔</span>の組み合わせで構成されます。</p>
                                    <p>このシステムでは、単音の時間を<span className="font-semibold text-white">UNIT</span>として、信号の長さや間隔を判定します。</p>

                                    <div className="rounded-md border border-zinc-700 bg-black p-4">
                                        <div className="space-y-2 font-mono text-sm">
                                            <div className="flex justify-between"><span className="text-zinc-400">DOT ・ </span><span className="text-white">1 UNIT</span></div>
                                            <div className="flex justify-between"><span className="text-zinc-400">DASH — </span><span className="text-white">3 UNIT</span></div>
                                            <div className="flex justify-between"><span className="text-zinc-400">SIGNAL GAP</span><span className="text-white">1 UNIT</span></div>
                                            <div className="flex justify-between"><span className="text-zinc-400">CHARACTER GAP</span><span className="text-white">3 UNIT</span></div>
                                            <div className="flex justify-between"><span className="text-zinc-400">WORD GAP</span><span className="text-white">7 UNIT</span></div>
                                        </div>
                                    </div>

                                    <p>MORSE KEY を押すことで信号を入力します。入力された信号は波形として表示され、PHP を通じてリアルタイムに通信されます。</p>
                                    <p>このシステムでは、<span className="font-semibold text-white">文字間隔を空白</span>、<span className="font-semibold text-white">単語間隔を /</span>として表示します。</p>
                                </div>
                            </div>
                        </section>

                        <section>
                            <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">MORSE SIGNAL</div>
                            <div className="overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900">
                                <div className="divide-y divide-zinc-700 font-mono text-sm">
                                    <div className="flex items-center justify-between px-5 py-4">
                                        <span className="text-zinc-300">DOT <span className="ml-2 text-zinc-500">(・)</span></span>
                                        <span className="text-white">&lt; 2.5 UNIT</span>
                                    </div>
                                    <div className="flex items-center justify-between px-5 py-4">
                                        <span className="text-zinc-300">DASH <span className="ml-2 text-zinc-500">(—)</span></span>
                                        <span className="text-white">≥ 2.5 UNIT</span>
                                    </div>
                                    <div className="flex items-center justify-between px-5 py-4">
                                        <span className="text-zinc-300">SIGNAL GAP</span>
                                        <span className="text-white">&lt; 3 UNIT</span>
                                    </div>
                                    <div className="flex items-center justify-between px-5 py-4">
                                        <span className="text-zinc-300">CHARACTER GAP</span>
                                        <span className="text-white">3 UNIT</span>
                                    </div>
                                    <div className="flex items-center justify-between px-5 py-4">
                                        <span className="text-zinc-300">WORD GAP <span className="ml-2 text-zinc-500">(/)</span></span>
                                        <span className="text-white">≥ 7 UNIT</span>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}