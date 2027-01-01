import React, { ChangeEvent } from 'react'

const orderOptions = [
  { value: 'none', label: 'none' },
  { value: 'reward', label: 'reward' },
  { value: 'entryCount', label: 'entry count' },
  { value: 'created', label: 'created' },
  { value: 'minTime', label: 'min time' },
]
const directionOptions = [
  { value: 'asc', label: 'ascending' },
  { value: 'desc', label: 'descending' },
]
const perPageOptions = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '20', label: '20' },
]

const CommissionSorter = ({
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
        className="select mx-1 my-1 w-full sm:my-0 sm:w-auto"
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
        className="select mx-1 my-1 w-full sm:my-0 sm:w-auto"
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
        className="select mx-1 my-1 w-full sm:my-0 sm:w-auto"
        value={String(perPage)}
        onChange={handlePerPage}
      >
        {perPageOptions.map(({ value, label }) => (
          <option value={value} key={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default CommissionSorter
