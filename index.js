import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import { json } from 'stream/consumers';

const extractGeneratedText = (data) => {
    try {
        const text = data?.response?.candidates?.[0]?.content?.text??
        data?.candidates?.[0]?.content?.parts?.[0]?.text??
        data?.response?.candidates?.[0]?.content?.parts?.[0]?.text;

        return text?? JSON.stringify(data, null, 2);
    } catch (error) {
        console.error("Error extracting generated text:", error);
        return JSON.stringify(data, null, 2);
    }
}

// Initialize GoogleGenAI client
const app = express();

// declare multer for handling multipart/form-data
const upload = multer();

// declare the port for the server
const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
const DEFAULT_PORT = 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY
});

app.use(express.json());

app.post('/generate-text', async (req, res) => {
    try {

        const prompt = req.body?.prompt
        if(!prompt) {
            return res.status(400).json({error: "Prompt is required"});
        }
        const response = await ai.models.generateContent({
            model: DEFAULT_GEMINI_MODEL,
            contents: prompt,
        });
        res.json ({ result: extractGeneratedText(response) });
    } catch (error) {
        res.status(500).json({ error: "An error occurred while generating text", details: error.message }); 
    }
})

app.post('/generate-text-from-image', upload.single('image'), async (req, res) => {
    try {
        const prompt = req.body?.prompt;
        if(!prompt) {
            res.status(400).json({error: "Prompt is required"});
            return;
        }

        const file = req.file;
        if (!file) {
            res.status(400).json({ error: "Image file is required" });
            return;
        }

        const imagePath = file.buffer.toString('base64');
        const response = await ai.models.generateContent({
            model: DEFAULT_GEMINI_MODEL,
            contents: [
                {
                    text: prompt
                },
                {
                    inlineData: {
                        mimeType: file.mimetype,
                        data: imagePath
                    },
                }
            ]
        });
        res.json({ result: extractGeneratedText(response) });

    } catch (error) {
        res.status(500).json({ message: error.message});
    }
})

app.post('/generate-text-from-document', upload.single('document'), async (req, res) => {
    try {
        const prompt = req.body?.prompt;
        if(!prompt) {
            res.status(400).json({error: "Prompt is required"});
            return;
        }

        const file = req.file;
        if (!file) {
            res.status(400).json({ error: "Document file is required" });
            return;
        }

        const documentPath = file.buffer.toString('base64');
        const response = await ai.models.generateContent({
            model: DEFAULT_GEMINI_MODEL,
            contents: [
                {
                    text: prompt
                },
                {
                    inlineData: {
                        mimeType: file.mimetype,
                        data: documentPath
                    },
                }
            ]
        });
        res.json({ result: extractGeneratedText(response) });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post('/generate-text-from-audio', upload.single('audio'), async (req, res) => {
    try {
        const prompt = req.body?.prompt;
        if(!prompt) {
            res.status(400).json({error: "Prompt is required"});
            return;
        }

        const file = req.file;
        if (!file) {
            res.status(400).json({ error: "Audio file is required" });
            return;
        }

        const audioPath = file.buffer.toString('base64');
        const response = await ai.models.generateContent({
            model: DEFAULT_GEMINI_MODEL,
            contents: [
                {
                    text: prompt
                },
                {
                    inlineData: {
                        mimeType: file.mimetype,
                        data: audioPath
                    },
                }
            ]
        });
        res.json({ result: extractGeneratedText(response) });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.listen(DEFAULT_PORT, () => {
  console.log("Server is Running on Port");
  console.log("http://localhost:" + DEFAULT_PORT);
});
