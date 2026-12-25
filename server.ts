import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const port = process.env.NODE_ENV === 'production' ? (Number(process.env.PORT) || 3000) : 3000;

app.use(express.json({ limit: '50mb' }));

// Shared GoogleGenAI client factory with required User-Agent header
function getAiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

function extractGeminiError(error: any, fallbackMessage: string): { status: number; message: string; code?: string } {
  let status = typeof error?.status === 'number' ? error.status : 500;
  let message = error?.message || fallbackMessage;
  let code: string | undefined;

  if (typeof message === 'string') {
    const jsonStart = message.indexOf('{');
    if (jsonStart !== -1) {
      try {
        const parsed = JSON.parse(message.slice(jsonStart));
        const errObj = parsed?.error || parsed;
        if (typeof errObj?.code === 'number') {
          status = errObj.code;
        }
        if (typeof errObj?.status === 'string') {
          code = errObj.status;
        }
        if (typeof errObj?.message === 'string') {
          message = errObj.message;
        }
      } catch {
        // Keep original message if not valid JSON
      }
    }
  }

  if (status === 429 || code === 'RESOURCE_EXHAUSTED') {
    status = 429;
    if (message.includes('free_tier') || message.includes('limit: 0')) {
      message = 'Image generation requires a paid Gemini API key (free-tier quota for this model is 0). Please select a billing-enabled API key or try again later.';
    }
  }

  return { status, message, code };
}

// REST Endpoints
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// General Gemini generation endpoint
app.post('/api/gemini/generate', async (req, res) => {
  try {
    const { model, contents, config } = req.body;
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: model || 'gemini-2.5-flash',
      contents,
      config
    });

    res.json({
      text: response.text,
      candidates: response.candidates,
      usageMetadata: response.usageMetadata
    });
  } catch (error: any) {
    console.error('Gemini generateContent error:', error);
    const { status, message, code } = extractGeminiError(error, 'Failed to generate content');
    res.status(status).json({ error: message, code });
  }
});

// Image generation endpoint
app.post('/api/gemini/generate-image', async (req, res) => {
  try {
    const { prompt, aspectRatio = '1:1' } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any
        }
      }
    });

    let imageBase64: string | null = null;
    let mimeType = 'image/png';

    for (const candidate of response.candidates || []) {
      for (const part of candidate.content?.parts || []) {
        if (part.inlineData && part.inlineData.data) {
          imageBase64 = part.inlineData.data;
          mimeType = part.inlineData.mimeType || 'image/png';
          break;
        }
      }
      if (imageBase64) break;
    }

    if (!imageBase64) {
      return res.status(500).json({ error: 'No image data returned from model' });
    }

    res.json({
      imageUrl: `data:${mimeType};base64,${imageBase64}`,
      mimeType,
      aspectRatio,
      prompt
    });
  } catch (error: any) {
    console.error('Gemini image generation error:', error);
    const { status, message, code } = extractGeminiError(error, 'Failed to generate image');
    res.status(status).json({ error: message, code });
  }
});

