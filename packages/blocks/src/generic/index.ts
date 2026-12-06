// The Generic suite: neutral blocks that work for most sites, designed to be stacked together.
export * from './heroes/HeroSplit';
export * from './heroes/HeroFull';
export * from './content/SectionHeading';
export * from './content/RichText';
export * from './media/MediaGrid';
export { genericSuite } from './suite';
export type {
  Alignment,
  AspectRatio,
  BlockAction,
  BlockPicture,
  BlockPictureSource,
  PictureType,
  LinkComponent,
  SectionBackground,
  SectionSpace,
} from '../shared/section.props';
