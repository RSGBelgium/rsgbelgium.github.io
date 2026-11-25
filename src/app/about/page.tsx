/**
 * About page for RSG-Belgium.
 *
 * Provides information about the organization's mission, values, and events.
 * Includes a call-to-action for joining the community.
 *
 * Laid out in the site's cards and grounds: the welcome and the mission side
 * by side, the values on a pale blue ground, each kind of event on a card
 * with one of its real posters (from the news posts), and the invitation to
 * join on the deep blue card.
 */

import React from "react";
import Container from "@/app/_components/container";
import Button from "@/components/Button"; // Path to the new Button component
import CardPicture from "@/components/CardPicture";
import { IconBrandDiscord } from "@/components/icons";
import { Metadata } from "next";
import { PageHeader, SECTION_HEADING } from "@/app/_components/page-header";
import { pageAlternates } from "@/lib/metadata";
import type { PostPicture } from "@/lib/post-picture";

export const metadata: Metadata = {
  title: "About Us: Our Mission, Values and Events",
  description:
    "Discover RSG-Belgium: our mission to unite bioinformatics students, our core values, and the variety of events like symposia, hackathons, and Beerformatics we organize.",
  alternates: pageAlternates("/about"),
};

/**
 * One real poster for each kind of event, from the news posts that announced
 * them: the 2019 symposium at KU Leuven, the second hackathon (2019) and the
 * Beerformatics spring 2026 kickoff.
 */
const EVENT_POSTERS: Record<"symposia" | "hackathons" | "beerformatics", PostPicture> = {
  symposia: { src: "/images/poster/poster_rsg_symposium-03-05-19.webp", width: 1177, height: 1600 },
  hackathons: { src: "/images/poster/hackathon_2019.webp", width: 1131, height: 1600 },
  beerformatics: { src: "/images/poster/Beerformatics.webp", width: 1200, height: 1200 },
};

/** Classes of an event card and of its text below the poster. */
const EVENT_CARD = "page-card flex flex-col p-2";
const EVENT_TEXT = "px-4 pb-5 pt-5 text-[1.0625rem] leading-relaxed text-foreground-muted";

/**
 * Renders the About page with mission, values, events, and join CTA.
 */
const AboutPage = () => {
  return (
    <Container>
      <PageHeader
        title="About"
        description="Learn more about RSG-Belgium and our mission to support the bioinformatics community."
      />
      {/* PageHeader renders the page's only <h1>; every section below is an <h2> under it,
          all in the same, smaller section-heading style. */}
      <article className="pb-16 md:pb-24">
        {/* The welcome and the mission side by side from `lg`: the welcome set large in the
            serif, the mission in the text face, in columns sized so they end level. */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <section className="lg:col-span-5">
            <h2 className={`${SECTION_HEADING} mb-5`}>Welcome to RSG Belgium!</h2>
            <p className="font-serif text-[1.375rem] leading-snug tracking-[-0.01em] text-pretty md:text-[1.625rem]">
              RSG Belgium is the Belgian branch of the ISCB Student Council&apos;s Regional Student
              Groups. We are a vibrant community dedicated to fostering collaboration and innovation
              among bioinformatics and computational biology students across Belgium.
            </p>
          </section>

          <section className="lg:col-span-7">
            <h2 className={`${SECTION_HEADING} mb-5`}>Our Mission</h2>
            <p className="text-lg leading-relaxed text-pretty lg:text-xl lg:leading-relaxed">
              Our mission is to bring bioinformatics and computational biology students from
              different institutions together and offer them additional opportunities which can
              contribute to the development of their scientific career. We aim to stimulate
              interaction and co-operativity between students, connect them with international
              research, and provide insights into how their work can benefit industry. Ultimately,
              we hope to encourage projects that transcend traditional academic research boundaries.
            </p>
          </section>
        </div>

        {/* The values: three statements on a pale blue ground, then the sentence that sums them up. */}
        <section
          data-reveal=""
          className="mt-16 rounded-card bg-highlight p-6 sm:p-10 md:mt-24 lg:p-12"
        >
          <h2 className={`${SECTION_HEADING} mb-8 md:mb-10`}>Our Values</h2>
          <ul className="grid gap-6 md:grid-cols-3 md:gap-10">
            <li className="font-serif text-xl leading-snug tracking-[-0.01em] text-pretty md:text-[1.375rem]">
              Stimulate interaction and co-operativity between students of different research
              institutions.
            </li>
            <li className="font-serif text-xl leading-snug tracking-[-0.01em] text-pretty md:text-[1.375rem]">
              Bring students in contact with research happening at an international level to allow
              them to visualize their work in a much larger scope.
            </li>
            <li className="font-serif text-xl leading-snug tracking-[-0.01em] text-pretty md:text-[1.375rem]">
              Provide concrete examples of how their work might benefit the industry.
            </li>
          </ul>
          <p className="mt-8 max-w-3xl text-lg leading-relaxed md:mt-10">
            In this way, we aim to stimulate the startup of projects that cross the traditional
            boundaries of academic research.
          </p>
        </section>

        {/* The events: one card each, with one of its real posters. */}
        <section className="mt-16 md:mt-24">
          <h2 className={`${SECTION_HEADING} mb-4`}>Our Events</h2>
          <p className="max-w-3xl text-lg leading-relaxed">
            We organize a variety of events throughout the year to achieve our mission, including:
          </p>
          <ul className="mt-8 grid gap-4 md:mt-10 md:grid-cols-3 md:gap-5">
            <li data-reveal="" className={EVENT_CARD}>
              <CardPicture picture={EVENT_POSTERS.symposia} className="aspect-[4/3]" />
              <p className={EVENT_TEXT}>
                <strong className="font-semibold text-foreground">Symposia:</strong> Our yearly
                symposia allow young researchers to present their work, either as a talk or as a
                poster, and to connect with other researchers.
              </p>
            </li>
            <li data-reveal="" className={EVENT_CARD}>
              <CardPicture picture={EVENT_POSTERS.hackathons} className="aspect-[4/3]" />
              <p className={EVENT_TEXT}>
                <strong className="font-semibold text-foreground">Hackathons:</strong> One-day
                competitions where bioinformaticians across Belgium join to tackle exciting
                challenges in teams.
              </p>
            </li>
            <li data-reveal="" className={EVENT_CARD}>
              <CardPicture picture={EVENT_POSTERS.beerformatics} className="aspect-[4/3]" />
              <p className={EVENT_TEXT}>
                <strong className="font-semibold text-foreground">Beerformatics:</strong> Informal
                events with short talks by inspiring people in bioinformatics, designed to foster
                social networking.
              </p>
            </li>
          </ul>
        </section>

        {/* The invitation: the deep blue card. */}
        <section data-reveal="" className="ground-card mt-16 p-8 sm:p-10 md:mt-24 lg:p-14">
          <h2 className={`${SECTION_HEADING} mb-4`}>Interested in Joining Us?</h2>
          <p className="mb-8 max-w-2xl text-lg leading-relaxed text-card-foreground/85">
            Connect with our community and stay updated on our activities!
          </p>
          <Button href="/discord" size="lg" variant="paper">
            <IconBrandDiscord className="h-5 w-5" />
            Join us on Discord
          </Button>
        </section>
      </article>
    </Container>
  );
};

export default AboutPage;
