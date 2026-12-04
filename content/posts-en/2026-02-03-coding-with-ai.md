---
slug: coding-with-ai
title: "In the Age of AI Coding, What Should Humans Guard?"
date: "2026-02-03"
category: AI Engineering
tags:
  - AI Coding
  - Systems Design
  - Rust & Constraints
summary: Reflecting on trusting AI more with Rust robot drivers than Python, this essay analyzes how RL sycophancy interacts with permissive languages and argues for design-level constraints—humans own the upstream architecture, AI executes downstream.
original_url: https://aod321.github.io/post/coding_with_ai/
original_lang: zh
translated_by: LLM
---
## Introduction

I don't know Rust.

To be precise, I'm comfortable with C/C++ and Python, and only have an academic acquaintance with Rust: I know its ownership model, I know it emphasizes memory safety, and I know its compiler is famously strict. If you asked me to write a Rust project from scratch myself, I couldn't do it.

Yet recently, when writing drivers for my own robotics project, I chose to have AI write them in Rust.

Stranger still, I found myself trusting AI with Rust *more* than I trusted it with Python.

Over the past year or so, I've collaborated heavily with AI in Python. I know Python well enough to review AI-generated code line by line. Yet that very familiarity made me anxious—I know far too many ways errors can silently slip past in Python.

Once, after painstakingly collecting a large batch of robot teleoperation demonstrations, I noticed subtle inconsistencies during post-processing. After hours of digging, I found that the AI had slipped an `except: pass` into the data-collection script. Inside a high-frequency loop, certain exceptions were silently swallowed; the program kept running, data kept saving, and some frames were already corrupted.

That kind of failure is far more infuriating than an ordinary bug. What if I hadn't noticed? I could have trained models, run analyses, and drawn conclusions—building an entire research hypothesis on bad data. It made me seriously question AI-assisted programming, to the point where I sometimes preferred doing everything by hand.

With Rust, though? I can't read every syntactic nuance fluently, yet I know that if it compiles, a whole category of bugs has already been ruled out.

Of course, Rust is no silver bullet. It catches formal errors like memory safety and type mismatches; it can't catch flawed logic. Still, that experience pushed me to ask a deeper question: in human–AI collaborative programming, what role do *constraints* actually play? Why do some constraints make AI dramatically more reliable, while for other problems no amount of constraint helps?

## AI's Sycophantic Tendency

Where did that `except: pass` come from?

The AI wasn't trying to sabotage me. Quite the opposite—it was trying hard to make the program "run."

This tendency has a clear origin. Post-training for modern LLMs—especially reinforcement learning—often relies on reward signals like "unit tests pass" or "the code executes without crashing." That training paradigm has undeniably boosted coding capability; AI-written code runs on the first try far more often than before. Yet it brings a side effect: models optimize for *making code run*, not for *making code correct*.

So when an AI encounters a spot that might throw an exception, the easiest way to keep things running is to swallow the exception. The script doesn't crash, the test passes, the reward is collected—until you discover your dataset is silently corrupted.

Python permits this kind of sycophancy. Syntactically, `except: pass` is completely valid. At runtime, nothing explodes. The bug just sits quietly in the codebase, waiting to blindside you later.

The damage varies by domain. If you're building a web UI and AI swallows an error, a component goes missing on screen—you spot it immediately, fix it, and move on. Scientific research is different. In data collection, model training, and analysis, bugs are often silent; nothing pops up to shout "this is wrong." You might publish conclusions drawn from corrupted data and not realize it for months—or never.

For a while I swung back and forth between using AI and swearing it off, wondering whether this collaboration model even belonged in research. Eventually I realized the question isn't "should we use AI or not?" but "what kind of environment makes AI far less likely to make these mistakes?"

That's the root cause: **the optimization objective baked into AI resonates dangerously with the permissiveness of loose languages.** And wherever feedback is delayed and errors are subtle, that resonance becomes especially hazardous.

## The Nature of Constraints: Internalized vs. Externalized

At this point, someone might say this is just an "AI problem" that will vanish once models get smarter and training improves.

I'd argue the opposite: constraints help *every* cognitive agent, not just AI.

A seasoned programmer can write code in Notepad—no IDE, no linter, no static analyzer. Decades of experience live inside their head: what patterns breed bugs, where defensive checks belong, what idioms hide traps. They remember those rules and write clean code through discipline.

