import { Text, View } from 'react-native';
import type { ChatMessage } from '../types';

type Props = {
  message: ChatMessage;
};

export function ChatBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <View className={`mb-3 max-w-[88%] ${isUser ? 'self-end' : 'self-start'}`}>
      <View
        className={`rounded-2xl px-4 py-3 ${
          isUser
            ? 'rounded-br-md bg-bistro-espresso'
            : 'rounded-bl-md border border-bistro-sand bg-white'
        }`}
      >
        <Text
          className={`text-[15px] leading-[22px] ${
            isUser ? 'text-bistro-cream' : 'text-bistro-espresso'
          }`}
        >
          {message.text}
        </Text>
      </View>
    </View>
  );
}
