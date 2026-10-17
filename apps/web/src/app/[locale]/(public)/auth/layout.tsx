export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className=" flex justify-center py-10 sm:items-center max-sm:pt-8">
      <div className="w-full max-w-5xl px-4">{children}</div>
    </main>
  );
}
