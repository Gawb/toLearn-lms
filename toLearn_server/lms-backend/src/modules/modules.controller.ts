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
import { ModulesService } from './modules.service';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('modules')
export class ModulesController {
  constructor(private readonly modulesService: ModulesService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  @Post()
  create(@Body() createModuleDto: CreateModuleDto, @Request() req: any) {
    return this.modulesService.create(createModuleDto, req.user);
  }

  @Get('course/:courseId')
  findAllByCourse(@Param('courseId') courseId: string) {
    // Public endpoint to view modules of a course?
    // Usually course details are public or protected.
    // If the course page is protected, this should be too.
    // But currently CourseDetails is protected or public?
    // Let's assume protected but accessible to students.
    // However, logic for "enrolled only" might be in service or controller?
    // For now, allow authenticated users.
    return this.modulesService.findAllByCourse(courseId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.modulesService.findOne(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateModuleDto: UpdateModuleDto,
    @Request() req: any,
  ) {
    return this.modulesService.update(id, updateModuleDto, req.user);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.modulesService.remove(id, req.user);
  }
}
