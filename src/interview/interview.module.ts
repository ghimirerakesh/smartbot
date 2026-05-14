import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Interview } from './interview.entity';
import { Answer } from './answer.entity';
import { InterviewController } from './interview.controller';
import { InterviewService } from './interview.service';
import { GeminiService } from './gemini.service';

@Module({
  imports: [TypeOrmModule.forFeature([Interview, Answer])],
  controllers: [InterviewController],
  providers: [InterviewService, GeminiService],
})
export class InterviewModule {}
