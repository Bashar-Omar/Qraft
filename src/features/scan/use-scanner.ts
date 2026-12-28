"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ScanResult } from "@/application/scan/scan-frame";
import { captureFrame, scanImage } from "@/application/scan/read-image";
import { scanFrame } from "@/composition/scan";

type State =
  | { kind: "idle" | "starting" | "reading" }
  | { kind: "camera"; track: MediaStreamTrack }
  | { kind: "found"; result: ScanResult }
  | { kind: "error"; message: string };
export function useScanner() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [device, setDevice] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const pending = useRef<AbortController | null>(null);
  const reset = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    setState({ kind: "idle" });
  }, []);
  useEffect(() => {
    const hide = () => {
      if (document.hidden && pending.current) reset();
    };
    const leave = () => {
      if (pending.current) reset();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    return () => {
      pending.current?.abort();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
    };
  }, [reset]);
  function begin() {
    pending.current?.abort();
    pending.current = new AbortController();
    return pending.current.signal;
  }
  function finish(signal: AbortSignal, next: State) {
    if (signal.aborted) return;
    pending.current?.abort();
    pending.current = null;
    setState(next);
  }
  async function upload(file: File) {
    const signal = begin();
    setState({ kind: "reading" });
    try {
      const hit = await scanImage(file, scanFrame, signal);
      finish(
        signal,
        hit?.value
          ? { kind: "found", result: hit }
          : {
              kind: "error",
              message: "No readable code found. Try a sharper image with the whole border visible.",
            },
      );
    } catch {
      finish(signal, {
        kind: "error",
        message: "Use a valid PNG, JPEG or WebP up to 4 MiB and 4096 pixels per side.",
      });
    }
  }
  async function start(id = "") {
    const signal = begin();
    setState({ kind: "starting" });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: id ? { deviceId: { exact: id } } : { facingMode: { ideal: "environment" } },
        audio: false,
      });
      const element = video.current;
      const release = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (element?.srcObject === stream) element.srcObject = null;
      };
      if (signal.aborted || !element || document.hidden) {
        release();
        finish(signal, { kind: "idle" });
        return;
      }
      signal.addEventListener("abort", release, { once: true });
      const track = stream.getVideoTracks()[0];
      if (!track || track.readyState === "ended") throw new Error("Missing video track");
      track.addEventListener(
        "ended",
        () =>
          finish(signal, {
            kind: "error",
            message: "Camera disconnected. Choose another camera or an image.",
          }),
        { signal },
      );
      setDevice(track.getSettings().deviceId ?? id);
      void navigator.mediaDevices
        .enumerateDevices()
        .then((list) => {
          if (!signal.aborted) setDevices(list.filter((item) => item.kind === "videoinput"));
        })
        .catch(() => {});
      element.srcObject = stream;
      await element.play();
      if (signal.aborted) return;
      setState({ kind: "camera", track });
      const canvas = document.createElement("canvas");
      let timer: number | undefined;
      signal.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
      const poll = async () => {
        if (signal.aborted) return;
        try {
          const hit =
            element.readyState >= 2 ? await scanFrame(captureFrame(element, canvas)) : null;
          if (hit?.value) {
            finish(signal, { kind: "found", result: hit });
            return;
          }
          if (!signal.aborted) timer = window.setTimeout(poll, 320);
        } catch {
          finish(signal, { kind: "error", message: "Camera decoding failed. Try a saved image." });
        }
      };
      void poll();
    } catch (error) {
      finish(signal, {
        kind: "error",
        message:
          error instanceof DOMException && error.name === "NotAllowedError"
            ? "Camera access was denied. Allow it in your browser or choose an image."
            : "Camera unavailable. Check that it is connected and free, or use an image.",
      });
    }
  }
  return { state, devices, device, video, start, upload, reset };
}
