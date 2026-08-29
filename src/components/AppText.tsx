import { Text, TextProps, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';

type Props = TextProps & {
  variant?: 'display' | 'body';
  weight?: '400' | '500' | '700';
  color?: string;
  size?: number;
  spacing?: number;
};

export function AppText({ variant = 'body', weight = '400', color = colors.text, size, spacing, style, ...rest }: Props) {
  const fontFamily =
    variant === 'display' ? fonts.display : weight === '700' ? fonts.body700 : weight === '500' ? fonts.body500 : fonts.body400;
  return (
    <Text
      {...rest}
      style={[styles.base, { fontFamily, color }, size ? { fontSize: size } : null, spacing ? { letterSpacing: spacing } : null, style]}
    />
  );
}

const styles = StyleSheet.create({ base: { fontSize: 14 } });
