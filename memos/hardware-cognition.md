# Why There Is No Cognition for Hardware

*Founder memo: where to start, who buys first, and what the first 18 months look like. The summary comes first, then all 21 slides.*

**AI agents can draft hardware, but they can't yet prove it works without a person, a lab or a factory. The best way in is a narrow job with a built-in answer key: replacing a discontinued part on a circuit board that already works.**

"Cognition for hardware" here means an AI engineer you hand a ticket to, that works on its own for hours and comes back with finished, checked work.

## Summary

**Why is it missing?** The check is missing. The same agents scored 37 to 58 points lower fixing chip code than fixing software. After seeing one test log, Claude Code went from 38.6% to 84.0% ([Phoenix-bench](https://arxiv.org/abs/2605.15226)). That log came from the grading tests, so 84% is a ceiling. Only 13 of 600 agent-designed machines passed every engineering check ([WatchYourSTEP](https://arxiv.org/abs/2612.26367)).

**What would need to be true?** Six things, and none is fully true yet:

1. The agent can run the check itself.
2. It follows design rules.
3. It can drive the real design tools.
4. Software can order a build and get the results back.
5. Someone stands behind a failed build.
6. An engineer can approve the work quickly.

**Which three areas go first?**

| Area | Why | What holds it back |
| --- | --- | --- |
| 1. Chip verification | The work is already code. Only 5% of chip projects worked on the first try in 2026, down from 14% in 2024 | The big tool makers are launching their own agents |
| 2. Circuit boards | Agents route small boards well, and rule checks are instant | Only 4 of 10 larger boards came out clean |
| 3. Machined parts | Single parts can be simulated and cut quickly | Whole machines are still out of reach |

**Why start with boards if chips rank first?** Boards have more open tools and more room for a newcomer, and a part swap can be tested against the old board. AI schematic review alone already sells for $0 to $99.

**The plan**

| | Our answer |
| --- | --- |
| First product | Swap a discontinued part and return the updated design with proof |
| First customers | Makers of industrial and test equipment, then contract manufacturers as a sales channel |
| Price | About $5,000 per accepted change, roughly half our estimate of the in-house cost |
| Margin | 24% at month 6 and 81% at month 18, if engineer review falls from 20 hours to 5 |
| Month 18 target | 12 customers and 24 changes a month, about $1.4M a year |
| Team pay | About $1.7M over 18 months, before tools, sample boards and sales costs |

**What could be wrong**

- **Demand is the biggest unknown.** The plan assumes an equipment maker needs about one swap a month. We found no data on that, so the first 30 days are 20 customer calls and five swaps done by hand.
- **Redo costs could break the pricing.** We assumed $4,750 per redo. At the $44,000 in a 2018 survey, each month-6 change would lose about $2,700.
- **Prices, scores, customer order, market size and plan targets are our estimates.** None has been tested with buyers.
- **Two figures come from search summaries of vendor pages:** 621,909 parts discontinued in 2025, and three weeks of engineering time per forced redesign.

## The slides

![Slide 1: Why there is no Cognition for hardware](assets/hardware-cognition/01-cover.png)

![Slide 2: Start by replacing discontinued parts on boards, paid per accepted change](assets/hardware-cognition/02-summary.png)

### Why it is missing, and what would need to be true

![Slide 3: Four gaps explain the absence, and the first one drives the rest](assets/hardware-cognition/03-gaps.png)

![Slide 4: The same agents fall sharply on hardware code, then recover once they can see a test result](assets/hardware-cognition/04-drop.png)

![Slide 5: Agents design machines that work on screen but often can’t be put together](assets/hardware-cognition/05-assemblies.png)

![Slide 6: Six things would need to be true, and none is fully true yet](assets/hardware-cognition/06-conditions.png)

### Where to start and what to sell

![Slide 7: Chip verification, circuit boards and machined parts come out on top](assets/hardware-cognition/07-ranking.png)

![Slide 8: Swap a part first, because the working board is the answer key](assets/hardware-cognition/08-wedge.png)

![Slide 9: Version one: from a discontinued part to an approved change](assets/hardware-cognition/09-product.png)

![Slide 10: Fix false alarms first: AI reviewers reject too much good work](assets/hardware-cognition/10-trust.png)

### First customers, pricing and plan

![Slide 11: Sell first to makers of long-lived equipment with small board teams](assets/hardware-cognition/11-customers.png)

![Slide 12: At $5,000 a change, the business works only if review hours fall](assets/hardware-cognition/12-pricing.png)

![Slide 13: The 18-month plan: prove the checker, get paid, repeat it, then widen](assets/hardware-cognition/13-plan.png)

![Slide 14: The first 30 days test demand before building much software](assets/hardware-cognition/14-month1.png)

### Other notes

![Slide 15: Other notes: what could break this, and how early we would know](assets/hardware-cognition/15-notes.png)

### Backup

![Slide 16: 1. Chip verification: the work is code, and results are getting worse](assets/hardware-cognition/16-chips.png)

![Slide 17: 2. Circuit boards: agents route small boards well, larger ones are open](assets/hardware-cognition/17-boards.png)

![Slide 18: 3. Machined parts: single parts are within reach, so start there and stop before assemblies](assets/hardware-cognition/18-parts.png)

![Slide 19: Each physical retry costs days to months, so an agent gets few chances to learn from a mistake](assets/hardware-cognition/19-retries.png)

![Slide 20: The three areas add up to about $2.6B a year in the US, before counting avoided rebuilds](assets/hardware-cognition/20-sizing.png)

![Slide 21: Sources, and how much weight each can carry](assets/hardware-cognition/21-sources.png)

## Sources

Research done on December 28, 2026.

| Topic | Sources | Quality |
| --- | --- | --- |
| Agent benchmarks | [Phoenix-bench](https://arxiv.org/abs/2605.15226), [WatchYourSTEP](https://arxiv.org/abs/2612.26367), [CADAgentBench](https://arxiv.org/abs/2612.06015), [PCBRouteAgent](https://arxiv.org/abs/2611.08175), [UCAgent](https://arxiv.org/abs/2603.25768) | Research papers; most are preprints |
| Chip projects | [Siemens and Wilson 2026](https://blogs.sw.siemens.com/verificationhorizons/2026/09/08/the-2026-functional-verification-study/), [2024 report](https://verificationacademy.com/topics/planning-measurement-and-analysis/wrg-industry-data-and-trends/2024-siemens-eda-and-wilson-research-group-ic-asic-functional-verification-trend-report/), [Semiconductor Engineering](https://semiengineering.com/first-time-silicon-success-plummets/) | Large survey, run by a tool vendor |
| Jobs, pay and tool spend | [BLS electrical](https://www.bls.gov/ooh/architecture-and-engineering/electrical-and-electronics-engineers.htm), [BLS mechanical](https://www.bls.gov/ooh/architecture-and-engineering/mechanical-engineers.htm), [ESD Alliance Q2 2026](https://www.prnewswire.co.uk/news-releases/electronic-system-design-industry-posts-5-7-billion-in-revenue-in-q2-2026--esd-alliance-reports-302912160.html) | Official statistics and trade body |
| Part swaps, review and pricing | [Z2Data](https://www.z2data.com/insights/components-are-going-eol-without-product-change-notifications-at-alarming-rates/), [HWE-Bench](https://arxiv.org/abs/2603.18102), [RTLReviewBench](https://arxiv.org/abs/2611.21678), [PCBSignoff](https://pcbsignoff.com/), [NextPCB](https://www.nextpcb.com/blog/nextpcb-ai-schematic-validator-intro), [Accuris](https://accuristech.com/blog/blog-pcb-redesign-component-shortage-cost/), [Rapid Circuitry](https://www.rapidcircuitry.com/resources/pcb-design-cost-guide), [Nubank story](https://devin.ai/customers/nubank) | Two papers; the rest are vendors, some read only as search summaries |
| Redo cost, boards, machining | [Cadstrom](https://www.cadstrom.io/resources/the-hidden-cost-of-pcb-respins-why-90-of-first-prototypes-fail), [Ido Studio](https://idostudio.ai/insight/2026-10-07-calculating-the-true-cost-of-a-hardware-respin), [Quilter](https://www.quilter.ai/blog/the-fastest-pcb-turnaround-in-2026-from-idea-to-fab-in-hours-with-ai), [5-Axis.org](https://5-axis.org/5-Sided-CNC-Machining/ai-5-axis-programming/) | Vendor sources; weakest evidence here |
