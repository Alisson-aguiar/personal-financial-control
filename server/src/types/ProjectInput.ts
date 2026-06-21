import { InputType, Field, Float } from 'type-graphql';
import { IsString, IsNumber, Min, IsOptional, IsArray } from 'class-validator';

@InputType()
export class ProjectInput {
    @Field()
    @IsString()
    name!: string;

    @Field()
    @IsString()
    description!: string;

    @Field(() => Float)
    @IsNumber()
    @Min(0)
    budget!: number;

    @Field({ nullable: true })
    @IsString()
    @IsOptional()
    status?: string;

    @Field(() => [String], { nullable: true })
    @IsArray()
    @IsOptional()
    technologyIds?: string[];
}