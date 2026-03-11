import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) { }

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  create(@Body() createCourseDto: CreateCourseDto, @Request() req: any) {
    return this.coursesService.create(createCourseDto, req.user.sub);
  }

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  findAll(@Request() req: any) {
    // OptionalJwtAuthGuard returns null if no token, otherwise user
    return this.coursesService.findAll(req.user);
  }

  @Post(':id/submit')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('teacher', 'admin')
  submitForReview(@Param('id') id: string) {
    return this.coursesService.changeStatus(id, 'PENDING_REVIEW');
  }

  @Post(':id/approve')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('reviewer', 'admin')
  approveCourse(@Param('id') id: string) {
    return this.coursesService.changeStatus(id, 'PUBLISHED');
  }

  @Post(':id/reject')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('reviewer', 'admin')
  rejectCourse(@Param('id') id: string) {
    return this.coursesService.changeStatus(id, 'REJECTED');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
    @Request() req: any,
  ) {
    return this.coursesService.update(id, updateCourseDto, req.user);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  remove(@Param('id') id: string, @Request() req: any) {
    return this.coursesService.remove(id, req.user);
  }
}
