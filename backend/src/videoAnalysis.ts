import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Hardcoded PE-specific analysis prompt
const PE_ANALYSIS_PROMPT = `You are an expert Physical Education instructor and sports biomechanics analyst. Analyze the provided video of a physical education activity or sports performance.

For EACH significant observation, provide:
1. EXACT TIMESTAMP (in seconds from video start) where the event occurs
2. CATEGORY (Technique, Safety, Form, Strength, Flexibility, or Positive)
3. SEVERITY (Critical, Moderate, Good, Excellent)
4. SPECIFIC FEEDBACK with actionable corrections

Focus on:
- Body alignment and posture
- Joint angles and movement patterns
- Range of motion
- Repetition quality and consistency
- Safety concerns or injury risks
- Proper technique execution
- Areas of excellence to reinforce

Return response in this EXACT JSON structure:
{
  "overall_assessment": "Brief 2-3 sentence summary",
  "activity_detected": "name of exercise/sport",
  "feedback_items": [
    {
      "timestamp_seconds": 12.5,
      "category": "Technique",
      "severity": "Moderate",
      "title": "Brief title",
      "description": "Detailed feedback with correction suggestions",
      "coaching_tip": "One actionable improvement"
    }
  ],
  "positive_highlights": ["strength 1", "strength 2"],
  "priority_improvements": ["improvement 1", "improvement 2"]
}

Ensure every feedback item has a precise timestamp_seconds value.`;

interface FeedbackItem {
  id?: number;
  timestamp: number;
  timestamp_formatted: string;
  timestamp_seconds: number;
  category: string;
  severity: string;
  title: string;
  description: string;
  coaching_tip: string;
}

interface VideoAnalysisResult {
  overall_summary: string;
  activity_detected: string;
  overall_assessment: string;
  feedback_items: FeedbackItem[];
  positive_highlights: string[];
  priority_improvements: string[];
}

/**
 * Format seconds to MM:SS format
 */
function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Analyze video using Google Gemini 2.5 Flash-Lite
 */
export async function analyzeVideo(videoPath: string): Promise<VideoAnalysisResult> {
  try {
    // Initialize the model with Gemini 2.5 Flash-Lite
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash-exp', // Using the latest Flash model available
    });

    // Read video file
    const videoBuffer = fs.readFileSync(videoPath);
    const videoBase64 = videoBuffer.toString('base64');

    // Get file extension to determine MIME type
    const extension = videoPath.split('.').pop()?.toLowerCase();
    let mimeType = 'video/mp4';

    switch (extension) {
      case 'avi':
        mimeType = 'video/x-msvideo';
        break;
      case 'mov':
      case 'quicktime':
        mimeType = 'video/quicktime';
        break;
      case 'webm':
        mimeType = 'video/webm';
        break;
      default:
        mimeType = 'video/mp4';
    }

    // Prepare video part for API
    const videoPart = {
      inlineData: {
        data: videoBase64,
        mimeType: mimeType
      }
    };

    console.log('🎬 Analyzing video with Gemini 2.5 Flash...');
    console.log(`📊 Video size: ${(videoBuffer.length / (1024 * 1024)).toFixed(2)} MB`);

    // Generate content with the hardcoded prompt
    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            { text: PE_ANALYSIS_PROMPT },
            videoPart
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      }
    });

    const response = result.response;
    const text = response.text();

    console.log('✅ Analysis complete');
    console.log('📝 Raw response:', text);

    // Parse JSON response
    let parsedData;
    try {
      // Try to extract JSON from markdown code blocks if present
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[1]);
      } else {
        parsedData = JSON.parse(text);
      }
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError);
      throw new Error('Failed to parse AI response as JSON');
    }

    // Transform and enrich the data
    const feedbackItems: FeedbackItem[] = parsedData.feedback_items.map((item: any, index: number) => ({
      id: index + 1,
      timestamp: item.timestamp_seconds,
      timestamp_seconds: item.timestamp_seconds,
      timestamp_formatted: formatTimestamp(item.timestamp_seconds),
      category: item.category,
      severity: item.severity,
      title: item.title,
      description: item.description,
      coaching_tip: item.coaching_tip
    }));

    // Sort by timestamp
    feedbackItems.sort((a, b) => a.timestamp - b.timestamp);

    const analysisResult: VideoAnalysisResult = {
      overall_summary: parsedData.overall_assessment,
      overall_assessment: parsedData.overall_assessment,
      activity_detected: parsedData.activity_detected,
      feedback_items: feedbackItems,
      positive_highlights: parsedData.positive_highlights || [],
      priority_improvements: parsedData.priority_improvements || []
    };

    return analysisResult;
  } catch (error: any) {
    console.error('Error analyzing video:', error);
    throw new Error(`Video analysis failed: ${error.message}`);
  }
}
