import React, { useEffect, useState } from 'react'

import { timeStringFromSeconds } from '../../utils/time/format'

const CountDown = ({
  endTimestamp,
  onCompletion,
}: {
  endTimestamp: number
  onCompletion: Function
}) => {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(endTimestamp - Date.now() / 1000, 0)
  )

  useEffect(() => {
    const interval = setInterval(() => {
      const timeLeft = Math.max(endTimestamp - Date.now() / 1000, 0)
      setSecondsLeft(timeLeft)

      if (timeLeft <= 0) {
        clearInterval(interval)
        onCompletion(true)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [endTimestamp, onCompletion])

  return <span>{timeStringFromSeconds(secondsLeft)}</span>
}

export default CountDown
