import React, { ReactNode } from 'react'

const Button = ({
  className,
  type,
  onClick,
  children,
}: {
  className?: string
  type?: 'button' | 'submit' | 'reset'
  onClick: Function
  children: ReactNode
}) => {
  return (
    <button
      onClick={(e) => onClick(e)}
      type={type || 'button'}
      className={`${className} button center block my-4 w-full sm:ml-0 sm:transform-none sm:w-[200px]`}
    >
      {children}
    </button>
  )
}

export default Button
