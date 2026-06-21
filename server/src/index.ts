import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { ApolloServer } from 'apollo-server-express';
import { buildSchema } from 'type-graphql';
import rateLimit from 'express-rate-limit';
import { logger } from './utils/logger';
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { TransactionResolver } from './resolvers/TransactionResolver';
import { UserResolver } from './resolvers/UserResolver';
import { GoalResolver } from './resolvers/GoalResolver';
import { InvestmentResolver } from './resolvers/InvestmentResolver';
import { AppDataSource } from './config/database';

class App {
  public app: express.Application;
  public port: number;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '4000');
    this.initializeMiddlewares();
    this.initializeRateLimiting();
    this.initializeDatabase();
    this.initializeGraphQL();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    this.app.use(helmet({ contentSecurityPolicy: false }));
    this.app.use(cors({
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      credentials: true
    }));
    this.app.use(compression());
    this.app.use(morgan('combined', {
      stream: { write: (message: string) => logger.info(message.trim()) }
    }));
    this.app.use(express.json());
    this.app.use(authMiddleware as any);
  }

  private initializeRateLimiting(): void {
    this.app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
  }

  private async initializeDatabase(): Promise<void> {
    try {
      await AppDataSource.initialize();
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error('Database connection failed:', error);
      console.error('Detailed error:', error);
    }
  }

  private async initializeGraphQL(): Promise<void> {
    const schema = await buildSchema({
      resolvers: [TransactionResolver, UserResolver, GoalResolver, InvestmentResolver],
      emitSchemaFile: true,
      validate: false,
    });

    const server = new ApolloServer({
      schema,
      context: ({ req, res }) => ({ req, res, userId: (req as any).userId }),
      formatError: (error) => {
        logger.error('GraphQL Error:', error);
        return error;
      },
      introspection: true,
    });

    await server.start();
    server.applyMiddleware({ app: this.app as any, path: '/graphql' });
    logger.info('GraphQL server initialized');
  }

  private initializeErrorHandling(): void {
    this.app.use(errorHandler);
  }

  public listen(): void {
    this.app.listen(this.port, () => {
      logger.info(`Server running on port ${this.port}`);
      logger.info(`GraphQL endpoint: http://localhost:${this.port}/graphql`);
    });
  }
}

const app = new App();
app.listen();