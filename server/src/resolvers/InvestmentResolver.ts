import { Resolver, Query, Mutation, Arg, ID, UseMiddleware, Ctx, Float } from 'type-graphql';
import { Investment } from '../entities/Investment';
import { isAuth } from '../middleware/isAuth';
import { Context } from '../types/Context';
import { logger } from '../utils/logger';
import { AppDataSource } from '../config/database';

@Resolver(Investment)
export class InvestmentResolver {
    private investmentRepository = AppDataSource.getRepository(Investment);

    @Query(() => [Investment])
    @UseMiddleware(isAuth)
    async investments(@Ctx() ctx: Context): Promise<Investment[]> {
        return this.investmentRepository.find({
            where: { user: { id: ctx.req.userId } },
            order: { startDate: 'DESC' },
        });
    }

    @Query(() => Float)
    @UseMiddleware(isAuth)
    async totalInvestments(@Ctx() ctx: Context): Promise<number> {
        const result = await this.investmentRepository
            .createQueryBuilder('investment')
            .select('COALESCE(SUM(investment.currentValue), 0)', 'total')
            .where('investment.userId = :userId', { userId: ctx.req.userId })
            .getRawOne();

        return parseFloat(result?.total || '0');
    }

    @Mutation(() => Investment)
    @UseMiddleware(isAuth)
    async createInvestment(
        @Arg('name') name: string,
        @Arg('type') type: string,
        @Arg('amount', () => Float) amount: number,
        @Arg('currentValue', () => Float) currentValue: number,
        @Arg('profitability', () => Float) profitability: number,
        @Ctx() ctx: Context
    ): Promise<Investment> {
        const investment = this.investmentRepository.create({
            name,
            type,
            amount,
            currentValue,
            profitability,
            user: { id: ctx.req.userId },
        });

        await this.investmentRepository.save(investment);
        logger.info(`Investment created: ${investment.id}`);
        return investment;
    }

    @Mutation(() => Investment)
    @UseMiddleware(isAuth)
    async updateInvestment(
        @Arg('id', () => ID) id: string,
        @Arg('currentValue', () => Float) currentValue: number,
        @Arg('profitability', () => Float) profitability: number,
        @Ctx() ctx: Context
    ): Promise<Investment> {
        const investment = await this.investmentRepository.findOne({
            where: { id, user: { id: ctx.req.userId } },
        });

        if (!investment) throw new Error('Investment not found');

        investment.currentValue = currentValue;
        investment.profitability = profitability;
        return this.investmentRepository.save(investment);
    }

    @Mutation(() => Boolean)
    @UseMiddleware(isAuth)
    async deleteInvestment(
        @Arg('id', () => ID) id: string,
        @Ctx() ctx: Context
    ): Promise<boolean> {
        const result = await this.investmentRepository.delete({
            id,
            user: { id: ctx.req.userId },
        });
        return (result.affected ?? 0) > 0;
    }
}