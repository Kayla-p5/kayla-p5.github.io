/* Highlights the pill nav link for the section on screen.
   It watches the Work, About and Contact sections, and when one
   fills the middle of the screen, marks its link with aria-current
   (style.css gives that link the light pill background). */

const navLinks = document.querySelectorAll(".pill-nav a");

const sections = Array.from(navLinks)
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === "#" + entry.target.id;
        link.toggleAttribute("aria-current", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "true");
      });
    });
  },
  /* Only counts a section when it crosses the middle of the screen */
  { rootMargin: "-45% 0px -45% 0px" }
);

sections.forEach((section) => sectionObserver.observe(section));
