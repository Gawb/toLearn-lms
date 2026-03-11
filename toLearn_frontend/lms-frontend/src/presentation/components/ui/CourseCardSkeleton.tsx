export function CourseCardSkeleton() {
    return (
        <div className="bg-background-card p-6 rounded-lg border border-background-border h-full flex flex-col animate-pulse">
            <div className="h-8 bg-gray-700 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-700 rounded w-5/6 mb-4 mt-1"></div>

            <div className="flex justify-between items-center mb-6 mt-auto">
                <div className="h-4 bg-gray-700 rounded w-1/3"></div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700 space-y-3">
                <div className="flex justify-between items-center">
                    <div className="h-3 bg-gray-700 rounded w-1/4"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/6"></div>
                </div>
                <div className="h-2 bg-gray-700 rounded-full w-full"></div>
            </div>
        </div>
    );
}
