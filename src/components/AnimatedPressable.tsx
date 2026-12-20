import { useCallback, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Animated, Pressable } from 'react-native';
import type {
  AccessibilityRole,
  AccessibilityState,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

export function AnimatedPressable({
  children,
  style,
  onPress,
  accessibilityRole,
  accessibilityLabel,
  accessibilityState,
  disabled,
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
  accessibilityRole?: AccessibilityRole;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  disabled?: boolean;
}>) {
  const { reduceMotion } = useTheme();
  const [scale] = useState(() => new Animated.Value(1));
  const animateScale = useCallback(
    (toValue: number) => {
      if (reduceMotion) return;
      Animated.timing(scale, {
        toValue,
        duration: 90,
        useNativeDriver: true,
      }).start();
    },
    [reduceMotion, scale],
  );

  return (
    <AnimatedPressableBase
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => animateScale(0.985)}
      onPressOut={() => animateScale(1)}
      style={[
        style,
        { transform: [{ scale: reduceMotion ? 1 : scale }] },
      ]}
    >
      {children}
    </AnimatedPressableBase>
  );
}
