import { Controller, Post, Body, Get, Param, UseGuards } from '@nestjs/common';

import { InterviewService } from './interview.service';

import { JwtGuard } from 'src/auth/jwt.guard';
import { CurrentUser } from 'src/auth/current-user.decorator';

@UseGuards(JwtGuard)
@Controller('interview')
export class InterviewController {
  constructor(private service: InterviewService) {}

  @Post('start')
  start(@Body() body: any, @CurrentUser() user: any) {
    return this.service.start(user.id, body.role);
  }

  @Post('answer')
  answer(@Body() body: any) {
    return this.service.submitAnswer(body.interviewId, body.answer);
  }

  @Get('result/:id')
  result(@Param('id') id: string) {
    return this.service.result(+id);
  }

  @Get('history')
  history(@CurrentUser() user: any) {
    return this.service.history(user.id);
  }
}
