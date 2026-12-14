import { useEffect } from "react";
import { create } from "zustand";
import { useSettings } from "@/stores/settings";
import { noteBus } from "./noteBus";

export type MidiStatus = "unsupported" | "off" | "connecting" | "connected" | "no-devices" | "denied";

export const useMidiStatus = create<{ status: MidiStatus; devices: string[] }>(() => ({
  status: typeof navigator !== "undefined" && "requestMIDIAccess" in navigator ? "off" : "unsupported",
  devices: [],
}));

const NOTE_ON = 0x90;
const NOTE_OFF = 0x80;
const CONTROL_CHANGE = 0xb0;
const SUSTAIN_CC = 64;

export const handleMidiMessage = (data: Uint8Array) => {
  const [status, data1, data2] = data;
  const command = status & 0xf0;
  if (command === NOTE_ON && data2 > 0) noteBus.noteOn(data1, data2 / 127, "midi");
  else if (command === NOTE_OFF || (command === NOTE_ON && data2 === 0)) noteBus.noteOff(data1, "midi");
  else if (command === CONTROL_CHANGE && data1 === SUSTAIN_CC) useSettings.getState().setSustain(data2 >= 64);
};

/** Listens to every connected MIDI input while MIDI is enabled in settings. */
export const useMidiInput = () => {
  const enabled = useSettings((s) => s.midiEnabled);

  useEffect(() => {
    if (!enabled || !("requestMIDIAccess" in navigator)) return;
    let access: MIDIAccess | null = null;
    let cancelled = false;
    const onMessage = (e: MIDIMessageEvent) => e.data && handleMidiMessage(e.data);

    const attach = () => {
      if (!access) return;
      const names: string[] = [];
      access.inputs.forEach((input) => {
        input.onmidimessage = onMessage;
        names.push(input.name ?? "MIDI device");
      });
      useMidiStatus.setState({ status: names.length ? "connected" : "no-devices", devices: names });
    };

    useMidiStatus.setState({ status: "connecting" });
    navigator.requestMIDIAccess().then(
      (a) => {
        if (cancelled) return;
        access = a;
        access.onstatechange = attach;
        attach();
      },
      () => {
        if (cancelled) return;
        useMidiStatus.setState({ status: "denied", devices: [] });
        useSettings.getState().setMidiEnabled(false);
      },
    );

    return () => {
      cancelled = true;
      if (access) {
        access.onstatechange = null;
        access.inputs.forEach((input) => (input.onmidimessage = null));
      }
      noteBus.releaseAll("midi");
      useMidiStatus.setState((s) => ({ status: s.status === "denied" ? "denied" : "off", devices: [] }));
    };
  }, [enabled]);
};
