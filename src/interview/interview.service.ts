import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Interview } from './interview.entity';
import { Answer } from './answer.entity';
import { GeminiService } from './gemini.service';

@Injectable()
export class InterviewService {
  constructor(
    @InjectRepository(Interview)
    private interviewRepo: Repository<Interview>,

    @InjectRepository(Answer)
    private answerRepo: Repository<Answer>,

    private gemini: GeminiService,
  ) {}

  async start(userId: number, role: string) {
    const interview = await this.interviewRepo.save({
      userId,
      role,
    });

    const question = await this.generateQuestion(role, 1);

    return {
      interviewId: interview.id,
      question,
    };
  }

  async generateQuestion(role: string, level: number) {
    const prompt = `
Generate one interview question for ${role}.
Difficulty level ${level}/5.
Only return question text.
`;

    return this.gemini.ask(prompt);
  }

  async submitAnswer(interviewId: number, answerText: string) {
    const interview = await this.interviewRepo.findOne({
      where: { id: interviewId },
    });
    if (!interview) throw new BadRequestException('Interview not found');
    if (interview.completed) {
      throw new BadRequestException('Interview already completed');
    }
    const qNo = interview.currentQuestion + 1;

    const question = await this.generateQuestion(interview.role, qNo);

    const evalPrompt = `
Evaluate this interview answer.

Question:
${question}

Answer:
${answerText}

Return exactly:

Score: x/10
Feedback: text
`;

    const result = await this.gemini.ask(evalPrompt);

    const scoreMatch = result.match(/Score:\s*(\d+)/);

    const score = scoreMatch ? Number(scoreMatch[1]) : 5;

    await this.answerRepo.save({
      interviewId,
      question,
      answer: answerText,
      score,
      feedback: result,
    });

    interview.totalScore += score;
    interview.currentQuestion += 1;

    if (interview.currentQuestion >= 5) {
      interview.completed = true;
    }

    await this.interviewRepo.save(interview);

    if (interview.completed) {
      return {
        message: 'Interview Completed',
      };
    }

    const nextQuestion = await this.generateQuestion(
      interview.role,
      interview.currentQuestion + 1,
    );

    return {
      score,
      feedback: result,
      nextQuestion,
    };
  }

  async result(id: number) {
    const interview = await this.interviewRepo.findOne({
      where: { id },
    });

    const answers = await this.answerRepo.find({
      where: { interviewId: id },
    });

    return {
      interview,
      answers,
    };
  }

  async history(userId: number) {
    return this.interviewRepo.find({
      where: { userId },
      order: {
        createdAt: 'DESC',
      },
    });
  }
}
