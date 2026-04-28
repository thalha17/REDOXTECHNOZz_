// @ts-nocheck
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
  };
};

function fileToDataURI(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    // This is a workaround to read the file buffer in Node.js environment
    if (typeof window === 'undefined') {
      // @ts-ignore
      const buffer = Buffer.from(file.stream()._readableState.buffer.buffer);
      resolve(`data:${file.type};base64,${buffer.toString('base64')}`);
    } else {
      reader.readAsDataURL(file);
    }
  });
}

export async function submitClaimAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  // Artificial delay to show pending state
  await new Promise(resolve => setTimeout(resolve, 1000));

  const photoFiles: File[] = [];
  const formEntries = Object.fromEntries(formData.entries());

  for (const [key, value] of formData.entries()) {
      if (key.startsWith('photo') && value instanceof File && value.size > 0) {
          photoFiles.push(value);
      }
  }
  
  const parsedData = claimSchema.safeParse({
    ...formEntries,
    acresAffected: Number(formEntries.acresAffected),
    gpsLocation: JSON.parse(formEntries.gpsLocation as string),
    photos: photoFiles,
  });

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
      description: claimData.description,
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
    return {
      success: false,
      message: "An unexpected error occurred. Please try again.",
    };
  }
}
