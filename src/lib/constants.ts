import {
  Home,
  Settings,
  Users,
  Folder,
  BarChart,
  Shield,
} from "lucide-react";


export const navMain = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
    isActive: true,
  },
  {
    title: "Automations",
    url: "/automations",
    icon: BarChart,
    isActive: true,
  },
  {
    title: "Channels",
    url: "/channels",
    icon: BarChart,
    isActive: true,
  },
 
  {
    title: "Account",
    url: "/account",
    icon: Settings,
    items: [
      { title: "General", url: "/Account" },
      { title: "Billing", url: "/billing" },
    ],
  },
];

