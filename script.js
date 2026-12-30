const TOTAL_STEPS = 32;
let currentStep = 0;
let isPlaying = false;
let sequencerStarted = false;
let tracks = [];
let trackIdCounter = 1;

const NOTES = [
  "C2", "D2", "E2", "F2", "G2", "A2", "B2",
  "C3", "D3", "E3", "F3", "G3", "A3", "B3",
  "C4", "D4", "E4", "F4", "G4", "A4", "B4",
  "C5", "D5", "E5", "G5"
];

// 24 Distinct Synthesized Instruments across 4 Categories
const INSTRUMENT_LIBRARY = [
  // DRUMS & PERCUSSION (6)
  { id: "kick", name: "Acoustic Kick", category: "Drums & Percussion", isDrum: true, defaultNote: "C2" },
  { id: "808kick", name: "808 Sub Kick", category: "Drums & Percussion", isDrum: true, defaultNote: "C1" },
  { id: "snare", name: "Crisp Snare", category: "Drums & Percussion", isDrum: true, defaultNote: "D2" },
  { id: "clap", name: "Studio Clap", category: "Drums & Percussion", isDrum: true, defaultNote: "E2" },
  { id: "hihat_closed", name: "Closed Hi-Hat", category: "Drums & Percussion", isDrum: true, defaultNote: "F#2" },
  { id: "hihat_open", name: "Open Hi-Hat", category: "Drums & Percussion", isDrum: true, defaultNote: "A#2" },

  // BASS (4)
  { id: "finger_bass", name: "Electric Finger Bass", category: "Bass", isDrum: false, defaultNote: "C2" },
  { id: "sub_bass", name: "Deep Synth Sub Bass", category: "Bass", isDrum: false, defaultNote: "C2" },
  { id: "acid_bass", name: "Acid 303 Bass", category: "Bass", isDrum: false, defaultNote: "C2" },
  { id: "slap_bass", name: "Funk Slap Bass", category: "Bass", isDrum: false, defaultNote: "E2" },

  // KEYS & MELODIC (8)
  { id: "grand_piano", name: "Grand Piano", category: "Keys & Melodic", isDrum: false, defaultNote: "C4" },
  { id: "rhodes", name: "Electric Rhodes Piano", category: "Keys & Melodic", isDrum: false, defaultNote: "E4" },
  { id: "harpsichord", name: "Baroque Harpsichord", category: "Keys & Melodic", isDrum: false, defaultNote: "G4" },
  { id: "marimba", name: "Wooden Marimba", category: "Keys & Melodic", isDrum: false, defaultNote: "C4" },
  { id: "vibraphone", name: "Jazz Vibraphone", category: "Keys & Melodic", isDrum: false, defaultNote: "A4" },
  { id: "music_box", name: "Celesta Music Box", category: "Keys & Melodic", isDrum: false, defaultNote: "C5" },
  { id: "organ", name: "Cathedral Organ", category: "Keys & Melodic", isDrum: false, defaultNote: "C3" },
  { id: "acoustic_pluck", name: "Acoustic Guitar Pluck", category: "Keys & Melodic", isDrum: false, defaultNote: "G3" },

  // SYNTHS & FX (6)
  { id: "supersaw", name: "Supersaw Lead Synth", category: "Synths & FX", isDrum: false, defaultNote: "C4" },
  { id: "chiptune", name: "8-Bit Chiptune Lead", category: "Synths & FX", isDrum: false, defaultNote: "E4" },
  { id: "warm_pad", name: "Analog Warm Pad", category: "Synths & FX", isDrum: false, defaultNote: "C3" },
  { id: "strings", name: "Orchestral Strings", category: "Synths & FX", isDrum: false, defaultNote: "G3" },
  { id: "brass", name: "Synth Brass Stab", category: "Synths & FX", isDrum: false, defaultNote: "C4" },
  { id: "laser_fx", name: "Sci-Fi Laser FX", category: "Synths & FX", isDrum: true, defaultNote: "C5" }
];

