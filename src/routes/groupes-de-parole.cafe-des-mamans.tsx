import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { cafe, useCafeMeetings } from "@/cafeDesMamans";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Heading } from "@/components/Heading";
import { Shape } from "@/components/Shape";
import { TextAnchor } from "@/components/TextLink";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/groupes-de-parole/cafe-des-mamans")({
  head: () =>
    pageHead({
      title: `${cafe.title} - Camille Paquot`,
      description: cafe.description,
      path: cafe.path,
      ogImage: {
        title: cafe.title,
        subtitle: "Groupe de parole gratuit à Schaerbeek. Bébés bienvenus.",
      },
    }),
  component: Page,
});

function LaurenceLink() {
  const [placement, setPlacement] = useState<"above" | "below" | null>(null);

  function show(link: HTMLAnchorElement) {
    setPlacement(link.getBoundingClientRect().top > window.innerHeight / 2 ? "above" : "below");
  }

  useEffect(() => {
    if (!placement) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setPlacement(null);
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [placement]);

  return (
    <TextAnchor
      href="https://www.laurencecharloteaux.be/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative inline-block"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show(event.currentTarget);
      }}
      onPointerLeave={() => setPlacement(null)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) show(event.currentTarget);
      }}
      onBlur={() => setPlacement(null)}
    >
      Laurence Charloteaux
      {placement && (
        <span
          aria-hidden="true"
          className={`absolute left-0 z-10 w-80 max-w-[calc(100vw-2.5rem)] ${placement === "above" ? "bottom-full pb-2" : "top-full pt-2"}`}
        >
          <span className="flex items-center gap-4 rounded-3xl border border-ink/10 bg-white p-4 shadow-lg">
            <img
              src="/images/laurence-charloteaux-logo.webp"
              width={72}
              height={72}
              alt=""
              className="size-18 flex-none object-contain"
            />
            <span className="text-base leading-snug">
              Laurence Charloteaux
              <span className="block text-sm font-normal text-ink-soft">
                Infirmière pédiatrique
              </span>
              <span className="mt-2 block text-sm underline decoration-mustard decoration-2 underline-offset-4">
                Voir son site ↗
              </span>
            </span>
          </span>
        </span>
      )}
    </TextAnchor>
  );
}

function Page() {
  const meetings = useCafeMeetings();
  const finished = meetings?.length === 0;
  const next = meetings?.[0];
  return (
    <>
      <section className="px-3 md:px-6">
        <div className="rounded-4xl bg-lilac">
          <Container className="flex items-center justify-between gap-7 py-9 md:py-14">
            <div>
              <Heading level={1}>{cafe.title}</Heading>
              <p className="mt-4 max-w-xl text-lg md:mt-5 md:text-xl">
                Tu viens d’avoir un bébé ? Viens rencontrer d’autres mamans à Schaerbeek et partager
                les questions qui te trottent dans la tête.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold md:mt-6">
                <li className="rounded-lg bg-white px-3 py-1">Gratuit</li>
                <li className="rounded-lg bg-white px-3 py-1">Bébés bienvenus</li>
              </ul>
            </div>
            <svg
              aria-hidden="true"
              className="mr-7 hidden w-60 flex-none lg:block"
              viewBox="0 0 280 200"
            >
              <path className="fill-mustard-light" d="M22 152V84a72 72 0 1 1 72 72H22Z" />
              <path className="fill-sage" d="M249 185h-65a58 58 0 1 1 65-58Z" />
              <g className="fill-ink">
                <circle cx="68" cy="85" r="6" />
                <circle cx="92" cy="85" r="6" />
                <circle cx="116" cy="85" r="6" />
              </g>
              <path className="fill-white" d="M160 129q27 35 54 0z" />
            </svg>
          </Container>
        </div>
      </section>
      <Container className="grid items-start gap-8 py-8 md:py-12 lg:grid-cols-[1fr_22rem] lg:gap-12">
        <div>
          <p className="text-lg leading-relaxed">
            Avec ma collègue, nous t’accueillons environ tous les quinze jours dans les locaux de
            l’ONE. C’est un moment pour toi, pour échanger avec d’autres mamans ou simplement
            écouter.
          </p>
          <Heading level={3} as="h2" className="mt-8 mb-3">
            Qui t’accueille ?
          </Heading>
          <p className="text-lg leading-relaxed">
            <LaurenceLink />, infirmière pédiatrique, et Camille Paquot, psychologue clinicienne,
            animent ensemble ce cercle de parole.
          </p>
          {meetings && next && (
            <>
              <Heading level={3} as="h2" className="mt-8 mb-2">
                Les rencontres de {next.year}
              </Heading>
              <ul className="divide-y divide-ink/15">
                {meetings.map((meeting) => (
                  <li
                    key={meeting.start}
                    className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 md:text-lg"
                  >
                    <time dateTime={meeting.start} className="flex items-center gap-2.5">
                      <Shape
                        shape={meeting.afternoon ? "leaf" : "circle"}
                        className={`w-3 ${meeting.afternoon ? "bg-mustard" : "bg-sage"}`}
                      />
                      {meeting.day}
                    </time>
                    <span className="font-semibold tabular-nums">{meeting.time}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <aside className="w-full max-w-md max-lg:order-first lg:sticky lg:top-28">
          <div aria-live="polite">
            {next ? (
              <div className="mb-6 rounded-2xl border-2 border-ink px-5 py-4">
                <h2 className="font-medium">Prochaine rencontre</h2>
                <time
                  dateTime={next.start}
                  className="my-1 block text-2xl font-extrabold tracking-tight"
                >
                  {next.day} {next.year}
                </time>
                <p className="text-lg tabular-nums">De {next.time} à Schaerbeek</p>
              </div>
            ) : (
              finished && (
                <p className="mb-6 text-lg">Aucune nouvelle date n’est prévue pour le moment.</p>
              )
            )}
          </div>
          <Heading level={3} as="h2">
            {finished ? "Contacter l’ONE" : "Inscription par téléphone"}
          </Heading>
          {!finished && (
            <p className="mt-3 text-lg">Tu peux t’inscrire à une ou plusieurs rencontres.</p>
          )}
          <Button href={cafe.phone.href} className="mt-4 w-full">
            Appeler le {cafe.phone.display}
          </Button>
          <p className="mt-5 text-lg">
            <strong>ONE-Émeraude</strong>
            <br />
            9, avenue de l’Émeraude
            <br />
            1030 Schaerbeek
          </p>
          <p className="mt-3 text-ink-soft">Rencontres gratuites, conventionnées par PsyBru.</p>
        </aside>
      </Container>
    </>
  );
}
