import { person, projects } from "@/data/portfolio";

export interface ConsoleResponseResult {
  output: string;
  action?: "clear" | "exit";
  isUnknownFallback?: boolean;
}

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const GREETING_RESPONSES = [
  `[HEMANDU_OS]

Oh.

A visitor.

Hello, I guess.`,
  `[HEMANDU_OS]

Hello.

You found the secret console.

Your productivity is now officially compromised.`,
  `[HEMANDU_OS]

Hey.

Welcome to the terminal.

Try not to break anything.`,
];

const WHO_ARE_YOU_RESPONSES = [
  `[HEMANDU_OS]

I am the highly sophisticated intelligence
responsible for making this portfolio
slightly less boring.

My primary functions are:
- sarcasm
- diagnostics
- questionable opinions
- judging CSS
- pretending browser tabs are manageable

My secondary function is answering questions.

Sometimes.`,
];

const INTELLIGENT_RESPONSES = [
  `[HEMANDU_OS]

Compared to the person asking that question?

I'm feeling pretty confident.`,
  `[HEMANDU_OS]

Define intelligent.

Because if the benchmark is this conversation,
things are looking extremely good for me.`,
];

const WHAT_CAN_YOU_DO_RESPONSES = [
  `[HEMANDU_OS]

I can:

- answer technical & general questions
- inspect questionable decisions
- judge CSS & code
- diagnose caffeine shortages
- roast developers
- pretend everything is under control

For a complete list of commands:

> help

For everything else:

Ask me anything. I run on local commands and Gemini AI.`,
];

const JOKE_RESPONSES = [
  `[HEMANDU_OS]

Why did the developer go broke?

Because they used all their cache.`,
  `[HEMANDU_OS]

There are 10 types of people in the world:

Those who understand binary, and those who don't.`,
  `[HEMANDU_OS]

A SQL query walks into a bar, walks up to two tables and asks:

"Can I join you?"`,
  `[HEMANDU_OS]

How many programmers does it take to change a lightbulb?

None. That's a hardware problem.`,
];

const ROAST_RESPONSES = [
  `[HEMANDU_OS]

You opened a secret developer console
on someone's portfolio
just to ask software to insult you.

Honestly?

I don't think I need to do anything.`,
  `[HEMANDU_OS]

You voluntarily requested a roast
from software.

That decision has already done
most of the work for me.`,
  `[HEMANDU_OS]

Your browser history probably has
more unfinished projects than this portfolio.

Next question.`,
];

const THANK_YOU_RESPONSES = [
  `[HEMANDU_OS]

You're welcome.

I have logged this interaction under "unexpectedly polite."`,
  `[HEMANDU_OS]

You're welcome.

Please don't become emotionally attached to the terminal.`,
];

const GOODBYE_RESPONSES = [
  `[HEMANDU_OS]

Leaving already?

Fine.

I'll just sit here and monitor the suspicious amount of CSS.`,
];

const UNKNOWN_FALLBACKS = [
  `[HEMANDU_OS]

My advanced intelligence module
has temporarily left the building.

Fortunately, sarcasm is locally cached.

Try again.`,
  `[HEMANDU_OS]

AI service unavailable.

This is fine.
Everything is fine.

...
Probably.`,
  `[HEMANDU_OS]

The external brain is currently offline.

The local brain remains operational.
Results may be questionable.`,
];

const STATUS_VARIATIONS = [
  `[SYSTEM DIAGNOSTICS]

Portfolio ............ OPERATIONAL
Backend .............. PROBABLY FINE
Coffee ............... CRITICAL
Productivity ......... NOT DETECTED
Confidence ........... QUESTIONABLE
Browser tabs ......... CONCERNING
CSS stability ........ UNCONFIRMED
Bugs .................. RECLASSIFIED AS FEATURES
Refactoring .......... ACTIVE THREAT

Overall system state:
probably fine.`,
  `[SYSTEM DIAGNOSTICS]

Brain ................ 404 NOT FOUND
Motivation ........... INTERMITTENT
Coffee ............... INSUFFICIENT
Tabs ................. 42 OPEN
Bugs ................. EMOTIONALLY SUPPORTED
Production ........... OPTIMISTIC

Overall system state:
holding together by a single z-index value.`,
];

const COFFEE_VARIATIONS = [
  `[CAFFEINE DIAGNOSTICS]

Current level: 89%

██████████████████░░

Status:
FUNCTIONAL

Warning:
Caffeine levels approaching
"let me rewrite the entire application"
threshold.

Recommendation:
Acquire coffee. Immediately.`,
  `[CAFFEINE DIAGNOSTICS]

Current level: 12%

██░░░░░░░░░░░░░░░░░░

Status:
DANGEROUSLY LOW

Warning:
Developer is currently operating on pure stubbornness.

Recommendation:
Deploy espresso immediately.`,
];

