import { Resolver, Query, Mutation, Arg, ID, UseMiddleware, Ctx, Float } from 'type-graphql';
import { Goal } from '../entities/Goal';
import { isAuth } from '../middleware/isAuth';
import { Context } from '../types/Context';
import { AppDataSource } from '../config/database';
import { logger } from '../utils/logger';

@Resolver(Goal)
export class GoalResolver {
  private goalRepository = AppDataSource.getRepository(Goal);

  @Query(() => [Goal])
  @UseMiddleware(isAuth)
  async goals(@Ctx() ctx: Context): Promise<Goal[]> {
    try {
      return this.goalRepository.find({
        where: { user: { id: ctx.req.userId } },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      logger.error('Error fetching goals:', error);
      return [];
    }
  }

  @Mutation(() => Goal)
  @UseMiddleware(isAuth)
  async createGoal(
    @Arg('name') name: string,
    @Arg('targetAmount', () => Float) targetAmount: number,
    @Arg('icon') icon: string,
    @Arg('color') color: string,
    @Arg('deadline', { nullable: true }) deadline: string,
    @Ctx() ctx: Context
  ): Promise<Goal> {
    try {
      const goal = this.goalRepository.create({
        name,
        targetAmount,
        currentAmount: 0,
        icon,
        color,
        deadline: deadline ? new Date(deadline) : undefined,
        user: { id: ctx.req.userId },
      });

      await this.goalRepository.save(goal);
      logger.info(`Goal created: ${goal.id} - ${goal.name}`);
      return goal;
    } catch (error) {
      logger.error('Error creating goal:', error);
      throw new Error('Failed to create goal');
    }
  }

  @Mutation(() => Goal)
  @UseMiddleware(isAuth)
  async updateGoalAmount(
    @Arg('id', () => ID) id: string,
    @Arg('currentAmount', () => Float) currentAmount: number,
    @Ctx() ctx: Context
  ): Promise<Goal> {
    try {
      const goal = await this.goalRepository.findOne({
        where: { id, user: { id: ctx.req.userId } },
      });

      if (!goal) throw new Error('Goal not found');

      goal.currentAmount = currentAmount;
      await this.goalRepository.save(goal);
      return goal;
    } catch (error) {
      logger.error('Error updating goal:', error);
      throw new Error('Failed to update goal');
    }
  }

  @Mutation(() => Boolean)
  @UseMiddleware(isAuth)
  async deleteGoal(
    @Arg('id', () => ID) id: string,
    @Ctx() ctx: Context
  ): Promise<boolean> {
    try {
      const result = await this.goalRepository.delete({
        id,
        user: { id: ctx.req.userId },
      });
      return (result.affected ?? 0) > 0;
    } catch (error) {
      logger.error('Error deleting goal:', error);
      return false;
    }
  }
}