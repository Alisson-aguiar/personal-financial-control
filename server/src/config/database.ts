import { DataSource } from 'typeorm';
import { User } from '../entities/User';
import { Transaction } from '../entities/Transaction';
import { Investment } from '../entities/Investment';
import { Goal } from '../entities/Goal';

export const AppDataSource = new DataSource({
  type: 'better-sqlite3',
  database: 'database.sqlite',
  synchronize: true,
  logging: false,
  entities: [User, Transaction, Investment, Goal],
});
