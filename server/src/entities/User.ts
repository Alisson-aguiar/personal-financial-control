import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { ObjectType, Field, ID } from 'type-graphql';
import { Transaction } from './Transaction';
import { Investment } from './Investment';
import { Goal } from './Goal';

@ObjectType()
@Entity('users')
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Field()
  @Column({ unique: true })
  email!: string;

  @Field()
  @Column()
  name!: string;

  @Column()
  password!: string;

  @Field({ nullable: true })
  @Column({ nullable: true, type: 'text' })
  avatar?: string;

  @Field()
  @Column({ default: 'user' })
  role!: string;

  @Field(() => [Transaction], { nullable: true })
  @OneToMany(() => Transaction, transaction => transaction.user)
  transactions?: Transaction[];

  @Field(() => [Investment], { nullable: true })
  @OneToMany(() => Investment, investment => investment.user)
  investments?: Investment[];

  @Field(() => [Goal], { nullable: true })
  @OneToMany(() => Goal, goal => goal.user)
  goals?: Goal[];

  @Field()
  @CreateDateColumn()
  createdAt!: Date;
}