# INZIRA --- DESIGN SYSTEM

## Visual identity, design principles and reusable UI standards

**Document type:** Product design specification\
**Product:** Inzira --- Rwandan driving-theory learning platform\
**Primary experience:** Android-first learner application\
**Additional experiences:** Admin Console and School Console\
**Status:** Implementation specification; validate technical details
against the repository before changing code.

------------------------------------------------------------------------

## 1. Purpose

This document defines the shared visual language for Inzira. The goal is
to replace a generic template-like interface with a distinctive,
trustworthy, polished product that feels purpose-built for learning
Rwanda's road rules.

The design should communicate:

-   **Clarity:** learners can understand what to do next without
    thinking about the interface.
-   **Confidence:** road rules, explanations, results and payments feel
    reliable.
-   **Progress:** the product makes learning effort and improvement
    visible.
-   **Local relevance:** language, examples, road signs and learning
    context are appropriate for Rwanda.
-   **Product maturity:** the interface feels like a carefully designed
    commercial product, not a collection of generated cards.

The design system is a target specification, not permission to replace
the existing technology stack or business logic.

## 2. Product design direction

Use a combined design character:

1.  **Premium EdTech:** focused learning, clear progress, motivating
    feedback and readable educational content.
2.  **Automotive technology:** precise visual details, road-sign
    geometry, route/road-line motifs and confident information
    hierarchy.
3.  **Professional SaaS:** efficient data tables, filters, permissions
    and operational workflows in the Admin and School Consoles.

These are one brand, but not one identical layout. The learner
experience is mobile-first and encouraging. The admin experience is
desktop-first and operational. The school experience is a management
workspace with clear role-based access.

### Avoid

-   Repetitive rounded cards for every piece of information.
-   A dashboard made entirely of floating boxes.
-   Excessive gradients, glassmorphism, shadows or glowing effects.
-   Oversized decorative illustrations that push useful content below
    the fold.
-   Tiny low-contrast text, dense paragraphs and unexplained icons.
-   Random colour changes between screens.
-   Fake charts, fake activity, invented learner statistics or
    placeholder content presented as real.
-   Racing-game aesthetics, cartoon road graphics or childish
    gamification.
-   Buttons that look interactive but do nothing.

## 3. Brand identity

### Brand personality

Inzira should feel **clear, capable, modern, reassuring and distinctly
connected to road learning**.

Use a restrained visual identity. The road/automotive connection should
be subtle: lane markings, route lines, sign-inspired shapes, directional
indicators and precise status markers. Do not decorate every screen with
road imagery.

### Logo and wordmark

-   Use the existing official Inzira logo/wordmark if one exists in the
    repository or supplied assets.
-   Do not redraw, distort or invent a replacement logo without
    approval.
-   Preserve its aspect ratio and clear space.
-   If no usable logo asset exists, use a clean text wordmark
    temporarily and record the missing asset as a design dependency.
-   Never use an emoji as the primary brand logo.

### Colour system

First inspect the current brand assets and deployed product. If an
established Inzira palette exists, preserve its recognisable brand
colour and formalise it into tokens. If there is no established palette,
propose a restrained palette before implementation and document the
selected values.

The palette should contain semantic roles, not arbitrary per-component
colours:

  -----------------------------------------------------------------------
  Token                               Intended use
  ----------------------------------- -----------------------------------
  `brand.primary`                     Primary actions, active navigation
                                      and key brand moments

  `brand.primary-strong`              Pressed/hover states and
                                      high-emphasis brand elements

  `brand.primary-soft`                Subtle selected backgrounds

  `surface.canvas`                    Main application background

  `surface.primary`                   Main content surface

  `surface.secondary`                 Secondary panels and subtle
                                      grouping

  `surface.raised`                    Dialogs, menus and elevated
                                      surfaces

  `text.primary`                      Main readable text

  `text.secondary`                    Supporting text

  `text.muted`                        Metadata and low-priority labels

  `border.subtle`                     Dividers and low-emphasis outlines

  `status.success`                    Correct answers, successful
                                      payments and completed states

  `status.warning`                    Caution, pending review and
                                      time-sensitive information

  `status.error`                      Errors, failed payments and
                                      destructive warnings

  `status.info`                       Neutral guidance and informational
                                      states
  -----------------------------------------------------------------------

Rules:

-   Meet WCAG AA contrast for normal text wherever possible (4.5:1);
    large text and meaningful UI graphics should meet at least 3:1.