// Create Tone.js Synth Engine per Instrument ID
function createInstrumentEngine(instId) {
  switch (instId) {
    case "kick":
      return new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 6, envelope: { attack: 0.001, decay: 0.3, sustain: 0 } }).toDestination();
    case "808kick":
      return new Tone.MembraneSynth({ pitchDecay: 0.08, octaves: 8, envelope: { attack: 0.002, decay: 0.7, sustain: 0.05 } }).toDestination();
    case "snare":
      return new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.18, sustain: 0 } }).toDestination();
    case "clap":
      return new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.005, decay: 0.22, sustain: 0 } }).toDestination();
    case "hihat_closed":
      return new Tone.MetalSynth({ frequency: 250, envelope: { attack: 0.001, decay: 0.05, release: 0.01 }, harmonicity: 5.1, modulationIndex: 32, resonance: 4000, octaves: 1.5 }).toDestination();
    case "hihat_open":
      return new Tone.MetalSynth({ frequency: 250, envelope: { attack: 0.001, decay: 0.28, release: 0.05 }, harmonicity: 5.1, modulationIndex: 32, resonance: 4000, octaves: 1.5 }).toDestination();
    case "finger_bass":
      return new Tone.MonoSynth({ oscillator: { type: "triangle" }, filter: { Q: 2, type: "lowpass", rolloff: -12 }, envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.2 } }).toDestination();
    case "sub_bass":
      return new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.02, decay: 0.4, sustain: 0.6, release: 0.3 } }).toDestination();
    case "acid_bass":
      return new Tone.MonoSynth({ oscillator: { type: "sawtooth" }, filter: { Q: 8, type: "lowpass", rolloff: -24 }, filterEnvelope: { attack: 0.01, decay: 0.2, sustain: 0.2, baseFrequency: 150, octaves: 3.5 } }).toDestination();
    case "slap_bass":
      return new Tone.FMSynth({ harmonicity: 2, modulationIndex: 6, envelope: { attack: 0.005, decay: 0.2, sustain: 0.2, release: 0.1 } }).toDestination();
    case "grand_piano":
      return new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.01, decay: 0.5, sustain: 0.2, release: 0.6 } }).toDestination();
    case "rhodes":
      return new Tone.PolySynth(Tone.FMSynth, { harmonicity: 1, modulationIndex: 2.5, envelope: { attack: 0.02, decay: 0.6, sustain: 0.3, release: 0.5 } }).toDestination();
    case "harpsichord":
      return new Tone.PolySynth(Tone.Synth, { oscillator: { type: "sawtooth" }, envelope: { attack: 0.005, decay: 0.35, sustain: 0.05, release: 0.2 } }).toDestination();
    case "marimba":
      return new Tone.PolySynth(Tone.Synth, { oscillator: { type: "sine" }, envelope: { attack: 0.005, decay: 0.25, sustain: 0, release: 0.2 } }).toDestination();
    case "vibraphone":
      return new Tone.PolySynth(Tone.FMSynth, { harmonicity: 3, modulationIndex: 1.5, envelope: { attack: 0.01, decay: 0.8, sustain: 0.1, release: 0.6 } }).toDestination();
    case "music_box":
      return new Tone.PolySynth(Tone.FMSynth, { harmonicity: 4, modulationIndex: 3, envelope: { attack: 0.002, decay: 0.4, sustain: 0, release: 0.4 } }).toDestination();
    case "organ":
      return new Tone.PolySynth(Tone.Synth, { oscillator: { type: "pulse", width: 0.3 }, envelope: { attack: 0.05, decay: 0.2, sustain: 0.8, release: 0.3 } }).toDestination();
    case "acoustic_pluck":
      return new Tone.PluckSynth({ attackNoise: 1.2, dampening: 3500, resonance: 0.92 }).toDestination();
    case "supersaw":
      return new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 25 }, envelope: { attack: 0.02, decay: 0.3, sustain: 0.5, release: 0.4 } }).toDestination();
    case "chiptune":
      return new Tone.PolySynth(Tone.Synth, { oscillator: { type: "square" }, envelope: { attack: 0.005, decay: 0.15, sustain: 0.3, release: 0.1 } }).toDestination();
    case "warm_pad":
      return new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsine", count: 3, spread: 20 }, envelope: { attack: 0.25, decay: 0.5, sustain: 0.7, release: 0.8 } }).toDestination();
    case "strings":
      return new Tone.PolySynth(Tone.Synth, { oscillator: { type: "sawtooth" }, envelope: { attack: 0.2, decay: 0.4, sustain: 0.7, release: 0.6 } }).toDestination();
    case "brass":
      return new Tone.PolySynth(Tone.MonoSynth, { oscillator: { type: "sawtooth" }, filter: { Q: 1.5, type: "lowpass" }, filterEnvelope: { attack: 0.06, decay: 0.2, sustain: 0.5, baseFrequency: 300, octaves: 2.5 } }).toDestination();
    case "laser_fx":
      return new Tone.MembraneSynth({ pitchDecay: 0.15, octaves: 10, envelope: { attack: 0.001, decay: 0.25, sustain: 0 } }).toDestination();
    default:
      return new Tone.Synth().toDestination();
  }
}

