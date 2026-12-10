import '@ds/theme/base.css';
import '@ds/theme/saasy.css';
import '@ds/react/styles.css';
import { Box, Container, Header } from '@ds/react';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Theme editor',
  description: 'Create, verify and export design system themes.',
};

/** The editor itself uses the Saasy brand. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-ds-brand="saasy" data-ds-mode="light">
      <body>
        <Header
          title="Theme editor"
          homeHref="/"
          navLabel="Main"
          menuLabel="Menu"
          items={[{ label: 'Themes', href: '/' }]}
        />
        <Container as="main" size="lg">
          <Box paddingBlock="2xl">{children}</Box>
        </Container>
      </body>
    </html>
  );
}
