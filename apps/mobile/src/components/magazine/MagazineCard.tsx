import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme/tokens';
import type { MagazineLookData, MagazineTemplate } from './magazineTypes';
import { TemplateActiveRun } from './TemplateActiveRun';
import { TemplateAtelierArch } from './TemplateAtelierArch';
import { TemplateAuraGlow } from './TemplateAuraGlow';
import { TemplateCatalogCover } from './TemplateCatalogCover';
import { TemplateColorPalette } from './TemplateColorPalette';
import { TemplateEditorialSide } from './TemplateEditorialSide';
import { TemplateFilmStrip } from './TemplateFilmStrip';
import { TemplateGalaVelvet } from './TemplateGalaVelvet';
import { TemplateMinimalCover } from './TemplateMinimalCover';
import { TemplateNoirEdition } from './TemplateNoirEdition';
import { TemplatePolaroidGrid } from './TemplatePolaroidGrid';
import { TemplateRunwayPass } from './TemplateRunwayPass';
import { TemplateScrapbook } from './TemplateScrapbook';
import { TemplateSplitEditorial } from './TemplateSplitEditorial';
import { TemplateStudioTable } from './TemplateStudioTable';
import { TemplateSunlitWarm } from './TemplateSunlitWarm';

interface MagazineCardProps {
  template: MagazineTemplate;
  look: MagazineLookData;
  photoUri?: string | null;
  maxWidth?: number;
}

export function MagazineCard({
  template,
  look,
  photoUri,
  maxWidth = 320,
}: MagazineCardProps) {
  return (
    <View style={[styles.frame, { maxWidth }]}>
      {template === 'catalog' && <TemplateCatalogCover look={look} photoUri={photoUri} />}
      {template === 'editorial' && <TemplateEditorialSide look={look} photoUri={photoUri} />}
      {template === 'studio' && <TemplateStudioTable look={look} photoUri={photoUri} />}
      {template === 'polaroid' && <TemplatePolaroidGrid look={look} photoUri={photoUri} />}
      {template === 'minimal' && <TemplateMinimalCover look={look} photoUri={photoUri} />}
      {template === 'noir' && <TemplateNoirEdition look={look} photoUri={photoUri} />}
      {template === 'split' && <TemplateSplitEditorial look={look} photoUri={photoUri} />}
      {template === 'ticket' && <TemplateRunwayPass look={look} photoUri={photoUri} />}
      {template === 'atelier' && <TemplateAtelierArch look={look} photoUri={photoUri} />}
      {template === 'scrapbook' && <TemplateScrapbook look={look} photoUri={photoUri} />}
      {template === 'palette' && <TemplateColorPalette look={look} photoUri={photoUri} />}
      {template === 'strip' && <TemplateFilmStrip look={look} photoUri={photoUri} />}
      {template === 'aura' && <TemplateAuraGlow look={look} photoUri={photoUri} />}
      {template === 'sport' && <TemplateActiveRun look={look} photoUri={photoUri} />}
      {template === 'gala' && <TemplateGalaVelvet look={look} photoUri={photoUri} />}
      {template === 'sunlit' && <TemplateSunlitWarm look={look} photoUri={photoUri} />}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 310 / 470,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: '#EFE9E0',
    alignSelf: 'center',
    shadowColor: '#18181A',
    shadowOpacity: 0.14,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
});
