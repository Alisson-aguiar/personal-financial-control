import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { ObjectType, Field, ID, Float } from 'type-graphql';
import { User } from './User';

@ObjectType()
@Entity('goals')
export class Goal {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Field()
  @Column()
  name!: string;

  @Field(() => Float)
  @Column('decimal', { precision: 10, scale: 2 })
  targetAmount!: number;

  @Field(() => Float)
  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  currentAmount!: number;

  @Field()
  @Column()
  icon!: string;

  @Field()
  @Column()
  color!: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  deadline?: Date;

  @Field(() => User)
  @ManyToOne(() => User, user => user.goals)
  user!: User;

  @Field()
  @CreateDateColumn()
  createdAt!: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt!: Date;
}