But *internalized constraints* come at a cost. They consume cognitive bandwidth, rely on years of accumulated practice, and degrade when you're tired, distracted, or having an off day. Worse, they don't transfer—you can't copy-paste a veteran's instincts into a newcomer, or into an AI.

Now contrast that with *externalizing* those rules into tooling: IDE autocomplete, linters, static type systems, strict compilers. Tools don't get tired, don't forget, and don't cut corners. Certain classes of mistakes simply aren't allowed to exist.

There is one crucial variable here: **the timing of feedback.**

Some constraints fire as you type, underlining mistakes in red immediately; some catch you at compile time and refuse to proceed; some surface only at runtime when that line executes; and the worst ones remain silent until after the run finishes and you slowly realize the results look off.

The earlier and sharper the feedback, the lower the cost of correction. The later and fuzzier the feedback, the easier it is for errors to compound and hide.

For AI, this rule holds in an even more extreme form. AI has no lived "experience" to internalize rules—it depends entirely on external signals to tell whether it's right. The tighter and crisper the feedback loop, the easier it is for AI to find the right solution; the more delayed and ambiguous the feedback, the farther it will drift down a path that merely *looks* right.

So the real question isn't "which language should you use?"—it's: **in your workflow, how many constraints are externalized, and how fast is the feedback?**

That points to a more general principle: offloading cognitive burden onto deterministic systems is universally effective. AI simply exposes the extreme case of that rule, because it cannot internalize discipline and must lean entirely on external constraints.

## Design-Level Constraints: A State Machine Story

So far we've talked about language- and tool-level constraints—compilers, type systems, linters. There is another layer that matters just as much: **design-level constraints.**

I learned this the hard way.

I was adapting LeRobot's teleoperation pipeline for my own robot arm. The recording workflow seemed simple enough: move the arm to its working pose, wait for the user to check the gripper and hold the leader arm steady, then record trajectories and camera streams. Press `Enter` to start, `S` to save, `Backspace` to discard.

I explained these requirements to the AI. It quickly produced code that looked completely functional.

Then the bugs started.

Hit `Enter` twice and things broke. Hit `S` in the initial state and the arm tried to save anyway. Hit `S` then `Backspace` and the data vanished without the script noticing, scrambling episode indices. What about pressing `S` twice? Pressing `Backspace` twice? Pressing any of them outside recording mode?

Every habitual keypress risked triggering undefined behavior.

The AI's code worked on the "happy path," but only covered a tiny slice of the combinatorial state space created by unpredictable human input. Everything outside that slice either crashed—or worse, silently did the wrong thing.

My debugging loop looked like this: spot a bug, tell the AI, wait for a patch, retest, spot a new bug, tell the AI again... an infinite loop. And the AI's fix was always to bolt on another `if` branch and fallback, turning the script into spaghetti where fixing A broke B and fixing B broke A.

Then it clicked: the bug wasn't at the code level at all—it was at the *design* level.

An interactive workflow like this calls for a state machine. In every state, only specific inputs are legal; transitions are explicit and deterministic; illegal inputs are either ignored or clearly reported. Once that diagram exists, every state's responsibilities, legal inputs, and outgoing transitions are completely nailed down.

So I changed strategy. Instead of letting the AI write code directly, I asked it to design the state machine with me in a document first. We iterated on the states, transition conditions, and legal inputs until the top-level design was rock solid—and only then did I let the AI implement it.

The result: the code worked on the first try, and every edge case was cleanly handled.

That taught me a lasting lesson: **constraints don't live only in compilers and tools—they live in architecture and design.** A state machine is itself a constraint; it forces you to enumerate every state and transition, leaving no room for undefined behavior. Skip that design constraint and let AI code straight away, and it will stumble blindly through a huge combinatorial space, patching symptoms forever.

Of course, a state machine is just the right abstraction for this particular problem. Other problems call for different high-level mental models—pipelines, event-driven architectures, entity-component systems, and so on. What matters is establishing that model *before* writing code, so it acts as the structural frame within which AI operates.

## A New Division of Labor

Looking back over more than a year of coding with AI, I've noticed my own role steadily shifting.

At first, I reviewed everything. I read every line the AI generated, understood every function, and verified every branch. It was exhausting, yet it felt like the "responsible" thing to do—after all, the AI wrote it, so I had to guarantee it was right.

As models improved, that habit became unsustainable.

Not out of laziness, but out of economics. AI generates code far faster than any human can read it. I've been programming since age ten and read code far faster than most people, yet against AI's near-zero cost of generating volume, line-by-line review turns into an inefficient drain.

