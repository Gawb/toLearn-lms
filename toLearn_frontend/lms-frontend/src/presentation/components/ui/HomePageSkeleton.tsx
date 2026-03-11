export function HomePageSkeleton() {
    return (
        <div className="min-h-screen bg-background text-white animate-pulse">
            {/* Hero Skeleton */}
            <div className="py-20 px-6 text-center border-b border-gray-800">
                <div className="h-12 w-3/4 mx-auto bg-gray-800 rounded mb-6"></div>
                <div className="h-6 w-1/2 mx-auto bg-gray-800/50 rounded mb-8"></div>
                <div className="h-12 w-48 mx-auto bg-gray-700 rounded-full"></div>
            </div>

            {/* Courses Grid Skeleton */}
            <div className="max-w-7xl mx-auto p-10">
                <div className="h-8 w-64 bg-gray-800 rounded mb-8"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-background-card p-6 rounded-2xl border border-background-border h-[300px] flex flex-col">
                            <div className="h-6 w-3/4 bg-gray-700 rounded mb-4"></div>
                            <div className="h-4 w-full bg-gray-700/50 rounded mb-2"></div>
                            <div className="h-4 w-5/6 bg-gray-700/50 rounded mb-auto"></div>
                            <div className="h-10 w-full bg-gray-800 rounded mt-4"></div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
