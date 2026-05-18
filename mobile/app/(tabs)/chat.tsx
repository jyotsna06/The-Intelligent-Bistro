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
import { ScreenHeader } from '../../src/components/ScreenHeader';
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
  text: "Welcome. I'm your bistro concierge — tap the microphone or type below to place your order.",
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
    <SafeAreaView className="flex-1 bg-bistro-ivory" edges={['top']}>
      <WebSpeechBridge
        active={webSpeechActive}
        onInterim={onWebSpeechInterim}
        onFinal={onWebSpeechFinal}
        onError={onWebSpeechError}
        onEnd={onWebSpeechEnd}
      />
      <ScreenHeader
        eyebrow="Concierge"
        title="Assistant"
        subtitle={`Voice or text · ${itemCount} item${itemCount === 1 ? '' : 's'} in cart`}
      />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={88}
      >
        <ScrollView
          ref={scrollRef}
          className="flex-1 px-4 pt-2"
          contentContainerStyle={{ paddingBottom: 12 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((m) => (
            <ChatBubble key={m.id} message={m} />
          ))}
          {sending && (
            <View className="mb-4 flex-row items-center self-start rounded-3xl border border-bistro-sand/80 bg-bistro-card px-4 py-3 shadow-soft">
              <ActivityIndicator color="#B55233" size="small" />
              <Text className="ml-3 text-sm text-bistro-muted">Thinking…</Text>
            </View>
          )}

          {messages.length <= 1 && (
            <View className="mt-2 rounded-3xl border border-bistro-sand/60 bg-bistro-cream/50 p-4">
              <Text className="mb-3 text-[11px] font-bold uppercase tracking-[1.5px] text-bistro-muted">
                Quick orders
              </Text>
              {SUGGESTIONS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => send(s)}
                  className="mb-2 flex-row items-center rounded-2xl border border-bistro-sand/70 bg-bistro-surface px-4 py-3 shadow-soft active:bg-bistro-cream"
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={16} color="#B55233" />
                  <Text className="ml-3 flex-1 text-[13px] leading-5 text-bistro-cocoa">{s}</Text>
                  <Ionicons name="chevron-forward" size={16} color="#D9CBB5" />
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>

        {listening && (
          <View className="mx-4 mb-2 flex-row items-center rounded-2xl border border-bistro-terracotta/20 bg-bistro-terracotta/10 px-4 py-3">
            <View className="mr-3 h-2.5 w-2.5 rounded-full bg-bistro-terracotta" />
            <Text className="flex-1 text-sm font-medium text-bistro-espresso">
              {transcribing
                ? 'Transcribing your order…'
                : isExpoGoVoice
                  ? 'Listening… speak clearly, then pause.'
                  : 'Listening… speak your order, then pause or tap mic.'}
            </Text>
          </View>
        )}

        <View className="border-t border-bistro-sand/50 bg-bistro-surface px-4 pb-4 pt-3 shadow-lift">
          <View className="flex-row items-end gap-2.5">
            <VoiceMicButton
              listening={listening}
              disabled={sending || transcribing}
              onPress={toggleListening}
            />
            <View className="min-h-[52px] flex-1 justify-center rounded-2xl border border-bistro-sand/80 bg-bistro-ivory px-4 py-2">
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder={listening ? 'Listening…' : 'Message the concierge…'}
                placeholderTextColor="#7A6558"
                multiline
                maxLength={500}
                className="max-h-24 text-[15px] leading-5 text-bistro-espresso"
                onSubmitEditing={() => send(input)}
                editable={!sending && !listening}
              />
            </View>
            <Pressable
              onPress={() => send(input)}
              disabled={!input.trim() || sending || listening}
              className={`h-[52px] w-[52px] items-center justify-center rounded-full shadow-soft ${
                input.trim() && !sending && !listening
                  ? 'bg-bistro-espresso'
                  : 'bg-bistro-sand'
              }`}
            >
              <Ionicons
                name="arrow-up"
                size={22}
                color={input.trim() && !sending && !listening ? '#FAF7F2' : '#7A6558'}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