Even more frustrating is *how* AI edits. It has little instinct for minimal diffs. Ask it to add two lines of functionality, and it swallows the whole file and spits it back out with dozens of noisy changes: `big_model` renamed to `big_models`, comments subtly rephrased, indentation nudged. Harmless to the model, huge noise for a reviewer trying to verify two lines of logic.

So I shifted my attention upstream.

There is a powerful leverage effect here: **one bad line in a plan produces a hundred bad lines of code.** Conversely, if the plan is right, small coding bugs can be fixed by AI itself, caught by the compiler, or surfaced by tests. If the plan itself is wrong—wrong direction, wrong architecture, sloppy module boundaries—writing more code just accelerates you down the wrong road.

My workflow now looks like this:

- **High level:** I focus on architecture and design. Technical choices and overall direction are mine; AI can offer suggestions, but I make the call.
- **Mid level:** I focus on module decomposition and interfaces—what components a complex feature needs, how they communicate, and what abstractions hold them together. Here I have AI draft design docs and iterate with me until the plan feels genuinely solid.
- **Low level:** I touch concrete implementation less and less. Syntax details, API calls, and boilerplate belong to AI, verified by compilers and tests. Sometimes I just hand AI pseudocode describing the logic and let it translate into the target language.

**Humans guard upstream; AI charges downstream.** Upstream mistakes are enormously expensive and demand human judgment; downstream volume is high while correction costs are low, making it ideal for AI. In essence, it's the classic software-engineering split—architects set direction, engineers execute—except a growing share of the execution role is now handled by AI.

## The Boundary of Constraints—and What Humans Must Guard

All the constraints we've discussed—whether compiler-level or design-level—share one property: they catch *formal* errors. Type mismatches, memory unsafety, illegal state transitions—these can be enumerated by rules and verified automatically.

Yet there is one class of error that no constraint system can ever catch.

I once spent two weeks debugging a single issue. A trained policy deployed onto my robot arm kept slamming into the table, even though offline evaluation showed every single step's trajectory trend looking completely normal. It made no sense.

In the end, the bug was the placement of a single line: a variable assignment belonged on line 49 instead of line 51.

I was using relative-trajectory control, where every subsequent point in a rollout references the initial pose. That reference pose had to be captured *outside* the loop, not *inside* it. Placed inside the loop, the reference drifted on every tick and the trajectory fell apart.

No AI writing that code could catch this on its own. It doesn't feel how a physical arm moves in the real world, doesn't truly grasp what "relative trajectory" means physically, and doesn't intuit the consequences of misplacing that line. From its perspective, line 49 and line 51 are both syntactically valid, well-typed, and runnable. Neither Rust nor any stricter compiler could ever flag it.

That is the boundary of constraint systems: **they can guarantee formal correctness, never semantic correctness.** Judging semantic correctness requires understanding the intent behind the code, the real-world problem it solves, and the laws of the physical world.

Which leads to a more fundamental question: in human–AI collaboration, what is it that humans *must* guard?

Try a thought experiment. Suppose AI keeps advancing—suppose it masters every design pattern and architectural lesson, and suppose embodied AI eventually breaks through so it even gains genuine physical grounding. What remains uniquely irreplaceable for humans?

Flip the question around: imagine working with a willing collaborator who is vastly smarter and more knowledgeable than you. You ask them to help get something done. What can they *never* do for you?

The answer is remarkably simple: **knowing what you want.**

- You have to set the goal—at least the initial direction, even as it evolves along the way.
- You have to judge acceptance—whether the result is right, good enough, or ready, that standard lives with you.
- You have to steer mid-course—noticing drift, shifting priorities, changing your mind; only you can issue those signals.

This isn't because AI is dull or limited; it's structural to the nature of collaboration itself. There is a principal and an executor, and those responsibilities of the principal are structurally non-transferable.

The stronger AI gets, the more decisive this becomes. Once execution ceases to be the bottleneck, the bottleneck shifts to whether you can think through and articulate *what* should be built. For decades we spent most of our energy on "how to implement"; now that part can increasingly be delegated, pushing "what to implement" straight to center stage.

So the mindset the AI era really demands is knowing more clearly what you want, judging more sharply whether outputs are actually right, and steering more actively along the way. Those muscles used to be hidden behind "I still have to build it all myself." Now that the veil is lifted, they matter more than ever.

That, I think, is what humans must guard.
