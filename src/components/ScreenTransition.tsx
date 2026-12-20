import { useEffect, useMemo, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import type { PropsWithChildren } from 'react';
import { useTheme } from '../theme';

export function ScreenTransition({
  transitionKey,
  children,
}: PropsWithChildren<{ transitionKey: string }>) {
  const { reduceMotion } = useTheme();
  const [progress] = useState(() => new Animated.Value(0));
  const translateY = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0, 1],
        outputRange: [8, 0],
      }),
    [progress],
  );

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const entrance = Animated.timing(progress, {
      toValue: 1,
      duration: 210,
      useNativeDriver: true,
    });
    entrance.start();
    return () => entrance.stop();
  }, [progress, reduceMotion, transitionKey]);

  return (
    <Animated.View
      style={[
        styles.container,
        reduceMotion
          ? styles.reducedMotion
          : { opacity: progress, transform: [{ translateY }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  reducedMotion: { flex: 1 },
});
