import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  listening: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function VoiceMicButton({ listening, disabled, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={listening ? 'Stop listening' : 'Start voice order'}
      style={[
        styles.button,
        listening ? styles.listening : styles.idle,
        disabled && styles.dimmed,
      ]}
    >
      {listening && <View style={styles.pulseRing} />}
      <Ionicons
        name={listening ? 'stop' : 'mic'}
        size={24}
        color={listening ? '#FAF7F2' : '#B55233'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
    shadowColor: '#1C1008',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  listening: {
    backgroundColor: '#B55233',
  },
  idle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: 'rgba(181, 82, 51, 0.3)',
  },
  dimmed: {
    opacity: 0.4,
  },
  pulseRing: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(181, 82, 51, 0.25)',
  },
});
