const fs = require('fs');
const path = require('path');
const { Router } = require('express');
const multer = require('multer');
const {
  getAnthropicClient,
  getAnthropicModel,
  extractText,
} = require('../services/anthropicClient');

const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const router = Router();
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.wav';
    cb(null, `voice-${Date.now()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

let transcriberPromise = null;
let whisperUnavailableReason = null;

async function transcribeWithLocalWhisper(filePath) {
  if (whisperUnavailableReason) {
    throw new Error(whisperUnavailableReason);
  }

  try {
    if (!transcriberPromise) {
      const { pipeline, read_audio } = await import('@xenova/transformers');
      transcriberPromise = pipeline(
        'automatic-speech-recognition',
        process.env.WHISPER_MODEL || 'Xenova/whisper-tiny.en'
      ).then(async (transcriber) => {
        return { transcriber, read_audio };
      });
    }

    const { transcriber, read_audio } = await transcriberPromise;
    const audio = await read_audio(filePath, 16000);
    const result = await transcriber(audio);
    return (result?.text || '').trim();
  } catch (err) {
    const msg = err?.message || String(err);
    if (msg.includes('fetch failed') || msg.includes('network')) {
      whisperUnavailableReason =
        'Server could not download the Whisper model (check PC internet / firewall). Use Expo Go on Android for on-device voice, or type your order.';
    }
    throw err;
  }
}

async function polishTranscript(rawText) {
  const client = getAnthropicClient();
  if (!client || !rawText) return rawText;

  const response = await client.messages.create({
    model: getAnthropicModel(),
    max_tokens: 256,
    temperature: 0,
    messages: [
      {
        role: 'user',
        content: `Fix this voice order transcript for a restaurant app. Return ONLY the corrected English sentence(s), nothing else:\n\n${rawText}`,
      },
    ],
  });

  return extractText(response).trim() || rawText;
}

router.get('/status', (_req, res) => {
  res.json({
    whisperCached: Boolean(transcriberPromise && !whisperUnavailableReason),
    whisperBlocked: Boolean(whisperUnavailableReason),
    hint: 'Expo Go on Android uses on-device Web Speech. Server upload is a fallback.',
  });
});

router.post('/', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No audio file uploaded' });
  }

  const filePath = req.file.path;

  try {
    let text = await transcribeWithLocalWhisper(filePath);

    if (process.env.ANTHROPIC_API_KEY && text) {
      try {
        text = await polishTranscript(text);
      } catch (err) {
        console.warn('Anthropic transcript polish skipped:', err.message);
      }
    }

    if (!text) {
      return res.status(400).json({
        error: 'NO_SPEECH',
        message: 'No speech detected in the recording.',
      });
    }

    res.json({ text });
  } catch (err) {
    console.error('Transcribe error:', err);
    const message =
      err?.message?.includes('fetch failed') || err?.message?.includes('download')
        ? 'Could not download Whisper on this PC. Use voice in Expo Go (Android) or type your order.'
        : err?.message || 'Could not transcribe audio. Try typing your order.';
    res.status(500).json({
      error: 'TRANSCRIPTION_FAILED',
      message,
    });
  } finally {
    fs.unlink(filePath, () => {});
  }
});

module.exports = router;
