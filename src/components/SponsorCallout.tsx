/**
 * Homepage section that invites organizations to sponsor our events.
 *
 * The black card (`.ground-card` in globals.css) with a short pitch and a
 * white button to the Sponsor page (SPONSOR_PAGE in src/lib/navigation.ts), which presents the sponsorship proposals. It names
 * the events but no dates, so it doesn't go out of date.
 */

import React from "react";
import Container from "@/app/_components/container";
import { SECTION_HEADING } from "@/app/_components/page-header";
import { SPONSOR_PAGE } from "@/lib/navigation";
import Button from "./Button";

/**
 * Displays the invitation to sponsor our events, with a link to the Sponsor page.
 */
const SponsorCallout: React.FC = () => {
  return (
    <section className="py-6 md:py-10">
      <Container>
        <div
          data-reveal=""
          className="ground-card flex flex-col items-start gap-8 p-8 sm:p-10 md:flex-row md:items-end md:justify-between lg:p-14"
        >
          <div className="max-w-2xl">
            <h2 className={`${SECTION_HEADING} mb-4`}>Sponsor Our Events</h2>
            <p className="text-lg leading-relaxed text-card-foreground/85">
              Put your organization in front of the next generation of bioinformatics talent in
              Belgium: support the XAI x Bio Symposium or our Beerformatics series.
            </p>
          </div>
          <Button href={SPONSOR_PAGE.url} size="lg" variant="paper" className="shrink-0">
            Become a Sponsor
          </Button>
        </div>
      </Container>
    </section>
  );
};

export default SponsorCallout;
