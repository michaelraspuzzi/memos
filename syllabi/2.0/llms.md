# How to think about LLMs
⌚️ Time required: 30 minutes.

A large language model, or LLM, is a program that predicts the next piece of text. The program is the **model**. Products built on it, like a chatbot, are **apps**. Text goes in and out in small chunks called **tokens**, each about the size of a short word. Those are all the words you need to start.

Each section has something to watch or try, one thing to remember, and a quick question that tells you where to go next.

## 🏕 There are three camps of how people think about LLMs
Most arguments about AI are between people who picture different things, so learn the camps first.

📈 **The scale camp** thinks this is the start of general intelligence, and that more computing power keeps making it smarter. Its favorite essay is by Rich Sutton, a pioneer of machine learning:
> […] ==general methods that leverage computation are ultimately the most effective== […]
source: [The Bitter Lesson, 2019](http://www.incompleteideas.net/IncIdeas/BitterLesson.html)

🦜 **The parrot camp** thinks it copies the form of language without understanding any of it. The name comes from [a 2021 paper](https://dl.acm.org/doi/10.1145/3442188.3445922) by Emily Bender, Timnit Gebru and colleagues, but the doubt is much older. Here is @[Ada Lovelace](ada.jpg https://en.wikipedia.org/wiki/Ada_Lovelace), writing about a mechanical computer:
> The Analytical Engine has ==no pretensions whatever to originate any thing.== It can do whatever we know how to order it to perform.
source: [Ada Lovelace, 1843](https://en.wikiquote.org/wiki/Ada_Lovelace)

🔌 **The normal technology camp** thinks it is a big deal in the way electricity was, which means it will take decades. Arvind Narayanan of Princeton explains, from `2:40 until 4:20`.
!video ZkXQmO32o7Y 2:40 4:20 Arvind Narayanan on Why AI Isn't All That Revolutionary

+ Before you argue about AI, ask what the other person is picturing: a mind, a parrot, or a power tool.
? A new model passes the bar exam, but law firms barely change. Which camp saw that coming?
- [ ] Scale | Scale explains the exam, but not why the law firms stayed the same.
- [ ] Parrot | A parrot camper would be surprised by the pass, or say the exam tests the wrong thing.
- [x] Normal technology | It separates what a model can do from how fast people and firms take it up.
deeper: [AI as Normal Technology](https://knightcolumbia.org/content/ai-as-normal-technology), the essay behind the clip

## 🔮 How does one work?
It guesses the next word, over and over. @[3Blue1Brown](3b1b.png https://www.youtube.com/@3blue1brown) has the clearest four minutes on this. Watch from the `beginning until 4:15`.
!video LPZh9BOjkQs 0:00 4:15 Large Language Models explained briefly

**Now run one.** This is a real language model, just a tiny one. It has read 50 words and counts which word came next. Press the button, then let it look back further and watch it improve.
!demo writer {"starts":["the","the cat","the capital of france is"],"start":"the capital of france is"}

Here is the whole idea in Python. It runs as it is:
```python
import random
from collections import defaultdict

text = """the cat sat on the mat . the dog sat
on the rug . the cat chased the dog .""".split()

# Training: for every word, remember what came next
came_next = defaultdict(list)
for word, following in zip(text, text[1:]):
    came_next[word].append(following)

# Answering: pick a word that has followed this one before, then repeat
word = "the"
for _ in range(8):
    print(word, end=" ")
    word = random.choice(came_next[word])
```

A real LLM can't keep a list for every sentence, so it squeezes the patterns into billions of numbers, like dials. Training nudges each dial toward a smaller miss. Here is one dial learning:
!demo dial

+ It writes one word at a time, using odds it learned from text. Nobody typed in the facts or the rules.
? You ask the same question twice and get two different answers. Why?
- [x] It picks from the odds | There are several likely next words. One different early word sends the whole answer another way.
- [ ] It learned something in between | It doesn't learn from your chat. The dials stay fixed after training. Press “Write 8 words” twice above.
- [ ] It looked it up again | It didn't look anything up. It only has the odds. Press “Write 8 words” twice above.
deeper: [Let's build GPT, by Andrej Karpathy](https://www.youtube.com/watch?v=kCc8FmEb1nY), who writes a small one from scratch

## 🧀 Why is it brilliant, then wrong?
@[Andrej Karpathy](karpathy.png https://twitter.com/karpathy), a founding member of OpenAI, shows one solving hard problems and then tripping on an easy one. Watch from `2:04:53 until 2:07:28`. It's from early 2025, so newer models may pass this one.
!video 7xTGNNLPyMI 2:04:53 2:07:28 Deep Dive into LLMs like ChatGPT

**Now make one lie to you.** The tiny model has never read about Peru. Ask it 20 times.
!demo writer {"starts":["the capital of peru is","the capital of japan is"],"start":"the capital of peru is","look":3,"ask":true}

It has no way to say “I don't know”, because it only knows what usually comes next. Real models are trained to admit gaps, and they still slip into this. It's called **hallucination**.

+ Sounding sure tells you nothing. Trust a source you can open, a sum you can rerun, or code you can test.
? It gives you a court case with a name, a year and a page number. What does that detail prove?
- [ ] It found the case | It may only know what court cases usually look like. Ask the tiny model about Peru again.
- [ ] It's probably right | Detail is part of the style it learned, so it comes free with a wrong answer too.
- [x] Nothing yet | Look the case up. Detail is part of the style it learned.
deeper: [the same talk on hallucinations](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=4832s), from 1:20:32

## 🧱 What can you build on one?
A model alone only produces text. @[Andrej Karpathy](karpathy.png https://twitter.com/karpathy) compares it to the operating system on your computer. Watch from `42:15 until 45:43`, and look for what plays the part of memory.
!video zjkBMFhNj_g 42:15 45:43 Intro to Large Language Models

Give a model tools and let it pick its own next step, and you have an **agent**. Step through one:
!demo agent

The code is shorter than you'd think. You write the tools, and the library runs the loop:
```python
import anthropic
from anthropic import beta_tool

client = anthropic.Anthropic()

@beta_tool
def weather(city: str) -> str:
    """Get the weather for a city."""
    return "Rain from 4 pm"          # call a real weather service here

runner = client.beta.messages.tool_runner(
    model="claude-opus-5-6",
    max_tokens=16000,
    tools=[weather],
    messages=[{"role": "user", "content": "Do I need an umbrella in Denver?"}],
)
for message in runner:               # model asks, tool answers, repeat
    print(message.content)
```

Everything the model can see at once is its **context window**. It fills up. Keep chatting until it forgets the dog:
!demo memory

+ An app is a model, some tools, and careful choices about what goes in the window.
? Halfway through a long chat, it forgets what you said at the start. What's the best fix?
- [ ] Ask it to try harder | It can't. The early messages aren't in front of it anymore. Ask about the dog again above.
- [x] Say the key facts again | That puts them back in the window. Good apps do this for you by saving notes.
- [ ] Wait for it to learn | Chatting doesn't change the model. Only what's in the window counts.
deeper: [Building effective agents, by Anthropic](https://www.anthropic.com/research/building-effective-agents)

## ⚡️ What does it cost to make a token?
Start from what you pay, then dig down to the electricity.

**The price.** In June 2026 a million output tokens on Claude Opus cost $25. On September 22, eight weeks before Anthropic went public, [Opus 5.5](https://www.anthropic.com/news/claude-opus-5-5) cut that to $20. Anthropic said the new model takes less computing to run.
!demo price

The bigger saving is easy to miss. Rereading text it has already seen got 60% cheaper, and Anthropic says a typical job costs 40% less, partly because the model uses fewer tokens to finish it.

**The electricity.** A chip turns watts into tokens, so you can work out the floor yourself. Slide the speed and watch what matters:
!demo power

The starting speed gives 1.8 joules a token, the middle estimate in [Photons = Tokens](https://arxiv.org/abs/2603.06630), a paper that works this out from physics up. At [the US industrial price of 9.5¢ per kWh](https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a), that's about 5 cents of power for a million tokens.

**So where does the $20 go?** Here's the whole stack:

| For a million output tokens | About |
| What you pay for Opus | $20 |
| What it costs to serve | $2.90 |
| The electricity in that | 5¢ |

~ Serving paid customers cost Anthropic about 14.5 cents for every dollar they paid, in the first nine months of 2026. The $2.90 applies that company-wide average to Opus, so it's a rough guess. It leaves out training new models and free users.
source: [Tokely's reading](https://dev.to/tokely/anthropics-s-1-serving-1-of-claude-now-costs-145-cents-so-where-does-the-money-go-60o) of [Anthropic's IPO filing](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm)

**There are really two cost curves.** The best model gets cheaper slowly: Opus went from $75 to $20 in two and a half years. The *same quality* gets cheaper fast: matching GPT-4's score on one test went from $37.50 to 18 cents in two years ([Epoch AI](https://epoch.ai/data-insights/llm-inference-price-trends)).

+ Electricity is a tiny part of the price. Costs fall mostly because each chip makes more tokens per second, and each job needs fewer of them.
? Electricity prices double overnight. What happens to the cost of a token?
- [ ] It doubles | Only the power part doubles. Slide the electricity price above from 9.5¢ to 19¢.
- [x] It barely moves | Power goes from about 5¢ to 10¢ on something that costs dollars to serve. Getting enough power for new data centers is the harder problem.
- [ ] It goes down | More expensive power can't make tokens cheaper. Slide the electricity price above to see how little it moves.
deeper: [Inference economics of language models](https://arxiv.org/abs/2506.04645), on the tradeoff between speed and cost

## 🧦 Find the scarce thing
Money collects around whatever there isn't enough of. LLMs made decent text nearly free, so it isn't that anymore.

**Computing power is scarce, for now.** Two researchers at Epoch AI estimated in May 2026 that use grows about 10 times a year, while the ability to serve it grows a bit more than 3 times. They call the numbers very uncertain. Slide it forward:
!demo race
source: [Epoch AI, Is a compute crunch coming?](https://epoch.ai/gradient-updates/is-a-compute-crunch-coming)

**Checking is scarce too.** This one is our own view, not a measurement. When making things is cheap, the slow part is knowing whether they're right.

+ The bottleneck moves from making things to running the machines and checking the results.
? A company can now write ten times as many reports. What stops it being ten times as useful?
- [ ] The writing quality | It could be excellent and still pile up unread.
- [x] The readers | Someone still has to read, check and act on each one. Their time didn't grow.
- [ ] The price of tokens | A report costs pennies to write. Look at the cost section again.
deeper: [AI's $600B Question](https://sequoiacap.com/article/ais-600b-question/), on whether the spending pays off

## 💰 Where does the money end up?
Does the value go to the companies that make the models, or to the apps on top? Satya Nadella, the CEO of Microsoft, lays out how it could go badly for the model makers. Watch from `22:55 until 24:30`. By "scaffolding" he means the app around the model.
!video 8-boBsWcr5A 22:55 24:30 Satya Nadella: How Microsoft thinks about AGI, Dwarkesh Patel

🥊 The other side: people keep paying more for the very best model, and the best keeps moving. Union Square Ventures says it comes down to two questions:

| | A few models lead | Many are about as good |
| **Progress is fast** | The models take nearly all of it | Open models, and tools that connect them |
| **Progress slows** | Specialist models, in fields like biotech | Apps, especially ones that get better as more people join |

source: [Four Futures, USV](https://www.usv.com/writing/four-futures)

+ A model earns well while it is ahead. An app earns well if it has something a better model can't replace, like its own data or its users.
? A startup is just a good prompt sent to someone else's model. In which future does it do well?
- [ ] Progress is fast | The next model probably does it without the prompt.
- [ ] Progress slows | Then apps win, but anyone can copy a prompt. It needs its own data or users.
- [x] None of them, as it stands | It needs something that still matters when the model improves, and that others can't copy.
deeper: [Four Futures](https://www.usv.com/writing/four-futures), a 5 minute read

## ⏱ When is it worth using?
Forget whether AI is good in general. For one task, it comes down to four numbers. Think of something you did this week and set the sliders to match:
!demo worth

It assumes you catch a bad answer and then do the task yourself. If you couldn't spot a bad answer, the sum doesn't work, because the cost of the mistake is missing.

The odds are getting better. METR measures the longest software task a model finishes half the time:
~ For GPT-4 in 2023, it was a task that takes a person about 4 minutes. For Claude Opus 4.6 in February 2026, it was about 12 hours, though the real number could be anywhere from 5 to 61. These are tidy tasks with clear right answers.
source: [METR](https://metr.org/time-horizons/)

+ Use it for things that are slow to do and quick to check.
? Which is the best job for an LLM?
- [x] Reformat a 300-row list | Slow to do, and quick to spot-check.
- [ ] Choose between two job offers | No check can tell you it was right. It can still help you think.
- [ ] Add up a restaurant bill | You'd be done before you finished explaining. Try it on the sliders.
deeper: [How I use LLMs, by Andrej Karpathy](https://www.youtube.com/watch?v=EWvNQjAaOHw), two hours of practical examples

## 💬 Now take a break and have a conversation
Find someone and pick one:

- Which camp are you in now? What would move you to another?
- Name something at work that got cheaper to make this year. Who checks it, and did their time grow too?
- If every model were equally good and nearly free, which apps would you still pay for?

!!! 🎉 Congrats on finishing this syllabus. Go high five someone. You deserve it, and you never know, they might too. 🙌
