import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
    uri: process.env.REACT_APP_GRAPHQL_URL || 'http://localhost:4000/graphql',
});

const authLink = setContext((_, { headers }) => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            ...headers,
            authorization: token ? `Bearer ${token}` : '',
        }
    };
});

const errorLink = onError(({ graphQLErrors, networkError }: any) => {
    if (graphQLErrors)
        graphQLErrors.forEach(({ message }: any) =>
            console.log(`[GraphQL error]: ${message}`)
        );
    if (networkError) console.log(`[Network error]: ${networkError}`);
});

export const client = new ApolloClient({
    link: from([errorLink, authLink, httpLink]),
    cache: new InMemoryCache({
        typePolicies: {
            Query: {
                fields: {
                    // Sempre buscar da rede (não usar cache)
                    transactions: {
                        merge(existing, incoming) {
                            return incoming;
                        },
                    },
                    totalIncome: {
                        read() {
                            return undefined; // Força network-only
                        },
                    },
                    totalExpenses: {
                        read() {
                            return undefined; // Força network-only
                        },
                    },
                    goals: {
                        merge(existing, incoming) {
                            return incoming;
                        },
                    },
                },
            },
        },
    }),
    defaultOptions: {
        watchQuery: {
            fetchPolicy: 'cache-and-network',
        },
        query: {
            fetchPolicy: 'network-only', 
        },
    },
});