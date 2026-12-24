import { Logo } from "@/components/logo";

export default function CommonLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-10 sm:justify-center">
      <Logo />
      <div className="mt-8 w-full max-w-sm">{children}</div>
    </main>
  );
}
