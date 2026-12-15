import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type HowToUseProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function HowToUse({ open, onOpenChange }: HowToUseProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[85vh] overflow-y-auto border-zinc-700 bg-zinc-950 text-white sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold tracking-[0.2em] text-white">
                        HOW TO USE
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 pt-3">
                    <section>
                        <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">01 / JOIN ROOM</div>
                        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                            <p className="text-sm leading-7 text-zinc-300">
                                ROOM ID を入力して <span className="font-semibold text-white">JOIN</span> を押してください。
                                同じ ROOM ID を使用しているユーザー同士で通信できます。
                            </p>
                            <p className="mt-3 text-sm leading-7 text-zinc-400">
                                新しく ROOM を作成する場合は、通信速度となる <span className="font-semibold text-white">UNIT</span> を設定します。
                                UNIT はモールス信号の基準となる時間です。
                            </p>
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">02 / PRACTICE</div>
                        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                            <p className="text-sm leading-7 text-zinc-300">
                                PRACTICE に練習する文字列を入力すると、その文字列に対応したモールス信号が表示されます。
                            </p>
                            <p className="text-sm leading-7 text-zinc-300">
                                信号の比較結果表示を参考に、モールス信号を打つ練習が可能です。
                            </p>
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">03 / MORSE KEY</div>
                        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                            <p className="text-sm leading-7 text-zinc-300">
                                MORSE KEY を押している時間によって、短音 <span className="font-semibold text-white">・</span> と長音 <span className="font-semibold text-white">ー</span> を入力します。
                            </p>
                            <p className="mt-3 text-sm leading-7 text-zinc-400">
                                詳しい時間間隔は SETTINGS -&gt; EXPLANATION で確認できます。
                                信号を続けて入力すると、一定の間隔で文字や単語として区切られます。
                            </p>
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">04 / COMMUNICATION</div>
                        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                            <p className="text-sm leading-7 text-zinc-300">
                                MORSE KEY で入力した信号は、PHPを使用したweb通信を通じて同じ ROOM に接続している相手へリアルタイムで送信されます。
                            </p>
                            <p className="mt-3 text-sm leading-7 text-zinc-400">
                                相手側では、受信した信号のタイミングから波形を再現し、モールス信号として復号します。
                            </p>
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">05 / RECEIVE</div>
                        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                            <p className="text-sm leading-7 text-zinc-300">
                                RECEIVE では、相手から受信したモールス信号を確認できます。
                            </p>
                            <p className="mt-3 text-sm leading-7 text-zinc-400">
                                SIGNAL に受信したモールス信号、
                                DECODED TEXT に復号された文字列が表示されます。
                            </p>
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">06 / WAVEFORM</div>
                        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                            <p className="text-sm leading-7 text-zinc-300">
                                WAVEFORM では、送信した信号と受信した信号を波形として確認できます。
                            </p>
                        </div>
                    </section>

                    <section>
                        <div className="mb-2 text-xs font-medium tracking-[0.2em] text-zinc-400">07 / SETTINGS</div>
                        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-5">
                            <p className="text-sm leading-7 text-zinc-300">
                                SETTINGS では、各機能の表示・非表示、信号の長さや間隔の詳細を確認できます。
                            </p>
                        </div>
                    </section>
                </div>
            </DialogContent>
        </Dialog>
    );
}