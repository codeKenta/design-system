import { render, screen } from '@testing-library/react';
import { sprinkles } from '../../styles/sprinkles.css';
import { Box } from './Box';
import { Container } from './Container';
import { Grid } from './Grid';
import { Inline } from './Inline';
import { Stack } from './Stack';

const classesOf = (testId: string) => screen.getByTestId(testId).className.split(' ');

describe('Box', () => {
  it('renders the chosen element with token classes and passes native attributes through', () => {
    render(
      <Box
        as="section"
        data-testid="box"
        aria-labelledby="t"
        padding="lg"
        background="surfaceInverse"
        radius="container"
      >
        content
      </Box>,
    );
    const box = screen.getByTestId('box');
    expect(box.tagName).toBe('SECTION');
    expect(box.getAttribute('aria-labelledby')).toBe('t');
    expect(classesOf('box')).toEqual(
      expect.arrayContaining(
        sprinkles({ padding: 'lg', background: 'surfaceInverse', borderRadius: 'container' }).split(
          ' ',
        ),
      ),
    );
  });

  it('adds no utility classes for its defaults', () => {
    render(<Box data-testid="box">content</Box>);
    expect(screen.getByTestId('box').className).toBe('');
  });
});

describe('Stack, Inline, Grid', () => {
  it('applies responsive gaps per breakpoint', () => {
    render(
      <Stack data-testid="stack" gap={{ base: 'sm', md: 'xl' }}>
        <span>a</span>
      </Stack>,
    );
    expect(classesOf('stack')).toEqual(
      expect.arrayContaining(sprinkles({ gap: { base: 'sm', md: 'xl' } }).split(' ')),
    );
  });

  it('renders lists when asked', () => {
    render(
      <Inline as="ul" data-testid="inline">
        <li>a</li>
      </Inline>,
    );
    expect(screen.getByTestId('inline').tagName).toBe('UL');
    expect(screen.getByRole('list')).toBeDefined();
  });

  it('maps responsive column counts to grid templates', () => {
    render(
      <Grid data-testid="grid" columns={{ base: 1, lg: 4 }}>
        <span>a</span>
      </Grid>,
    );
    expect(classesOf('grid')).toEqual(
      expect.arrayContaining(sprinkles({ gridTemplateColumns: { base: '1', lg: '4' } }).split(' ')),
    );
  });
});

describe('Container', () => {
  it('renders main with responsive gutters', () => {
    render(<Container as="main">content</Container>);
    const main = screen.getByRole('main');
    expect(main.className.split(' ')).toEqual(
      expect.arrayContaining(sprinkles({ paddingInline: { base: 'md', md: 'lg' } }).split(' ')),
    );
  });
});
