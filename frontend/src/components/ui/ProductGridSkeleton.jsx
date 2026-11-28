export default function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-[3/4] bg-[#F5F0E8]" />
          <div className="mt-4 h-3 w-3/4 bg-neutral-200" />
          <div className="mt-3 h-3 w-1/3 bg-neutral-200" />
        </div>
      ))}
    </div>
  );
}