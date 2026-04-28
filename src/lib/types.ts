import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export const claimSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters."),
  villageName: z.string().min(2, "Village name is required."),
  phoneNumber: z.string().regex(/^\d{10}$/, "Please enter a valid 10-digit phone number."),
  cropType: z.enum(["Rice", "Wheat", "Cotton", "Sugarcane", "Other"], {
    errorMap: () => ({ message: "Please select a crop type." }),
  }),
  acresAffected: z.number().min(0.1, "Please specify acres affected.").max(50),
  causeOfLoss: z.enum(["Flood", "Drought", "Pest Attack", "Unseasonal Rain", "Other"], {
    errorMap: () => ({ message: "Please select a cause of loss." }),
  }),
  dateOfLoss: z.date({
    errorMap: () => ({ message: "Please select a valid date." }),
  }),
  description: z.string().optional(),
  photos: z.array(z.instanceof(File))
    .min(1, "At least one photo is required.")
    .max(3, "You can upload a maximum of 3 photos.")
    .refine(files => files.every(file => file.size <= MAX_FILE_SIZE), {
        message: `Each file size should be less than ${MAX_FILE_SIZE / 1024 / 1024}MB.`
    })
    .refine(files => files.every(file => ACCEPTED_IMAGE_TYPES.includes(file.type)), {
        message: "Only .jpg, .jpeg, .png and .webp formats are supported."
    }),
  gpsLocation: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }).refine(val => val.latitude !== 0 && val.longitude !== 0, {
    message: "Could not get GPS location. Please enable location services and try again."
  }),
});

export type Claim = z.infer<typeof claimSchema>;
