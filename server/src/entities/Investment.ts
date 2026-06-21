import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { ObjectType, Field, ID, Float } from 'type-graphql';
import { User } from './User';

@ObjectType()
@Entity('investments')
export class Investment {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Field()
  @Column()
  name!: string;

  @Field()
  @Column()
  type!: string; // stock, crypto, real_estate, fixed_income

  @Field(() => Float)
  @Column('decimal', { precision: 10, scale: 2 })
  amount!: number;

  @Field(() => Float)
  @Column('decimal', { precision: 10, scale: 2 })
  currentValue!: number;

  @Field(() => Float)
  @Column('decimal', { precision: 5, scale: 2 })
  profitability!: number;

  @Field()
  @CreateDateColumn()
  startDate!: Date;

  @Field(() => User)
  @ManyToOne(() => User, user => user.investments)
  user!: User;
}
