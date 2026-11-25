/**
 * Main site footer component.
 *
 * An inset rounded card at the foot of every page, the counterpart of the
 * home page's hero card: the full ISCB logo with a short description, the
 * "Quick Links" footer navigation and the contact channels
 * (src/lib/social.ts) with their Tabler icons, then the copyright. The
 * Discord page is linked once, as the "Discord" contact channel. Quick Links
 * lists the main sections, then the Sponsor page.
 *
 * The logo is the ISCB Regional Student Group template lockup, which RSGs
 * show on their websites: black lettering on the light card, white on the
 * dark one. An image can't follow the colour tokens, hence the two files and
 * the dark: classes.
 *
 * The section titles are <h2>s: the footer follows each page's content, so
 * they continue that page's heading outline instead of skipping levels.
 * Links are at least 44px tall.
 */

import Image from "next/image";
import Link from "next/link";
import Container from "@/app/_components/container";
import { ContactChannelLink, ContactIcon } from "@/components/ContactChannels";
import { CONTACT_CHANNELS } from "@/lib/social";
import { FOOTER_NAV_ITEMS } from "@/lib/navigation";
import styles from "./footer.module.css";

/** Display size of the logo (px); the drawing is 1009.4 × 1033.4. */
const LOGO_WIDTH = 112;
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * 1033.4) / 1009.4);

/**
 * Displays the main site footer with navigation, social links, and contact info.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.card}>
        {/* The page-width wrapper inside the card: the columns line up with the page above. */}
        <Container>
          <div className={styles.columns}>
            {/* About: the logo, the name and what the group is */}
            <div className={styles.about}>
              <Image
                src="/images/logo/rsgBe.svg"
                alt="RSG Belgium Logo"
                width={LOGO_WIDTH}
                height={LOGO_HEIGHT}
                className={`${styles.logo} dark:hidden`}
              />
              <Image
                src="/images/logo/rsgBe_light.svg"
                alt="RSG Belgium Logo"
                width={LOGO_WIDTH}
                height={LOGO_HEIGHT}
                className={`${styles.logo} hidden dark:block`}
              />
              <h2 className={styles.name}>RSG-Belgium</h2>
              <p className={styles.description}>
                Fostering a community of bioinformatics and computational biology students and young
                researchers in Belgium.
              </p>
            </div>

            {/* Navigation Links */}
            <nav aria-label="Footer" className={styles.column}>
              <h2 className={styles.label}>Quick Links</h2>
              <ul>
                {FOOTER_NAV_ITEMS.map((item) => (
                  <li key={item.title}>
                    <Link href={item.url} className={styles.link}>
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Contact channels: icon plus visible label */}
            <div className={styles.column}>
              <h2 className={styles.label}>Connect With Us</h2>
              <ul>
                {CONTACT_CHANNELS.map((channel) => (
                  <li key={channel.id}>
                    <ContactChannelLink channel={channel} className={styles.link}>
                      <ContactIcon id={channel.id} className={styles.icon} />
                      <span>{channel.label}</span>
                    </ContactChannelLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className={styles.copyright}>&copy; {currentYear} RSG-Belgium. All rights reserved.</p>
        </Container>
      </div>
    </footer>
  );
}

export default Footer;
