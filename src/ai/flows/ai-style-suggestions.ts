'use server';

/**
 * @fileOverview An AI agent that provides style suggestions based on user's photo and selected clothing.
 *
 * - getAiStyleSuggestions - A function that handles the style suggestion process.
 * - AiStyleSuggestionsInput - The input type for the getAiStyleSuggestions function.
 * - AiStyleSuggestionsOutput - The return type for the getAiStyleSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiStyleSuggestionsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  clothingDescription: z.string().describe('The description of the clothing being tried on.'),
});
export type AiStyleSuggestionsInput = z.infer<typeof AiStyleSuggestionsInputSchema>;

const AiStyleSuggestionsOutputSchema = z.object({
  styleSuggestions: z.string().describe('AI-powered style suggestions based on the user and clothing.'),
});
export type AiStyleSuggestionsOutput = z.infer<typeof AiStyleSuggestionsOutputSchema>;

export async function getAiStyleSuggestions(input: AiStyleSuggestionsInput): Promise<AiStyleSuggestionsOutput> {
  return aiStyleSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiStyleSuggestionsPrompt',
  input: {schema: AiStyleSuggestionsInputSchema},
  output: {schema: AiStyleSuggestionsOutputSchema},
  prompt: `You are a personal AI fashion stylist. A user is virtually trying on clothing using an AR app.

  Based on the user's photo and the description of the clothing, provide style suggestions to the user.

  User Photo: {{media url=photoDataUri}}
  Clothing Description: {{{clothingDescription}}}

  Style Suggestions:`,
});

const aiStyleSuggestionsFlow = ai.defineFlow(
  {
    name: 'aiStyleSuggestionsFlow',
    inputSchema: AiStyleSuggestionsInputSchema,
    outputSchema: AiStyleSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
