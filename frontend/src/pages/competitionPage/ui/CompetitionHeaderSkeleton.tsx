function CompetitionHeaderSkeleton() {
  return (
    <div aria-label="대회 헤더" className="mb-8">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 animate-pulse rounded-full bg-gradient-to-r from-purple-200 to-pink-200" />
        <div className="flex-1">
          <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
          <div className="mt-2 h-6 w-64 animate-pulse rounded bg-gray-200" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex items-center gap-2">
            <div className="h-2 w-2 animate-pulse rounded-full bg-gray-200" />
            <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default CompetitionHeaderSkeleton;
