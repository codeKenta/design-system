import { Breadcrumb, Button, Container, Heading, Inline, Stack, Text } from '@ds/react';
import { notFound } from 'next/navigation';
import { ThemeEditor } from '../../../editor/ThemeEditor';
import { getStore } from '../../../server/db';
import { StoreError } from '../../../server/store';
import { VersionHistory } from '../../_components/VersionHistory';

export const dynamic = 'force-dynamic';

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

export default async function ThemePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStore();
  let theme;
  try {
    theme = store.get(id);
  } catch (error) {
    if (error instanceof StoreError && error.code === 'not_found') notFound();
    throw error;
  }
  const versions = store.versions(id);
  const cssHref = `/api/themes/${encodeURIComponent(id)}/css`;

  return (
    <Container size="full">
      <Stack gap="xl" as="article">
        <Inline gap="lg" align="end" justify="between" wrap>
          <Stack gap="xs">
            <Breadcrumb
              label="Breadcrumb"
              items={[{ label: 'Themes', href: '/' }, { label: theme.name }]}
            />
            <Heading as="h1">{theme.name}</Heading>
            <Text variant="bodySm">
              Version {theme.version}, changed {dateFormat.format(new Date(theme.updatedAt))}.
              Downloads give the saved version. “With fonts” adds @font-face rules that load the
              fonts from the jsDelivr CDN; without, the file says which Fontsource packages to
              install.
            </Text>
          </Stack>
          <Inline gap="sm" wrap>
            <Button asChild>
              <a href={`${cssHref}?download=1`} download={`${theme.name}.css`}>
                Download CSS
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={`${cssHref}?download=1&fonts=cdn`} download={`${theme.name}.css`}>
                Download CSS with fonts
              </a>
            </Button>
            <Button asChild variant="ghost">
              <a href={cssHref}>View CSS</a>
            </Button>
          </Inline>
        </Inline>
        <ThemeEditor themeId={theme.id} version={theme.version} brand={theme.brand} />
        <VersionHistory themeId={theme.id} currentVersion={theme.version} versions={versions} />
      </Stack>
    </Container>
  );
}
