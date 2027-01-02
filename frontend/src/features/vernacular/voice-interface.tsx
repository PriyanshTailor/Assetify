"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Play, Square, Volume2 } from "lucide-react";
import { languageOptions, type LanguageCode } from "./language-picker";

type RecognitionEvent = { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> };
type RecognitionInstance = { lang: string; continuous: boolean; interimResults: boolean; onresult: ((event: RecognitionEvent) => void) | null; onerror: ((event: { error: string }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };
type RecognitionConstructor = new () => RecognitionInstance;
type SpeechWindow = Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };

const locale: Record<LanguageCode, string> = { en: "en-IN", hi: "hi-IN", gu: "gu-IN", mr: "mr-IN", ta: "ta-IN", kn: "kn-IN" };

export function VoiceInterface() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [supported, setSupported] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  const recognition = useRef<RecognitionInstance | null>(null);
  useEffect(() => {
    const browser = window as SpeechWindow;
    window.requestAnimationFrame(() => setSupported(Boolean(browser.SpeechRecognition || browser.webkitSpeechRecognition)));
    const code = window.localStorage.getItem("assetify-language");
    if (["en", "hi", "gu", "mr", "ta", "kn"].includes(code ?? "")) window.requestAnimationFrame(() => setLanguage(code as LanguageCode));
    return () => { recognition.current?.stop(); window.speechSynthesis?.cancel(); };
  }, []);
  function startRecording() {
    setError("");
    const browser = window as SpeechWindow;
    const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Constructor) { setError("Speech recognition is not available in this browser. Type your query instead."); return; }
    try {
      const instance = new Constructor();
      instance.lang = locale[language]; instance.continuous = true; instance.interimResults = true;
      instance.onresult = (event) => {
        setTranscribing(true);
        let text = "";
        for (let index = 0; index < event.results.length; index++) text += `${event.results[index][0].transcript} `;
        setTranscript(text.trim());
      };
      instance.onerror = (event) => { setRecording(false); setTranscribing(false); setError(event.error === "not-allowed" ? "Microphone permission was denied. You can type your query instead." : `Speech recognition stopped (${event.error}). You can edit the transcript or type your query.`); };
      instance.onend = () => { setRecording(false); setTranscribing(false); };
      recognition.current = instance; instance.start(); setRecording(true);
    } catch { setError("Microphone access could not start. Check browser permissions or type your query instead."); }
  }
  function stopRecording() { recognition.current?.stop(); setRecording(false); }
  function playback() {
    if (!("speechSynthesis" in window)) { setError("Voice playback is not supported in this browser."); return; }
    if (playing) { window.speechSynthesis.cancel(); setPlaying(false); return; }
    if (!transcript.trim()) return;
    const utterance = new SpeechSynthesisUtterance(transcript); utterance.lang = locale[language]; utterance.onend = () => setPlaying(false); utterance.onerror = () => setPlaying(false); window.speechSynthesis.speak(utterance); setPlaying(true);
  }
  return <section className="voice-card"><div className="voice-heading"><span><Mic size={20} /></span><div><p className="dash-eyebrow">VOICE & ACCESSIBILITY</p><h2>Voice query</h2></div></div><label className="voice-label">Recognition language<select value={language} onChange={(event) => setLanguage(event.target.value as LanguageCode)}>{languageOptions.map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select></label><div className="voice-record-row"><button className="ui-button ui-button-primary" type="button" onClick={recording ? stopRecording : startRecording}>{recording ? <><Square size={15} /> Stop recording</> : <><Mic size={15} /> Start voice input</>}</button><span className={`voice-state${recording ? " is-recording" : ""}`} role="status">{recording ? "Recording" : transcribing ? "Transcribing" : supported ? "Browser speech support detected" : "Speech input unavailable"}</span></div><label className="voice-label">Transcript preview and editing<textarea value={transcript} onChange={(event) => setTranscript(event.target.value)} maxLength={4000} placeholder="Your transcript appears here. You can also type or edit it." /></label><div className="voice-actions"><button className="ui-button ui-button-secondary" type="button" onClick={playback} disabled={!transcript.trim()}>{playing ? <><Square size={15} /> Stop playback</> : <><Play size={15} /> Play transcript</>}</button><button className="ui-button ui-button-secondary" type="button" onClick={() => setTranscript("")} disabled={!transcript}>Clear transcript</button></div><div className="voice-unavailable"><MicOff size={16} /><p>Voice queries are not submitted or stored: the first-party speech/query service is not connected. Browser recognition and playback availability varies by device.</p></div>{error && <p className="voice-error" role="alert">{error}</p>}<p className="voice-privacy"><Volume2 size={14} /> Browser playback uses the device speech engine. Do not dictate sensitive financial or identity details.</p></section>;
}
