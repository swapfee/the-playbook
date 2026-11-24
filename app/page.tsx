import Link from "next/link";
import { redirect } from "next/navigation";
import { getAccess } from "../lib/auth/access";
import { LOGIN_PATH, PLAYBOOK_PATH } from "../lib/auth/routes";
import { presentationShell } from "../src/presentation-data";
import AnimatedWords from "../src/components/AnimatedWords";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Public cover. It carries only the title copy; lessons stay behind /playbook.
// Signed-in members skip it and open on the table of contents; "/?cover" is how
// Back from the contents still reaches it.
export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ cover?: string }>;
}) {
  const params = await searchParams;
  const access = await getAccess();
  if (access.ok && params.cover === undefined) redirect(PLAYBOOK_PATH);

  const signedIn = access.ok || (!access.ok && access.reason === "inactive");
  const { words, text } = presentationShell;

  return (
    <main className="presentation-shell">
      <div className="presentation-stage">
        <header className="presentation-account" aria-label="Account controls">
          <Link
            className="presentation-account__signout"
            href={signedIn ? PLAYBOOK_PATH : LOGIN_PATH}
          >
            <span>{signedIn ? "Open playbook" : "Sign in"}</span>
          </Link>
        </header>

        <div className="presentation-slides">
          <section className="slide cover-slide slide--active">
            <div className="cover-content">
              <h1 className="cover-title">
                <span>
                  <AnimatedWords words={words.title} startDelay={0} />
                </span>
              </h1>
              <div className="cover-hairline" />
              <p className="cover-subtitle">
                <AnimatedWords words={words.subtitle} startDelay={1.4} />
              </p>
            </div>

            <Link className="begin-control" href={signedIn ? PLAYBOOK_PATH : LOGIN_PATH}>
              <span>{text[1]}</span>
              <span aria-hidden="true" className="begin-arrow">
                {text[2]}
              </span>
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
