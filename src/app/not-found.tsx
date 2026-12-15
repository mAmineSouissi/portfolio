import Image from "next/image";
import Link from "next/link";
import Window from "@/components/surface/Window";

export const metadata = { title: "404: route not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center p-5">
      <Window title="404.log" right={<span className="t-com">error</span>} className="w-full max-w-2xl">
        <div className="grid items-center gap-6 p-6 sm:grid-cols-[14rem_1fr] sm:p-8">
          <Image
            src="/lost.png"
            alt="Illustrated Amine holding a map upside down, lost"
            width={224}
            height={224}
            priority
            className="mx-auto h-56 w-56 rounded-[var(--sc-r-md)] bg-[#e8e0d2] object-contain p-2"
          />
          <div className="code">
            <p className="t-com">{"// GET this route"}</p>
            <h1 className="headline mt-2 text-[clamp(2.4rem,7vw,4rem)] text-[var(--sc-ink)]">404</h1>
            <p className="mt-2 font-sans text-lg text-[var(--sc-ink-soft)]">
              Even I can&apos;t find this page, and I wrote the router.
            </p>
            <Link href="/" className="btn btn--primary mt-6 inline-flex">
              cd ~ &nbsp;← back home
            </Link>
          </div>
        </div>
      </Window>
    </main>
  );
}
