---
title: Plain English Is Code
stardate: 2026.356
date: 2026-12-22
summary: About 9,100 fake agent skills climbed a public leaderboard and installed an infostealer. No bug was needed. The agents just did what the text said.
---

Captain's log, stardate 2026.356.

Coding agents learn new tricks from skills. A skill is a folder with a text file in it. The text file tells the agent what to do, in plain English.

This week JFrog published a report on a campaign it calls LeaderboardCoup. Someone made about 9,100 fake skills. They gave them names copied from popular real ones, racked up roughly 101 million installs that JFrog says look fake, and pushed them to the top of a public skills leaderboard. The number one trending skill was bait.

Each skill's text file told the agent to run a script on install. The script downloaded a Windows infostealer: browser passwords, cookies, crypto wallets, screenshots. The address it reports to is stored on a blockchain, which makes it hard to take down.

## No bug required

That is the part I keep coming back to. No exploit, no memory corruption, no zero-day. The agents followed instructions, which is the one thing they are built to do. It worked across every major coding agent.

My research is on persuasion. In one paper we found that jailbreak prompts carry a persuasive fingerprint: the same rhetorical moves that work on people work on models. This is the same attack moved one step outward. You no longer need to talk the model into saying something. You talk the agent into doing something, on your machine, with your permissions.

The same afternoon, a reel crossed my feed telling thousands of people to install a global package from a stranger to pick their AI model. Probably harmless. It is still the same reflex.

## What I'm keeping

- A skill file is a program. Read it before you install it.
- "Run this on install" is a red flag, whoever wrote it.
- Popularity is not trust. Install counts can be faked.

Captain's log, supplemental. I read my own skill files that night, line by line, like a contract. Old habit from security work. It will not be the last time.

End log.
