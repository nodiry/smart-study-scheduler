import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import Svg, { Ellipse, Circle, Polygon, Line, G } from 'react-native-svg';

interface Props {
  focusScore: number;
  yaw?: number;
  pitch?: number;
  size?: number;
}

export default function OwlCanvas({ focusScore, yaw = 0, pitch = 0, size = 180 }: Props) {
  const breathe = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1.03, duration: 1800, useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 1,    duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, [breathe]);

  const isFocused    = focusScore >= 70;
  const isDistracted = focusScore < 40;
  const irisColor    = isFocused ? '#10d9a0' : isDistracted ? '#ff4d6a' : '#4f8ef7';

  const pupilOffsetX = yaw   * 3;
  const pupilOffsetY = pitch * 3;

  const vw = 100;
  const vh = 120;

  return (
    <Animated.View style={{ transform: [{ scale: breathe }] }}>
      <Svg width={size} height={size * (vh / vw)} viewBox={`0 0 ${vw} ${vh}`}>
        {/* Wings */}
        <Ellipse cx="14" cy="82" rx="18" ry="11" fill="#e87db0"
          transform="rotate(-20 14 82)" />
        <Ellipse cx="86" cy="82" rx="18" ry="11" fill="#e87db0"
          transform="rotate(20 86 82)" />

        {/* Body */}
        <Ellipse cx="50" cy="88" rx="27" ry="24" fill="#ff9ec8" />

        {/* Head */}
        <Circle cx="50" cy="44" r="29" fill="#ff9ec8" />

        {/* Ear tufts */}
        <Polygon points="28,20 20,6 36,14" fill="#e87db0" />
        <Polygon points="72,20 64,14 80,6" fill="#e87db0" />

        {/* Eye whites */}
        <Circle cx="37" cy="41" r="11" fill="white" />
        <Circle cx="63" cy="41" r="11" fill="white" />

        {/* Gold glasses rings */}
        <Circle cx="37" cy="41" r="12" fill="none" stroke="#FFD700" strokeWidth="1.5" />
        <Circle cx="63" cy="41" r="12" fill="none" stroke="#FFD700" strokeWidth="1.5" />
        <Line x1="49" y1="41" x2="51" y2="41" stroke="#FFD700" strokeWidth="1.5" />

        {/* Irises */}
        <Circle cx={37 + pupilOffsetX} cy={41 + pupilOffsetY} r="7" fill={irisColor} opacity="0.85" />
        <Circle cx={63 + pupilOffsetX} cy={41 + pupilOffsetY} r="7" fill={irisColor} opacity="0.85" />

        {/* Pupils */}
        <Circle cx={37 + pupilOffsetX * 1.2} cy={41 + pupilOffsetY * 1.2} r="4" fill="#0d0f1e" />
        <Circle cx={63 + pupilOffsetX * 1.2} cy={41 + pupilOffsetY * 1.2} r="4" fill="#0d0f1e" />

        {/* Eye shine */}
        <Circle cx={34 + pupilOffsetX} cy={38 + pupilOffsetY} r="1.5" fill="white" opacity="0.8" />
        <Circle cx={60 + pupilOffsetX} cy={38 + pupilOffsetY} r="1.5" fill="white" opacity="0.8" />

        {/* Beak */}
        <Polygon points="50,50 44,57 56,57" fill="#FF8C42" />

        {/* Belly pattern */}
        <Ellipse cx="50" cy="93" rx="14" ry="12" fill="#ffb8d9" opacity="0.6" />

        {/* Feet */}
        <G>
          <Ellipse cx="39" cy="111" rx="7" ry="3" fill="#e87db0" />
          <Ellipse cx="61" cy="111" rx="7" ry="3" fill="#e87db0" />
        </G>
      </Svg>
    </Animated.View>
  );
}
