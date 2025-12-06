import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ChevronDownIcon, Home, Building2, Car, Briefcase, TrendingUp, Wallet, CreditCard, Banknote, Factory, Sprout, Menu } from "lucide-react";
import Link from "next/link";
import * as React from "react";

type Menu = {
    label: string
    name: string
    icon: React.ReactNode
    submenu?: Submenu[]
    href: string
}

type Submenu = {
    name: string
    icon: React.ReactNode
    href: string
}

export function SidebarMenu({ collapsed }: { collapsed: boolean }) {
    
    const menus: Menu[] = [
        {
            label: "",
            name: "Tableau de bord",
            icon: <Home size={15} className="mr-2" />,
            href: "/home",
        },
        {
            label: "",
            name: "Bâtiment",
            icon: <Building2 size={15} className="mr-2" />,
            href: "/home/batiments",
        },
        {
            label: "",
            name: "Terrain",
            icon: <Sprout size={15} className="mr-2" />,
            href: "/home/terrains",
        },
        {
            label: "",
            name: "Voitures",
            icon: <Car size={15} className="mr-2" />,
            href: "/home/voitures",
        },
        {
            label: "",
            name: "Projet Entreprise",
            icon: <Factory size={15} className="mr-2" />,
            href: "/home/projetEntreprise",
        },
        {
            label: "",
            name: "Projet Agricole",
            icon: <Sprout size={15} className="mr-2" />,
            href: "/home/projetAgricole",
        },
        {
            label: "",
            name: "Actions",
            icon: <TrendingUp size={15} className="mr-2" />,
            href: "/home/actions",
        },
        {
            label: "",
            name: "Compte Bancaire",
            icon: <Wallet size={15} className="mr-2" />,
            href: "/home/compteBancaire",
        },
        {
            label: "",
            name: "Crédit",
            icon: <CreditCard size={15} className="mr-2" />,
            href: "/home/credit",
        },
        {
            label: "",
            name: "Pret",
            icon: <Banknote size={15} className="mr-2" />,
            href: "/home/pret",
        },
    ];

    const uniqueLabels = Array.from(new Set(menus.map((menu) => menu.label)));

    return (
        <ScrollArea className={cn(
            "fixed top-0 left-0 h-screen bg-gradient-to-b from-slate-900 to-slate-800 shadow-sm transition-all duration-300 z-40 border-r border-slate-700 [&>div]:!overflow-y-auto [&>div]:scrollbar-none [&>div]:[-ms-overflow-style:none] [&>div]:[scrollbar-width:none] [&>div::-webkit-scrollbar]:hidden",
            collapsed ? "w-[70px]" : "w-[260px]"
        )}>
            <div className={cn("mt-6 pb-6", collapsed ? "px-2" : "px-4")}>
                {uniqueLabels.map((label, index) => (
                    <React.Fragment key={label}>
                        {label && !collapsed && (
                            <p className={`mx-4 mb-3 text-[13px] text-left tracking-wider font-bold text-gray-400 ${index > 0 ? 'mt-5' : ''}`}>
                                {label}
                            </p>
                        )}
                        {menus
                            .filter((menu) => menu.label === label)
                            .map((menu) => (
                                <React.Fragment key={menu.name}>
                                    {menu.submenu && menu.submenu.length > 0 ? (
                                        <Accordion
                                            key={menu.name}
                                            type="single"
                                            className="mt-[-10px] mb-[-10px] p-0 font-normal"
                                            collapsible
                                        >
                                            <AccordionItem value="item-1" className="m-0 p-0 font-normal">
                                                <AccordionTrigger>
                                                    <a key={menu.name} className="w-full flex justify-start text-xs font-normal h-10 bg-[whitesmoke] my-2 items-center p-4 hover:bg-primary hover:text-white dark:hover:bg-primary dark:hover:text-background rounded-md">
                                                        <div className={cn("flex justify-between w-full [&[data-state=open]>svg]:rotate-180")}>
                                                            <div className="flex items-center">
                                                                <div className="w-6">{menu.icon}</div>
                                                                {!collapsed && <span>{menu.name}</span>}
                                                            </div>
                                                            {!collapsed && <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" />}
                                                        </div>
                                                    </a>
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    {menu.submenu.map((submenu) => (
                                                        <Link key={submenu.name} href={submenu.href} className="text-gray-400 mt-0 mb-0 flex text-xs h-10 bg-[whitesmoke] dark:bg-background dark:hover:bg-primary dark:hover:text-background my-2 items-center p-4 hover:bg-primary hover:text-white rounded-md">
                                                            <div className="w-6">{submenu.icon}</div>
                                                            {!collapsed && <span>{submenu.name}</span>}
                                                        </Link>
                                                    ))}
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    ) : (
                                        <div key={menu.name}>
                                            <Link href={menu.href} className="group flex items-center text-sm h-11 my-1.5 px-3 text-gray-300 hover:text-white hover:bg-slate-700/50 active:bg-blue-600 rounded-lg transition-all duration-200 relative overflow-hidden">
                                                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 via-blue-600/5 to-blue-600/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                                <div className="w-6 relative z-10 text-blue-400 group-hover:text-blue-300">{menu.icon}</div>
                                                {!collapsed && <span className="relative z-10 font-medium">{menu.name}</span>}
                                            </Link>
                                        </div>
                                    )}
                                </React.Fragment>
                            ))}
                    </React.Fragment>
                ))}
            </div>
        </ScrollArea>
    );
}