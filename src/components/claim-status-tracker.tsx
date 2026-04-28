"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"

type ClaimStatus = "Pending" | "Under Review" | "Approved" | "Rejected"

interface MockClaim {
  claimId: string
  cropType: string
  dateFiled: string
  status: ClaimStatus
  rejectionReason?: string
}

const mockClaimsDb: { [phone: string]: MockClaim[] } = {
  "1234567890": [
    { claimId: "HH20240701", cropType: "Rice", dateFiled: "2024-07-01", status: "Approved" },
    { claimId: "HH20240615", cropType: "Wheat", dateFiled: "2024-06-15", status: "Rejected", rejectionReason: "Photos were not clear." },
  ],
  "9876543210": [
    { claimId: "HH20240705", cropType: "Cotton", dateFiled: "2024-07-05", status: "Under Review" },
  ],
}

const getStatusBadgeVariant = (status: ClaimStatus) => {
  switch (status) {
    case "Approved":
      return "default"
    case "Under Review":
      return "secondary"
    case "Rejected":
      return "destructive"
    case "Pending":
    default:
      return "outline"
  }
}

export function ClaimStatusTracker() {
  const [phone, setPhone] = useState("")
  const [claims, setClaims] = useState<MockClaim[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = () => {
    if (!/^\d{10}$/.test(phone)) {
      alert("Please enter a valid 10-digit phone number.")
      return
    }
    setLoading(true)
    setSearched(true)
    setTimeout(() => {
      setClaims(mockClaimsDb[phone] || [])
      setLoading(false)
    }, 1000)
  }

  return (
    <Card className="w-full bg-card/90 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-3xl font-headline">Track Your Claim</CardTitle>
        <CardDescription>Enter your phone number to see the status of your claims.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex w-full max-w-sm items-center space-x-2">
          <Input
            type="tel"
            placeholder="Enter 10-digit phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button type="button" onClick={handleSearch} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </div>

        {loading && <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

        {!loading && searched && (
          <div className="space-y-4">
            {claims && claims.length > 0 ? (
              claims.map((claim) => (
                <Card key={claim.claimId} className="bg-background/50">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-lg">{claim.cropType} Claim</CardTitle>
                            <CardDescription>ID: {claim.claimId} | Filed: {claim.dateFiled}</CardDescription>
                        </div>
                        <Badge variant={getStatusBadgeVariant(claim.status)} className="text-sm">{claim.status}</Badge>
                    </div>
                  </CardHeader>
                  {claim.rejectionReason && (
                    <CardContent>
                      <p className="text-sm text-destructive"><span className="font-semibold">Reason:</span> {claim.rejectionReason}</p>
                    </CardContent>
                  )}
                </Card>
              ))
            ) : (
              <p className="text-center text-muted-foreground">No claims found for this phone number.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
