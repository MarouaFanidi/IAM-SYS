'use client'

import * as React from "react";
import NavbarComponent from "../components/Navbar";
import { SidebarMenu } from "../components/Sidebar";


// export const metadata: Metadata = {
//     title: 'Home',
//     description: 'Home Page',
// }
function RootLayout({ children }: {
    children: React.ReactNode;
}) {
    const [collapsed, setCollapsed] = React.useState(false);

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Sidebar - Full height */}
            <div className="hidden sm:block">
                <SidebarMenu collapsed={collapsed} />
            </div>

            <div className="flex flex-col flex-1 overflow-hidden">
                {/* Navbar - Next to sidebar */}
                <NavbarComponent onToggleSidebar={() => setCollapsed(!collapsed)} />
                
                {/* Main content */}
                <main className="flex-1 overflow-auto bg-white p-[20px]">
                    {children}
                </main>
            </div>
        </div>
    );
}


export default RootLayout;