-   Never communicate status through colour alone. Add a label, icon or
    explanatory text.
-   Use success green only for actual success; do not use it
    decoratively.
-   Use warning and error colours sparingly and consistently.
-   Support dark mode only if the existing product supports it or the
    implementation scope explicitly includes it. Do not create an
    incomplete dark theme.

### Typography

Choose a modern, highly legible sans-serif already available in the
project or use a properly licensed font. Avoid introducing large font
downloads without performance review.

Define a type scale with tokens:

-   `display`: rare, high-impact screen title.
-   `heading-1`, `heading-2`, `heading-3`: clear page and section
    hierarchy.
-   `body-large`, `body`, `body-small`: reading and interface copy.
-   `label`: form labels and compact UI labels.
-   `caption`: timestamps and secondary metadata.
-   `numeric`: tabular numerals for scores, counts and monetary values.

Typography rules:

-   Use sentence case, not all-caps headings.
-   Keep line lengths comfortable for reading.
-   Use a clear hierarchy instead of making everything bold.
-   Use tabular numerals for scores, timers, prices and statistics where
    supported.
-   Do not use font size alone to communicate importance; combine size,
    weight, spacing and placement.

## 4. Layout, spacing and geometry

Create a consistent spacing scale, for example based on 4px increments.
Use design tokens rather than one-off margins.

Suggested scale: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.

-   Use a consistent page gutter on mobile.
-   Align screen titles, content sections and navigation to a deliberate
    grid.
-   Use whitespace to separate concepts; do not add cards just to create
    separation.
-   Keep primary actions in predictable locations.
-   Use a readable maximum content width on desktop.
-   Use a consistent radius scale. Reserve larger radii for major
    surfaces; use smaller radii for controls and tags.
-   Borders should generally define structure more than shadows do.
-   Use elevation only when it communicates layering, such as a modal,
    menu or floating action.

### Surface hierarchy

Prefer a small number of surface levels:

1.  Canvas/background.
2.  Main content surface.
3.  Secondary grouping surface.
4.  Overlay/elevated surface.

Not every section needs its own container. Use headings, spacing,
dividers and alignment first.

## 5. Navigation principles

### Learner app

-   Use a stable, easily understood primary navigation appropriate to
    the existing app architecture.
-   Keep the most-used learning destinations one tap away.
-   Use text labels with icons for primary navigation where space
    allows.
-   Show the active destination clearly.
-   Do not hide essential destinations inside an overflow menu merely to
    make the navigation look minimal.
-   Preserve browser back behaviour and Android back-button
    expectations.
-   Avoid duplicate navigation patterns on the same screen.

### Admin Console

-   Use a persistent desktop sidebar or equivalent established
    navigation pattern.
-   Group operational areas logically.
-   Show current section, breadcrumbs where useful and account/role
    context.
-   Provide compact but readable tables and filters.
-   On narrow screens, collapse navigation into an accessible drawer.

### School Console

-   Use navigation based on actual role permissions.
-   Distinguish owner, administrator, instructor and other supported
    roles only if those roles exist in the system.
-   Never expose a control just because it appears in a design. The
    backend must enforce access too.

## 6. Components and interaction states

Build a reusable component library that fits the existing framework. Do
not introduce a new UI framework without a clear technical reason.

### Buttons

Define primary, secondary, tertiary/ghost, destructive and icon-only
variants.

Every button must have: - Default, hover (where applicable), pressed,
focus-visible, disabled and loading states. - A clear action label. - A
sufficiently large touch target (aim for at least 44×44 CSS px). - A
visible focus indicator for keyboard users. - A loading state that
prevents accidental duplicate submissions.

Use one primary action per visual region where possible. Avoid multiple
competing primary buttons.

### Forms

-   Persistent labels; placeholders are not labels.
-   Helpful validation messages next to the relevant field.
-   Preserve valid user input after recoverable errors.
-   Show required/optional status clearly.
-   Use appropriate input types and autocomplete.
-   Prevent duplicate submissions.
-   Explain why sensitive information is needed.
-   Make errors understandable and actionable.

### Cards and panels

Cards are appropriate for distinct objects or tasks, not as the default
wrapper for every section. Vary composition using: - Open layouts with
headings and dividers. - Compact list rows. - Progress bars and
charts. - Editorial feature areas. - Data tables. - Inline status
chips. - Contextual side panels.

### Status indicators

