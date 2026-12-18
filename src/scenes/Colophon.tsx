import { Reveal, Spatter } from '../components/Scroll';
import { person } from '../data/content';

const LINKS = [
  { label: 'GitHub', value: 'krish-0510', href: person.github },
  { label: 'GitHub, second', value: 'coder-phoder', href: person.githubAlt },
  { label: 'LinkedIn', value: 'krish2004parikh', href: person.linkedin },
  { label: 'CV, English', value: 'Download PDF', href: person.cvEnglish },
  { label: 'Lebenslauf, Deutsch', value: 'PDF herunterladen', href: person.cvGerman },
];

export default function Colophon() {
  return (
    <section id="colophon" className="scroll-mt-20 px-6 pb-28 pt-24 sm:px-10 lg:pr-28">
      <div className="mx-auto w-full max-w-6xl">
        {/* The scroll ends on paper: the okuzuke page of an Edo book. */}
        <Reveal>
          <div className="washi relative overflow-hidden px-7 py-12 sm:px-14 sm:py-16">
            <Spatter seed={4} className="pointer-events-none absolute -right-6 -top-8 h-40 w-64 rotate-[196deg] opacity-45" />
            <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mincho text-base text-chi-deep" aria-hidden="true">
                  跋
                </p>
                <h2 className="mt-2 font-mincho text-3xl font-bold text-sumi sm:text-5xl">
                  Say hello
                </h2>
                <p className="mt-5 max-w-measure text-[0.95rem] leading-[1.85] text-sumi-veil">
                  I am looking for a Werkstudent or developer role in Germany, and I answer email the
                  same day. Tell me what you are building and I will tell you honestly whether I am
                  the right person for it.
                </p>
              </div>

              <a
                href={`mailto:${person.email}`}
                className="hanko group h-28 w-28 shrink-0 rotate-[-4deg] text-4xl hover:rotate-0 hover:brightness-110 active:scale-95 sm:h-32 sm:w-32 sm:text-5xl"
                aria-label={`Email ${person.email}`}
              >
                <span aria-hidden="true" className="leading-none">
                  巧
                </span>
              </a>
            </div>

            <a
              href={`mailto:${person.email}`}
              className="mt-12 inline-block break-all font-mincho text-xl text-sumi underline decoration-chi decoration-2 underline-offset-[6px] transition-colors duration-300 hover:text-chi-deep sm:text-3xl"
            >
              {person.email}
            </a>

            <a
              href={person.phoneHref}
              className="mt-4 block font-mincho text-base text-sumi-veil transition-colors duration-300 hover:text-chi-deep"
            >
              {person.phone}
            </a>

            {/* Facts in rows, the way a colophon lists them. */}
            <dl className="mt-14 grid gap-x-12 gap-y-6 border-t border-sumi/15 pt-10 sm:grid-cols-2">
              {LINKS.map((l) => (
                <div key={l.label} className="flex items-baseline justify-between gap-6 border-b border-sumi/10 pb-3">
                  <dt className="font-kaku text-[0.78rem] text-sumi-veil">{l.label}</dt>
                  <dd className="min-w-0 text-right">
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inkline font-mincho text-[0.95rem] text-sumi hover:text-chi-deep"
                      style={{ backgroundImage: 'linear-gradient(#a8201f,#a8201f)' }}
                    >
                      {l.value}
                    </a>
                  </dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-6 border-b border-sumi/10 pb-3">
                <dt className="font-kaku text-[0.78rem] text-sumi-veil">Based in</dt>
                <dd className="font-mincho text-[0.95rem] text-sumi">{person.to.label}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 border-b border-sumi/10 pb-3">
                <dt className="font-kaku text-[0.78rem] text-sumi-veil">Working hours</dt>
                <dd className="font-mincho text-[0.95rem] text-sumi">20 h/week, full-time in breaks</dd>
              </div>
            </dl>
          </div>
        </Reveal>

        <footer className="mt-10 flex flex-col gap-3 text-[0.75rem] text-kinu-mute sm:flex-row sm:items-center sm:justify-between">
          <p>Drawn and built by Krish Parikh, Paderborn, 二〇二六.</p>
          <p>Typeset in Shippori Mincho B1 and Zen Kaku Gothic New.</p>
        </footer>
      </div>
    </section>
  );
}
