import { Container, Heading, Stack, Text } from '@ds/react';
import { BRANDS } from '@ds/tokens';
import { getStore } from '../server/db';
import { NewThemeForm } from './_components/NewThemeForm';
import { ThemeTable } from './_components/ThemeTable';

export const dynamic = 'force-dynamic';

export default function ThemesPage() {
  const themes = getStore().list();
  return (
    <Container size="lg">
      <Stack gap="xl" as="section">
        <Stack gap="xs">
          <Heading as="h1">Themes</Heading>
          <Text>
            Each theme is a brand: seed colours, fonts and design choices, plus single tokens set by
            hand. Every change is checked for contrast and kept as a version.
          </Text>
        </Stack>
        <ThemeTable themes={themes} />
        <NewThemeForm presets={[...BRANDS]} />
      </Stack>
    </Container>
  );
}
