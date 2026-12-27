import { ApolloClient, InMemoryCache } from '@apollo/client'

export const client = new ApolloClient({
  uri: 'https://api.goldsky.com/api/public/project_cmy55d3soev1801uz9j45f7t5/subgraphs/commissioner/1.0.0/gn',
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
})
