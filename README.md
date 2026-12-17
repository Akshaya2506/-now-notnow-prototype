# Now/NotNow · AI layer prototype (React)

A clickable prototype, built in **React 19 with Vite**, exploring how an AI feature in **Now/NotNow**, an ADHD-friendly productivity app, can earn the *right amount* of trust.

**AI suggests. You decide.**

![Prototype screenshot](public/poster.jpg)

▶ [Watch the 55-second walkthrough](public/walkthrough.mp4)

## What it does

1. **Gentle nudge.** A lock-screen notification for days when even opening the app feels hard. "Later today" and "Not today" are as easy to tap as "Open".
2. **Home, calm and clear (2026 style).** Liquid-glass cards over a still colour wash, bold greeting. No check-in screen first. The Now/NotNow icon is the voice nudge (spoken, with the words written beside it). One main "Tap to talk" button, quiet type / photo links, two quick prompts ("I'm overwhelmed", "Plan my morning") and one explained "small win" with a 2-minute focus start. Left-aligned text, nothing hidden off-screen, a still background tinted by energy.
3. **Add a task: speak (default), type or photo.** Speak it, or snap a handwritten note. The person checks what the AI heard or read (unsure words are highlighted), then the AI breaks it into small steps with a time estimate, an energy tag and a confidence label. Any step can be edited or deleted (with Undo), and the person can add their own (marked "Added by you").
4. **Swipe to sort.** Swipe right for Now, left for Not now, one card at a time, no buttons. Keyboard: arrow keys. The AI's view appears only after the person swipes. Undo is one tap.
5. **Tasks tab: everything you have.** Existing tasks plus new ones, as Now and Not now tabs. Each Now task says whether it fits your current energy ("Good match for your energy" / "Heavier than your energy now"). At most 5 Now tasks, no-guilt wording ("Waiting for you"), and one tap moves a task between lists.
6. **Statistics, illustrated.** A Venn diagram of you and the AI (overlap = agreed), a calm weekly line chart, a Now / parked ring and an energy wave. No scores, no red.
7. **Profile.** In the Now/NotNow design: voice nudge on/off, nudge times, calm mode. No streaks.

The bottom tab bar works: Home, Tasks, Stats, Profile.

Switch on **Show HCI notes** to see the design reasoning on each screen.

## Human-AI interaction principles

| Principle | Where it shows up |
|---|---|
| Trust calibration | "Confident" / "Rough guess" label on every AI step |
| Explainable AI, progressive disclosure | A short "Why these steps?" reason, only when asked |
| Human-in-the-loop | Every step can be kept, dropped or edited (name, time, energy), and the person can add their own steps |
| Cognitive forcing function | The AI's view stays hidden until the person decides |
| Avoiding over-reliance and automation bias | Overruling the AI is easy and never penalised |
| Autonomy-preserving nudge | Declining the nudge is as easy as accepting it; no streaks or guilt |
| Multimodal input with verification | Speak or photo input, then "Check what I heard / read" with unsure words highlighted |
| Neuro-inclusive calm UI | Flow progress bar, no red badges, one main action per screen, reduced-motion support, Not now in lavender (rest, not failure) |
| Voice-first capture | Mic is the default and the biggest control on Home; the nudge can be spoken aloud |
| Energy-adaptive AI | The check-in changes the AI's suggestions: Low energy gives one tiny Now step, Energized gives most short steps |
| Proactive but bounded AI | One suggestion at a time, with its reason, easy to skip; never a feed |
| Task initiation support | "Just 2 minutes" focus timer; stopping is framed as fine |
| Readable by default | All text at least 13–14px, greys pass WCAG AA contrast, one quiet meta line per task instead of chips, a Larger text switch in Profile |
| Complementarity | The reflection screen shows how person and AI worked together |
| Bounded output (cognitive load) | At most 5 Now tasks, however many steps the AI generates |

## Project structure

```
src/
  App.jsx              state (useReducer) and screen flow
  data.js              scripted AI steps, energy levels, HCI notes
  styles.css           Now/NotNow design system (teal #1BA8A6, Inter)
  components/
    PhoneShell.jsx     phone frame, app bar, tab bar
    NotesPanel.jsx     side panel with HCI notes and controls
    Chips.jsx          time, energy and AI-confidence chips
    Icons.jsx          inline SVG icons and the Now/NotNow logo mark
  screens/
    Nudge.jsx          1. lock-screen nudge
    Home.jsx           2. voice-first home: spoken nudge + big mic
    AddTask.jsx        3. speak (default) / type / photo, then AI breakdown (keep / drop / rename)
    SortTasks.jsx      4. swipe to sort (pointer events, keyboard arrows, undo)
    MyTasks.jsx        5. Now and Not now tabs
    Reflection.jsx     6. statistics: Venn, week chart, ring, energy wave (SVG)
    Profile.jsx        7. profile and settings
```

## Run it locally

Needs [Node.js](https://nodejs.org) 20 or later.

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Deploy

`.github/workflows/deploy.yml` builds the app and publishes it to GitHub Pages on every push to `main`. In the repository, set **Settings → Pages → Source** to **GitHub Actions**.

## How I'd test it

A between-subjects study.

- **IV:** the AI's view shown before vs after the person's own choice.
- **DV:** appropriate reliance (following the AI when it is right, overruling it when it is wrong), plus NASA-TLX for workload.

## Notes

- Concept prototype. The AI responses, voice transcript and photo text are scripted (the spoken nudge uses the device's real text-to-speech) in `src/data.js`; there is no live model, speech recognition or text reading. This AI layer has not been tested with users yet.
- The earlier Now/NotNow research and beta results are in the case study on my portfolio.
- Built with Claude as a coding partner. Design decisions, research framing and the HCI reasoning are mine.

**Lalitha Akshaya Sankar** · Human-AI interaction researcher, designer & app developer · [LinkedIn](https://www.linkedin.com/in/lalithaakshaya-uxui/)
