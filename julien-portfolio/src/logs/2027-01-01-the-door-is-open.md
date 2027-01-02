---
title: The Door Is Open
stardate: 2027.001
date: 2027-01-01
summary: New year, first product with a price tag. ResumeWorthy is live on AWS with real payments, and most of the work was fixing things I didn't expect to break.
---

Captain's log, stardate 2027.001.

New year. I spent it shipping. ResumeWorthy is live: a job-search app that tailors your resume and cover letter to a specific job, finds openings, and finds recruiters. It has a price now. Twelve dollars a month, three free tailors first.

I had built it months ago. Making it work for strangers took the last two days.

## What broke

- **The free models disappeared.** Five of the seven models my code named had been retired. Every request failed. Now the app asks which models exist right now, and falls back to a cheap paid one. A tailor went from over a minute to under three seconds, for a fraction of a cent.
- **The model made things up.** Asked to improve a bullet, it added numbers I never earned. That is the worst thing a resume tool can do. It now has one rule above the rest: never add a fact that is not in the original.
- **The server sleeps.** On AWS Lambda the first visitor after a quiet hour waits about twenty seconds. So the page now says so, instead of looking broken.
- **One page means one page.** The PDF renderer tightens the layout until the resume fits, and checks the page count before it hands it over.

## What I'm keeping

- A demo works for you. A product has to work for someone who has never met you.
- Every number in a bullet needs an owner.
- Test the payment with a fake card, then with a real one.

Captain's log, supplemental. The first test payment went through at night. Nothing happened except a line in a log that said 200. That was enough.

End log.
