
'use server';

import { synthesizeClinicalInsight, ClinicalInsightSynthesisInput } from '@/ai/flows/clinical-insight-synthesis-flow';

export async function getClinicalInsight(input: ClinicalInsightSynthesisInput) {
  try {
    const result = await synthesizeClinicalInsight(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Insight synthesis failed:', error);
    return { success: false, error: 'Failed to synthesize clinical insights.' };
  }
}
