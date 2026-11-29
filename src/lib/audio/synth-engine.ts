/**
 * Original Web Audio synthesizer that generates 16-bit PCM WAV Blobs
 * for royalty-free sound presets with zero external network dependencies.
 */

export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

export function extractPeaksFromBuffer(
  buffer: AudioBuffer,
  barCount = 48
): number[] {
  const data = buffer.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / barCount));
  const peaks: number[] = [];
  for (let i = 0; i < barCount; i++) {
    let max = 0;
    const start = i * step;
    const end = Math.min(data.length, start + step);
    for (let j = start; j < end; j++) {
      const abs = Math.abs(data[j]);
      if (abs > max) max = abs;
    }
    peaks.push(Math.max(0.08, Math.min(1, max)));
  }
  return peaks;
}

function addNoiseBurst(
  ctx: OfflineAudioContext,
  startTime: number,
  duration: number,
  gainVal: number,
  filterFreq = 1800,
  filterType: BiquadFilterType = "bandpass"
) {
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(startTime);
  src.stop(startTime + duration);
}

function playTone(
  ctx: OfflineAudioContext,
  type: OscillatorType,
  freqStart: number,
  freqEnd: number,
  startTime: number,
  duration: number,
  volume = 0.45
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, startTime);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, freqEnd),
      startTime + duration
    );
  }
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.02, duration * 0.15));
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export async function synthesizePresetWav(
  recipe: string,
  durationSec: number
): Promise<{ blob: Blob; buffer: AudioBuffer; peaks: number[] }> {
  const sampleRate = 44100;
  const safeDuration = Math.max(0.5, Math.min(10, durationSec));
  const ctx = new OfflineAudioContext(1, Math.floor(sampleRate * safeDuration), sampleRate);

  switch (recipe) {
    case "ba-dum-tss": {
      playTone(ctx, "triangle", 150, 55, 0.05, 0.18, 0.7);
      addNoiseBurst(ctx, 0.05, 0.09, 0.35, 900, "highpass");
      playTone(ctx, "triangle", 145, 52, 0.3, 0.18, 0.7);
      addNoiseBurst(ctx, 0.3, 0.09, 0.4, 1200, "highpass");
      addNoiseBurst(ctx, 0.58, 0.9, 0.55, 4500, "highpass");
      break;
    }
    case "sad-trombone": {
      const notes = [
        [311.13, 293.66, 0.05, 0.45],
        [293.66, 277.18, 0.55, 0.45],
        [277.18, 261.63, 1.05, 0.45],
        [261.63, 195.0, 1.55, 1.2],
      ];
      for (const [f1, f2, t, d] of notes) {
        playTone(ctx, "sawtooth", f1, f2, t, d, 0.28);
        playTone(ctx, "triangle", f1 * 0.5, f2 * 0.5, t, d, 0.25);
      }
      break;
    }
    case "bruh-drop": {
      playTone(ctx, "sawtooth", 145, 62, 0.04, 0.9, 0.55);
      playTone(ctx, "sine", 92, 46, 0.04, 1.1, 0.7);
      break;
    }
    case "huh-cat": {
      playTone(ctx, "triangle", 380, 760, 0.06, 0.38, 0.5);
      playTone(ctx, "sine", 760, 920, 0.44, 0.25, 0.35);
      playTone(ctx, "triangle", 420, 890, 0.95, 0.45, 0.5);
      break;
    }
    case "anime-wow": {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, idx) => {
        playTone(ctx, "sine", f * 0.75, f, 0.05 + idx * 0.04, 1.1, 0.22);
      });
      break;
    }
    case "airhorn": {
      [392, 493.88, 587.33].forEach((f) => {
        playTone(ctx, "sawtooth", f, f * 0.98, 0.04, 0.42, 0.26);
        playTone(ctx, "sawtooth", f, f * 0.97, 0.52, 0.95, 0.28);
      });
      break;
    }
    case "cartoon-boing": {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, 0.04);
      osc.frequency.exponentialRampToValueAtTime(580, 0.45);
      osc.frequency.exponentialRampToValueAtTime(260, 1.2);
      lfo.frequency.value = 18;
      lfoGain.gain.value = 45;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.6, 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, 1.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      lfo.start(0.04);
      osc.start(0.04);
      lfo.stop(1.4);
      osc.stop(1.4);
      break;
    }
    case "dramatic-dun": {
      [0.05, 0.42, 0.78].forEach((t, i) => {
        const len = i === 2 ? 1.5 : 0.32;
        playTone(ctx, "sawtooth", 110, 104, t, len, 0.32);
        playTone(ctx, "sawtooth", 164.81, 155, t, len, 0.26);
        playTone(ctx, "sine", 55, 50, t, len, 0.65);
      });
      break;
    }
    case "level-up": {
      const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      arp.forEach((f, i) => {
        playTone(ctx, "square", f, f, 0.04 + i * 0.11, 0.16, 0.22);
      });
      break;
    }
    case "win-error": {
      playTone(ctx, "sawtooth", 440, 440, 0.05, 0.16, 0.32);
      playTone(ctx, "triangle", 330, 325, 0.22, 0.45, 0.42);
      break;
    }
    case "heartbeat": {
      [0.1, 0.9, 1.7, 2.5].forEach((t) => {
        if (t + 0.4 < safeDuration) {
          playTone(ctx, "sine", 85, 38, t, 0.16, 0.85);
          playTone(ctx, "sine", 78, 34, t + 0.2, 0.2, 0.7);
        }
      });
      break;
    }
    case "doorbell": {
      playTone(ctx, "sine", 784, 784, 0.05, 0.75, 0.5);
      playTone(ctx, "triangle", 1568, 1568, 0.05, 0.35, 0.18);
      playTone(ctx, "sine", 659.25, 659.25, 0.55, 1.1, 0.5);
      playTone(ctx, "triangle", 1318.5, 1318.5, 0.55, 0.5, 0.15);
      break;
    }
    case "notification-pop": {
      playTone(ctx, "sine", 680, 1360, 0.04, 0.12, 0.55);
      playTone(ctx, "sine", 1046.5, 1568, 0.18, 0.18, 0.45);
      break;
    }
    case "tamil-mass": {
      // Energetic South Indian percussion & nadhaswaram-inspired hype riff
      const hits = [0.05, 0.28, 0.5, 0.65, 0.88, 1.12, 1.35, 1.5, 1.75];
      hits.forEach((t, i) => {
        playTone(ctx, "triangle", i % 2 === 0 ? 150 : 210, 58, t, 0.16, 0.75);
        addNoiseBurst(ctx, t, 0.06, 0.3, 2400, "bandpass");
      });
      const lead = [587.33, 659.25, 783.99, 880, 783.99, 1046.5];
      lead.forEach((f, i) => {
        playTone(ctx, "sawtooth", f, f * 1.01, 0.1 + i * 0.28, 0.26, 0.24);
      });
      break;
    }
    case "sinhala-dhol": {
      // Rhythmic baila / rabana celebration groove
      const beats = [0.05, 0.25, 0.45, 0.75, 0.95, 1.15, 1.45, 1.65];
      beats.forEach((t, i) => {
        playTone(ctx, "sine", i % 3 === 0 ? 170 : 120, 55, t, 0.17, 0.75);
        addNoiseBurst(ctx, t + 0.02, 0.05, 0.25, 3200, "highpass");
      });
      const melody = [523.25, 587.33, 659.25, 783.99, 659.25, 523.25];
      melody.forEach((f, i) => {
        playTone(ctx, "triangle", f, f, 0.08 + i * 0.28, 0.22, 0.38);
      });
      break;
    }
    case "screaming-goat": {
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(340, 0.05);
      osc.frequency.linearRampToValueAtTime(490, 0.4);
      osc.frequency.linearRampToValueAtTime(410, 1.6);
      vib.frequency.value = 26;
      vibGain.gain.value = 55;
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.01, 0.05);
      gain.gain.linearRampToValueAtTime(0.32, 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, 1.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      vib.start(0.05);
      osc.start(0.05);
      vib.stop(1.9);
      osc.stop(1.9);
      break;
    }
    case "emotional-violin": {
      const notes = [440, 493.88, 523.25, 659.25];
      notes.forEach((f, i) => {
        playTone(ctx, "sawtooth", f * 0.99, f, 0.08 + i * 0.7, 0.75, 0.2);
        playTone(ctx, "sine", f, f, 0.08 + i * 0.7, 0.75, 0.3);
      });
      break;
    }
    default: {
      playTone(ctx, "triangle", 440, 880, 0.04, 0.25, 0.45);
      playTone(ctx, "sine", 880, 660, 0.3, 0.4, 0.4);
    }
  }

  const rendered = await ctx.startRendering();
  const blob = audioBufferToWavBlob(rendered);
  const peaks = extractPeaksFromBuffer(rendered, 48);
  return { blob, buffer: rendered, peaks };
}