// Populate Instrument Dropdown Grouped by Category
function populateInstrumentSelect() {
  const select = document.getElementById("instrument-select");
  const categories = [...new Set(INSTRUMENT_LIBRARY.map(i => i.category))];

  categories.forEach(cat => {
    const optgroup = document.createElement("optgroup");
    optgroup.label = cat;
    INSTRUMENT_LIBRARY.filter(i => i.category === cat).forEach(inst => {
      const option = document.createElement("option");
      option.value = inst.id;
      option.textContent = inst.name;
      optgroup.appendChild(option);
    });
    select.appendChild(optgroup);
  });
}

// Build Header Step Numbers (1-32)
function buildStepsHeader() {
  const header = document.getElementById("steps-header");
  for (let i = 0; i < TOTAL_STEPS; i++) {
    const div = document.createElement("div");
    div.className = "step-number" + (i % 4 === 0 ? " beat-start" : "");
    div.textContent = i + 1;
    header.appendChild(div);
  }
}

// Add Built-in Synth Instrument Track
function addTrack(instId, presetSteps = null, presetNote = null) {
  const meta = INSTRUMENT_LIBRARY.find(i => i.id === instId);
  if (!meta) return;

  const engine = createInstrumentEngine(instId);
  engine.volume.value = -4;

  const track = {
    id: trackIdCounter++,
    name: meta.name,
    type: "synth",
    instId: meta.id,
    isDrum: meta.isDrum,
    note: presetNote || meta.defaultNote,
    muted: false,
    volume: -4,
    offset: 0,
    steps: presetSteps || Array(TOTAL_STEPS).fill(false),
    engine
  };

  tracks.push(track);
  renderTracks();
}

// Add Custom Audio/Video File Track
async function handleMediaUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const statusEl = document.getElementById("upload-status");
  statusEl.textContent = `Decoding "${file.name}"...`;

  try {
    await Tone.start();
    const arrayBuffer = await file.arrayBuffer();
    const audioCtx = Tone.getContext().rawContext;
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

    const player = new Tone.Player(audioBuffer).toDestination();
    player.volume.value = -2;

    const cleanName = file.name.replace(/\.[^/.]+$/, "");
    const track = {
      id: trackIdCounter++,
      name: `🎬 ${cleanName}`,
      type: "sample",
      isDrum: true,
      note: "SAMPLE",
      muted: false,
      volume: -2,
      offset: 0,
      duration: audioBuffer.duration,
      steps: Array(TOTAL_STEPS).fill(false),
      engine: player
    };

    tracks.push(track);
    renderTracks();
    statusEl.textContent = `Loaded "${cleanName}" (${audioBuffer.duration.toFixed(1)}s)`;
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Error: Could not extract audio from file.";
  }

  event.target.value = "";
}

