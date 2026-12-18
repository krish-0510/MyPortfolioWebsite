import { Reveal, SceneHead } from '../components/Scroll';
import { counts, person, tongues } from '../data/content';

export default function Person() {
  return (
    <section id="person" className="relative mx-auto w-full max-w-6xl overflow-hidden scroll-mt-20 px-6 py-24 sm:px-10 lg:pr-28">
      <SceneHead index={1} kanji="人" title="The person" />

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="order-2 lg:order-1">
          <p className="max-w-measure font-mincho text-xl leading-[1.75] text-kinu sm:text-2xl">
            {person.opening}
          </p>
          <p className="mt-7 max-w-measure text-[0.98rem] leading-[1.9] text-kinu-dim">
            {person.second}
          </p>

          <div className="mt-10 border-l-2 border-chi pl-5">
            <p className="font-mincho text-base text-kinu">{person.availability}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-kinu-mute">{person.permit}</p>
          </div>
        </div>

        {/* Portrait mounted like a plate: paper border, seal in the corner. */}
        <Reveal className="order-1 lg:order-2">
          <figure className="washi relative mx-auto w-full max-w-xs p-2.5">
            <div className="relative isolate overflow-hidden bg-sumi">
              <img
                src={person.portrait}
                alt="Krish Parikh"
                loading="lazy"
                width={640}
                height={800}
                className="aspect-[4/5] w-full object-cover grayscale contrast-[1.22] brightness-[0.9]"
              />
              {/* Cold key light, the way the series grades a face. */}
              <span className="pointer-events-none absolute inset-0 bg-ai mix-blend-color" />
              <span className="pointer-events-none absolute inset-0 bg-hagane/15 mix-blend-overlay" />
            </div>
            <figcaption className="mt-2.5 flex items-center justify-between px-0.5 font-mincho text-[0.7rem] text-sumi-veil">
              <span>{person.kana}</span>
              <span>二〇二六</span>
            </figcaption>
            <span
              className="hanko absolute -right-3 -top-3 h-12 w-12 rotate-[-6deg] text-lg"
              aria-hidden="true"
            >
              巧
            </span>
          </figure>
        </Reveal>
      </div>

      {/* The record in figures. */}
      <Reveal className="mt-20 grid grid-cols-2 gap-y-10 border-t border-hagane/15 pt-10 sm:grid-cols-4">
        {counts.map((c) => (
          <div key={c.caption} className="px-1 sm:border-l sm:border-hagane/15 sm:px-6 sm:first:border-l-0">
            <p className="font-mincho text-4xl font-bold leading-none text-hagane sm:text-5xl">
              {c.figure}
              <span className="text-xl text-hagane-deep sm:text-2xl">{c.unit}</span>
            </p>
            <p className="mt-3 text-[0.82rem] leading-snug text-kinu-mute">{c.caption}</p>
          </div>
        ))}
      </Reveal>

      {/* Tongues, set vertically the way a label on a box would be. */}
      <Reveal className="mt-16 flex flex-wrap gap-4">
        {tongues.map((t) => (
          <div key={t.name} className="lacquer flex items-stretch gap-3 px-3 py-3">
            <span className="tate font-mincho text-sm leading-none text-hagane/85" aria-hidden="true">
              {t.kanji}
            </span>
            <div className="self-center">
              <p className="font-mincho text-base text-kinu">{t.name}</p>
              <p className="mt-0.5 text-xs text-kinu-mute">{t.note}</p>
            </div>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
