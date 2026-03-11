import {
  Controller,
  Post,
  Get,
  Param,
  UseGuards,
  Request,
  Body,
} from '@nestjs/common';
import { LessonProgressService } from './lessons-progress.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('progress')
@UseGuards(AuthGuard)
export class LessonProgressController {
  constructor(private readonly service: LessonProgressService) {}

  @Post('toggle')
  toggle(@Request() req: any, @Body('lessonId') lessonId: string) {
    return this.service.toggle(req.user.sub, lessonId);
  }

  @Get(':courseId')
  getCourseProgress(@Request() req: any, @Param('courseId') courseId: string) {
    return this.service.getCourseProgress(req.user.sub, courseId);
  }
}
