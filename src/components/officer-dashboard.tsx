"use client"

import Image from "next/image"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { placeholderImages } from "@/lib/placeholder-images"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Lightbulb, MapPin, ThumbsDown, ThumbsUp, User, Wheat, Wind } from "lucide-react"

const officerAvatar = placeholderImages.find(p => p.id === "officer-avatar-1")?.imageUrl || "";

const mockClaims = [
  {
    claimId: "HH20240720A",
    farmerName: "Ramesh Kumar",
    village: "Ramapura",
    cropType: "Rice",
    acres: 5,
    cause: "Pest Attack",
    date: "2024-07-20",
    status: "Pending",
    photos: [
      placeholderImages.find(p => p.id === "rice-paddy")?.imageUrl || "",
    ],
    aiAnalysis: {
      probableCause: "Bacterial Blight",
      severity: "High",
      suggestions: "Check for leaf yellowing and wilting. Inquire about recent weather patterns (high humidity). Collect leaf samples for lab testing if unsure."
    }
  },
  {
    claimId: "HH20240719B",
    farmerName: "Sita Devi",
    village: "Krishnapura",
    cropType: "Wheat",
    acres: 12,
    cause: "Drought",
    date: "2024-07-19",
    status: "Pending",
    photos: [
      placeholderImages.find(p => p.id === "wheat-field")?.imageUrl || "",
    ],
    aiAnalysis: {
      probableCause: "Severe Drought Stress",
      severity: "Critical",
      suggestions: "Verify soil moisture levels at multiple locations in the field. Check for widespread wilting and stunted growth. Assess nearby water sources."
    }
  }
];

export function OfficerDashboard() {
  return (
    <Card className="w-full bg-card/90 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center space-x-4">
          <Image src={officerAvatar} alt="Officer Avatar" width={60} height={60} className="rounded-full" data-ai-hint="person portrait" />
          <div>
            <CardTitle className="text-3xl font-headline">Officer Dashboard</CardTitle>
            <CardDescription>Review and manage incoming claims for your district.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {mockClaims.map((claim) => (
          <Card key={claim.claimId} className="bg-background/50">
            <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <CardTitle className="text-xl">Claim ID: {claim.claimId}</CardTitle>
                    <Badge variant="outline">{claim.status}</Badge>
                </div>
                <CardDescription>
                    <User className="inline-block h-4 w-4 mr-1" /> {claim.farmerName}, {claim.village}
                </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold mb-2">Claim Details</h4>
                    <div className="space-y-1 text-sm">
                        <p><Wheat className="inline-block h-4 w-4 mr-2 text-primary" /><strong>Crop:</strong> {claim.cropType} ({claim.acres} acres)</p>
                        <p><Wind className="inline-block h-4 w-4 mr-2 text-primary" /><strong>Cause:</strong> {claim.cause}</p>
                        <p><MapPin className="inline-block h-4 w-4 mr-2 text-primary" /><strong>Location:</strong> <Button variant="link" className="p-0 h-auto">View on Map</Button></p>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                        {claim.photos.map((photo, index) => (
                            <Image key={index} src={photo} alt={`Damage photo ${index+1}`} width={150} height={150} className="rounded-md object-cover aspect-square" data-ai-hint="crop damage" />
                        ))}
                    </div>
                </div>
                <div>
                    <Alert className="bg-primary/5 border-primary/20">
                        <Lightbulb className="h-4 w-4 text-primary" />
                        <AlertTitle className="text-primary">AI Analysis</AlertTitle>
                        <AlertDescription>
                            <p><strong>Probable Cause:</strong> {claim.aiAnalysis.probableCause}</p>
                            <p><strong>Severity:</strong> <Badge variant={claim.aiAnalysis.severity === 'Critical' ? 'destructive' : 'secondary'}>{claim.aiAnalysis.severity}</Badge></p>
                            <p className="mt-2"><strong>Field Visit Suggestions:</strong> {claim.aiAnalysis.suggestions}</p>
                        </AlertDescription>
                    </Alert>
                </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
                <Button variant="outline">Mark Under Review</Button>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="destructive"><ThumbsDown className="mr-2 h-4 w-4" /> Reject</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Reject Claim: {claim.claimId}</DialogTitle>
                            <DialogDescription>Please provide a reason for rejecting this claim. This will be shared with the farmer.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="reason" className="text-right">Reason</Label>
                                <Input id="reason" placeholder="e.g., Photos unclear" className="col-span-3" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" variant="destructive">Confirm Rejection</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                <Button><ThumbsUp className="mr-2 h-4 w-4" /> Approve</Button>
            </CardFooter>
          </Card>
        ))}
      </CardContent>
    </Card>
  )
}
