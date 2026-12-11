# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers, indie and in small teams, who ship their own websites and APIs and need to know when one stops answering. They read status codes and response times without explanation.

## Product Purpose

Probey checks websites and APIs on a schedule and records the result of every check, so a developer can see when something broke, for how long, and how slow it was before it did. Success is a developer trusting Probey's record enough to stop checking their site by hand.

## Positioning

Every check, on record: each check keeps its time, state, response time and error, and Probey shows that record rather than reducing it to a green dot.

## Operating Context

- A visitor can run a quick check from the home page without an account. They can type a bare name such as `github`, and Probey adds `https://` and `.com`.
- Signed-in users add monitors, choose how often each is checked, pause, resume and delete them, and open a monitor to read its recent checks.
- Admins see platform totals and the list of users, and can delete users.

## Capabilities and Constraints

- Checks run every 10 seconds to every hour, chosen per monitor.
- A check is up when the site answers within 5 seconds with a status below 400.
- Monitor addresses must use https. Monitor names are 8 to 255 characters.
- The history view shows the latest 50 checks for a monitor.
- Sign-in is by email and password, or with Google.
- The dashboard does not refresh itself; the user presses Refresh.
- Probey has no alerts, no status pages and no pricing. Nothing may claim or imply them.
- Stack: React 18, Vite and Tailwind 3. Built files are copied to a VPS served by nginx.

## Brand Commitments

- Name: Probey. Domain: probey.io.

## Evidence on Hand

- Real product screens and behaviour in this repository.
- No customers, testimonials, usage numbers, uptime guarantees or benchmarks exist. None may be invented; sample data must be labelled as sample data.

## Product Principles

- Show the record, not a summary of it.
- Every claim on the page is something Probey does today.
- Developers are the audience: precise terms, real numbers, no hand-holding.
- A monitoring tool should feel instant and calm.

## Accessibility & Inclusion

- WCAG AA: 4.5:1 text contrast, visible focus, full keyboard use, reduced motion honoured.
- Status is never shown by colour alone.
