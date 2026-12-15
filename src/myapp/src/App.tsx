import { useEffect, useMemo, useRef, useState } from "react";
import { encodeMorse } from "./MorseData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MorseComparison } from "./Practice";
import { Transmit } from "./Transmit";
import { checkRoom, joinRoom as sendJoinRoom, leaveRoom, pollMessages } from "./RoomManager";
import { CreateRoomDialog } from "./Join";
import { Receive } from "./Receive";
import { MorseOscilloscope } from "./MorseOscilloscope";
import type { MorseWave } from "./MorseWave";
import { Settings, type FeatureVisibility } from "./Setting";
import { HowToUse } from "./Howtouse";

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [peerCount, setPeerCount] = useState(0);
  const lastMessageIdRef = useRef(0);
  const clientIdRef = useRef(crypto.randomUUID());
  const pollInterval = 100;
  const pollTimerRef = useRef<number | null>(null);

  const [roomId, setRoomId] = useState("");
  const [joinedRoomId, setJoinedRoomId] = useState("");
  const [newRoomId, setNewRoomId] = useState("");

  const [unitMs, setUnitMs] = useState(200);

  const [myMorse, setMyMorse] = useState("");
  const [practiceText, setPracticeText] = useState("HELLO");
  const practiceMorse = useMemo(() => encodeMorse(practiceText), [practiceText]);
  const [resetKey, setResetKey] = useState(0);

  const [myWaves, setMyWaves] = useState<MorseWave[]>([]);
  const [receivedWaves, setReceivedWaves] = useState<MorseWave[]>([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [howToUseOpen, setHowToUseOpen] = useState(false);
  const [unitDialogOpen, setUnitDialogOpen] = useState(false);

  const [featureVisibility, setFeatureVisibility] =
    useState<FeatureVisibility>({ practice: true, morseKey: true, waveform: true, received: true });

  const [receivedMessages, setReceivedMessages] =
    useState<{ id: number; type: "morse_start" | "morse_end"; timestamp: number; }[]>([]);

  function resetInputState() {
    setMyMorse("");
    setMyWaves([]);
    setReceivedWaves([]);
    setReceivedMessages([]);
    setResetKey((prev) => prev + 1);
  }






  function startPolling(room: string) {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
    }

    const loop = async () => {
      try {
        const result = await pollMessages(room, clientIdRef.current, lastMessageIdRef.current);
        if (result.type === "error") {
          console.error(result.message);
        }
        else {
          setPeerCount(result.peerCount);
          for (const message of result.messages) {
            lastMessageIdRef.current = message.id;
          }

          if (result.messages.length > 0) {
            setReceivedMessages(result.messages);
          }
        }
      }
      catch (error) {
        console.error("Poll error:", error);
      }

      pollTimerRef.current = window.setTimeout(loop, pollInterval);
    };

    loop();
  }

  function stopPolling() {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }



  async function joinRoom() {
    const id = roomId.trim();
    if (!id) return;

    if (joinedRoomId) {
      try {
        await leaveRoom(joinedRoomId, clientIdRef.current);
      }
      catch (error) {
        console.error("Failed to leave previous room:", error);
      }
    }

    stopPolling();
    setIsConnected(false);
    setPeerCount(0);
    lastMessageIdRef.current = 0;
    resetInputState();

    try {
      const status = await checkRoom(id);
      if (status.type === "error") {
        console.error(status.message);
        return;
      }

      if (status.exists && status.peerCount > 0 && status.unitMs !== null) {

        setUnitMs(status.unitMs);

        const result = await sendJoinRoom(status.roomId, clientIdRef.current, status.unitMs);

        if (result.type === "error") {
          console.error(result.message);
          return;
        }

        setJoinedRoomId(result.roomId);
        setPeerCount(result.peerCount);
        setUnitMs(result.unitMs);
        lastMessageIdRef.current = result.lastMessageId;
        setIsConnected(true);
        setSettingsOpen(false);
        setUnitDialogOpen(false);
        startPolling(result.roomId);
        resetInputState();

        return;
      }

      setNewRoomId(status.roomId);
      setUnitDialogOpen(true);

    }
    catch (error) {
      console.error("Failed to join room:", error);
    }
  }

  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, []);


  useEffect(() => {
    setMyMorse("");
    setMyWaves([]);
  }, [practiceText]);



  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="mx-auto max-w-5xl px-5 py-6 md:px-8 md:py-8">
        <header className="mb-6 border-b border-zinc-800 pb-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-semibold tracking-[0.14em] text-white">
                  MORSE LINK
                </h1>
                <Badge
                  variant="outline"
                  className={
                    isConnected
                      ? "border-emerald-800 bg-emerald-950/40 text-emerald-300"
                      : "border-zinc-700 bg-zinc-900 text-zinc-400"
                  }
                >
                  {isConnected ? "ONLINE" : "OFFLINE"}
                </Badge>
              </div>
              <p className="mt-1 text-xs tracking-wide text-zinc-500">
                MORSE COMMUNICATION SYSTEM
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 p-1.5">
                <div className="hidden px-2 text-right sm:block">
                  <div className="text-[9px] tracking-[0.18em] text-zinc-600">
                    UNIT
                  </div>
                  <div className="font-mono text-xs text-zinc-300">
                    {unitMs}ms
                  </div>
                </div>

                <div className="px-2">
                  <div className="text-[9px] tracking-[0.18em] text-zinc-600">
                    ROOM
                  </div>
                  <div className="font-mono text-[11px] text-zinc-300">
                    {joinedRoomId || "---"}
                  </div>
                </div>

                <Input
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="ROOM ID"
                  className="h-8 w-28 border-zinc-700 bg-zinc-950 text-xs text-white caret-white placeholder:text-zinc-600"
                />

                <Button
                  size="sm"
                  onClick={joinRoom}
                  className="h-7 border border-zinc-500 bg-zinc-950 px-3 text-[10px] tracking-widest text-zinc-200 hover:bg-zinc-800 hover:text-white"
                >
                  JOIN
                </Button>

                <div className="px-3 text-center">
                  <div className="text-[9px] tracking-[0.18em] text-zinc-600">
                    PLAYERS
                  </div>

                  <div className="font-mono text-sm text-zinc-300">
                    <span className="text-white">
                      {peerCount}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSettingsOpen(true)}
                className="h-10 border-zinc-700 bg-zinc-900 text-xs tracking-widest text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                SETTINGS
              </Button>

              <Settings
                open={settingsOpen}
                onOpenChange={setSettingsOpen}
                unitMs={unitMs}
                connected={isConnected}
                joinedRoom={joinedRoomId}
                peerCount={peerCount}
                featureVisibility={featureVisibility}
                setFeatureVisibility={setFeatureVisibility}
              />

              <Button
                variant="outline"
                size="sm"
                onClick={() => setHowToUseOpen(true)}
                className="h-10 border-zinc-700 bg-zinc-900 text-xs tracking-widest text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                HOW TO USE
              </Button>

              <HowToUse
                open={howToUseOpen}
                onOpenChange={setHowToUseOpen}
              />

              <CreateRoomDialog
                open={unitDialogOpen}
                onOpenChange={setUnitDialogOpen}
                roomId={newRoomId}
                initialUnitMs={unitMs}
                onCreate={async (unit) => {
                  if (unit < 10 || unit > 500) return;
                  setUnitMs(unit);
                  setUnitDialogOpen(false);

                  try {
                    const result = await sendJoinRoom(newRoomId, clientIdRef.current, unit);

                    if (result.type === "error") {
                      console.error(result.message);
                      return;
                    }

                    setJoinedRoomId(result.roomId);
                    setPeerCount(result.peerCount);
                    setUnitMs(result.unitMs);
                    lastMessageIdRef.current = result.lastMessageId;
                    setIsConnected(true);
                    resetInputState();
                    setSettingsOpen(false);
                    startPolling(result.roomId);
                  }
                  catch (error) {
                    console.error("Failed to create room:", error);
                  }
                }}
              />
            </div>
          </div>
        </header>

        <div className="space-y-5">

          {/* PRACTICE */}
          {featureVisibility.practice && (
            <MorseComparison
              sampleText={practiceText}
              setSampleText={setPracticeText}
              expected={practiceMorse}
              actual={myMorse}
              unitMs={unitMs}
            />
          )}

          {/* MORSE KEY + RECEIVE */}
          <div className="grid gap-5 md:grid-cols-2">

            {/* TRANSMIT */}
            {featureVisibility.morseKey && (
              <Transmit
                joinedRoomId={joinedRoomId}
                clientId={clientIdRef.current}
                unitMs={unitMs}
                onMorseChange={setMyMorse}
                onWavesChange={setMyWaves}
                resetKey={resetKey}
              />
            )}

            {/* RECEIVE */}
            {featureVisibility.received && (
              <Receive
                unitMs={unitMs}
                messages={receivedMessages}
                onWavesChange={setReceivedWaves}
                resetKey={resetKey}
              />
            )}

          </div>

          {/* WAVEFORM */}
          {featureVisibility.waveform && (
            <Card className="border-zinc-800 bg-zinc-900">
              <CardContent>
                <div className="grid gap-5 md:grid-cols-2">

                  {/* TRANSMIT */}
                  <Card className="border-zinc-800 bg-zinc-950">
                    <CardContent className="pt-5">
                      <MorseOscilloscope
                        waves={myWaves}
                        unitMs={unitMs}
                        label="TRANSMIT WAVE"
                        sound={true}
                      />
                    </CardContent>
                  </Card>

                  {/* RECEIVE */}
                  <Card className="border-zinc-800 bg-zinc-950">
                    <CardContent className="pt-5">
                      <MorseOscilloscope
                        waves={receivedWaves}
                        unitMs={unitMs}
                        label="RECEIVE WAVE"
                        sound={true}
                      />
                    </CardContent>
                  </Card>

                </div>
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </main>
  );
}
export default App;