// Study plan generation endpoint
app.post('/api/gemini/study-plan', async (req, res) => {
  try {
    const { subject, daysRemaining, targetGoal = 'Mastery (A+ Grade)' } = req.body;
    const safeDays = Math.max(1, Math.min(60, Number(daysRemaining) || 5));
    const prompt = `You are Parthos, a sophisticated British scholar AI assistant. Generate a comprehensive, high-yield examination preparation plan for a student who has exactly ${safeDays} days remaining until their exam in: "${subject}". Target goal: "${targetGoal}".

Return ONLY valid JSON (no markdown formatting, no code blocks) matching this exact schema:
{
  "subject": "${subject}",
  "daysRemaining": ${safeDays},
  "targetGoal": "${targetGoal}",
  "dailyHoursTarget": 3,
  "related3DTopic": "${subject}",
  "dailyMilestones": [
    {
      "day": 1,
      "title": "Short descriptive topic for this day",
      "focus": "Core concept focus and chapters to cover",
      "estimatedHours": 3,
      "tasks": [
        { "id": "d1-t1", "text": "Specific actionable study task", "completed": false },
        { "id": "d1-t2", "text": "Specific actionable study task", "completed": false },
        { "id": "d1-t3", "text": "Specific actionable study task", "completed": false }
      ]
    }
  ],
  "flashcards": [
    {
      "id": "fc-1",
      "question": "Rigorous conceptual or exam-style question?",
      "answer": "Thorough, precise explanatory answer with key terminology.",
      "hint": "Brief memory clue",
      "mastered": false
    }
  ],
  "mockQuestions": [
    {
      "id": "mq-1",
      "question": "Realistic multiple choice examination question?",
      "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
      "answerIndex": 0,
      "explanation": "Detailed rationale explaining why the correct choice is correct and others are distractors."
    }
  ],
  "keyConcepts": [
    "High-yield theorem, formula, or law 1",
    "High-yield theorem, formula, or law 2",
    "High-yield theorem, formula, or law 3",
    "High-yield theorem, formula, or law 4"
  ],
  "notes": "Parthos strategic study advice with British poise."
}

Generate exactly ${safeDays} dailyMilestones (one per day from Day 1 to Day ${safeDays}), at least 5 top-tier flashcards, and 3-4 realistic mock exam questions.`;

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text?.trim() || '';
    const cleanJson = text.replace(/^```json/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);
  } catch (error: any) {
    console.error('Gemini study plan error:', error);
    const { status, message, code } = extractGeminiError(error, 'Failed to generate study plan');
    res.status(status).json({ error: message, code });
  }
});

// WebSocket Server for Gemini Live API session proxying
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const urlObj = new URL(request.url || '', `http://${request.headers.host || 'localhost'}`);
  if (urlObj.pathname === '/ws/live') {
    wss.handleUpgrade(request, socket, head, (clientWs) => {
      wss.emit('connection', clientWs, request);
    });
  }
});

wss.on('connection', (clientWs: WebSocket) => {
  let session: any = null;
  let isClosing = false;

  const cleanupSession = () => {
    if (session && !isClosing) {
      isClosing = true;
      try {
        session.close();
      } catch (err) {
        console.warn('Error closing Live session:', err);
      }
      session = null;
    }
  };

  clientWs.on('message', async (raw) => {
    try {
      const msg = JSON.parse(raw.toString());

      if (msg.type === 'init') {
        const { systemInstruction, voice = 'Aoede', tools, model = 'gemini-3.8-live' } = msg.config || {};

        const liveConfig = {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice }
            }
          },
          systemInstruction: systemInstruction || undefined,
          tools: tools || undefined,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        };

        const callbacks = {
          onopen: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: 'ready' }));
            }
          },
          onmessage: (liveMsg: LiveServerMessage) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: 'liveMessage', liveMsg }));
            }
          },
          onerror: (err: any) => {
            console.error('Gemini Live session error in callback:', err);
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: 'error', message: err?.message || 'Live session error' }));
            }
          },
          onclose: (e: any) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: 'closed', reason: e?.reason }));
            }
          }
        };

        const ai = getAiClient();
        try {
          session = await ai.live.connect({
            model,
            config: liveConfig,
            callbacks
          });
        } catch (firstErr: any) {
          console.warn(`Primary Live model ${model} failed, attempting gemini-2.0-flash-exp fallback:`, firstErr);
          session = await ai.live.connect({
            model: 'gemini-2.0-flash-exp',
            config: liveConfig,
            callbacks
          });
        }

        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(JSON.stringify({ type: 'ready' }));
        }
      } else if (msg.type === 'realtimeInput' && session) {
        session.sendRealtimeInput(msg.data);
      } else if (msg.type === 'toolResponse' && session) {
        session.sendToolResponse(msg.data);
      } else if (msg.type === 'close') {
        cleanupSession();
      }
    } catch (err: any) {
      console.error('Error handling WebSocket message:', err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: 'error', message: err?.message || 'Server error' }));
      }
    }
  });

  clientWs.on('close', () => {
    cleanupSession();
  });

  clientWs.on('error', (err) => {
    console.error('Client WebSocket connection error:', err);
    cleanupSession();
  });
});

// Vite middleware (dev) / Static serving (prod)
const isProduction = process.env.NODE_ENV === 'production';

if (!isProduction) {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: false,
    },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
}

server.listen(port, '0.0.0.0', () => {
  console.log(`Parthos AI Server running on http://0.0.0.0:${port} [${isProduction ? 'production' : 'development'}]`);
});
