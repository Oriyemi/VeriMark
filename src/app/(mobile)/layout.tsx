
export default function MobileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-[#FBE9CF] font-[Helvetica,Arial,sans-serif] text-[#40233D]">
      {children}
    </div>
  );
}
