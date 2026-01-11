"use client";

import React, { useState } from "react";
import { Building2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { User } from "better-auth";
import { CreateOrganizationDialog } from "@/app/(main)/organization/_components/CreateOrganizationDialog";

type Organization = {
  id: string;
  name: string;
  logo: string;
  slug: string;
  metadata?: string;
  createdAt: Date;
};

type OrganizationsProps = {
  organizations: Organization[];
  user: User | null;
};

export function Organizations({ organizations, user }: OrganizationsProps) {
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(
    organizations.length > 0 ? organizations[0] : null
  );
  const router = useRouter();

  const handleSelectOrg = (org) => {
    setSelectedOrg(org);
    router.push(`/organization/${org.slug}`);
  };

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Organizations</SidebarGroupLabel>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton>
                <Building2 />
                <span>
                  {selectedOrg ? selectedOrg.name : "Select organization"}
                </span>
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {organizations.map((org) => (
                <DropdownMenuItem
                  key={org.id}
                  onClick={() => handleSelectOrg(org)}
                  aria-selected={selectedOrg?.id === org.id}
                  className="flex items-center space-x-2"
                >
                  <Image
                    height={20}
                    width={20}
                    src={org.logo}
                    alt={`${org.name} logo`}
                    className="w-5 h-5 rounded object-cover"
                  />
                  <span>{org.name}</span>
                </DropdownMenuItem>
              ))}
              {user && (
                <div className="px-2 py-1 border-t mt-2 border-muted">
                  <CreateOrganizationDialog userId={user.id} />
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
