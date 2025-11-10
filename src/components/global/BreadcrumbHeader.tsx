// // src/components/layout/BreadcrumbHeader.tsx

// import {
//     Breadcrumb,
//     BreadcrumbItem,
//     BreadcrumbLink,
//     BreadcrumbList,
//     BreadcrumbPage,
//     BreadcrumbSeparator,
// } from "@/components/ui/breadcrumb";
// import { Separator } from "@/components/ui/separator";
// import { SidebarTrigger } from "@/components/ui/sidebar";

// interface BreadcrumbHeaderProps {
//     items: { label: string; href?: string }[];
// }

// export function BreadcrumbHeader({ items }: BreadcrumbHeaderProps) {
//     return (
//         <header className="flex h-16 shrink-0 items-center gap-2">
//             <div className="flex items-center gap-2 px-4">
//                 <SidebarTrigger className="-ml-1" />
//                 <Separator
//                     orientation="vertical"
//                     className="mr-2 data-[orientation=vertical]:h-4"
//                 />
//                 <Breadcrumb>
//                     <BreadcrumbList>
//                         {items.map((item, index) => (
//                             <BreadcrumbItem key={index}>
//                                 {item.href ? (
//                                     <BreadcrumbLink href={item.href}>{item.label}</BreadcrumbLink>
//                                 ) : (
//                                     <BreadcrumbPage>{item.label}</BreadcrumbPage>
//                                 )}
//                                 {index < items.length - 1 && (
//                                     <BreadcrumbSeparator className="hidden md:block" />
//                                 )}
//                             </BreadcrumbItem>
//                         ))}
//                     </BreadcrumbList>
//                 </Breadcrumb>
//             </div>
//         </header>
//     );
// }


// src/components/layout/BreadcrumbHeader.tsx

"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ThemeSwitcher } from "./ThemeSwitcher";

export function BreadcrumbHeader() {
  const pathname = usePathname();

  // Split and clean up route path (e.g. /dashboard/projects/123)
  const segments = pathname
    .split("/")
    .filter((segment) => segment && segment !== "(main)");

  // Helper to build cumulative paths
  const buildHref = (index: number) =>
    "/" + segments.slice(0, index + 1).join("/");

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 w-full justify-between">
      <div className="flex items-center gap-2 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4"
        />
        <Breadcrumb>
          <BreadcrumbList>
            {segments.map((segment, index) => {
              const label =
                segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase();

              const isLast = index === segments.length - 1;

              return (
                <BreadcrumbItem key={index}>
                  {!isLast ? (
                    <BreadcrumbLink asChild>
                      <Link href={buildHref(index)}>{label}</Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{label}</BreadcrumbPage>
                  )}
                  {!isLast && (
                    <BreadcrumbSeparator className="hidden md:block" />
                  )}
                </BreadcrumbItem>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
        <ThemeSwitcher />
    </header>
  );
}
