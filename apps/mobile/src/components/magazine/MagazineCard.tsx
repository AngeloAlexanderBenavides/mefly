import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme/tokens';
import type { MagazineLookData, MagazineTemplate } from './magazineTypes';
import { TemplateCatalogCover } from './TemplateCatalogCover';
import { TemplateEditorialSide } from './TemplateEditorialSide';
import { TemplateMinimalCover } from './TemplateMinimalCover';
import { TemplatePolaroidGrid } from './TemplatePolaroidGrid';
import { TemplateStudioTable } from './TemplateStudioTable';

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
