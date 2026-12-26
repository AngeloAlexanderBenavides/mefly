import React from 'react';
import { ClosetStage } from './ClosetStage';
import { EquippedMap, Garment, SwipeLane } from '../types/models';

interface Props {
  equipped: EquippedMap;
  garments: Garment[];
  mood?: string;
  height?: number;
  interactive?: boolean;
  selectedZone?: SwipeLane;
  lockedSlots?: Set<string>;
  choreographyKey?: number;
  onSelectZone?: (zone: SwipeLane) => void;
  onStepLane?: (lane: SwipeLane, dir: -1 | 1) => void;
}

export function AvatarCanvas(props: Props) {
  return <ClosetStage {...props} />;
}
