import { Reveal, SceneHead } from '../components/Scroll';
import { craft } from '../data/content';

export default function Craft() {
  return (
    <section id="craft" className="relative mx-auto w-full max-w-6xl overflow-hidden scroll-mt-20 px-6 py-24 sm:px-10 lg:pr-28">
      <SceneHead
        index={4}
        kanji="技"
        title="The craft"
        lead="The boxed names are what I reach for first. The rest I have shipped with and can pick up again without warming up."
      />

      <div className="divide-y divide-hagane/12 border-y border-hagane/12">
        {craft.map((d) => (
          <Reveal key={d.id}>
            <div className="grid gap-6 py-9 lg:grid-cols-[3.5rem_minmax(0,22rem)_minmax(0,1fr)] lg:gap-10">
              <span
                className="font-mincho text-3xl leading-none text-hagane/85 lg:text-4xl"
                aria-hidden="true"
              >
                {d.kanji}
              </span>

              <div>
                <h3 className="font-mincho text-xl text-kinu">{d.title}</h3>
                <p className="mt-3 text-[0.88rem] leading-[1.8] text-kinu-mute">{d.gloss}</p>
              </div>

              <div>
                <ul className="flex flex-wrap gap-2.5">
                  {d.primary.map((s) => (
                    <li
                      key={s}
                      className="border border-hagane/45 px-3 py-1.5 font-mincho text-[0.86rem] text-hagane-pale"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8rem] text-kinu-mute">
                  {d.rest.map((s, i) => (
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
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
