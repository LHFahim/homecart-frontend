/** The game's sounds, made in the browser so there are no files to load. */

/** A soft swish and tap, as the cards slide across the table. */
export function playCollect(context: BaseAudioContext, at: number): void {
  const length = 0.4;
  const noise = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * length),
    context.sampleRate,
  );
  const samples = noise.getChannelData(0);

  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = Math.random() * 2 - 1;
  }

  const swish = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();
  swish.buffer = noise;
  filter.type = "bandpass";
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(900, at);
  filter.frequency.exponentialRampToValueAtTime(3200, at + length);
  volume.gain.setValueAtTime(0.0001, at);
  volume.gain.exponentialRampToValueAtTime(0.35, at + length * 0.6);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
  swish.connect(filter).connect(volume).connect(context.destination);
  swish.start(at);

  playNote(context, at + length, 196, 0.12, 0.3);
}

/** A short rising tune that ends on a chord. */
export function playWin(context: BaseAudioContext, at: number): void {
  [523.25, 659.25, 783.99].forEach((frequency, index) =>
    playNote(context, at + index * 0.14, frequency, 0.3, 0.2),
  );
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency) =>
    playNote(context, at + 0.46, frequency, 1.3, 0.13),
  );
}

function playNote(
  context: BaseAudioContext,
  at: number,
  frequency: number,
  length: number,
  loudness: number,
): void {
  const note = context.createOscillator();
  const volume = context.createGain();
  note.type = "triangle";
  note.frequency.value = frequency;
  volume.gain.setValueAtTime(0.0001, at);
  volume.gain.exponentialRampToValueAtTime(loudness, at + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
  note.connect(volume).connect(context.destination);
  note.start(at);
  note.stop(at + length);
}
