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
import { EvaluationsService } from './evaluations.service';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('evaluations')
export class EvaluationsController {
  constructor(private readonly evaluationsService: EvaluationsService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  @Post()
  create(@Body() createEvaluationDto: CreateEvaluationDto, @Request() req: any) {
    return this.evaluationsService.create(createEvaluationDto, req.user);
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.evaluationsService.findOne(id, req.user);
  }

  @UseGuards(AuthGuard)
  @Get('module/:moduleId')
  findByModule(@Param('moduleId') moduleId: string, @Request() req: any) {
    return this.evaluationsService.findByModule(moduleId, req.user);
  }

  @UseGuards(AuthGuard) // Student needs to be logged in to submit
  @Post(':id/submit')
  submit(
    @Param('id') id: string,
    @Body() submitDto: SubmitQuizDto,
    @Request() req: any,
  ) {
    return this.evaluationsService.submit(id, submitDto, req.user.sub);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateEvaluationDto: UpdateEvaluationDto,
    @Request() req: any,
  ) {
    return this.evaluationsService.update(id, updateEvaluationDto, req.user);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.evaluationsService.remove(id, req.user);
  }
}
