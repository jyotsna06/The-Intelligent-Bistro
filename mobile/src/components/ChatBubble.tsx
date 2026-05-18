import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ChatMessage } from '../types';

type Props = {
  message: ChatMessage;
};

export function ChatBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <View className={`mb-4 max-w-[90%] ${isUser ? 'self-end' : 'self-start'}`}>
      {!isUser && (
        <View className="mb-1.5 flex-row items-center">
          <View className="mr-2 h-6 w-6 items-center justify-center rounded-full bg-bistro-terracotta/15">
            <Ionicons name="sparkles" size={12} color="#B55233" />
          </View>
          <Text className="text-[11px] font-semibold uppercase tracking-wider text-bistro-muted">
            Bistro concierge
          </Text>
        </View>
      )}
      <View
        className={`px-4 py-3.5 ${
          isUser
            ? 'rounded-3xl rounded-br-lg bg-bistro-espresso shadow-soft'
            : 'rounded-3xl rounded-bl-lg border border-bistro-sand/80 bg-bistro-card shadow-soft'
        }`}
      >
        <Text
          className={`text-[15px] leading-[23px] ${
            isUser ? 'text-bistro-ivory' : 'text-bistro-espresso'
          }`}
        >
          {message.text}
        </Text>
      </View>
    </View>
  );
}
