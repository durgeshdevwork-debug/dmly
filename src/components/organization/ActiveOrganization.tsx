"use client";
import React from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useActiveOrganization } from "@/lib/auth-client";

type Props = {};

const ActiveOrganization = (props: Props) => {
        const { data: organization, isLoading } = useActiveOrganization();
    
  return (
    <div>
      <Card className="max-w-4xl mx-auto space-y-6 p-6">
        <CardHeader className="flex items-center space-x-6">
          <Avatar className="w-24 h-24">
            <AvatarImage
              src={organization.logo}
              alt={organization.name}
            />
            <AvatarFallback>{organization.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl font-bold">
              {organization.name}
            </CardTitle>
            <p className="text-muted-foreground">
              {JSON.parse(organization.metadata).description ||
                "Organization description"}
            </p>
          </div>
        </CardHeader>
      </Card>
    </div>
  );
};

export default ActiveOrganization;
