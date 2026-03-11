import { Module } from '@nestjs/common';
import { ModulesService } from './modules.service';
import { ModulesController } from './modules.controller';

@Module({
  controllers: [ModulesController],
  providers: [ModulesService],
  exports: [ModulesService], // Export if needed by other modules
})
export class ModulesModule {}
