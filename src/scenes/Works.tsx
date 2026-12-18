import { Reveal, SceneHead } from '../components/Scroll';
import { archive, works, type Work } from '../data/content';

/* A panel cut like a woodblock insert: a blood block carrying the
   numeral and the character, a keyline in steel, flat ink behind. */
function Panel({ work, flip }: { work: Work; flip: boolean }) {
  return (
    <Reveal>
      <article
        className={`lacquer flex flex-col ring-1 ring-inset ring-hagane/10 ${
          flip ? 'lg:flex-row-reverse' : 'lg:flex-row'
        }`}
      >
        {/* The block: carved numeral above, character printed below. */}
        <div
          className={`relative flex shrink-0 items-center gap-5 overflow-hidden border-b border-hagane/12 bg-chi-deep/30 px-5 py-5
                      lg:w-28 lg:flex-col lg:justify-start lg:gap-6 lg:border-b-0 lg:py-10
                      ${flip ? 'lg:border-l lg:border-hagane/12' : 'lg:border-r lg:border-hagane/12'}`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(101deg,rgba(201,50,41,0.12)_0_1px,transparent_1px_5px)]"
          />
          <span className="hanko relative h-9 w-9 text-base" aria-hidden="true">
            {work.numeral}
          </span>
          <span className="relative h-px w-10 bg-chi/60 lg:h-14 lg:w-px" aria-hidden="true" />
          <span
            aria-hidden="true"
            className="relative bg-gradient-to-b from-kinu to-hagane-deep bg-clip-text font-mincho text-4xl font-extrabold leading-none text-transparent lg:text-6xl"
          >
            {work.kanji}
          </span>
        </div>

        <div className="min-w-0 flex-1 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h3 className="keylight font-mincho text-3xl font-extrabold leading-none text-kinu sm:text-4xl">
              {work.name}
            </h3>
            <span className="flex items-center gap-2 font-kaku text-[0.72rem] text-chi-pale">
              <span className="h-1.5 w-1.5 bg-chi-bright" aria-hidden="true" />
              {work.standing}
            </span>
          </div>

          <p className="mt-3 font-mincho text-lg text-hagane-pale">{work.line}</p>
          <p className="mt-1.5 text-[0.78rem] text-kinu-mute">
            {work.period} · {work.role}
          </p>

          <p className="mt-7 max-w-measure text-[0.95rem] leading-[1.85] text-kinu-dim">{work.body}</p>

          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-l-2 border-chi pl-5">
            {work.facts.map((f) => (
              <div key={f.k}>
                <dt className="text-[0.72rem] text-kinu-mute">{f.k}</dt>
                <dd className="mt-0.5 font-mincho text-base text-kinu">{f.v}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-8 space-y-3 border-t border-hagane/12 pt-7">
            {work.notes.map((n) => (
              <li key={n} className="flex gap-3 text-[0.9rem] leading-[1.75] text-kinu-dim">
                <span className="mt-[0.55em] h-px w-3 shrink-0 bg-chi" aria-hidden="true" />
                <span className="max-w-[58ch]">{n}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.78rem] text-kinu-mute">
            {work.stack.map((t, i) => (
              <span key={t} className="flex items-center gap-4">
                {i > 0 && <span className="h-3 w-px bg-hagane/25" aria-hidden="true" />}
                {t}
              </span>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-6">
            {work.liveUrl && (
              <a
                href={work.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 border border-hagane/30 px-5 py-2.5 font-mincho text-base text-kinu transition-colors duration-300 hover:border-chi-bright hover:bg-chi hover:text-kinu"
              >
                {work.liveLabel}
              </a>
            )}
            <a
              href={work.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inkline font-kaku text-sm text-kinu-mute transition-colors duration-300 hover:text-kinu"
            >
              Source
            </a>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Works() {
  return (
    <section id="works" className="relative mx-auto w-full max-w-6xl overflow-hidden scroll-mt-20 px-6 py-24 sm:px-10 lg:pr-28">
      <SceneHead
        index={2}
        kanji="作"
        title="The works"
        lead="Four things carried all the way to people using them. Each panel gives the problem it was built against, then how it was put together."
      />
      <div className="space-y-10">
        {works.map((w, i) => (
          <Panel key={w.id} work={w} flip={i % 2 === 1} />
        ))}
      </div>
    </section>
  );
}

export function Archive() {
  return (
    <section id="archive" className="relative mx-auto w-full max-w-6xl overflow-hidden scroll-mt-20 px-6 py-24 sm:px-10 lg:pr-28">
      <SceneHead
        index={3}
        kanji="蔵"
        title="The archive"
        lead="Smaller builds, kept on the shelf: pocket apps for daily use, a hackathon finalist, and the full-stack work that came before."
      />

      <div className="space-y-16">
        {archive.map((group) => (
          <div key={group.group}>
            <div className="mb-7 flex items-center gap-4">
              <span className="font-mincho text-2xl text-hagane/80" aria-hidden="true">
                {group.kanji}
              </span>
              <h3 className="font-mincho text-lg text-kinu sm:text-xl">{group.group}</h3>
              <span className="brushrule min-w-8 flex-1" aria-hidden="true" />
            </div>

            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {group.items.map((item) => (
                <Reveal key={item.name}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group block border-l-2 border-hagane/35 pl-5 transition-colors duration-300 hover:border-chi-bright"
                  >
                    <h4 className="font-mincho text-lg text-kinu transition-colors duration-300 group-hover:text-hagane-pale">
                      {item.name}
                    </h4>
                    <p className="mt-2 max-w-[48ch] text-[0.88rem] leading-[1.8] text-kinu-dim">
                      {item.note}
                    </p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-2.5 text-[0.72rem] text-kinu-mute">
                      {item.stack.map((s, i) => (
                        <span key={s}>
                          {i > 0 && (
                            <span className="mr-2.5 text-hagane/45" aria-hidden="true">
                              ・
                            </span>
                          )}
                          {s}
                        </span>
                      ))}
                    </p>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
