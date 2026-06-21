import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { ObjectType, Field, ID, Float } from 'type-graphql';
import { User } from './User';

@ObjectType()
@Entity('transactions')
export class Transaction {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Field()
  @Column()
  description!: string;

  @Field(() => Float)
  @Column('decimal', { precision: 10, scale: 2 })
  amount!: number;

  @Field()
  @Column()
  type!: string; // income, expense

  @Field()
  @Column()
  category!: string;

  @Field()
  @Column()
  paymentMethod!: string; // credit, debit, cash, pix

  @Field()
  @CreateDateColumn()
  date!: Date;

  @Field(() => User)
  @ManyToOne(() => User, user => user.transactions)
  user!: User;

  @Field({ nullable: true })
  @Column({ nullable: true })
  notes?: string;

  @Field(() => [String], { nullable: true })
  @Column('simple-array', { nullable: true })
  tags?: string[];
}
