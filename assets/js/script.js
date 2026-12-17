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


/* Halftone name: dots move away from the mouse, then drift back.
   - Only runs with a mouse or trackpad (not touch), and not for people
     who have asked their device for reduced motion.
   - Each dot remembers where it started (baseX, baseY). Near the pointer
     it is pushed outwards; everywhere else it eases back home. */

const halftone = document.querySelector(".halftone-name");
const allowMotion =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (halftone && allowMotion) {
  const RADIUS = 60;   /* how far from the pointer dots react (in SVG units) */
  const PUSH = 12;     /* how far the closest dots move */
  const EASE = 0.14;   /* how quickly dots move (0 to 1) */

  const dots = Array.from(halftone.querySelectorAll("circle")).map((el) => ({
    el,
    baseX: Number(el.getAttribute("cx")),
    baseY: Number(el.getAttribute("cy")),
    dx: 0,
    dy: 0,
  }));

  let pointer = null;
  let running = false;

  function toSvgPoint(event) {
    const point = new DOMPoint(event.clientX, event.clientY);
    return point.matrixTransform(halftone.getScreenCTM().inverse());
  }

  function frame() {
    let moving = false;

    dots.forEach((dot) => {
      let targetX = 0;
      let targetY = 0;

      if (pointer) {
        const x = dot.baseX - pointer.x;
        const y = dot.baseY - pointer.y;
        const distance = Math.hypot(x, y);

        if (distance < RADIUS && distance > 0.01) {
          const strength = (1 - distance / RADIUS) ** 2 * PUSH;
          targetX = (x / distance) * strength;
          targetY = (y / distance) * strength;
        }
      }

      dot.dx += (targetX - dot.dx) * EASE;
      dot.dy += (targetY - dot.dy) * EASE;

      if (Math.abs(dot.dx) > 0.05 || Math.abs(dot.dy) > 0.05 || targetX || targetY) {
        moving = true;
      }

      dot.el.setAttribute("cx", (dot.baseX + dot.dx).toFixed(1));
      dot.el.setAttribute("cy", (dot.baseY + dot.dy).toFixed(1));
    });

    /* Keep animating until every dot has settled back home */
    if (moving) {
      requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }

  function start() {
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  halftone.addEventListener("pointermove", (event) => {
    pointer = toSvgPoint(event);
    start();
  });

  halftone.addEventListener("pointerleave", () => {
    pointer = null;
    start();
  });
}


/* Hero line: rotate the last word every 2.5 seconds.
   The box around the words is resized to fit each one, so the
   sentence doesn't jump. Reduced-motion users just see the first word. */

const rotator = document.querySelector(".rotator");

if (rotator) {
  const words = Array.from(rotator.querySelectorAll(".rot-word"));
  let current = 0;

  function fitTo(word) {
    rotator.style.width = word.offsetWidth + "px";
  }

  /* Wait for the fonts so the widths are measured correctly */
  document.fonts.ready.then(() => {
    fitTo(words[current]);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || words.length < 2) return;

    setInterval(() => {
      const leaving = words[current];
      current = (current + 1) % words.length;
      const next = words[current];

      leaving.classList.remove("is-active");
      leaving.classList.add("is-leaving");
      next.classList.add("is-active");
      fitTo(next);

      /* After it has slid out, reset the old word below, ready for next time */
      setTimeout(() => leaving.classList.remove("is-leaving"), 700);
    }, 2500);
  });
}
