
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function MainLayout() {
    return (
        <div className="min-h-screen bg-background text-white">
            <Navbar />
            <main className="container mx-auto py-4 px-4 sm:px-6 lg:px-8">
                <Outlet />
            </main>
        </div>
    );
}
