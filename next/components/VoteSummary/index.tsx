import Link from 'next/link'

import { truncate } from '../../utils'
import ContributionSummary from '../ContributionSummary'
import InterplanetaryContent from '../InterplanetaryContent'
import TypeOut from '../TypeOut'

const VoteSummary = ({ vote }: { vote: Vote }) => {
  const { contributions, commission } = vote

  return (
    <div className="m-2 p-2 crt-border rounded-sm">
      <Link href={`/commission/${commission.id}`}>
        <div>
          <TypeOut>COMMISSION {truncate(commission.id)}</TypeOut>
          <div>
            <TypeOut>PROMPT</TypeOut>
            <InterplanetaryContent path={commission.prompt} maxChars={100} />
          </div>
        </div>
      </Link>

      {contributions.map((contribution) => (
        <ContributionSummary contribution={contribution} key={contribution.id} />
      ))}
    </div>
  )
}

export default VoteSummary
