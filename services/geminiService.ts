import { GoogleGenAI, Type } from "@google/genai";
import type { GeminiAnalysisResponse } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const singleAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    sentiment: {
      type: Type.STRING,
      enum: ['POSITIVE', 'NEGATIVE', 'NEUTRAL'],
      description: 'The overall sentiment of the text.'
    },
    dataSource: {
      type: Type.STRING,
      enum: ['CUSTOMER_REVIEW', 'SOCIAL_MEDIA_POST', 'OTHER'],
      description: 'The classified source of the text, e.g., a customer review or social media post.'
    },
    confidence: {
      type: Type.NUMBER,
      description: 'Confidence score for the sentiment prediction, from 0 to 100.'
    },
    keywords: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING
      },
      description: 'Key words or phrases that contribute to the sentiment.'
    },
    explanation: {
      type: Type.STRING,
      description: 'A brief, one-sentence explanation for why the text received this sentiment score.'
    }
  },
  required: ['sentiment', 'dataSource', 'confidence', 'keywords', 'explanation']
};

const BATCH_SIZE = 50; // Process 50 texts per API call for efficiency and to avoid token limits.

const fewShotExamples = `
- Text: "Absolutely love my new phone! 😍 Great battery life!" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Anyone else having trouble logging into the app?" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "Just bought this skincare set — smells amazing!" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Can’t believe the delivery took 3 weeks 😡" -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "Pretty average quality, not what I expected." -> Source: CUSTOMER_REVIEW, Sentiment: NEUTRAL
- Text: "The new update is 🔥🔥 everything runs so smoothly now!" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Dear team, I still haven’t received my refund." -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "Wow, your customer service is top notch!" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Hi, I emailed support last week and no one replied." -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "Just unboxed this beauty 💖 #HappyCustomer" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "The packaging was damaged when it arrived." -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "Loving the new app interface — clean and fast!" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "My order came earlier than expected 😊" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Disappointed with the camera quality on this phone." -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "This brand never misses 😍 #Trust" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Can someone fix this bug already? It keeps crashing!" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "Support helped me fix my issue in minutes. Thank you!" -> Source: CUSTOMER_REVIEW, Sentiment: POSITIVE
- Text: "This product is okay, but not worth the price." -> Source: CUSTOMER_REVIEW, Sentiment: NEUTRAL
- Text: "I’m obsessed with this color combo 😍" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Your system needs serious improvement!" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "Best purchase I’ve made all year ❤️" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Honestly, I regret buying this." -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "Nice service, but shipping was slow." -> Source: CUSTOMER_REVIEW, Sentiment: NEUTRAL
- Text: "The promo video looked better than the real thing 😕" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "Can’t wait to use this new feature 🙌" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Customer care was polite but couldn’t help much." -> Source: CUSTOMER_REVIEW, Sentiment: NEUTRAL
- Text: "Just received my order — everything’s perfect!" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "The app keeps freezing when I try to check out 😤" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "Good overall, just wish it had more color options." -> Source: CUSTOMER_REVIEW, Sentiment: NEUTRAL
- Text: "Absolutely worth every cent! 👏👏👏" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "The sound quality is poor, not satisfied at all." -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "Finally got my parcel today! #Happy" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "I messaged days ago and still no response 😠" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "The design is sleek and modern — I love it!" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Delivery took longer than promised, but item is good." -> Source: CUSTOMER_REVIEW, Sentiment: NEUTRAL
- Text: "Why is the website always down when I need it?" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "Such great value for money! 5 stars 🌟" -> Source: CUSTOMER_REVIEW, Sentiment: POSITIVE
- Text: "Could be better. The fabric feels cheap." -> Source: CUSTOMER_REVIEW, Sentiment: NEUTRAL
- Text: "My phone’s already lagging after two days 😤" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "That glow-up though 💅✨ #SkincareGoals" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Everything works perfectly. Highly recommend!" -> Source: CUSTOMER_REVIEW, Sentiment: POSITIVE
- Text: "It’s okay, not as good as the old version." -> Source: SOCIAL_MEDIA_POST, Sentiment: NEUTRAL
- Text: "You guys always come through! 💪" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Worst experience ever. Never buying again." -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "The instructions were unclear, had to guess setup steps." -> Source: CUSTOMER_REVIEW, Sentiment: NEGATIVE
- Text: "Got my replacement today. Thank you for the quick fix!" -> Source: CUSTOMER_REVIEW, Sentiment: POSITIVE
- Text: "Posting this from my new gadget 😍 #WorthIt" -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
- Text: "Still waiting for an update to fix the login issue!" -> Source: SOCIAL_MEDIA_POST, Sentiment: NEGATIVE
- Text: "Customer service was slow but eventually helpful." -> Source: CUSTOMER_REVIEW, Sentiment: NEUTRAL
- Text: "Love this community 💙 Everyone shares the best tips." -> Source: SOCIAL_MEDIA_POST, Sentiment: POSITIVE
`;

