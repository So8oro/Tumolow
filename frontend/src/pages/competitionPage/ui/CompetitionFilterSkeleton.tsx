function CompetitionFilterSkeleton() {
  return (
    <div
      aria-label="대회 필터"
      className="mb-6 flex gap-2 overflow-x-auto pb-2"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-10 w-20 animate-pulse rounded-full bg-gray-200"
        />
      ))}
    </div>
  );
}

export default CompetitionFilterSkeleton;
