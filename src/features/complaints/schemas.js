import { z } from "zod";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, STATUSES } from "@/lib/constants";

// Coordinates arrive as strings (FormData / inputs): require a value, then coerce.
const coordinate = (min, max) =>
  z
    .string({ error: "Location is required" })
    .trim()
    .min(1, "Location is required")
    .pipe(z.coerce.number({ error: "Must be a number" }).min(min, "Invalid coordinate").max(max, "Invalid coordinate"));

export const complaintSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(100, "Title is too long"),
  description: z
    .string()
    .trim()
    .min(20, "Please describe the issue in at least 20 characters")
    .max(1000, "Description is too long"),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  latitude: coordinate(-90, 90),
  longitude: coordinate(-180, 180),
  image: z
    .instanceof(File, { message: "Please attach a photo of the issue" })
    .refine((f) => f.size > 0, "Please attach a photo of the issue")
    .refine((f) => f.size <= MAX_IMAGE_BYTES, "Image must be 5 MB or smaller")
    .refine((f) => ACCEPTED_IMAGE_TYPES.includes(f.type), "Only JPEG, PNG or WebP images are allowed"),
});

export const statusUpdateSchema = z.object({
  status: z.enum(STATUSES),
  note: z.string().trim().max(500).optional(),
});