/**
 * Analyzes a single chunk of texts. This function is called by the main analyzeSentiment function.
 * @param texts A chunk of texts to analyze (up to BATCH_SIZE).
 * @returns A promise that resolves to an array of analysis responses.
 */
const analyzeChunk = async (texts: string[]): Promise<GeminiAnalysisResponse[]> => {
  if (texts.length === 0) {
    return [];
  }

  const prompt = `
    You are an expert sentiment and data source analysis AI. You will be given a list of texts that represent sequential lines extracted from a single document. Many individual lines may lack context on their own. When analyzing each text, you MUST consider the surrounding lines to infer the full context before making your classification. For example, if one line is "The camera is" and the next is "terrible", the first line is NEUTRAL but the second is NEGATIVE.
    
    For each text, provide:
    1. A sentiment classification: POSITIVE, NEGATIVE, or NEUTRAL.
    2. A data source classification: CUSTOMER_REVIEW or SOCIAL_MEDIA_POST. If it doesn't fit either, use OTHER.
    3. A sentiment confidence score from 0 to 100.
    4. Key words or phrases influencing the sentiment (including emojis).
    5. A brief, one-sentence explanation for the sentiment.

    General guidelines for data source classification:
    - CUSTOMER_REVIEW: Direct feedback about a product, service, or experience. Tends to be more descriptive about features, quality, or support interactions.
    - SOCIAL_MEDIA_POST: Casual, public posts. Often contain emojis, hashtags, @-mentions, and conversational language.

    Use the following 50 examples to perfectly learn the distinction for context-rich text:
    ${fewShotExamples}

    Now, analyze the following new texts, using the contextual clues from the entire list. Provide your response in a valid JSON array format, matching the requested schema for each text.
    ${texts.map((text, index) => `${index + 1}. "${text}"`).join('\n')}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: singleAnalysisSchema,
      },
    },
  });

  const jsonText = response.text.trim();
  const result = JSON.parse(jsonText);

  // Gemini can sometimes return a single object instead of an array for a single text input.
  if (texts.length === 1 && !Array.isArray(result)) {
    return [result];
  }

  return result as GeminiAnalysisResponse[];
};

export const analyzeSentiment = async (
  texts: string[],
  onProgress?: (progress: { processed: number; total: number }) => void
): Promise<GeminiAnalysisResponse[]> => {
  if (texts.length === 0) {
    return [];
  }

  try {
    let processedCount = 0;
    const totalCount = texts.length;

    const chunks: string[][] = [];
    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      chunks.push(texts.slice(i, i + BATCH_SIZE));
    }

    const chunkedResults = await Promise.all(
      chunks.map(async (chunk) => {
        const result = await analyzeChunk(chunk);
        processedCount += chunk.length;
        if (onProgress) {
          const currentProcessed = Math.min(processedCount, totalCount);
          onProgress({ processed: currentProcessed, total: totalCount });
        }
        return result;
      })
    );

    const allResults = chunkedResults.flat();
    
    return allResults;

  } catch (error) {
    console.error("Error analyzing sentiment in batches:", error);
    throw new Error("Failed to analyze sentiment. Please check the console for details.");
  }
};