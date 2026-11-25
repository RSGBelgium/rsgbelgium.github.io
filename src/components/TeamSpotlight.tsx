/**
 * Team spotlight section component: the home page's "Meet the Team".
 *
 * The section heading with "View Full Team" beside it, then one card per
 * member: their photo, or their monogram on the deep blue ground (most
 * members have no photo yet), with their name and board role below.
 */

import React from "react";
import { Member } from "@/interfaces/member";
import Button from "./Button"; // Reusable button
import Container from "@/app/_components/container";
import { SECTION_HEADING } from "@/app/_components/page-header";
import MemberAvatar from "./MemberAvatar";

interface TeamSpotlightProps {
  members: Member[];
}

/**
 * Displays a section highlighting featured team members.
 *
 * @param members - Array of team member objects to spotlight
 */
const TeamSpotlight: React.FC<TeamSpotlightProps> = ({ members }) => {
  if (!members || members.length === 0) {
    return null; // Or some placeholder
  }

  return (
    <section className="pb-16 pt-12 md:pb-24 md:pt-16">
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-10">
          <h2 className={SECTION_HEADING}>Meet the Team</h2>
          <Button href="/organization" variant="secondary">
            View Full Team
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {members.map((member) => (
            <div key={member.slug} data-reveal="" className="page-card flex flex-col p-2">
              {/* Decorative: the name is the heading right below it. */}
              <MemberAvatar
                name={member.name}
                image={member.image}
                shape="plate"
                decorative
                className="aspect-square w-full"
              />
              <div className="px-2 pb-3 pt-4 md:px-3 md:pb-4">
                <h3 className="font-serif text-lg font-normal leading-snug text-balance md:text-xl">
                  {member.name}
                </h3>
                {member.title && (
                  <p className="mt-1 text-sm leading-snug text-foreground-muted md:text-[0.9375rem]">
                    {member.title}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default TeamSpotlight;
