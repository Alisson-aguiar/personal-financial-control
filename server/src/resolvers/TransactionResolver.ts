import { Resolver, Query, Mutation, Arg, ID, UseMiddleware, Ctx, Float } from 'type-graphql';
import { Transaction } from '../entities/Transaction';
import { isAuth } from '../middleware/isAuth';
import { Context } from '../types/Context';
import { logger } from '../utils/logger';
import { AppDataSource } from '../config/database';

@Resolver(Transaction)
export class TransactionResolver {
  private transactionRepository = AppDataSource.getRepository(Transaction);

  @Query(() => [Transaction])
  @UseMiddleware(isAuth)
  async transactions(@Ctx() ctx: Context): Promise<Transaction[]> {
    try {
      return await this.transactionRepository.find({
        where: { user: { id: ctx.req.userId } },
        order: { date: 'DESC' },
        take: 50,
      });
    } catch (error) {
      logger.error('Error fetching transactions:', error);
      throw new Error('Failed to fetch transactions');
    }
  }

  @Query(() => Transaction, { nullable: true })
  @UseMiddleware(isAuth)
  async transaction(@Arg('id', () => ID) id: string, @Ctx() ctx: Context): Promise<Transaction | null> {
    return this.transactionRepository.findOne({
      where: { id, user: { id: ctx.req.userId } },
    });
  }

  @Mutation(() => Transaction)
  @UseMiddleware(isAuth)
  async createTransaction(
    @Arg('description') description: string,
    @Arg('amount', () => Float) amount: number,
    @Arg('type') type: string,
    @Arg('category') category: string,
    @Arg('paymentMethod') paymentMethod: string,
    @Arg('notes', { nullable: true }) notes: string,
    @Ctx() ctx: Context
  ): Promise<Transaction> {
    const transaction = this.transactionRepository.create({
      description,
      amount,
      type,
      category,
      paymentMethod,
      notes,
      user: { id: ctx.req.userId },
    });
    
    await this.transactionRepository.save(transaction);
    logger.info(`Transaction created: ${transaction.id}`);
    return transaction;
  }

  @Mutation(() => Transaction)
  @UseMiddleware(isAuth)
  async updateTransaction(
    @Arg('id', () => ID) id: string,
    @Arg('description', { nullable: true }) description?: string,
    @Arg('amount', () => Float, { nullable: true }) amount?: number,
    @Arg('type', { nullable: true }) type?: string,
    @Arg('category', { nullable: true }) category?: string,
    @Ctx() ctx: Context
  ): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOne({
      where: { id, user: { id: ctx.req.userId } },
    });
    
    if (!transaction) throw new Error('Transaction not found');
    
    Object.assign(transaction, { description, amount, type, category });
    await this.transactionRepository.save(transaction);
    return transaction;
  }

  @Mutation(() => Boolean)
  @UseMiddleware(isAuth)
  async deleteTransaction(
    @Arg('id', () => ID) id: string,
    @Ctx() ctx: Context
  ): Promise<boolean> {
    const result = await this.transactionRepository.delete({
      id,
      user: { id: ctx.req.userId },
    });
    return result.affected === 1;
  }

  @Query(() => Float)
  @UseMiddleware(isAuth)
  async totalIncome(@Ctx() ctx: Context): Promise<number> {
    const result = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId: ctx.req.userId })
      .andWhere('transaction.type = :type', { type: 'income' })
      .getRawOne();
    
    return result?.total || 0;
  }

  @Query(() => Float)
  @UseMiddleware(isAuth)
  async totalExpenses(@Ctx() ctx: Context): Promise<number> {
    const result = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId: ctx.req.userId })
      .andWhere('transaction.type = :type', { type: 'expense' })
      .getRawOne();
    
    return result?.total || 0;
  }
}
