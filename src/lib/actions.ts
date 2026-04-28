
"use server";

import { z } from "zod";
import { claimSchema, type Claim } from "@/lib/types";
import { analyzeCropDamage, CropDamageAnalysisInput } from "@/ai/flows/crop-damage-analysis-assistant-flow";
import { revalidatePath } from "next/cache";

export type FormState = {
  success: boolean;
  message: string;
  claimId?: string;
  errors?: {
    [key in keyof Claim]?: string[];
  } | { [key: string]: string[] | undefined };
};

async function fileToDataURI(file: File): Promise<string> {
  // Server-side or client-side, this conversion works universally for blobs/files.
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:${file.type};base64,${buffer.toString("base64")}`;
}


export async function submitClaimAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  // Artificial delay to show pending state
  await new Promise(resolve => setTimeout(resolve, 1000));

  const rawData = Object.fromEntries(formData.entries());
  
  // Use `getAll` to correctly retrieve all files from the input
  const photoFiles = formData.getAll("photos").filter(p => p instanceof File && p.size > 0) as File[];

  const dataToParse = {
    ...rawData,
    acresAffected: rawData.acresAffected ? Number(rawData.acresAffected) : undefined,
    gpsLocation: rawData.gpsLocation ? JSON.parse(rawData.gpsLocation as string) : undefined,
    dateOfLoss: rawData.dateOfLoss ? new Date(rawData.dateOfLoss as string) : undefined,
    photos: photoFiles,
  };

  const parsedData = claimSchema.safeParse(dataToParse);

  if (!parsedData.success) {
    return {
      success: false,
      message: "Invalid data provided. Please check the form.",
      errors: parsedData.error.flatten().fieldErrors,
    };
  }

  const { photos, ...claimData } = parsedData.data;

  try {
    const photoDataUris = await Promise.all(
        photos.map(file => fileToDataURI(file))
    );

    const aiInput: CropDamageAnalysisInput = {
      photoDataUris,
      description: claimData.description || "No description provided.",
      cropType: claimData.cropType,
      acresAffected: claimData.acresAffected,
      villageName: claimData.villageName,
    };

    const aiAnalysis = await analyzeCropDamage(aiInput);

    // In a real app, you would do the following:
    // 1. Upload photos to Firebase Storage and get URLs.
    // const photoURLs = await uploadPhotosToStorage(photos);
    const photoURLs = photos.map((_, index) => `https://picsum.photos/seed/claim${Math.random()}/${index}/600/400`);

    // 2. Save the full claim to Firestore.
    const newClaimId = `HH${Date.now()}`;
    const fullClaimData = {
      ...claimData,
      claimId: newClaimId,
      photoURLs,
      aiAnalysis,
      status: "Pending",
      submittedAt: new Date(),
    };

    // console.log("Simulating save to Firestore:", fullClaimData);

    revalidatePath("/");

    return {
      success: true,
      message: "Claim submitted successfully!",
      claimId: newClaimId,
    };
  } catch (error) {
    console.error("Error processing claim:", error);
    const message = error instanceof Error ? error.message : "An unexpected error occurred. Please try again.";
    return {
      success: false,
      message,
    };
  }
}
