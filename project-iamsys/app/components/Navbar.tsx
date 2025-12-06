'use client'

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import * as Icon from 'react-feather';
import { ThemeContext } from "./Provider";
import { SidebarMenu } from './Sidebar';



export default function NavbarComponent({ onToggleSidebar }: { onToggleSidebar?: () => void }) {

    const router = useRouter();
    const theme = useContext(ThemeContext);
    const { setTheme } = useTheme()


    const logout = () => {
        localStorage.removeItem('user');

        router.replace('/');
        router.refresh();
    }

    return (
        <header className="sticky top-0 z-50 flex flex-wrap sm:justify-start sm:flex-nowrap w-full bg-white border-b border-gray-200 text-gray-800 text-sm py-3.5 shadow-sm backdrop-blur-sm bg-white/95">
            <nav className="max-w-full w-full mx-auto px-6 sm:flex sm:items-center sm:justify-between" aria-label="Global">
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center">
                        <button
                            onClick={onToggleSidebar}
                            className="hidden sm:flex mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200"
                        >
                            <Menu size={20} />
                        </button>
                        <div className="sm:hidden">
                            <Sheet>
                                <SheetTrigger className='text-gray-700 p-2 hover:bg-gray-100 rounded-lg transition-all'><Menu /></SheetTrigger>
                                <SheetContent side={"left"} className="w-[280px] sm:w-[340px] bg-gradient-to-b from-slate-900 to-slate-800 border-slate-700">
                                    <SheetHeader>
                                        {/* <SheetTitle className='text-left text-xl font-bold ml-3 text-white'>Patrimoine</SheetTitle> */}
                                        <SheetDescription>
                                            <SidebarMenu collapsed={false} />
                                        </SheetDescription>
                                    </SheetHeader>
                                </SheetContent>
                            </Sheet>
                        </div>
                        <a className="flex-none text-xl ml-2 font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent" href="/dashboard">Gestion des Patrimoines</a>
                    </div>
                    <div className="flex items-center gap-3 relative z-50">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 px-4 py-2 font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200">
                                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">U</div>
                                    <span>Username</span>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="z-50">
                                <DropdownMenuItem onClick={() => logout()} className="text-red-400 py-2">
                                    <span><Icon.LogOut size={15} className="mr-2" /></span> Logout
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </nav>
        </header>
    );



}