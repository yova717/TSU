import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, Path, Line, Text as SvgText } from 'react-native-svg';

interface TachometerGaugeProps {
  rpm: number;
  maxRpm?: number;
}

export default function TachometerGauge({ rpm, maxRpm = 8000 }: TachometerGaugeProps) {
  const size = Math.min(Dimensions.get('window').width - 40, 300);
  const center = size / 2;
  const radius = size / 2 - 40;
  const strokeWidth = 12;

  const startAngle = -225;
  const endAngle = 45;
  const totalAngle = endAngle - startAngle;

  const rpmPercentage = Math.min(rpm / maxRpm, 1);
  const currentAngle = startAngle + totalAngle * rpmPercentage;

  const polarToCartesian = (angle: number, r: number) => {
    const angleInRadians = ((angle - 90) * Math.PI) / 180;
    return {
      x: center + r * Math.cos(angleInRadians),
      y: center + r * Math.sin(angleInRadians),
    };
  };

  const createArc = (start: number, end: number, r: number) => {
    const startPoint = polarToCartesian(start, r);
    const endPoint = polarToCartesian(end, r);
    const largeArcFlag = end - start <= 180 ? '0' : '1';
    return `M ${startPoint.x} ${startPoint.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${endPoint.x} ${endPoint.y}`;
  };

  const needleEnd = polarToCartesian(currentAngle, radius - 10);
  const needleBase = polarToCartesian(currentAngle + 180, 10);

  const getColorForRpm = (percentage: number) => {
    if (percentage < 0.6) return '#00FFFF';
    if (percentage < 0.8) return '#FFFF00';
    return '#FF3333';
  };

  const renderTickMarks = () => {
    const ticks = [];
    const majorTickCount = 9;
    for (let i = 0; i <= majorTickCount; i++) {
      const angle = startAngle + (totalAngle * i) / majorTickCount;
      const outerPoint = polarToCartesian(angle, radius + 5);
      const innerPoint = polarToCartesian(angle, radius - 15);
      const labelPoint = polarToCartesian(angle, radius + 25);
      const rpmValue = (maxRpm * i) / majorTickCount;

      ticks.push(
        <Line
          key={`tick-${i}`}
          x1={outerPoint.x}
          y1={outerPoint.y}
          x2={innerPoint.x}
          y2={innerPoint.y}
          stroke={rpmValue / maxRpm > rpmPercentage ? '#334455' : getColorForRpm(rpmValue / maxRpm)}
          strokeWidth="2"
        />
      );

      ticks.push(
        <SvgText
          key={`label-${i}`}
          x={labelPoint.x}
          y={labelPoint.y}
          fill="#00FFFF"
          fontSize="12"
          fontWeight="bold"
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          {Math.round(rpmValue / 1000)}
        </SvgText>
      );
    }
    return ticks;
  };

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#1a2332"
          strokeWidth={strokeWidth}
          fill="none"
        />

        <Path
          d={createArc(startAngle, currentAngle, radius)}
          stroke={getColorForRpm(rpmPercentage)}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
        />

        {renderTickMarks()}

        <Line
          x1={center}
          y1={center}
          x2={needleEnd.x}
          y2={needleEnd.y}
          stroke="#00FFFF"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <Circle cx={center} cy={center} r="8" fill="#00FFFF" />
        <Circle cx={center} cy={center} r="4" fill="#0a1628" />
      </Svg>

      <View style={styles.rpmDisplay}>
        <Text style={styles.rpmValue}>{rpm.toFixed(0)}</Text>
        <Text style={styles.rpmLabel}>RPM</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  rpmDisplay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rpmValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#00FFFF',
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  rpmLabel: {
    fontSize: 14,
    color: '#00FFFF',
    letterSpacing: 4,
    marginTop: -5,
  },
});
