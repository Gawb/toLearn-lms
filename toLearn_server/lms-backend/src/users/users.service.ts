import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './repositories/users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly repository: UsersRepository) {}

  create(createUserDto: CreateUserDto) {
    return this.repository.create(createUserDto);
  }

  findAll() {
    return this.repository.findAll();
  }

  findOne(id: string) {
    return this.repository.findOne(id);
  }

  findByEmail(email: string) {
    return this.repository.findByEmail(email);
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    return this.repository.update(id, updateUserDto);
  }

  changeRole(id: string, role: string) {
    return this.repository.updateRole(id, role);
  }

  updatePoints(id: string, points: number) {
    return this.repository.updatePoints(id, points);
  }

  findAllStudentsWithProgress() {
    return this.repository.findAllStudentsWithProgress();
  }

  remove(id: string) {
    return this.repository.remove(id);
  }
}
