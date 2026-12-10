import Link from "next/link";
import {
  Building2Icon,
  ImageIcon,
  LockIcon,
  MessageCircleIcon,
  MessagesSquareIcon,
  SmartphoneIcon,
  UserCogIcon,
} from "lucide-react";
import { AppHeader } from "@app/components/app-header";
import { HomeChatPreview } from "@app/components/home-chat-preview";
import { buttonVariants } from "@components/ui/button";

const ctaClassName = "h-12 px-6 text-base";

const features = [
  {
    icon: MessageCircleIcon,
    title: "Direct messages",
    description:
      "Message anyone in your organization one-to-one. The conversation stays between the two of you.",
  },
  {
    icon: LockIcon,
    title: "Private groups",
    description:
      "Admins create groups and choose who is in them. Only those members can read the group's messages.",
  },
  {
    icon: Building2Icon,
    title: "Organizations",
    description:
      "Give each organization a name, photo and description. Search, filter and switch between list and grid views.",
  },
  {
    icon: UserCogIcon,
    title: "Member management",
    description:
      "Admins add people by name and remove them. A removed member also leaves every group in the organization.",
  },
  {
    icon: MessagesSquareIcon,
    title: "Rich conversations",
    description:
      "Reply in threads, react to messages, share files and format text, with live typing indicators and read status.",
  },
  {
    icon: ImageIcon,
    title: "Photos for everyone",
    description:
      "People, groups and organizations have photos. Tap any photo to open it full screen.",
  },
  {
    icon: SmartphoneIcon,
    title: "Made for your phone",
    description:
      "A mobile-first layout with pull to refresh, light and dark modes and six color themes.",
  },
];

const steps = [
  {
    title: "Create an organization",
    description:
      "Add a name, a photo and a short description. You are its admin.",
  },
  {
    title: "Add your team",
    description:
      "Find colleagues by name and add them. Put the right people into groups.",
  },
  {
    title: "Start talking",
    description:
      "Open a direct message with anyone, or post in a group only its members can see.",
  },
];

export default function Home() {
  return (
    <>
      <AppHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-b from-primary/10 to-transparent"
          />
          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pt-24 lg:pb-28">
            <div className="flex flex-col gap-6">
              <h1 className="font-heading text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
                Private chat for your organization.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Message colleagues one-to-one, keep group conversations to the
                people who need them, and decide who belongs to your
                organization.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/organizations"
                  className={buttonVariants({ className: ctaClassName })}
                >
                  Open organizations
                </Link>
                <Link
                  href="/auth/register"
                  className={buttonVariants({
                    variant: "outline",
                    className: ctaClassName,
                  })}
                >
                  Create an account
                </Link>
              </div>
            </div>
            <HomeChatPreview />
          </div>
        </section>

        <section aria-labelledby="features" className="border-t bg-card">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <h2
              id="features"
              className="max-w-xl font-heading text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl"
            >
              What you can do in Worklane
            </h2>
            <ul className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-heading text-lg font-semibold">
                      {title}
                    </h3>
                    <p className="leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="how-it-works" className="border-t">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <h2
              id="how-it-works"
              className="max-w-xl font-heading text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl"
            >
              Up and running in three steps
            </h2>
            <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-4 md:flex-col">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-primary font-heading text-base font-bold text-primary">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-heading text-lg font-semibold">
                      {step.title}
                    </h3>
                    <p className="leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:py-20">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
                Bring your team into one place
              </h2>
              <p className="max-w-md leading-relaxed text-primary-foreground/80">
                Create an organization, add your colleagues and start the first
                conversation in a few minutes.
              </p>
            </div>
            <Link
              href="/auth/register"
              className={buttonVariants({
                variant: "secondary",
                className: ctaClassName,
              })}
            >
              Create your organization
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 text-sm text-muted-foreground sm:px-6">
          © Worklane
        </div>
      </footer>
    </>
  );
}