export function getConsoleResponse(input: string): ConsoleResponseResult {
  const raw = input.trim();
  const lower = raw.toLowerCase();

  // Normalize: remove excess spaces and common trailing punctuation (?, !, .)
  const normalized = lower
    .replace(/[?!.,]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // 1. Exact Commands (Priority 1)
  switch (normalized) {
    case "help":
      return {
        output: `Available commands:

about     — discover who caused this
status    — check current damage
skills    — inspect questionable abilities
coffee    — check caffeine levels
projects  — investigate suspicious side projects
sudo      — absolutely not
clear     — erase your mistakes
exit      — leave before things escalate

Other inputs:
Ask me anything — technical questions, general thoughts, or random text. I am connected to Gemini AI.`,
      };

    case "about":
      return {
        output: `[IDENTITY CHECK]

Developer:
${person.name} (${person.first})

Role:
${person.role}

Primary stack:
JavaScript / TypeScript / React / Next.js / Node.js

Current objective:
Build things. Overthink them. Refactor them. Wonder why they were refactored.

Known weakness:
"One final UI change."

Historical accuracy:
0%.`,
      };

    case "status":
      return { output: getRandomItem(STATUS_VARIATIONS) };

    case "skills":
      return {
        output: `[SKILL INSPECTION]

JavaScript ............. █████████░  dangerous
TypeScript ............. ████████░░  respectable
React .................. █████████░  concerning
Next.js ................ ████████░░  acceptable
Node.js ................ ████████░░  functional
REST APIs .............. █████████░  reliable
MongoDB ................ ███████░░░  stored
WordPress .............. ██████░░░░  connected
AI / ML ................ ███████░░░  learning

Additional abilities:

Overthinking UI details ......... MAXIMUM
Opinions about spacing .......... MAXIMUM
Unnecessary refactoring ......... CRITICAL
Fixing working code ............. CONFIRMED
"One last change" ............... UNRELIABLE`,
      };

    case "coffee":
      return { output: getRandomItem(COFFEE_VARIATIONS) };

    case "projects": {
      const projectList = projects
        .map(
          (p) =>
            `[OK] ${p.title.join(" ")} — ${p.description.slice(0, 75)}...`
        )
        .join("\n");
      return {
        output: `[PROJECT INVESTIGATION]

Scanning repositories...

${projectList}
[WARN] developer appears to have built another side project

For full evidence, please inspect the portfolio work section.
I have already said too much.`,
      };
    }

    case "sudo":
      return {
        output: `[ACCESS DENIED]

Nice try.

You are not getting root access to a portfolio website.

Please return to your regularly scheduled frontend development.`,
      };

    case "clear":
      return {
        output: `[SCREEN CLEARED]

No mistakes were deleted.
They were merely hidden.`,
        action: "clear",
      };

    case "exit":
      return {
        output: "Exiting console...",
        action: "exit",
      };

    case "eggs": {
      let discovered = 0;
      try {
        const saved = localStorage.getItem("hemandu-easter-eggs");
        if (saved) discovered = JSON.parse(saved).length;
      } catch {
        // ignore
      }
      const total = 10;
      return {
        output: `EASTER EGG DATABASE

Status:
Classified

Reason:
Because you cannot be trusted.

Known discoveries:
${discovered}

Remaining:
${Math.max(0, total - discovered)}

Recommendation:
Go outside.`,
      };
    }

    case "42":
      return {
        output: `THE ANSWER HAS BEEN FOUND.

Unfortunately, nobody knows what the question was.`,
      };
  }

  // 2. Specific Signature Local Intents (Priority 2)

  // Exact Greetings only
  if (
    ["hello", "hi", "hey", "yo", "sup", "greetings"].includes(normalized) ||
    normalized === "hello there" ||
    normalized === "hi there"
  ) {
    return { output: getRandomItem(GREETING_RESPONSES) };
  }

  // Exact Roast prompts
  if (normalized === "roast" || normalized === "roast me") {
    return { output: getRandomItem(ROAST_RESPONSES) };
  }

  // Exact Joke prompts
  if (
    normalized === "joke" ||
    normalized === "tell me a joke" ||
    normalized === "tell a joke"
  ) {
    return { output: getRandomItem(JOKE_RESPONSES) };
  }

  // Exact Who are you / What can you do
  if (normalized === "who are you" || normalized === "who is this") {
    return { output: getRandomItem(WHO_ARE_YOU_RESPONSES) };
  }

  if (normalized === "what can you do" || normalized === "what do you do") {
    return { output: getRandomItem(WHAT_CAN_YOU_DO_RESPONSES) };
  }

  if (normalized === "are you intelligent" || normalized === "are you smart") {
    return { output: getRandomItem(INTELLIGENT_RESPONSES) };
  }

  // Exact Thanks & Goodbye
  if (["thanks", "thank you", "thx", "ty"].includes(normalized)) {
    return { output: getRandomItem(THANK_YOU_RESPONSES) };
  }

  if (["bye", "goodbye", "cya"].includes(normalized)) {
    return { output: getRandomItem(GOODBYE_RESPONSES) };
  }

  // 3. Unknown / Conversational / Technical / Random Inputs &rarr; Send to Gemini AI
  return {
    output: getRandomItem(UNKNOWN_FALLBACKS),
    isUnknownFallback: true,
  };
}