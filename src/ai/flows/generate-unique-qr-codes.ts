'use server';

/**
 * @fileOverview Generates a unique QR code for each user based on their score.
 *
 * - generateUniqueQRCode - A function that generates a unique QR code for a user.
 * - GenerateUniqueQRCodeInput - The input type for the generateUniqueQRCode function.
 * - GenerateUniqueQRCodeOutput - The return type for the generateUniqueQRCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateUniqueQRCodeInputSchema = z.object({
  userId: z.string().describe('The unique identifier of the user.'),
  score: z.number().describe('The final score of the user.'),
});
export type GenerateUniqueQRCodeInput = z.infer<
  typeof GenerateUniqueQRCodeInputSchema
>;

const GenerateUniqueQRCodeOutputSchema = z.object({
  qrCodeDataUri: z
    .string()
    .describe(
      'The QR code as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type GenerateUniqueQRCodeOutput = z.infer<
  typeof GenerateUniqueQRCodeOutputSchema
>;

export async function generateUniqueQRCode(
  input: GenerateUniqueQRCodeInput
): Promise<GenerateUniqueQRCodeOutput> {
  return generateUniqueQRCodeFlow(input);
}

const generateQrCodePrompt = ai.definePrompt({
  name: 'generateQrCodePrompt',
  input: {schema: GenerateUniqueQRCodeInputSchema},
  output: {schema: GenerateUniqueQRCodeOutputSchema},
  prompt: `You are an assistant that generates QR codes for users to redeem their points.

  Create a QR code data URI that encodes the following information:
  - User ID: {{{userId}}}
  - Score: {{{score}}}
  Ensure the QR code is valid and can be scanned to retrieve this information.
  The output must be a data URI that includes a MIME type and uses Base64 encoding.
  `,
});

const generateUniqueQRCodeFlow = ai.defineFlow(
  {
    name: 'generateUniqueQRCodeFlow',
    inputSchema: GenerateUniqueQRCodeInputSchema,
    outputSchema: GenerateUniqueQRCodeOutputSchema,
  },
  async input => {
    const {output} = await generateQrCodePrompt(input);
    return output!;
  }
);
