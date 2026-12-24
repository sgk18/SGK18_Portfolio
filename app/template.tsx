/** A thin line sweeps under the navbar on each page change. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden="true" className="route-sweep pointer-events-none fixed inset-x-0 top-16 z-[45] h-[3px] origin-right bg-bloom" />
      {children}
    </>
  );
}
