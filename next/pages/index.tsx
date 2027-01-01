import { GetServerSideProps } from 'next'

const Home = () => null

export const getServerSideProps: GetServerSideProps = async () => ({
  redirect: {
    destination: '/terminal',
    permanent: false,
  },
})

export default Home
