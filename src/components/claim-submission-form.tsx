// @ts-nocheck
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { claimSchema, Claim } from "@/lib/types";
import { submitClaimAction, FormState } from "@/lib/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Loader2, LocateFixed, UploadCloud, X, CheckCircle, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full text-lg py-6">
      {pending ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : null}
      {pending ? "Submitting..." : "Submit Claim"}
    </Button>
  );
}

const initialState: FormState = {
  success: false,
  message: "",
};

export function ClaimSubmissionForm() {
  const [formState, formAction] = useFormState(submitClaimAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Claim>({
    resolver: zodResolver(claimSchema),
    defaultValues: {
      acresAffected: 5,
      gpsLocation: { latitude: 0, longitude: 0 },
      photos: [],
    },
  });

  const [previews, setPreviews] = useState<string[]>([]);
  const acresAffected = watch("acresAffected");
  const photos = watch("photos");

  useEffect(() => {
    if (formState.message) {
      if (formState.success) {
        toast({
          title: "Success!",
          description: `Your claim has been submitted. Claim ID: ${formState.claimId}`,
          className: "bg-green-100 dark:bg-green-900 border-green-400 dark:border-green-600",
        });
        reset();
        setPreviews([]);
        formRef.current?.reset();
      } else {
        toast({
          variant: "destructive",
          title: "Submission Failed",
          description: formState.message,
        });
      }
    }
  }, [formState, toast, reset]);
  
  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setValue("gpsLocation", {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }, { shouldValidate: true });
          toast({ title: "Location captured successfully!" });
        },
        () => {
          toast({ variant: "destructive", title: "Unable to retrieve location. Please grant permission." });
        }
      );
    } else {
      toast({ variant: "destructive", title: "Geolocation is not supported by your browser." });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const currentFiles = watch('photos') || [];
    const combinedFiles = [...currentFiles, ...files].slice(0, 3);
    
    setValue("photos", combinedFiles, { shouldValidate: true });
    
    const newPreviews = combinedFiles.map(file => URL.createObjectURL(file));
    setPreviews(newPreviews);
  };

  const removeImage = (index: number) => {
    const updatedFiles = [...(watch('photos') || [])];
    updatedFiles.splice(index, 1);
    setValue("photos", updatedFiles, { shouldValidate: true });

    const updatedPreviews = [...previews];
    updatedPreviews.splice(index, 1);
    setPreviews(updatedPreviews);
  };
  
  return (
    <Card className="w-full bg-card/90 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-3xl font-headline">Report Crop Loss</CardTitle>
        <CardDescription>Fill out the details below to submit your claim. We are here to help.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction} className="space-y-8">
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Controller name="fullName" control={control} render={({ field }) => <Input id="fullName" {...field} />} />
              {errors.fullName && <p className="text-destructive text-sm">{errors.fullName.message}</p>}
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Controller name="phoneNumber" control={control} render={({ field }) => <Input id="phoneNumber" type="tel" {...field} />} />
              {errors.phoneNumber && <p className="text-destructive text-sm">{errors.phoneNumber.message}</p>}
            </div>
          </div>
            
          {/* Village Name */}
          <div className="space-y-2">
              <Label htmlFor="villageName">Village Name</Label>
              <Controller name="villageName" control={control} render={({ field }) => <Input id="villageName" {...field} />} />
              {errors.villageName && <p className="text-destructive text-sm">{errors.villageName.message}</p>}
            </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Crop Type */}
            <div className="space-y-2">
              <Label>Crop Type</Label>
              <Controller name="cropType" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select a crop" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Rice">Rice</SelectItem>
                    <SelectItem value="Wheat">Wheat</SelectItem>
                    <SelectItem value="Cotton">Cotton</SelectItem>
                    <SelectItem value="Sugarcane">Sugarcane</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              )} />
              {errors.cropType && <p className="text-destructive text-sm">{errors.cropType.message}</p>}
            </div>

            {/* Cause of Loss */}
            <div className="space-y-2">
              <Label>Cause of Loss</Label>
              <Controller name="causeOfLoss" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select a cause" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Flood">Flood</SelectItem>
                    <SelectItem value="Drought">Drought</SelectItem>
                    <SelectItem value="Pest Attack">Pest Attack</SelectItem>
                    <SelectItem value="Unseasonal Rain">Unseasonal Rain</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              )} />
              {errors.causeOfLoss && <p className="text-destructive text-sm">{errors.causeOfLoss.message}</p>}
            </div>
          </div>

          {/* Acres Affected */}
          <div className="space-y-3">
            <Label>Acres Affected: <span className="font-bold text-primary">{acresAffected}</span></Label>
            <Controller name="acresAffected" control={control} render={({ field }) => (
                <Slider defaultValue={[5]} max={50} step={0.1} onValueChange={(value) => field.onChange(value[0])} />
            )} />
            {errors.acresAffected && <p className="text-destructive text-sm">{errors.acresAffected.message}</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Date of Loss */}
            <div className="space-y-2">
                <Label>Date of Loss</Label>
                <Controller name="dateOfLoss" control={control} render={({ field }) => (
                    <Popover>
                    <PopoverTrigger asChild>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent>
                    </Popover>
                )} />
                {errors.dateOfLoss && <p className="text-destructive text-sm">{errors.dateOfLoss.message}</p>}
            </div>

            {/* GPS Location */}
            <div className="space-y-2">
                <Label>GPS Location</Label>
                 <Controller name="gpsLocation" control={control} render={({ field }) => (
                    <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" onClick={handleGetLocation} className="w-full">
                            <LocateFixed className="mr-2 h-4 w-4" />
                            Capture Current Location
                        </Button>
                        {field.value.latitude !== 0 && <CheckCircle className="h-6 w-6 text-primary" />}
                    </div>
                )} />
                {errors.gpsLocation && <p className="text-destructive text-sm">{errors.gpsLocation.message}</p>}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Controller name="description" control={control} render={({ field }) => <Textarea id="description" {...field} />} />
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <Label>Upload Photos (up to 3)</Label>
            <div className="rounded-lg border-2 border-dashed border-border p-6 text-center">
                <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">Drag & drop files here, or click to select files</p>
                <Input id="photos" type="file" multiple accept="image/*" className="sr-only" onChange={handleFileChange} disabled={previews.length >= 3} />
                <label htmlFor="photos" className="mt-4 inline-block cursor-pointer rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80">
                    Select Files
                </label>
            </div>
            {errors.photos && <p className="text-destructive text-sm">{Array.isArray(errors.photos) ? errors.photos.map(p => p.message).join(', ') : errors.photos.message}</p>}
            
            {previews.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-4">
                    {previews.map((src, index) => (
                        <div key={index} className="relative">
                            <Image src={src} alt={`Preview ${index + 1}`} width={200} height={200} className="rounded-md object-cover aspect-square" />
                            <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={() => removeImage(index)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
          </div>
          
          {formState.message && !formState.success && (
            <div className="flex items-center p-4 text-sm rounded-md bg-destructive/10 text-destructive">
                <AlertCircle className="h-5 w-5 mr-3" />
                <p>{formState.message}</p>
            </div>
          )}
            
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
