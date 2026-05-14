import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';
@Injectable()
export class GeminiService {
  private genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY || '[GCP_API_KEY]',
  );

  async ask(prompt: string) {
    const model = this.genAI.getGenerativeModel({
      model: 'gemini-flash-latest',
    });

    const result = await model.generateContent(prompt);

    return result.response.text();
  }
}