Use a consistent badge/chip system for states such as active, pending,
approved, rejected, completed, expired and failed. Confirm exact states
from the application before adding them.

### Feedback

Provide clear success, error, warning and informational feedback. Use
inline feedback for local actions and toasts/snackbars for brief
confirmations. Important outcomes (payment, exam submission, account
changes) need a persistent result screen or record, not only a
disappearing toast.

### Dialogs and bottom sheets

-   Use dialogs for focused confirmation or short tasks.
-   Use bottom sheets on mobile when they improve reachability and fit
    the task.
-   Do not put long multi-step workflows in tiny dialogs.
-   Confirm destructive actions and explain consequences.

## 7. Icons, illustrations and imagery

-   Use one consistent icon family already present in the project where
    possible.
-   Icons must have labels or accessible names when their meaning is not
    obvious.
-   Avoid mixing filled, outline and 3D icon styles randomly.
-   Road-sign artwork must be accurate and sourced from verified content
    assets/data.
-   Do not invent traffic signs or alter their legal meaning.
-   Use illustrations only when they help explain a learning concept or
    add meaningful brand character.
-   Avoid generic stock photos of drivers and cars unless they serve a
    specific content purpose.
-   Optimise images, provide dimensions and avoid layout shifts.

## 8. Motion and micro-interactions

Motion should make the interface easier to understand, not slower.

Use restrained transitions for: - Navigation changes. -
Expanding/collapsing details. - Answer feedback. - Progress updates. -
Dialog and bottom-sheet presentation. - Loading and skeleton states.

Rules: - Keep most transitions brief (roughly 120--220ms as a starting
point). - Respect reduced-motion preferences. - Do not animate every
card or number on page load. - Avoid distracting parallax and continuous
decorative motion. - Never delay a critical action just to show an
animation.

## 9. Accessibility and localisation

-   Design for touch-first Android use and support keyboard access on
    web/desktop.
-   Maintain readable contrast and scalable text.
-   Ensure controls have accessible names and logical focus order.
-   Do not rely only on colour, position or icon shape.
-   Support long translations and content expansion.
-   Confirm supported languages from the current application; do not
    assume language availability.
-   Use Rwanda-appropriate examples, terminology and currency formatting
    where relevant.
-   Keep legal/educational wording faithful to verified source material.
-   Avoid hardcoding text in ways that make future localisation
    difficult.

## 10. Responsive behaviour

### Mobile learner app

-   Design for narrow Android screens first.
-   Avoid horizontal scrolling except for genuinely horizontal content.
-   Keep primary actions reachable and visible.
-   Stack content logically.
-   Keep exam question text and answers readable without zooming.
-   Ensure timers, progress and navigation do not obscure questions.
-   Account for safe areas, system bars and the on-screen keyboard.

### Tablet

-   Use additional width to improve reading and comparison, not merely
    stretch mobile components.
-   Use two-column layouts only when they improve the task.

### Desktop admin/school

-   Use the available width for tables, filters, comparison and detail
    panels.
-   Keep line lengths and table density readable.
-   Provide responsive navigation and horizontal table handling when
    needed.
-   Do not simply scale up mobile cards.

## 11. Performance and implementation constraints

-   Reuse existing project architecture, dependencies and design tokens
    where practical.
-   Avoid adding heavy libraries for small visual effects.
-   Prevent layout shifts and oversized assets.
-   Use skeletons only when a real asynchronous load is happening.
-   Provide empty, loading, error and success states for data-driven
    components.
-   Do not simulate live data with hardcoded values.
-   Keep offline functionality intact where it currently exists.
-   Do not make the learner experience dependent on network access for
    features already designed to work offline.

## 12. Design review checklist

A screen is not complete until reviewers can answer yes to these
questions:

-   Is the most important task immediately obvious?
-   Does the layout have a clear visual hierarchy?
-   Does it feel like Inzira rather than a generic dashboard template?
-   Is every displayed number or status backed by real data?
-   Are all controls visibly interactive and functional?
-   Are loading, empty, error, success and disabled states handled?
-   Is text readable on a small Android screen?
-   Are touch targets comfortable?
-   Does the screen use the shared tokens and components?
-   Does it avoid unnecessary cards and decoration?
-   Does it preserve existing behaviour and accessibility?
-   Does the layout work at narrow, medium and wide breakpoints?

**Completion rule:** visual polish must never come at the cost of
correctness, accessibility, performance, security or existing product
functionality.
