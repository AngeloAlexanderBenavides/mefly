import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { MagazineTemplate } from './magazineTypes';

export function MiniLayoutGlyph({ template }: { template: MagazineTemplate }) {
  if (template === 'catalog') {
    return (
      <View style={mini.canvas}>
        <View style={mini.headLine} />
        <View style={mini.grid2}>
          <View style={mini.box} />
          <View style={mini.box} />
          <View style={mini.box} />
          <View style={mini.box} />
        </View>
        <View style={mini.footLine} />
      </View>
    );
  }
  if (template === 'editorial') {
    return (
      <View style={[mini.canvas, mini.row]}>
        <View style={mini.sideCard} />
        <View style={mini.sideCol}>
          <View style={mini.sidePiece} />
          <View style={mini.sidePiece} />
          <View style={mini.sidePiece} />
        </View>
      </View>
    );
  }
  if (template === 'studio') {
    return (
      <View style={[mini.canvas, { alignItems: 'center', justifyContent: 'space-between' }]}>
        <View style={mini.headLine} />
        <View style={mini.studioFrame} />
        <View style={[mini.row, { width: '100%', gap: 2 }]}>
          <View style={mini.tinyDot} />
          <View style={mini.tinyDot} />
          <View style={mini.tinyDot} />
        </View>
      </View>
    );
  }
  if (template === 'polaroid') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#EAE3D8', padding: 4 }]}>
        <View style={mini.polaroidCard}>
          <View style={mini.polaroidInner} />
          <View style={mini.polaroidBar} />
        </View>
      </View>
    );
  }
  if (template === 'minimal') {
    return (
      <View style={[mini.canvas, { padding: 0, overflow: 'hidden' }]}>
        <View style={mini.darkHead} />
        <View style={mini.vogueMid}>
          <View style={mini.box} />
          <View style={mini.box} />
        </View>
        <View style={mini.vogueFoot} />
      </View>
    );
  }
  if (template === 'noir') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#18181A', padding: 4 }]}>
        <View style={mini.noirLine} />
        <View style={mini.grid2}>
          <View style={mini.noirBox} />
          <View style={mini.noirBox} />
          <View style={mini.noirBox} />
          <View style={mini.noirBox} />
        </View>
        <View style={mini.noirFoot} />
      </View>
    );
  }
  if (template === 'split') {
    return (
      <View style={[mini.canvas, { flexDirection: 'column', padding: 0, gap: 0, overflow: 'hidden' }]}>
        <View style={mini.splitTop} />
        <View style={mini.splitBottom} />
      </View>
    );
  }
  if (template === 'ticket') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#EAE3D8', padding: 3 }]}>
        <View style={mini.ticketCard}>
          <View style={mini.ticketTop} />
          <View style={mini.ticketDash} />
          <View style={mini.ticketBar} />
        </View>
      </View>
    );
  }
  if (template === 'atelier') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#EDE6DA', alignItems: 'center', justifyContent: 'space-between', padding: 4 }]}>
        <View style={mini.archShape} />
        <View style={mini.archDots}>
          <View style={mini.archDot} />
          <View style={[mini.archDot, { backgroundColor: '#C98A7E' }]} />
          <View style={[mini.archDot, { backgroundColor: '#18181A' }]} />
        </View>
      </View>
    );
  }
  if (template === 'scrapbook') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#F2EDE6', justifyContent: 'center', alignItems: 'center' }]}>
        <View style={mini.scrapA} />
        <View style={mini.scrapB} />
      </View>
    );
  }
  if (template === 'palette') {
    return (
      <View style={[mini.canvas, { padding: 0, gap: 0, overflow: 'hidden' }]}>
        <View style={mini.paletteTop} />
        <View style={mini.paletteStrip}>
          <View style={[mini.palSwatch, { backgroundColor: '#18181A' }]} />
          <View style={[mini.palSwatch, { backgroundColor: '#C98A7E' }]} />
          <View style={[mini.palSwatch, { backgroundColor: '#D8CCBC' }]} />
        </View>
      </View>
    );
  }
  if (template === 'strip') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#141210', padding: 4, justifyContent: 'space-between' }]}>
        <View style={mini.filmFrame} />
        <View style={mini.filmDivider} />
        <View style={mini.filmFrame} />
      </View>
    );
  }
  if (template === 'aura') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#F2D8D0', padding: 5, justifyContent: 'center' }]}>
        <View style={mini.auraInner} />
      </View>
    );
  }
  if (template === 'sport') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#121513', padding: 4, gap: 3 }]}>
        <View style={mini.sportStage} />
        <View style={mini.sportBar} />
      </View>
    );
  }
  if (template === 'gala') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#1E1816', padding: 4 }]}>
        <View style={mini.galaFrame} />
      </View>
    );
  }
  return (
    <View style={[mini.canvas, { backgroundColor: '#E5BF9F', padding: 4 }]}>
      <View style={mini.sunlitWin} />
    </View>
  );
}

