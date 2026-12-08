import Link from "next/link";
import {
  AtSignIcon,
  Building2Icon,
  KanbanIcon,
  MessagesSquareIcon,
} from "lucide-react";
import { AppHeader } from "@app/components/app-header";
import { HomeHeroActions } from "@app/components/home-hero-actions";
import { HomeLaneDemo } from "@app/components/home-lane-demo";

const ctaClassName =
  "inline-flex h-12 shrink-0 items-center justify-center rounded-lg px-6 text-base font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

const steps = [
  {
    title: "Talk it through",
    description:
      "Discuss work in team channels or direct messages, with everyone who needs to be there.",
  },
  {
    title: "Turn a message into a task",
    description:
      "When a decision is made, create a task from the message with an owner and a due date.",
  },
  {
    title: "Track it to done",
    description:
      "Move tasks across your board and see what is waiting, in progress and finished.",
  },
];

const features = [
  {
    icon: MessagesSquareIcon,
    title: "Channels and direct messages",
    description:
      "Keep conversations organized by team or project, and reach anyone in your company directly.",
  },
  {
    icon: KanbanIcon,
    title: "Task boards",
    description:
      "Plan work in lanes, assign owners and set due dates without leaving the conversation.",
  },
  {
    icon: AtSignIcon,
    title: "Mentions that reach the right person",
    description:
      "Mention a teammate in a message or a task and they get notified where they work.",
  },
  {
    icon: Building2Icon,
    title: "One workspace per organization",
    description:
      "Invite your colleagues to your organization and manage who can see what.",
  },
];

export default function Home() {
  return (
    <>
      <AppHeader />
      <main className="flex-1 bg-lane-paper text-lane-ink">
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_5.5rem,var(--lane-mist)_5.5rem,var(--lane-mist)_calc(5.5rem+1px))] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
          />
          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:pt-24 lg:pb-28">
            <div className="flex flex-col gap-6">
              <h1 className="font-heading text-[2.5rem] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance sm:text-6xl lg:text-7xl">
                Where your team talks, and work gets done.
              </h1>
              <p className="max-w-[34rem] text-base leading-relaxed text-lane-ink/75 sm:text-lg">
                Worklane brings company chat and task tracking together. A
                decision made in a conversation becomes a task with an owner and
                a due date, in the same place.
              </p>
              <HomeHeroActions />
            </div>
            <HomeLaneDemo />
          </div>
        </section>

        <section
          aria-labelledby="how-it-works"
          className="border-t border-lane-mist bg-lane-surface"
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <h2
              id="how-it-works"
              className="max-w-xl font-heading text-3xl leading-tight font-bold tracking-[-0.02em] text-balance sm:text-4xl"
            >
              From conversation to finished work
            </h2>
            <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-4 md:flex-col">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-lane-cobalt font-heading text-base font-bold text-lane-cobalt">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-heading text-lg font-semibold">
                      {step.title}
                    </h3>
                    <p className="leading-relaxed text-lane-ink/70">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          aria-labelledby="features"
          className="border-t border-lane-mist"
        >
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:py-24">
            <h2
              id="features"
              className="font-heading text-3xl leading-tight font-bold tracking-[-0.02em] text-balance sm:text-4xl"
            >
              Everything your team needs to stay in step
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10">
              {features.map(({ icon: Icon, title, description }) => (
                <li
                  key={title}
                  className="flex gap-4 border-b border-dashed border-lane-ink/20 py-6 first:pt-0 sm:[&:nth-child(2)]:pt-0"
                >
                  <Icon className="mt-0.5 size-5 shrink-0 text-lane-cobalt" />
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-heading text-lg font-semibold">
                      {title}
                    </h3>
                    <p className="leading-relaxed text-lane-ink/70">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-lane-ink text-lane-paper">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:py-20">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-3xl leading-tight font-bold tracking-[-0.02em] text-balance sm:text-4xl">
                Bring your team into one lane
              </h2>
              <p className="max-w-md leading-relaxed text-lane-paper/70">
                Create a workspace for your organization and invite your
                colleagues in a few minutes.
              </p>
            </div>
            <Link
              href="/auth/register"
              className={`${ctaClassName} bg-lane-amber text-lane-on-amber hover:bg-lane-amber/90`}
            >
              Create your workspace
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-lane-mist bg-lane-paper pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 text-sm text-lane-ink/60 sm:px-6">
          © Worklane
        </div>
      </footer>
    </>
  );
}
