/**
 * The RSG-Belgium mark: the ISCB template's molecule with the Belgian flag in
 * its hub.
 *
 * It is the small drawing of public/favicon/favicon.svg (solid atoms, heavier
 * strokes, made for sizes below about 64px), so the nav and the browser tab
 * show the same mark. The ink is `currentColor`, so the mark takes the text
 * colour around it: white on the hero card, ink or white on the page. The
 * flag keeps the Belgian federal colours in both themes. The stripes are
 * plain paths cut to the hub instead of a clipPath, so the mark can appear
 * more than once on a page without duplicate ids.
 *
 * The viewBox is cropped to the drawing, so the height you give it is the
 * mark's height (the width follows at about 1.26 times the height).
 * To change the logo, change this file and public/favicon/favicon.svg together.
 */

type BrandMarkProps = {
  /** Size classes, e.g. "h-7 w-auto". */
  className?: string;
};

/**
 * Renders the mark as a decorative inline SVG: show it next to the name
 * "RSG-Belgium", which gives the link or heading its accessible name.
 *
 * @param className - Size classes
 */
export default function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg className={className} viewBox="0.9 4 30.2 23.9" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth={1.98}>
        <line x1="10.39" y1="15.7" x2="3.46" y2="15.7" />
        <line x1="21.61" y1="15.7" x2="28.54" y2="15.7" />
        <line x1="19.61" y1="20" x2="24.06" y2="25.31" />
        <g strokeLinecap="round">
          <line x1="18.37" y1="10.62" x2="20.96" y2="5.05" />
          <line x1="12.39" y1="11.4" x2="8.45" y2="6.7" />
          <line x1="13.63" y1="20.78" x2="11.04" y2="26.35" />
        </g>
      </g>
      <g fill="currentColor">
        <circle cx="3.46" cy="15.7" r="2.51" />
        <circle cx="28.54" cy="15.7" r="2.51" />
        <circle cx="24.06" cy="25.31" r="2.51" />
      </g>
      <path fill="#000000" d="M14.48 10.404A5.51 5.51 0 0 0 14.48 20.996Z" />
      <path
        fill="#FFE900"
        d="M14.46 10.41A5.51 5.51 0 0 1 17.56 10.415V20.985A5.51 5.51 0 0 1 14.46 20.99Z"
      />
      <path fill="#F60000" d="M17.54 10.41A5.51 5.51 0 0 1 17.54 20.99Z" />
      <circle cx="16" cy="15.7" r="5.61" fill="none" stroke="currentColor" strokeWidth={1.98} />
    </svg>
  );
}
