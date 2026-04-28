"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ClaimSubmissionForm } from "@/components/claim-submission-form"
import { ClaimStatusTracker } from "@/components/claim-status-tracker"
import { OfficerDashboard } from "@/components/officer-dashboard"
import { AdminDashboard } from "@/components/admin-dashboard"
import { Logo } from "@/components/logo"

export function HarvestHelpDashboard() {
  return (
    <div className="w-full">
        <header className="mb-8 flex flex-col items-center text-center">
            <Logo />
            <h1 className="mt-4 text-4xl md:text-5xl font-bold font-headline tracking-tight text-primary-foreground text-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                HarvestHelp
            </h1>
            <p className="mt-2 text-lg text-primary-foreground/90 text-shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
                Report your crop loss in 5 minutes. Get the help you deserve.
            </p>
        </header>

      <Tabs defaultValue="farmer" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-primary/20 backdrop-blur-sm h-14">
          <TabsTrigger value="farmer" className="h-12 text-base">Farmer</TabsTrigger>
          <TabsTrigger value="officer" className="h-12 text-base">Officer</TabsTrigger>
          <TabsTrigger value="admin" className="h-12 text-base">Admin</TabsTrigger>
        </TabsList>
        <TabsContent value="farmer" className="mt-6">
          <div className="space-y-6">
            <ClaimSubmissionForm />
            <ClaimStatusTracker />
          </div>
        </TabsContent>
        <TabsContent value="officer" className="mt-6">
          <OfficerDashboard />
        </TabsContent>
        <TabsContent value="admin" className="mt-6">
          <AdminDashboard />
        </TabsContent>
      </Tabs>
    </div>
  )
}
