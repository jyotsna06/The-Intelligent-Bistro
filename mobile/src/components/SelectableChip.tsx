import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  active: boolean;
  onPress: () => void;
  size?: 'sm' | 'md';
};

export function SelectableChip({ label, active, onPress, size = 'md' }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        size === 'sm' ? styles.chipSm : styles.chipMd,
        active ? styles.chipActive : styles.chipInactive,
      ]}
    >
      <Text
        style={[
          styles.label,
          size === 'sm' ? styles.labelSm : styles.labelMd,
          active ? styles.labelActive : styles.labelInactive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 9999,
  },
  chipSm: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipMd: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipActive: {
    backgroundColor: '#1C1008',
    shadowColor: '#1C1008',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  chipInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D9C8',
  },
  label: {
    fontWeight: '600',
  },
  labelSm: {
    fontSize: 12,
  },
  labelMd: {
    fontSize: 13,
  },
  labelActive: {
    color: '#FAF7F2',
  },
  labelInactive: {
    color: '#4A3428',
  },
});
