import { Rail, SlashBand, Unroll } from './components/Scroll';
import Embers from './components/Embers';
import Hero from './scenes/Hero';
import Person from './scenes/Person';
import { Archive, Works } from './scenes/Works';
import Craft from './scenes/Craft';
import { Honors, Path } from './scenes/Path';
import Colophon from './scenes/Colophon';

export default function App() {
  return (
    <>
      <a
        href="#person"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-hagane focus:px-4 focus:py-2 focus:font-mincho focus:text-sumi"
      >
        Skip to the content
      </a>

      <Unroll />
      <Embers />
      <Rail />

      {/* Bottom room on phones, where the rail sits across the screen. */}
      <main className="relative z-10 pb-16 lg:pb-0">
        <Hero />
        <SlashBand seed={2} />
        <Person />
        <SlashBand flip seed={5} />
        <Works />
        <Archive />
        <SlashBand seed={7} />
        <Craft />
        <Path />
        <Honors />
        <SlashBand flip seed={11} />
        <Colophon />
      </main>
    </>
  );
}
