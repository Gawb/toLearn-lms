export function CourseDetailsSkeleton() {
    return (
        <div className="min-h-screen bg-background text-white p-6 animate-pulse">
            {/* Back Link Skeleton */}
            <div className="h-6 w-32 bg-gray-700/50 rounded mb-4"></div>

            {/* Header Skeleton */}
            <div className="bg-background-card p-6 rounded-xl border border-background-border mb-6">
                <div className="flex justify-between items-start mb-4">
                    <div className="w-2/3">
                        <div className="h-4 w-24 bg-gray-700/50 rounded mb-2"></div>
                        <div className="h-8 w-3/4 bg-gray-700 rounded mb-2"></div>
                        <div className="h-4 w-1/2 bg-gray-700/50 rounded"></div>
                    </div>
                </div>
                <div className="w-full bg-gray-800 h-3 rounded-full overflow-hidden mt-4">
                    <div className="h-full bg-gray-700 w-1/4"></div>
                </div>
            </div>

            <div className="flex gap-6 mt-8">
                {/* Sidebar Skeleton */}
                <div className="w-80 flex-shrink-0 hidden md:block">
                    <div className="bg-background-card rounded-xl border border-background-border h-[500px] p-4 space-y-4">
                        <div className="h-4 w-1/3 bg-gray-700/50 rounded mb-4"></div>
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="space-y-2">
                                <div className="h-10 w-full bg-gray-700/30 rounded"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Content Skeleton */}
                <div className="flex-1">
                    <div className="bg-background-card p-6 rounded-lg border border-background-border h-[400px] mb-6 relative overflow-hidden">
                        {/* Fake Video Player */}
                        <div className="w-full h-full bg-gray-800/50 rounded flex items-center justify-center">
                            <div className="w-16 h-16 rounded-full bg-gray-700/50"></div>
                        </div>
                    </div>

                    <div className="space-y-2 mb-6">
                        <div className="h-6 w-1/3 bg-gray-700 rounded"></div>
                        <div className="h-4 w-full bg-gray-700/50 rounded"></div>
                        <div className="h-4 w-5/6 bg-gray-700/50 rounded"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
