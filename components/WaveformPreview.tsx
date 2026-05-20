import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

interface WaveformPreviewProps {
  frequency: number;
  dutyCycle: number;
  isRunning: boolean;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function WaveformPreview({
  frequency,
  dutyCycle,
  isRunning,
}: WaveformPreviewProps) {
  const width = Dimensions.get('window').width - 40;
  const height = 100;
  const offset = useSharedValue(0);

  useEffect(() => {
    if (isRunning && frequency > 0) {
      const duration = Math.max(1000, 10000 / frequency);
      offset.value = withRepeat(
        withTiming(width, {
          duration,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    } else {
      offset.value = 0;
    }
  }, [isRunning, frequency, width]);

  const animatedProps = useAnimatedProps(() => {
    const cycles = 4;
    const cycleWidth = width / cycles;
    const highWidth = cycleWidth * (dutyCycle / 100);
    const lowWidth = cycleWidth - highWidth;

    let pathData = `M ${-offset.value} ${height * 0.8}`;

    for (let i = 0; i < cycles + 2; i++) {
      const x = i * cycleWidth - (offset.value % cycleWidth);
      pathData += ` L ${x} ${height * 0.8}`;
      pathData += ` L ${x} ${height * 0.2}`;
      pathData += ` L ${x + highWidth} ${height * 0.2}`;
      pathData += ` L ${x + highWidth} ${height * 0.8}`;
      pathData += ` L ${x + cycleWidth} ${height * 0.8}`;
    }

    return {
      d: pathData,
    };
  });

  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        <AnimatedPath
          animatedProps={animatedProps}
          stroke="#00FFFF"
          strokeWidth="2"
          fill="none"
          strokeLinecap="square"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0a1628',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00FFFF33',
    overflow: 'hidden',
  },
});