const mini = StyleSheet.create({
  canvas: { flex: 1, borderRadius: 8, backgroundColor: '#F5EFE6', padding: 4, gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  headLine: { width: '68%', height: 4, borderRadius: 2, backgroundColor: '#18181A', alignSelf: 'center', opacity: 0.75 },
  grid2: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2, alignContent: 'center', justifyContent: 'center' },
  box: { width: '45%', height: '44%', borderRadius: 2, backgroundColor: '#D8CCBC' },
  footLine: { width: '86%', height: 4, borderRadius: 2, backgroundColor: '#C98A7E', alignSelf: 'center', opacity: 0.7 },
  sideCard: { width: '54%', height: '78%', borderRadius: 3, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D8CCBC', alignSelf: 'flex-end' },
  sideCol: { flex: 1, height: '86%', justifyContent: 'space-between', paddingVertical: 2 },
  sidePiece: { width: '100%', height: '28%', borderRadius: 2, backgroundColor: '#C98A7E', opacity: 0.7 },
  studioFrame: { width: '74%', height: '58%', borderRadius: 3, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#D8CCBC' },
  tinyDot: { flex: 1, height: 5, borderRadius: 2, backgroundColor: '#D8CCBC' },
  polaroidCard: { flex: 1, borderRadius: 2, backgroundColor: '#FFFFFF', padding: 3, gap: 3 },
  polaroidInner: { flex: 1, borderRadius: 1, backgroundColor: '#D8CCBC' },
  polaroidBar: { width: '72%', height: 3, borderRadius: 1.5, backgroundColor: '#C98A7E', opacity: 0.8 },
  darkHead: { height: 9, backgroundColor: '#18181A' },
  vogueMid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2, padding: 3, alignContent: 'center', justifyContent: 'center' },
  vogueFoot: { height: 8, backgroundColor: '#FAF8F5', borderTopWidth: 1, borderTopColor: '#18181A' },
  noirLine: { width: '55%', height: 3, borderRadius: 1.5, backgroundColor: '#C98A7E' },
  noirBox: { width: '45%', height: '44%', borderRadius: 2, backgroundColor: '#2E2E33' },
  noirFoot: { width: '80%', height: 3, borderRadius: 1.5, backgroundColor: '#FAF8F5', opacity: 0.7 },
  splitTop: { flex: 1.5, backgroundColor: '#FAF8F5' },
  splitBottom: { flex: 1, backgroundColor: '#B87B6F' },
  ticketCard: { flex: 1, borderRadius: 3, backgroundColor: '#FAF8F5', padding: 3, justifyContent: 'space-between' },
  ticketTop: { flex: 1, borderRadius: 2, backgroundColor: '#E2D9CC' },
  ticketDash: { height: 1, borderTopWidth: 1, borderStyle: 'dashed', borderColor: '#C98A7E', marginVertical: 3 },
  ticketBar: { height: 5, borderRadius: 1, backgroundColor: '#18181A', opacity: 0.75 },
  archShape: {
    width: '74%',
    flex: 1,
    backgroundColor: '#FAF8F5',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    borderWidth: 1,
    borderColor: '#D8CCBC',
    marginBottom: 3,
  },
  archDots: { flexDirection: 'row', gap: 3 },
  archDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#D8CCBC' },
  scrapA: {
    width: 22,
    height: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D8CCBC',
    transform: [{ rotate: '-8deg' }],
    marginBottom: -6,
    marginRight: 8,
  },
  scrapB: {
    width: 22,
    height: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C98A7E',
    transform: [{ rotate: '7deg' }],
    marginLeft: 8,
  },
  paletteTop: { flex: 1.5, backgroundColor: '#FAF8F5' },
  paletteStrip: {
    flex: 1,
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#D8CCBC',
  },
  palSwatch: { flex: 1, borderRadius: 2 },
  filmFrame: { flex: 1, backgroundColor: '#FAF8F5', borderRadius: 2, marginHorizontal: 3 },
  filmDivider: { height: 2, borderRadius: 1, backgroundColor: '#D9A06B', marginHorizontal: 4, opacity: 0.75 },
  auraInner: {
    flex: 1,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  sportStage: { flex: 1, borderRadius: 3, backgroundColor: '#F5F7F4' },
  sportBar: { height: 6, borderRadius: 2, backgroundColor: '#B8D8B2' },
  galaFrame: { flex: 1, borderRadius: 2, borderWidth: 1, borderColor: '#D4AF7A', backgroundColor: '#2B221F' },
  sunlitWin: {
    flex: 1,
    backgroundColor: '#FAF5EE',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 16,
  },
});
