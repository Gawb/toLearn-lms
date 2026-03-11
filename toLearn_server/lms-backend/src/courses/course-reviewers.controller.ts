import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('courses/:id/reviewers')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
export class CourseReviewersController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  assignReviewer(
    @Param('id') courseId: string,
    @Body('userId') userId: string,
  ) {
    return this.coursesService.assignReviewer(courseId, userId);
  }

  @Delete(':userId')
  removeReviewer(
    @Param('id') courseId: string,
    @Param('userId') userId: string,
  ) {
    return this.coursesService.removeReviewer(courseId, userId);
  }

  @Get()
  getReviewers(@Param('id') courseId: string) {
    return this.coursesService.getReviewers(courseId);
  }
}
