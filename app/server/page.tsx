import Link from "next/link";

export default function ServerPage() {
  return (
    <main className="p-8 flex flex-col gap-4 mx-auto max-w-2xl">
      <h1 className="text-4xl font-bold text-center">Convex + Next.js</h1>
      <div className="flex flex-col gap-4 bg-slate-200 dark:bg-slate-800 p-4 rounded-md">
        <h2 className="text-xl font-bold">Server components</h2>
        <p className="text-sm">
          Use{" "}
          <code className="font-mono text-xs bg-background/50 px-1 rounded">
            preloadQuery
          </code>{" "}
          from{" "}
          <code className="font-mono text-xs bg-background/50 px-1 rounded">
            convex/nextjs
          </code>{" "}
          when you add queries under{" "}
          <code className="font-mono text-xs bg-background/50 px-1 rounded">
            convex/
          </code>
          . See{" "}
          <a
            href="https://docs.convex.dev/client/react/nextjs/server-rendering"
            className="underline hover:no-underline"
          >
            Server Rendering
          </a>
          .
        </p>
      </div>
      <Link href="/" className="underline hover:no-underline text-center text-sm">
        Back to home
      </Link>
    </main>
  );
}
