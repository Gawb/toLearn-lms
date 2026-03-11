import {
  Controller,
  Post,
  Get,
  Param,
  UseGuards,
  Req,
  Body,
} from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) { }

  @UseGuards(AuthGuard)
  @UseGuards(AuthGuard)
  @Post()
  enroll(@Req() req: any, @Body('courseId') courseId: string) {
    // El studentId viene del Token
    return this.enrollmentsService.enroll(req.user.sub, courseId);
  }

  @UseGuards(AuthGuard)
  @Get('check/:courseId')
  check(@Req() req: any, @Param('courseId') courseId: string) {
    return this.enrollmentsService.checkEnrollment(req.user.sub, courseId);
  }

  @UseGuards(AuthGuard)
  @Get('my-courses')
  findMyCourses(@Req() req: any) {
    return this.enrollmentsService.findMyCourses(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get(':courseId/grade')
  getGrade(@Req() req: any, @Param('courseId') courseId: string) {
    return this.enrollmentsService.getCourseGrade(courseId, req.user.sub);
  }
}