// Render All Tracks & Sequencer Grid
function renderTracks() {
  const container = document.getElementById("tracks-container");
  container.innerHTML = "";

  tracks.forEach(track => {
    const row = document.createElement("div");
    row.className = "track-row";

    // Left Control Panel
    const info = document.createElement("div");
    info.className = "track-info";

    const top = document.createElement("div");
    top.className = "track-top";

    const title = document.createElement("span");
    title.className = "track-title";
    title.textContent = track.name;
    title.title = track.name;

    const actions = document.createElement("div");
    actions.className = "track-actions";

    const muteBtn = document.createElement("button");
    muteBtn.className = "mini-btn" + (track.muted ? " active-mute" : "");
    muteBtn.textContent = "M";
    muteBtn.title = "Mute Track";
    muteBtn.onclick = () => {
      track.muted = !track.muted;
      renderTracks();
    };

    const delBtn = document.createElement("button");
    delBtn.className = "mini-btn delete-btn";
    delBtn.textContent = "✕";
    delBtn.title = "Remove Track";
    delBtn.onclick = () => {
      if (track.engine && track.engine.dispose) track.engine.dispose();
      tracks = tracks.filter(t => t.id !== track.id);
      renderTracks();
    };

    actions.append(muteBtn, delBtn);
    top.append(title, actions);

    // Bottom Row: Pitch Selector (or Trim Offset for Custom Media) + Volume
    const bottom = document.createElement("div");
    bottom.className = "track-bottom";

    if (track.type === "synth" && !track.isDrum) {
      const noteSelect = document.createElement("select");
      noteSelect.className = "note-select";
      NOTES.forEach(n => {
        const opt = document.createElement("option");
        opt.value = n;
        opt.textContent = n;
        if (n === track.note) opt.selected = true;
        noteSelect.appendChild(opt);
      });
      noteSelect.onchange = e => {
        track.note = e.target.value;
      };
      bottom.appendChild(noteSelect);
    } else if (track.type === "sample") {
      const trimLabel = document.createElement("span");
      trimLabel.className = "trim-label";
      trimLabel.textContent = `Start: ${track.offset.toFixed(1)}s`;

      const trimSlider = document.createElement("input");
      trimSlider.type = "range";
      trimSlider.min = 0;
      trimSlider.max = Math.max(0, (track.duration - 0.2).toFixed(1));
      trimSlider.step = 0.1;
      trimSlider.value = track.offset;
      trimSlider.style.width = "75px";
      trimSlider.title = "Sample Start Offset (seconds)";
      trimSlider.oninput = e => {
        track.offset = parseFloat(e.target.value);
        trimLabel.textContent = `Start: ${track.offset.toFixed(1)}s`;
      };
      bottom.append(trimLabel, trimSlider);
    } else {
      const drumTag = document.createElement("span");
      drumTag.className = "trim-label";
      drumTag.textContent = "PERCUSSION";
      bottom.appendChild(drumTag);
    }

    const volSlider = document.createElement("input");
    volSlider.type = "range";
    volSlider.className = "vol-slider";
    volSlider.min = -30;
    volSlider.max = 6;
    volSlider.value = track.volume;
    volSlider.title = "Track Volume";
    volSlider.oninput = e => {
      track.volume = parseFloat(e.target.value);
      track.engine.volume.value = track.volume;
    };

    bottom.appendChild(volSlider);
    info.append(top, bottom);

    // Right Step Sequencer Grid (32 Steps)
    const grid = document.createElement("div");
    grid.className = "steps-grid";

    for (let s = 0; s < TOTAL_STEPS; s++) {
      const cell = document.createElement("div");
      const isBeatGroup = Math.floor(s / 4) % 2 === 1;
      cell.className = "step-cell" + (isBeatGroup ? " beat-group" : "") + (track.steps[s] ? " active" : "");
      cell.dataset.step = s;

      cell.onclick = async () => {
        await Tone.start();
        track.steps[s] = !track.steps[s];
        cell.classList.toggle("active", track.steps[s]);
        if (track.steps[s] && !isPlaying) {
          triggerTrackSound(track, Tone.now());
        }
      };

      grid.appendChild(cell);
    }

    row.append(info, grid);
    container.appendChild(row);
  });
}

