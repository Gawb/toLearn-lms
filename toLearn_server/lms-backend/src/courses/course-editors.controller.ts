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

@Controller('courses/:id/editors')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
export class CourseEditorsController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  addEditor(@Param('id') courseId: string, @Body('userId') userId: string) {
    return this.coursesService.addEditor(courseId, userId);
  }

  @Delete(':userId')
  removeEditor(@Param('id') courseId: string, @Param('userId') userId: string) {
    return this.coursesService.removeEditor(courseId, userId);
  }

  @Get()
  getEditors(@Param('id') courseId: string) {
    return this.coursesService.getEditors(courseId);
  }
}
