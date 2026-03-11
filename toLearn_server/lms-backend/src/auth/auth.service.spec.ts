import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  let service: AuthService;
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByEmail: jest.fn(),
            create: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('signIn', () => {
    it('should return token and user with id', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        phone: null,
        password: 'hashedpassword',
        role: 'student',
      };

      const usersService = module.get<UsersService>(UsersService);
      const jwtService = module.get<JwtService>(JwtService);

      (usersService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (jwtService.signAsync as jest.Mock).mockResolvedValue('mock-token');

      jest.spyOn(require('bcrypt'), 'compare').mockResolvedValue(true);

      const result = await service.signIn('test@example.com', 'hashedpassword');

      expect(result.user).toHaveProperty('id', 'user-123');
      expect(result.access_token).toBe('mock-token');
    });
  });
});
