import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import type { GarmentSlot } from '../../types/models';

export function GarmentSlotGlyph({ slot }: { slot: GarmentSlot }) {
  if (slot === 'outer') {
    return (
      <Svg width={28} height={30} viewBox="0 0 36 38" fill="none">
        <Path d="M6 6 L30 6 L33 32 L23 32 L23 13 L13 13 L13 32 L3 32 Z" fill="#9BB0C1" />
      </Svg>
    );
  }
  if (slot === 'torso') {
    return (
      <Svg width={26} height={30} viewBox="0 0 34 38" fill="none">
        <Path
          d="M7 6 L13 6 C15 11 19 11 21 6 L27 6 L28 32 L6 32 Z"
          fill="#EFEAE2"
          stroke="#D8CCBC"
          strokeWidth={1.2}
        />
      </Svg>
    );
  }
  if (slot === 'legs') {
    return (
      <Svg width={26} height={30} viewBox="0 0 34 38" fill="none">
        <Path d="M8 4 L26 4 L29 34 L19 34 L17 17 L15 34 L5 34 Z" fill="#AFC4D6" />
      </Svg>
    );
  }
  if (slot === 'dress') {
    return (
      <Svg width={26} height={30} viewBox="0 0 34 38" fill="none">
        <Path
          d="M11 5 L15 5 C16 9 18 9 19 5 L23 5 L22 14 L29 33 L5 33 L12 14 Z"
          fill="#D8B8AE"
        />
      </Svg>
    );
  }
  if (slot === 'bag') {
    return (
      <Svg width={28} height={30} viewBox="0 0 36 38" fill="none">
        <Path
          d="M13 13 C13 6 23 6 23 13"
          stroke="#9E8B78"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Rect x={7} y={13} width={22} height={19} rx={4} fill="#C8B5A2" />
      </Svg>
    );
  }
  if (slot === 'glasses') {
    return (
      <Svg width={28} height={30} viewBox="0 0 36 38" fill="none">
        <Rect
          x={3}
          y={14}
          width={12}
          height={9}
          rx={3.5}
          fill="#EFEAE2"
          stroke="#625E5A"
          strokeWidth={1.6}
        />
        <Rect
          x={21}
          y={14}
          width={12}
          height={9}
          rx={3.5}
          fill="#EFEAE2"
          stroke="#625E5A"
          strokeWidth={1.6}
        />
        <Path d="M15 18 H21" stroke="#625E5A" strokeWidth={1.6} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={28} height={30} viewBox="0 0 36 38" fill="none">
      <Rect
        x={4}
        y={17}
        width={12}
        height={6.5}
        rx={3}
        fill="#FFFFFF"
        stroke="#B8ADA0"
        strokeWidth={1.2}
      />
      <Rect
        x={20}
        y={17}
        width={12}
        height={6.5}
        rx={3}
        fill="#FFFFFF"
        stroke="#B8ADA0"
        strokeWidth={1.2}
      />
    </Svg>
  );
}
