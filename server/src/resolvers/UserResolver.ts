import { Resolver, Query, Mutation, Arg, Ctx } from 'type-graphql';
import { User } from '../entities/User';
import { Context } from '../types/Context';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { logger } from '../utils/logger';

@Resolver(User)
export class UserResolver {
  private userRepository = AppDataSource.getRepository(User);

  @Query(() => User, { nullable: true })
  async me(@Ctx() ctx: Context): Promise<User | null> {
    if (!ctx.req.userId) return null;
    return this.userRepository.findOne({ where: { id: ctx.req.userId } });
  }

  @Mutation(() => String)
  async login(@Arg('email') email: string, @Arg('password') password: string): Promise<string> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new Error('Invalid credentials');
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new Error('Invalid credentials');
    return jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'default_secret', { expiresIn: '7d' });
  }

  @Mutation(() => User)
  async register(@Arg('email') email: string, @Arg('password') password: string, @Arg('name') name: string): Promise<User> {
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) throw new Error('Email already in use');
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = this.userRepository.create({ email, password: hashedPassword, name });
    return this.userRepository.save(user);
  }

  @Mutation(() => User)
  async updateProfile(@Arg('name') name: string, @Arg('email') email: string, @Ctx() ctx: Context): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: ctx.req.userId } });
    if (!user) throw new Error('User not found');
    user.name = name;
    user.email = email;
    return this.userRepository.save(user);
  }

  @Mutation(() => User)
  async updateAvatar(@Arg('avatar') avatar: string, @Ctx() ctx: Context): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: ctx.req.userId } });
    if (!user) throw new Error('User not found');
    user.avatar = avatar;
    return this.userRepository.save(user);
  }

  @Mutation(() => Boolean)
  async changePassword(
    @Arg('currentPassword') currentPassword: string,
    @Arg('newPassword') newPassword: string,
    @Ctx() ctx: Context
  ): Promise<boolean> {
    const user = await this.userRepository.findOne({ where: { id: ctx.req.userId } });
    if (!user) throw new Error('User not found');
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) throw new Error('Current password is incorrect');
    user.password = await bcrypt.hash(newPassword, 12);
    await this.userRepository.save(user);
    return true;
  }
}
