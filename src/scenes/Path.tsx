import { Reveal, SceneHead, Spatter } from '../components/Scroll';
import { honors, path, teaching } from '../data/content';

export function Path() {
  return (
    <section id="path" className="relative mx-auto w-full max-w-6xl overflow-hidden scroll-mt-20 px-6 py-24 sm:px-10 lg:pr-28">
      <SceneHead
        index={5}
        kanji="道"
        title="The path"
        lead="Ahmedabad to Paderborn, in the order it happened."
      />

      {/* One gold line down the page; each station hangs off it. */}
      <ol className="relative ml-3 pl-8 sm:ml-5 sm:pl-12">
        {/* The line of the journey, cooling from steel into blood. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-hagane-pale via-hagane-deep to-chi"
        />
        {path.map((stop) => (
          <li key={stop.id} className="relative pb-14 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute -left-[2.07rem] top-2 h-2 w-2 rotate-45 bg-hagane sm:-left-[3.07rem]"
            />
            <Reveal>
              <p className="font-mincho text-sm text-hagane-pale">
                {stop.era}
                <span className="ml-3 text-kinu-mute">{stop.kind}</span>
              </p>
              <h3 className="mt-2 font-mincho text-xl text-kinu sm:text-2xl">{stop.title}</h3>
              <p className="mt-1.5 text-[0.9rem] text-kinu-dim">{stop.place}</p>

              <p className="mt-4 inline-block border border-chi/55 px-3 py-1 font-mincho text-[0.82rem] text-chi-pale">
                {stop.seal}
              </p>

              <ul className="mt-5 space-y-2.5">
                {stop.lines.map((l) => (
                  <li key={l} className="flex gap-3 text-[0.9rem] leading-[1.8] text-kinu-mute">
                    <span className="mt-px shrink-0 text-hagane/60" aria-hidden="true">
                      ・
                    </span>
                    <span className="max-w-[62ch]">{l}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Honors() {
  const major = honors.filter((h) => h.major);
  const rest = honors.filter((h) => !h.major);

  return (
    <section id="honors" className="relative mx-auto w-full max-w-6xl overflow-hidden scroll-mt-20 px-6 py-24 sm:px-10 lg:pr-28">
      <SceneHead index={6} kanji="誉" title="Honours" />

      <div className="relative grid gap-px bg-hagane/15 sm:grid-cols-3">
        <Spatter seed={9} className="pointer-events-none absolute -left-10 -top-12 h-32 w-72 opacity-35" />
        {major.map((h) => (
          <Reveal key={h.title} className="bg-sumi-deep">
            <div className="lacquer h-full border-0 p-7">
              <p className="font-mincho text-2xl leading-tight text-hagane">{h.standing}</p>
              <h3 className="mt-4 font-mincho text-lg text-kinu">{h.title}</h3>
              <p className="mt-1.5 text-[0.82rem] text-kinu-dim">{h.where}</p>
              <p className="mt-4 text-[0.86rem] leading-[1.8] text-kinu-mute">{h.note}</p>
              <p className="mt-6 font-mincho text-sm text-hagane-deep">{h.year}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-12 space-y-6">
        {rest.map((h) => (
          <div
            key={h.title}
            className="flex flex-col gap-1.5 border-b border-hagane/10 pb-6 sm:flex-row sm:items-baseline sm:gap-8"
          >
            <p className="shrink-0 font-mincho text-sm text-hagane-deep sm:w-14">{h.year}</p>
            <div className="min-w-0 flex-1">
              <h3 className="font-mincho text-base text-kinu">{h.title}</h3>
              <p className="mt-1 text-[0.85rem] leading-relaxed text-kinu-mute">
                {h.where} — {h.note}
              </p>
            </div>
            <p className="shrink-0 font-mincho text-sm text-hagane-pale">{h.standing}</p>
          </div>
        ))}
      </Reveal>

      {/* Teaching sits here because the courses are part of the record. */}
      <div className="mt-20">
        <div className="mb-7 flex items-center gap-4">
          <span className="font-mincho text-2xl text-hagane/80" aria-hidden="true">
            教
          </span>
          <h3 className="font-mincho text-lg text-kinu sm:text-xl">Courses and channels</h3>
          <span className="brushrule min-w-8 flex-1" aria-hidden="true" />
        </div>

        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
          {teaching.map((c) => (
            <Reveal key={c.handle}>
              <div className="border-t border-hagane/25 pt-5">
                <p className="font-mincho text-base text-hagane-pale">{c.handle}</p>
                <h4 className="mt-2 font-mincho text-lg text-kinu">{c.title}</h4>
                <p className="mt-1.5 text-[0.78rem] text-kinu-mute">{c.scale}</p>
                <p className="mt-3 text-[0.86rem] leading-[1.8] text-kinu-dim">{c.note}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
