import { useCallback, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Audio } from 'expo-av';

const MENU_PHRASES = [
  'spicy chicken sandwich',
  'bistro burger',
  'margherita flatbread',
  'caesar salad',
  'truffle fries',
  'still water',
  'large water',
  'house lemonade',
  'iced coffee',
  'chocolate lava cake',
];

// 16 kHz mono WAV — best compatibility with server-side Whisper
const WAV_RECORDING = {
  isMeteringEnabled: true,
  android: {
    extension: '.wav',
    outputFormat: 1,
    audioEncoder: 1,
    sampleRate: 16000,
    numberOfChannels: 1,
    bitRate: 128000,
  },
  ios: {
    extension: '.wav',
    audioQuality: 127,
    sampleRate: 16000,
    numberOfChannels: 1,
    bitRate: 128000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: 'audio/wav',
    bitsPerSecond: 128000,
  },
} as const;

type SpeechModule = typeof import('expo-speech-recognition');

type Options = {
  onFinalTranscript: (text: string) => void;
  onInterimTranscript?: (text: string) => void;
};

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function useVoiceInput({ onFinalTranscript, onInterimTranscript }: Options) {
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [webSpeechActive, setWebSpeechActive] = useState(false);
  const speechRef = useRef<SpeechModule | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const modeRef = useRef<'web' | 'native' | 'server' | null>(null);
  const listenersAttachedRef = useRef(false);
  const finalSentRef = useRef(false);
  const optionsRef = useRef({ onFinalTranscript, onInterimTranscript });
  optionsRef.current = { onFinalTranscript, onInterimTranscript };

  const finishWithText = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      Alert.alert('Voice input', 'No speech detected. Try again or type your order.');
      return;
    }
    optionsRef.current.onInterimTranscript?.(trimmed);
    optionsRef.current.onFinalTranscript(trimmed);
  }, []);

  const attachNativeListeners = useCallback((mod: SpeechModule) => {
    if (listenersAttachedRef.current) return;
    listenersAttachedRef.current = true;
    mod.ExpoSpeechRecognitionModule.addListener('start', () => {
      finalSentRef.current = false;
      setListening(true);
    });
    mod.ExpoSpeechRecognitionModule.addListener('end', () => setListening(false));
    mod.ExpoSpeechRecognitionModule.addListener('result', (event) => {
      const transcript = event.results[0]?.transcript?.trim();
      if (!transcript) return;
      if (event.isFinal) {
        optionsRef.current.onInterimTranscript?.(transcript);
        if (!finalSentRef.current) {
          finalSentRef.current = true;
          optionsRef.current.onFinalTranscript(transcript);
        }
      } else {
        optionsRef.current.onInterimTranscript?.(transcript);
      }
    });
    mod.ExpoSpeechRecognitionModule.addListener('error', (event) => {
      setListening(false);
      if (event.error === 'aborted' || event.error === 'no-speech') return;
      Alert.alert('Voice input', event.message || `Speech error: ${event.error}`);
    });
  }, []);

  const startNativeListening = useCallback(async () => {
    try {
      const mod = await import('expo-speech-recognition');
      speechRef.current = mod;
      if (!mod.ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        return false;
      }
      attachNativeListeners(mod);
      const permission = await mod.ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Microphone', 'Allow microphone and speech recognition for voice orders.');
        return true;
      }
      modeRef.current = 'native';
      mod.ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        continuous: false,
        addsPunctuation: true,
        contextualStrings: MENU_PHRASES,
        iosTaskHint: 'dictation',
        ...(Platform.OS === 'android' && {
          androidIntentOptions: {
            EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 2500,
          },
        }),
      });
      return true;
    } catch {
      return false;
    }
  }, [attachNativeListeners]);

  const startWebSpeech = useCallback(() => {
    modeRef.current = 'web';
    setListening(true);
    setWebSpeechActive(true);
    optionsRef.current.onInterimTranscript?.('Listening… speak now');
  }, []);

  const startServerRecording = useCallback(async () => {
    const { transcribeAudio } = await import('../api/client');
    const permission = await Audio.requestPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Microphone', 'Allow microphone access to order by voice.');
      return;
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const recording = new Audio.Recording();
    await recording.prepareToRecordAsync(WAV_RECORDING);
    await recording.startAsync();
    recordingRef.current = recording;
    modeRef.current = 'server';
    setListening(true);
    optionsRef.current.onInterimTranscript?.('Recording… tap mic when done');
  }, []);

  const stopServerRecording = useCallback(async () => {
    const recording = recordingRef.current;
    if (!recording) return;

    setListening(false);
    setTranscribing(true);
    recordingRef.current = null;

    try {
      const { transcribeAudio } = await import('../api/client');
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      if (!uri) throw new Error('No recording captured');

      optionsRef.current.onInterimTranscript?.('Transcribing…');
      const text = await transcribeAudio(uri);
      finishWithText(text);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not transcribe audio';
      Alert.alert(
        'Voice input',
        message.includes('fetch') || message.includes('TRANSCRIPTION')
          ? `${message}\n\nTip: Use Expo Go voice (mic) on Android, or type your order. Server Whisper needs internet on your PC.`
          : message
      );
    } finally {
      setTranscribing(false);
      modeRef.current = null;
    }
  }, [finishWithText]);

  const startListening = useCallback(async () => {
    if (isExpoGo && Platform.OS === 'android') {
      startWebSpeech();
      return;
    }

    const nativeStarted = await startNativeListening();
    if (nativeStarted) return;

    if (isExpoGo) {
      startWebSpeech();
      return;
    }

    await startServerRecording();
  }, [startNativeListening, startServerRecording, startWebSpeech]);

  const stopListening = useCallback(async () => {
    if (modeRef.current === 'server' && recordingRef.current) {
      await stopServerRecording();
      return;
    }
    if (modeRef.current === 'web') {
      setWebSpeechActive(false);
      setListening(false);
      modeRef.current = null;
      return;
    }
    try {
      speechRef.current?.ExpoSpeechRecognitionModule.stop();
    } catch {
      /* ignore */
    }
    setListening(false);
    modeRef.current = null;
  }, [stopServerRecording]);

  const toggleListening = useCallback(() => {
    if (transcribing) return;
    if (listening) stopListening();
    else startListening();
  }, [listening, transcribing, startListening, stopListening]);

  const onWebSpeechFinal = useCallback(
    (text: string) => {
      setWebSpeechActive(false);
      setListening(false);
      modeRef.current = null;
      finishWithText(text);
    },
    [finishWithText]
  );

  const onWebSpeechInterim = useCallback((text: string) => {
    optionsRef.current.onInterimTranscript?.(text);
  }, []);

  const onWebSpeechError = useCallback((message: string) => {
    setWebSpeechActive(false);
    setListening(false);
    modeRef.current = null;
    Alert.alert(
      'Voice input',
      `${message}\n\nTry typing your order, or run: npx expo run:android`
    );
  }, []);

  const onWebSpeechEnd = useCallback(() => {
    setWebSpeechActive(false);
    setListening(false);
    modeRef.current = null;
  }, []);

  return {
    listening: listening || transcribing,
    voiceSupported: true,
    voiceChecked: true,
    transcribing,
    isExpoGoVoice: isExpoGo,
    toggleListening,
    webSpeechActive,
    onWebSpeechFinal,
    onWebSpeechInterim,
    onWebSpeechError,
    onWebSpeechEnd,
  };
}