// Trigger Sound for a Single Track
function triggerTrackSound(track, time) {
  if (track.muted) return;

  if (track.type === "sample") {
    if (track.engine.loaded) {
      track.engine.start(time, track.offset, 1.5);
    }
    return;
  }

  const id = track.instId;
  if (id === "snare" || id === "clap") {
    track.engine.triggerAttackRelease("16n", time);
  } else if (id === "hihat_closed" || id === "hihat_open") {
    track.engine.triggerAttackRelease("32n", time);
  } else if (id === "acoustic_pluck") {
    track.engine.triggerAttack(track.note, time);
  } else {
    track.engine.triggerAttackRelease(track.note, "16n", time);
  }
}

// Setup Main Sequencer Loop
function initSequencer() {
  if (sequencerStarted) return;
  sequencerStarted = true;

  Tone.Transport.scheduleRepeat(time => {
    const stepToPlay = currentStep;

    tracks.forEach(track => {
      if (track.steps[stepToPlay]) {
        triggerTrackSound(track, time);
      }
    });

    Tone.Draw.schedule(() => {
      document.querySelectorAll(".step-cell.playing").forEach(el => el.classList.remove("playing"));
      document.querySelectorAll(`.step-cell[data-step="${stepToPlay}"]`).forEach(el => el.classList.add("playing"));
    }, time);

    currentStep = (currentStep + 1) % TOTAL_STEPS;
  }, "16n");
}

// Pre-loaded Full Demo Song
function loadDemoSong() {
  tracks.forEach(t => t.engine && t.engine.dispose && t.engine.dispose());
  tracks = [];

  const kickPattern = Array(32).fill(false).map((_, i) => i % 4 === 0);
  const snarePattern = Array(32).fill(false).map((_, i) => i % 8 === 4);
  const hatPattern = Array(32).fill(false).map((_, i) => i % 2 === 0);
  const bassPattern = Array(32).fill(false).map((_, i) => [0, 3, 6, 8, 11, 14, 16, 19, 22, 24, 27, 30].includes(i));
  const pianoPattern = Array(32).fill(false).map((_, i) => [0, 4, 8, 12, 16, 20, 24, 28].includes(i));
  const leadPattern = Array(32).fill(false).map((_, i) => [2, 6, 10, 14, 18, 22, 26, 30].includes(i));

  addTrack("kick", kickPattern, "C2");
  addTrack("snare", snarePattern, "D2");
  addTrack("hihat_closed", hatPattern, "F#2");
  addTrack("acid_bass", bassPattern, "C2");
  addTrack("rhodes", pianoPattern, "E4");
  addTrack("supersaw", leadPattern, "G4");
}

// Transport & UI Event Listeners
document.getElementById("play-btn").onclick = async () => {
  await Tone.start();
  initSequencer();
  if (!isPlaying) {
    Tone.Transport.start();
    isPlaying = true;
  }
};

document.getElementById("stop-btn").onclick = () => {
  Tone.Transport.stop();
  isPlaying = false;
  currentStep = 0;
  document.querySelectorAll(".step-cell.playing").forEach(el => el.classList.remove("playing"));
};

document.getElementById("clear-btn").onclick = () => {
  tracks.forEach(t => t.steps.fill(false));
  renderTracks();
};

document.getElementById("demo-btn").onclick = () => {
  loadDemoSong();
};

document.getElementById("add-track-btn").onclick = () => {
  const selectedId = document.getElementById("instrument-select").value;
  addTrack(selectedId);
};

document.getElementById("bpm-slider").oninput = e => {
  const bpm = parseInt(e.target.value, 10);
  Tone.Transport.bpm.value = bpm;
  document.getElementById("bpm-value").textContent = bpm;
};

document.getElementById("media-upload").onchange = handleMediaUpload;

// Initialize Studio UI
Tone.Transport.bpm.value = 118;
populateInstrumentSelect();
buildStepsHeader();
loadDemoSong();
