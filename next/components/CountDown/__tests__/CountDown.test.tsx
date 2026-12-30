import { act, render } from '@testing-library/react'

import CountDown from '../index'

describe('CountDown', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-12-29T12:00:00.000Z'))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('starts with the remaining time until its deadline', () => {
    const { container } = render(
      <CountDown endTimestamp={Date.now() / 1000 + 3} onCompletion={jest.fn()} />
    )

    expect(container.querySelector('span')?.textContent).toBe('0d 0h 0m 3s ')
  })

  it('updates the displayed time every second', () => {
    const { container } = render(
      <CountDown endTimestamp={Date.now() / 1000 + 3} onCompletion={jest.fn()} />
    )

    act(() => {
      jest.advanceTimersByTime(1000)
    })

    expect(container.querySelector('span')?.textContent).toBe('0d 0h 0m 2s ')
  })

  it('shows zero for an expired deadline', () => {
    const { container } = render(
      <CountDown endTimestamp={Date.now() / 1000 - 10} onCompletion={jest.fn()} />
    )

    expect(container.querySelector('span')?.textContent).toBe('0d 0h 0m 0s ')
  })

  it('calls completion once and stops its interval at expiration', () => {
    const onCompletion = jest.fn()
    render(<CountDown endTimestamp={Date.now() / 1000 + 2} onCompletion={onCompletion} />)

    act(() => {
      jest.advanceTimersByTime(2000)
    })

    expect(onCompletion).toHaveBeenCalledTimes(1)
    expect(onCompletion).toHaveBeenCalledWith(true)

    act(() => {
      jest.advanceTimersByTime(5000)
    })

    expect(onCompletion).toHaveBeenCalledTimes(1)
  })
})
