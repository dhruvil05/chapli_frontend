import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useState } from 'react';

const MainLayout = () => {
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    const toggleMobileSidebar = () => {
        setMobileSidebarOpen(!mobileSidebarOpen);
    };

    return (
        <div className="h-screen flex flex-col">
            <Header toggleSidebar={toggleMobileSidebar} />

            <div className="flex flex-1 overflow-hidden">
                <Sidebar isOpen={mobileSidebarOpen} closeSidebar={() => setMobileSidebarOpen(false)} />

                <main className="flex-1 overflow-auto bg-gray-50">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default MainLayout;