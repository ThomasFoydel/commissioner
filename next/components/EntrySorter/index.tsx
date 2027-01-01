import React, { ChangeEvent } from 'react'

const orderOptions = [
  { value: 'none', label: 'none' },
  { value: 'vote', label: 'votes' },
  { value: 'created', label: 'created' },
]

const directionOptions = [
  { value: 'asc', label: 'ascending' },
  { value: 'desc', label: 'descending' },
]
const perPageOptions = ['5', '10', '20']

const EntrySorter = ({
  onOrderChange,
  onDirectionChange,
  onPerPageChange,
  order,
  direction,
  perPage,
}: {
  onOrderChange: Function
  onDirectionChange: Function
  onPerPageChange: Function
  order: string
  direction: string
  perPage: number
}) => {
  const handleOrder = (e: ChangeEvent<HTMLSelectElement>) => onOrderChange(e.target.value)
  const handleDirection = (e: ChangeEvent<HTMLSelectElement>) => onDirectionChange(e.target.value)
  const handlePerPage = (e: ChangeEvent<HTMLSelectElement>) => onPerPageChange(+e.target.value)

  return (
    <div>
      <select
        className="select mx-1 my-2 sm:my-0 w-full sm:w-auto"
        value={order}
        onChange={handleOrder}
      >
        {orderOptions.map(({ value, label }) => (
          <option value={value} key={value}>
            {label}
          </option>
        ))}
      </select>
      <select
        className="select mx-1 my-2 sm:my-0 w-full sm:w-auto"
        value={direction}
        onChange={handleDirection}
      >
        {directionOptions.map(({ value, label }) => (
          <option value={value} key={value}>
            {label}
          </option>
        ))}
      </select>
      <select
        className="select mx-1 my-2 sm:my-0 w-full sm:w-auto"
        value={String(perPage)}
        onChange={handlePerPage}
      >
        {perPageOptions.map((option) => (
          <option value={option} key={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  )
}

export default EntrySorter
