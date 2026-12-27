export const metadata = {
  title: 'Mobile Hub | SiWiFy',
};

export default function MobileHubPage() {
  return (
    <main className="h-screen bg-slate-950">
      <iframe
        title="Mobile Hub"
        src="/apps/mobile-hub/index.html"
        className="h-full w-full border-0"
      />
    </main>
  );
}
