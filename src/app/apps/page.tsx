export const metadata = {
  title: 'Applications | SiWiFy',
  description: 'SiWiFy application portfolio',
};

export default function ApplicationsPage() {
  const applications = [
    {
      id: 'mobile-hub',
      name: 'Mobile Hub',
      description: 'Mobile store catalog, branches, inventory and sales tools.',
      href: '/apps/mobile-hub',
      status: 'Integrated',
    },
  ];

  return (
    <main className="min-h-screen bg-[#09101f] px-5 py-16 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-amber-400">
          SiWiFy Applications
        </p>
        <h1 className="text-4xl font-bold">Applications</h1>
        <p className="mt-3 max-w-2xl text-slate-300">
          Applications available as part of the SiWiFy platform.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {applications.map((application) => (
            <article key={application.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-xl font-semibold">{application.name}</h2>
                <span className="rounded-full border border-amber-400/30 px-3 py-1 text-xs text-amber-300">
                  {application.status}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-400">{application.description}</p>
              <a
                href={application.href}
                className="mt-5 inline-flex rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950"
              >
                Open
              </a>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
