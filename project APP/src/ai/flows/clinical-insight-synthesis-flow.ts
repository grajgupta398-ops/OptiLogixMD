'use server';
/**
 * @fileOverview A Genkit flow for synthesizing clinical insights and personalized advice from patient examination data.
 *
 * - synthesizeClinicalInsight - A function that handles the clinical insight synthesis process.
 * - ClinicalInsightSynthesisInput - The input type for the synthesizeClinicalInsight function.
 * - ClinicalInsightSynthesisOutput - The return type for the clinicalInsightSynthesis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClinicalInsightSynthesisInputSchema = z.object({
  vn: z.string().describe('Visual Acuity Near (VN) examination data for OD and OS.'),
  ph: z.string().describe('Pinhole (PH) examination data for OD and OS.'),
  nv: z.string().describe('Near Vision (NV) examination data for OD and OS.'),
  retinoscopy: z.string().describe('Retinoscopy examination data for OD and OS.'),
  otherRelevantData: z.string().optional().describe('Any other relevant patient examination data.'),
});
export type ClinicalInsightSynthesisInput = z.infer<typeof ClinicalInsightSynthesisInputSchema>;

const ClinicalInsightSynthesisOutputSchema = z.object({
  synthesizedInsights: z.string().describe('Synthesized insights derived from the examination data.'),
  personalizedAdvice: z.string().describe('Personalized advice for the patient based on the insights.'),
});
export type ClinicalInsightSynthesisOutput = z.infer<typeof ClinicalInsightSynthesisOutputSchema>;

export async function synthesizeClinicalInsight(
  input: ClinicalInsightSynthesisInput
): Promise<ClinicalInsightSynthesisOutput> {
  return clinicalInsightSynthesisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'clinicalInsightSynthesisPrompt',
  input: {schema: ClinicalInsightSynthesisInputSchema},
  output: {schema: ClinicalInsightSynthesisOutputSchema},
  prompt: `You are an experienced optometrist AI assistant, specialized in analyzing eye examination data and providing primary eye care insights.
Your task is to review the provided patient examination data and generate synthesized insights and personalized advice.

Analyze the following data:

Visual Acuity Near (VN): {{{vn}}}
Pinhole (PH): {{{ph}}}
Near Vision (NV): {{{nv}}}
Retinoscopy: {{{retinoscopy}}}
{{#if otherRelevantData}}Other Relevant Data: {{{otherRelevantData}}}{{/if}}

Provide clear and concise synthesized insights based on this data. Then, offer personalized advice for the patient, considering their vision needs, potential refractive errors, and general eye health recommendations.
`,
});

const clinicalInsightSynthesisFlow = ai.defineFlow(
  {
    name: 'clinicalInsightSynthesisFlow',
    inputSchema: ClinicalInsightSynthesisInputSchema,
    outputSchema: ClinicalInsightSynthesisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);