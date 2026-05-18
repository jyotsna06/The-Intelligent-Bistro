import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { API_BASE_URL, sendChatMessage } from '../../src/api/client';
import { ChatBubble } from '../../src/components/ChatBubble';
import { VoiceMicButton } from '../../src/components/VoiceMicButton';
import { WebSpeechBridge } from '../../src/components/WebSpeechBridge';
import { useVoiceInput } from '../../src/hooks/useVoiceInput';
import { useCartStore } from '../../src/store/cartStore';
import type { ChatMessage } from '../../src/types';

const SUGGESTIONS = [
  'Add two spicy chicken sandwiches and a large water',
  'I want a burger and truffle fries',
  "What's on the menu?",
  'Show my cart',
  'Clear my cart',
];

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi! I'm your bistro assistant. Tap the microphone and say your order, or type below — e.g. “Add two spicy chicken sandwiches and a large water.”",
  timestamp: Date.now(),
};

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const sendRef = useRef<(text: string) => void>(() => {});

  const lines = useCartStore((s) => s.lines);
  const applyActions = useCartStore((s) => s.applyActions);
  const itemCount = useCartStore((s) => s.itemCount());

  const appendMessage = useCallback((role: 'user' | 'assistant', text: string) => {
    const msg: ChatMessage = {
      id: `${Date.now()}-${Math.random()}`,
      role,
      text,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, msg]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, []);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;

      setInput('');
      appendMessage('user', trimmed);
      setSending(true);

      try {
        const { message, actions } = await sendChatMessage(trimmed, lines);
        const navigational = actions.some(
          (a) => a.type === 'VIEW_CART' || a.type === 'VIEW_MENU'
        );
        const cartActions = actions.filter(
          (a) => !['VIEW_CART', 'VIEW_MENU', 'UNKNOWN'].includes(a.type)
        );

        if (cartActions.length > 0) {
          applyActions(cartActions);
        }

        appendMessage('assistant', message);

        if (navigational) {
          const viewCart = actions.some((a) => a.type === 'VIEW_CART');
          if (viewCart) router.push('/cart');
        }
      } catch {
        appendMessage(
          'assistant',
          `I couldn't reach the server at ${API_BASE_URL}. Start the backend on port 3001 and use the same Wi‑Fi as your PC.`
        );
      } finally {
        setSending(false);
      }
    },
    [appendMessage, applyActions, lines, sending]
  );

  sendRef.current = send;

  const {
    listening,
    transcribing,
    isExpoGoVoice,
    toggleListening,
    webSpeechActive,
    onWebSpeechFinal,
    onWebSpeechInterim,
    onWebSpeechError,
    onWebSpeechEnd,
  } = useVoiceInput({
    onInterimTranscript: setInput,
    onFinalTranscript: (text) => {
      setInput(text);
      sendRef.current(text);
    },
  });

  return (
    <SafeAreaView className="flex-1 bg-bistro-cream" edges={['top']}>
      <WebSpeechBridge
        active={webSpeechActive}
        onInterim={onWebSpeechInterim}
        onFinal={onWebSpeechFinal}
        onError={onWebSpeechError}
        onEnd={onWebSpeechEnd}
      />
      <View className="border-b border-bistro-sand px-5 pb-3 pt-2">
        <Text className="font-display text-3xl font-bold text-bistro-espresso">Assistant</Text>
        <Text className="mt-1 text-sm text-bistro-cocoa">
          Voice or text ordering · {itemCount} items in cart
        </Text>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={88}
      >
        <ScrollView
          ref={scrollRef}
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 12 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((m) => (
            <ChatBubble key={m.id} message={m} />
          ))}
          {sending && (
            <View className="mb-3 self-start rounded-2xl border border-bistro-sand bg-white px-4 py-3">
              <ActivityIndicator color="#C45C3E" />
            </View>
          )}

          {messages.length <= 1 && (
            <View className="mt-2">
              <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-bistro-cocoa/70">
                Try saying or tapping
              </Text>
              {SUGGESTIONS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => send(s)}
                  className="mb-2 rounded-xl border border-bistro-sand bg-white px-3 py-2.5 active:bg-bistro-sand/40"
                >
                  <Text className="text-sm text-bistro-cocoa">{s}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>

        {listening && (
          <View className="mx-4 mb-2 flex-row items-center rounded-xl bg-bistro-terracotta/15 px-4 py-2">
            <View className="mr-2 h-2 w-2 rounded-full bg-bistro-terracotta" />
            <Text className="flex-1 text-sm font-medium text-bistro-espresso">
              {transcribing
                ? 'Transcribing your order…'
                : isExpoGoVoice
                  ? 'Listening… speak your order clearly, then pause.'
                  : 'Listening… speak your order, then pause or tap the mic to stop.'}
            </Text>
          </View>
        )}

        <View className="border-t border-bistro-sand bg-white px-4 py-3">
          <View className="flex-row items-end gap-2">
            <VoiceMicButton
              listening={listening}
              disabled={sending || transcribing}
              onPress={toggleListening}
            />
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={listening ? 'Listening…' : 'Type or use the mic…'}
              placeholderTextColor="#5C3D2E99"
              multiline
              maxLength={500}
              className="max-h-28 min-h-[44px] flex-1 rounded-2xl border border-bistro-sand bg-bistro-cream px-4 py-3 text-base text-bistro-espresso"
              onSubmitEditing={() => send(input)}
              editable={!sending && !listening}
            />
            <Pressable
              onPress={() => send(input)}
              disabled={!input.trim() || sending || listening}
              className={`h-12 w-12 items-center justify-center rounded-full ${
                input.trim() && !sending && !listening
                  ? 'bg-bistro-espresso'
                  : 'bg-bistro-sand'
              }`}
            >
              <Ionicons
                name="send"
                size={20}
                color={input.trim() && !sending && !listening ? '#fff' : '#5C3D2E'}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
