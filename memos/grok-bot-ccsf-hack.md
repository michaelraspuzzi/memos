# We Ran a Robotics Hack at CCSF, and Here's how Grok Bot Helped.

**Originally on X:** [x.com/michaelraspuzzi/status/2119993763775107211](https://x.com/michaelraspuzzi/status/2119993763775107211) · November 2026

![Grok Bot blobs next to an SO-101 robot arm](assets/grok-bot-ccsf-hack/header.jpg)

One week before our robotics hack at City College of San Francisco, we only had a couple of sign ups. It was a new community collab, which meant we needed to warm up the pipeline.

With Grok Bot helping on outreach, we 10x'd our sign ups and hit our goal of over 40.

Below: what it did for outreach, research, and what's still clunky after the first couple of weeks of use.

## Some intro context: Worldwide Studios, Grok Bot and s101 Arm

*(skip this section if you want to jump right in)*

> **Michael Raspuzzi on X, Sep 11:** trad roles make no sense for how the stack in science is shifting. Our 100-day AI for science fellowship is for people to build on the frontier. [View post](https://x.com/michaelraspuzzi/status/2098460133059862543)

For some intro context, I run [Worldwide Studios](https://www.worldwide-studios.org/about/), an education non profit on a mission to help anyone build anything. In the age of AI, we're seeing investment in human agency lag behind AI agency. We fix that with hands on experiences, like hackathons and fellowships.

This hack at CCSF was the first of [four community college robotics hacks](https://www.worldwide-studios.org/blog/dassault-foundation-grant-physical-ai-robotic-hacks/) this fall, supported by La Fondation Dassault Systèmes.

> **Grok Bot on X, Aug 11:** Introducing Grok Bot, now in early beta. Bots are AI teammates that do real work for you. [View post](https://x.com/bot/status/2087224798078517251)

Grok Bot (aka [@bot](https://x.com/bot)) is [@cursor_ai](https://x.com/cursor_ai)'s and [@SpaceXSI](https://x.com/SpaceXSI)'s agent product. Released in August, it's a continuation of the Open Claw style agent which is textable.

Where it's different than claude code: it has it's own virtual machine, meaning it has full computer access without being tethered to a local machine.

It also has a great mobile to desktop pairing because the whole communication style is through texting or voice messages for bots with their own memory, skills, and files.

It's easier to set up and get going. I also find it more agentic for getting tasks done with less hand holding or managing.

I still use Claude Code, but for heavier workflows and larger contexts. Grok Bot acts as a front line for the admin and operational tasks, which feel like using a blow torch to light a birthday candle in Claude Code.

> **clem on X, Apr 28, 2025:** Super excited to introduce SO-101 today from @huggingface, in collaboration with @therobotstudio, Wowrobo, Seeedstudio & Partabot. [View post](https://x.com/ClementDelangue/status/1916859453917241761)

For robotic hardware, we used [@huggingface](https://x.com/huggingface)'s S101 arms. They are open sourced leader and follower pair enabling for first robotic projects. 3D printed parts and low cost servos make them more accessible for about a $330 price point, compared to thousands (or tens of thousands) of dollar arms.

With them being open sourced, there's also a rich community of documentation, projects, and contributors for students to connect with.

Here's how we used Grok Bot to get this new hack series set up.

## 1. Outreach: 4 → 40 in a week

Running an event with a new community partner, can be like warming up a car after a heavy night of frost. It takes a bit of extra effort to warm things off and scrape off the zero to one inertia.

We posted the link. We had faculty partners share it. Student club leaders share it. And mostly crickets.

4 students signed up in the first week.

For context, our goal was 40 students.

CCSF is mostly remote, so flyers and club channels reach almost no one.

So between meetings, I sent Grok Bot a voice note:

```
We have a robotics hack at CCSF on Nov 6 and only 4 signups.
Find CCSF students who'd actually want this: CS, engineering,
cybersecurity, anyone who builds things.
Draft a short personal invite for each one. Nothing sends until I look.
```

It searched LinkedIn on its own computer, kept the prospect list in Notion, and drafted short, personal invites. I approved every one before it went out.

What I was most impressed by was how the agent harness paired with a virtual machine was able to navigate LinkedIn keyword search. This used to be tedious. Manus computer was our prior benchmark and it did okay. Codex works too but it can get costly with tokens.

Grok Bot was direct, fast, and token efficient. I used ~3% of a weekly budget on a $30/month plan to go through the whole workflow: get the first list of 100+ students, draft personalized notes, human in the loop approval, and send.

![The outreach loop: voice note, LinkedIn search, Notion prospect list, drafts I approve, sent](assets/grok-bot-ccsf-hack/outreach-loop.gif)

I really liked this workflow as I could kickoff from my phone in between meetings, and it worked end to end without heavy hand holding.

The two tools I gave it were authenticated browser and Notion. I used Notion for the tracker for outreach. This helped with a majority of the invites to 10x within the week.

![RSVPs over time, from 4 to 40 in one week](assets/grok-bot-ccsf-hack/rsvp.jpg)

Students thanked me for the invite in person. A 1-1 message still lands, something that I wouldn't be able to do without being assisted by personal agents.

Another line of outreach [@bot](https://x.com/bot) helped with was emails to Faculty. We designed custom posters and copy (see below), and got messages drafted with Bot. We didn't send through bot because we wanted hyper links formatted well, and that's not supported yet. So drafts were saved in email and sent manually.

**The bot didn't make outreach less personal. It made personal outreach accessible.**

## 2. Research → a guide students could build from

![What Grok Bot found, and what it turned into: LeLamp, a chess robot, LeRobot Artist](assets/grok-bot-ccsf-hack/research.jpg)

SO-101 arms and Hugging Face's LeRobot move fast. A three-month-old tutorial is already off. Grok Bot dug through what people are building now:

- [**LeLamp**](https://github.com/humancomputerlab/LeLamp): proof an arm can have personality.
- [**A chess robot with a custom gripper**](https://medium.com/@ostapagon/nobody-will-play-chess-with-me-so-i-built-a-robot-59fd796117f2): became our 3D-printing track.
- [**LeRobot Artist**](https://github.com/sorob/lerobot-artist): inspired a team's tic-tac-toe bot that draws with a marker.

This was another workflow kicked off with about 10minutes of attention. A voice note describing the context and how to structure it in Notion to make it shareable.

```
Hey Grok, we're getting ready to run this hack in a week and need to create a zero to one kind of guide for students new to robotics. 

There should be an intro page with latest, impactful applications of robotics for inspiration. Think Glacier, Crewline, and Physical Intelligence. Also, there should be set up guides for Claude Code and S101 arm. We should have enough information that students can get started, but not so much to be a line by line tutorial. They will be learning Claude Code and working directly with the robot to get their first live demo within the day. 

You can grab extra context from the event page, and ask me if you need anything. 

Keep writing short. Easy to read, about 1 page per guide, and resource rich. Embed GitHub pages, Hugging Face Docs, YouTube videos, and anything else you think helpful. 
```

With it connected to Notion, it could take a voice rambly kind of prompt and make a strong set of pages that acted as a foundation for students before and after the hack.

![Screenshot of the hack hub](assets/grok-bot-ccsf-hack/hack-hub.jpg)
*Screenshot of the hack hub.*

It took about 2 rounds of feedback to get it in a more succinct format, as well as curate resources I thought would be most helpful.

## 3. The night before

Midnight. New arms on my desk. Calibration ran through Claude Code, by voice:

```
Hey, Computa, we just plugged in a new leader follow arm, S101.
Can you check and see if they're ready for calibration?
Can you see each motor?
```

I moved the wrong arm first. A shoulder joint wrapped past its limit. My last message of the night: "Can we skip this and just start tele op!"

Grok Bot could also reach Claude Code, so I checked calibration from my phone.

It's a small thing, but it's the shape I want: start on one machine, see it from another.

## 4. Posters: same ask, two machines

Grok Bot made the first. Two short notes, two new versions. Honestly? They were pretty good.

![Grok Bot's first three posters](assets/grok-bot-ccsf-hack/grok-posters.jpg)

But the one we printed came from Claude Code on my desktop:

![The poster we printed, made with Claude Code](assets/grok-bot-ccsf-hack/printed-poster.jpg)

Not because Grok Bot can't design, but because of the context files built up in Claude Code.

My desktop had the brand fonts, logos, event photos, past posters, and that morning's feedback from the CS chair.

It will take some time to get this set up on Grok Bot, just like it takes time to onboard a new team member fully. Even with baseline context and agent skills in GitHub, there's a bit of taste and guiding that works a bit differently with each harness.

![Same ask, two machines: what each one had as context](assets/grok-bot-ccsf-hack/context.jpg)

**Grok Bot as a product wasn't the bottleneck for this one. The context was.**

## Hack day

Then, came the hack. CCSF students from all backgrounds joined: cyber, cs, bio, and mechanical. For a majority, it was their first hardware projects.

Two things surprised me:

1. When I asked, apparently, it was the first hack on campus in 2 years. I thought being in SF meant new hacks every term. But I guess larger universities get more attention.
2. This was the first event in SF with 105% attending to RSVp ratio. I've run 300+ events ([Luma Profile here](https://luma.com/user/usr-2UOrmiN6cMQfFFs)), and the average is 50% attending. I don't know why it's so aspirational to go to an event for many, but this event we had more students show up than sign up. Cool to see the community-market fit, as many were hungry for an opportunity like this.

![Hack day at CCSF: eight demos](assets/grok-bot-ccsf-hack/hack-day.jpg)

Eight teams pitched. Seven calibrated their arms. One trained a policy and ran it live: a test-tube lab arm, about 75% success. Another fried three motors and still demoed.

One demo that surprised people: the robot with feelings got sad when its tower fell.

"Had we done this the old fashioned way, coded everything line by line, 100% sure we wouldn't have been able to do it." – a CCSF student

None of the event itself was Grok Bot. That was students, mentors and a room full of robot arms.

But the room was full. Students had guides, and community partners were happy with the promotion materials and turn out. That part was collabbing with the bot.

## What I'd tell another founder

- **Use bots for the work around the work.** Keep your hours for what you enjoy most and for the people layer. For example, once invites went out, I replied to each student one by one.
- **Personal beats broadcast.** Best case, AI amplifies a team's efforts and initiatives. Worst case, it goes generic, entering slop territory. If your remove your name and anyone can publish it, then the copy isn't personalized enough.
- **Match the work to the context.** Our drafts were Grok Bot's virtual machine. First to test it, but honestly, good enough for draft. Final poster design with Claude Code.

Here's something you could kick off with your own bot right now:

```
I'm running [event] on [date] at [place]. It's for [who], no experience needed.
We have [N] signups and want [goal].
1. Find people who'd genuinely want this. Tell me why each one fits.
2. Draft a short, personal invite for each. Two or three sentences, no hype.
3. Draft a two-line note for faculty or organizers, with the poster attached.
Don't send anything until I approve it.
```

## What I'm figuring out next with Grok Bot

**1. Shared bots v. everyone's own?**
As the team onboards: should five people each build an outreach bot, or share one that already knows our voice, partners and Notion? The reason it's one to figure out is the personalization aspect. Outreach was done in less than a few back and forths, and so doesn't seem to need tempalte bot or anything crazy to set up.

**2. Handoff to other agents when needed.**
With one bot doing research, prospecting, drafting, and follow ups, it's hard to get a sense of how scoped is scoped down enough for a Bot. Drafting posts seems to niche, and "successful event bot" seems a bit too directional.

The bot that was most helpful was also simultanesouly running grant searches and prospects for me for the organization to get more community college hacks in the pipeline.

Working in threads seemed to manage context well and handle similar kind of workflows.

**3. Group chats.**

With one bot being so good at different workflows as well as being able to message other bots on demand (they all share one machine), group chats don't quite make sense to me yet.

If anyone has any ideas, please share below.

## For us, more hacks!

We have more robotic hacks this fall!

Next: Tompkins Cortland Community College (Nov 20), Madison College (Dec 5), Bergen Community College (Dec 7).

Same workflows. CCSF was a setup in getting initial infrastructure together. We're running it back to see what the limits are and how to make more robust.

## Bonus: Who I'm watching for Grok Bot Updates

I learned most of this by copying people a few steps ahead:

- [**@mattyp**](https://x.com/mattyp) ships a "What's New in Grok Bot" video almost every week. Start with his [latest roundup](https://x.com/mattyp/status/2115111897397628974) and [Pages walkthrough](https://x.com/mattyp/status/2118021605544833173).
- [**@petergyang**](https://x.com/petergyang) interviews the builders. Start with [his episode with Lauren and Peng](https://substack.com/@petergyang/note/c-346436757), Grok Bot's engineering and design leads.
- [**@clairevo**](https://x.com/clairevo) shares the bots she actually uses, [as templates you can copy](https://x.com/clairevo/status/2093496602522714362).
- [**@pengzheng_**](https://x.com/pengzheng_) [wrote the design thinking behind Grok Bot](https://x.com/pengzheng_/status/2095570958350499868): persistent roles, scoped context, delegating instead of operating.
- **The Grok team's [Grok Bot 201 workshop](https://www.youtube.com/watch?v=rOVomdnWhjQ):** going from one bot to a team. Its diagram at 39 minutes inspired the outreach loop above.

Found other useful workflows for Grok Bot? Or think we're using the wrong tooling for the jobs.

I'd love to compare notes. DMs open.
