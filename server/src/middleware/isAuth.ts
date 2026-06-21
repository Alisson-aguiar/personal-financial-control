import { MiddlewareFn } from 'type-graphql';
import { Context } from '../types/Context';
import { AuthenticationError } from 'apollo-server-express';

export const isAuth: MiddlewareFn<Context> = ({ context }, next) => {
    if (!context.req.userId) {
        throw new AuthenticationError('Not authenticated');
    }

    return next();
};