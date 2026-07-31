export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-[page-transition_0.6s_ease-out_forwards]">
      {children}
    </div>
  );
}
