import { useEffect, useRef, useState } from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';

type Props = { value: number | null; onCommit: (v: number | null) => void; placeholder: string; step: 0.5 | 1; testID?: string; width?: number };

export function parseNumber(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function NumberField({ value, onCommit, placeholder, step, testID, width = 64 }: Props) {
  const [text, setText] = useState(value == null ? '' : String(value));
  const [focused, setFocused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!focused) setText(value == null ? '' : String(value));
  }, [value, focused]);

  const schedule = (t: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onCommit(parseNumber(t)), 300);
  };

  return (
    <TextInput
      testID={testID}
      value={text}
      onChangeText={(t) => { setText(t); schedule(t); }}
      onFocus={() => setFocused(true)}
      onBlur={() => { setFocused(false); if (timer.current) clearTimeout(timer.current); onCommit(parseNumber(text)); }}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      keyboardType={step === 1 ? 'number-pad' : 'decimal-pad'}
      selectTextOnFocus
      style={[styles.input, { width }, focused && styles.focused]}
    />
  );
}

const styles = StyleSheet.create({
  input: { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, color: colors.text, fontFamily: fonts.body700, fontSize: 15, textAlign: 'center', paddingVertical: 7, paddingHorizontal: 4, borderRadius: 6 },
  focused: { borderColor: colors.accent, backgroundColor: colors.surface3 },
});
