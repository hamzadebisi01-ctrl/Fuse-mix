import React, { useRef, useState, useEffect } from "react";
import {
  AudioWaveform, Upload, Music2, SlidersHorizontal,
  Sparkles, Play, Pause, FolderOpen, Settings,
  Headphones, Plus, Download, Clock, Mic2,
  Volume2, MessageSquare, ChevronRight, X
} from "lucide-react";

export default function App() {
  const [page, setPage] = useState("studio");
  const [files, setFiles] = useState([]);
  const [playing, setPlaying] = useState(null);
  const [instruction, setInstruction] = useState("");
  const [messages, setMessages] = useState([]);
  const [volume, setVolume] = useState(80);
  const [processing, setProcessing] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      files.forEach(file => URL.revokeObjectURL(file.url));
    };
  }, []);

  function uploadFiles(event) {
    const selected = Array.from(event.target.files || []);

    const valid = selected.filter(file =>
      file.type.startsWith("audio/") ||
      /\.(wav|mp3|flac|ogg|m4a|aiff)$/i.test(file.name)
    );

    setFiles(previous => [
      ...previous,
      ...valid.map(file => ({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
        file
      }))
    ]);

    event.target.value = "";
  }

  function removeFile(id) {
    const target = files.find(file => file.id === id);

    if (target) {
      URL.revokeObjectURL(target.url);
    }

    setFiles(previous => previous.filter(file => file.id !== id));

    if (playing === id) {
      audioRef.current?.pause();
      setPlaying(null);
    }
  }

  function togglePlay(file) {
    if (playing === file.id) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(file.url);
    audioRef.current = audio;

    audio.onended = () => setPlaying(null);
    audio.onerror = () => setPlaying(null);

    audio.play()
      .then(() => setPlaying(file.id))
      .catch(() => setPlaying(null));
  }

  function sendInstruction(event) {
    event.preventDefault();

    if (!instruction.trim()) return;

    setMessages(previous => [
      ...previous,
      { role: "user", text: instruction.trim() }
    ]);

    setInstruction("");
    setMessages(previous => [
      ...previous,
      {
        role: "assistant",
        text: "Your instruction has been recorded. Connect the EASY MIX AI backend to interpret and apply mixing instructions."
      }
    ]);
  }

  function startMix() {
    if (files.length < 2) {
      alert("Upload at least two audio files to prepare a mix.");
      return;
    }

    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      alert("The mixing interface is ready. Connect the audio-processing backend to generate a real mix.");
    }, 1000);
  }

  const pages = {
    studio: "AI Mixing Studio",
    mastering: "AI Mastering",
    library: "Your Library",
    history: "Session History",
    settings: "Settings"
  };

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <AudioWaveform size={25} />
          </div>
          <div>
            <h2>EASY MIX</h2>
            <span>YOUR AI SOUND ENGINEER</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        {[
          ["studio", Music2, "AI Mixing"],
          ["mastering", SlidersHorizontal, "Mastering"],
          ["library", FolderOpen, "My Library"],
          ["history", Clock, "History"]
        ].map(([id, Icon, label]) => (
          <button
            key={id}
            className={`nav-item ${page === id ? "active" : ""}`}
            onClick={() => setPage(id)}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <button
            className="nav-item"
            onClick={() => setPage("settings")}
          >
            <Settings size={19} />
            Settings
          </button>

          <div className="plan-card">
            <Sparkles size={20} />
            <strong>EASY MIX AI</strong>
            <p>Your music production workspace.</p>
          </div>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <div className="mobile-brand">EASY MIX</div>
          <div className="breadcrumb">
            Workspace <ChevronRight size={14} /> {pages[page]}
          </div>
          <button className="profile">MH</button>
        </header>

        {page === "studio" && (
          <div className="content">

            <section className="welcome">
              <div>
                <span className="eyebrow">
                  <Sparkles size={15} /> AI MUSIC PRODUCTION
                </span>
                <h1>Your sound.<br />Your vision.</h1>
                <p>
                  Upload your tracks and prepare your next professional mix.
                </p>
              </div>
              <div className="welcome-art">
                <AudioWaveform size={110} strokeWidth={0.8} />
              </div>
            </section>

            <div className="studio-grid">

              <section className="workspace-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Mixing workspace</h2>
                    <p>Upload your audio stems to begin.</p>
                  </div>
                  <span className="status">STUDIO</span>
                </div>

                <label className="upload-zone">
                  <input
                    type="file"
                    accept="audio/*,.wav,.mp3,.flac,.ogg,.m4a,.aiff"
                    multiple
                    onChange={uploadFiles}
                  />
                  <div className="upload-icon">
                    <Upload size={27} />
                  </div>
                  <h3>Drop your audio files here</h3>
                  <p>Or browse files from your device</p>
                  <span className="upload-button">
                    <Plus size={17} /> Upload tracks
                  </span>
                  <small>WAV, MP3, FLAC, OGG and M4A</small>
                </label>

                <div className="track-header">
                  <h3>Your tracks ({files.length})</h3>
                  <span>LOCAL AUDIO</span>
                </div>

                <div className="track-list">
                  {files.length === 0 ? (
                    <div className="empty">
                      <Music2 size={30} />
                      <p>Your tracks will appear here.</p>
                    </div>
                  ) : files.map(file => (
                    <div className="track" key={file.id}>
                      <button
                        className="track-play"
                        onClick={() => togglePlay(file)}
                      >
                        {playing === file.id
                          ? <Pause size={17} />
                          : <Play size={17} />}
                      </button>

                      <div className="track-info">
                        <strong>{file.name}</strong>
                        <small>
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </small>
                      </div>

                      <div className="wave">
                        {Array.from({ length: 24 }, (_, i) => (
                          <i
                            key={i}
                            style={{ height: `${12 + ((i * 17) % 35)}px` }}
                          />
                        ))}
                      </div>

                      <button
                        className="remove"
                        onClick={() => removeFile(file.id)}
                        aria-label="Remove track"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mix-controls">
                  <div className="control-heading">
                    <Volume2 size={19} />
                    <strong>Master volume</strong>
                    <span>{volume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={e => setVolume(Number(e.target.value))}
                  />
                </div>

                <button
                  className="primary-button"
                  onClick={startMix}
                  disabled={processing}
                >
                  <Sparkles size={19} />
                  {processing ? "Preparing..." : "Prepare my mix"}
                </button>
              </section>

              <section className="engine-panel">
                <div className="engine-heading">
                  <div className="engine-icon">
                    <Sparkles size={23} />
                  </div>
                  <div>
                    <h2>AI Sound Engineer</h2>
                    <p>Your conversational mixing assistant</p>
                  </div>
                </div>

                <div className="chat-area">
                  {messages.length === 0 ? (
                    <div className="chat-welcome">
                      <Sparkles size={32} />
                      <h3>Let's shape your sound.</h3>
                      <p>
                        Describe how you want your music to sound.
                        Your AI engineer will help translate your vision
                        into mixing instructions once connected.
                      </p>
                      <div className="suggestions">
                        <button onClick={() => setInstruction(
                          "Give my vocals a warm, clean Afrobeats sound."
                        )}>
                          Warm Afrobeats vocals
                        </button>
                        <button onClick={() => setInstruction(
                          "I want punchy trap drums and deep bass."
                        )}>
                          Punchy trap sound
                        </button>
                        <button onClick={() => setInstruction(
                          "Make the vocals clear and present."
                        )}>
                          Clear vocals
                        </button>
                      </div>
                    </div>
                  ) : (
                    messages.map((message, index) => (
                      <div
                        key={index}
                        className={`message ${message.role}`}
                      >
                        {message.text}
                      </div>
                    ))
                  )}
                </div>

                <form className="chat-input" onSubmit={sendInstruction}>
                  <input
                    value={instruction}
                    onChange={e => setInstruction(e.target.value)}
                    placeholder="Describe your desired sound..."
                  />
                  <button type="submit">
                    <ChevronRight size={21} />
                  </button>
                </form>

                <div className="engine-footer">
                  <Sparkles size={13} />
                  AI ENGINE CONNECTION REQUIRED
                </div>
              </section>

            </div>
          </div>
        )}

        {page !== "studio" && (
          <div className="content other-page">
            <span className="eyebrow">EASY MIX WORKSPACE</span>
            <h1>{pages[page]}</h1>
            <p>This module is scheduled for the next development stage.</p>
            <button
              className="primary-button"
              onClick={() => setPage("studio")}
            >
              Return to studio
            </button>
          </div>
        )}

        <footer>
          EASY MIX © 2026 <span>Independent music production platform</span>
        </footer>

      </main>
    </div>
  );
}
