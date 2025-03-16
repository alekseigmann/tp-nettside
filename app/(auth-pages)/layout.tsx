export default function AuthPagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-screen min-h-screen items-center justify-center bg-white">
      <div className="w-full max-w-md px-4 py-8">{children}</div>
    </div>
  );
}
