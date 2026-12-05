import { z } from 'zod';
import { responsive, spaceOption } from '../../../schema/helpers';
import { CONTAINER_ELEMENTS, CONTAINER_SIZES, containerDefaults } from './Container.props';

export const containerSchema = z
  .object({
    as: z
      .enum(CONTAINER_ELEMENTS)
      .default(containerDefaults.as)
      .describe('Element to render. Use `main` for the main content of a page (once per page).'),
    size: z
      .enum(CONTAINER_SIZES)
      .default(containerDefaults.size)
      .describe('Maximum width, matching the breakpoints (`full` has no maximum).'),
    gutter: responsive(spaceOption)
      .default(containerDefaults.gutter)
      .describe('Space between the content and the left and right edges. Responsive.'),
  })
  .describe(
    'Centres content with a maximum width and side gutters. Also a size container, so children can use container queries.',
  );

export type ContainerOwnProps = z.input<typeof containerSchema>;
