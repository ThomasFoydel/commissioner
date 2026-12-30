import { fireEvent, render, screen } from '@testing-library/react'

import Button from '../index'

describe('Button', () => {
  it('renders its children as a button', () => {
    render(<Button onClick={jest.fn()}>Submit commission</Button>)

    expect(screen.getByRole('button', { name: 'Submit commission' })).toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('calls its click handler when clicked', () => {
    const onClick = jest.fn()
    render(<Button onClick={onClick}>Continue</Button>)

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledWith(expect.any(Object))
  })

  it('supports submit buttons and custom classes', () => {
    render(
      <Button type="submit" className="custom-button" onClick={jest.fn()}>
        Create
      </Button>
    )

    expect(screen.getByRole('button', { name: 'Create' })).toHaveAttribute('type', 'submit')
    expect(screen.getByRole('button')).toHaveClass('custom-button')
  })
})
