import { Breadcrumb, Button, Card, Heading, Inline, Stack, Text } from '@ds/react';
import { notFound } from 'next/navigation';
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
    <Stack gap="xl" as="article">
      <Stack gap="xs">
        <Breadcrumb
          label="Breadcrumb"
          items={[{ label: 'Themes', href: '/' }, { label: theme.name }]}
        />
        <Heading as="h1">{theme.name}</Heading>
        <Text variant="bodySm">
          Version {theme.version}, changed {dateFormat.format(new Date(theme.updatedAt))}
        </Text>
      </Stack>
      <Inline gap="sm" wrap>
        <Button asChild>
          <a href={`${cssHref}?download=1`} download={`${theme.name}.css`}>
            Download CSS
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={cssHref}>View CSS</a>
        </Button>
      </Inline>
      <Card title="Brand settings" headingAs="h2">
        <Stack gap="sm">
          <Text variant="bodySm">
            What the theme is made from. The editor controls arrive in the next part; until then,
            change it through the API (PATCH /api/themes/{theme.id}).
          </Text>
          <pre>
            <code>{JSON.stringify(theme.brand, null, 2)}</code>
          </pre>
        </Stack>
      </Card>
      <VersionHistory themeId={theme.id} currentVersion={theme.version} versions={versions} />
    </Stack>
  );
}
