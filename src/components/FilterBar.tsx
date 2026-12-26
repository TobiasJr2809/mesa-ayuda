import { Search } from 'lucide-react'

type FilterBarProps<T extends string> = {
  options: { value: T; label: string; count: number }[]
  selected: T
  onSelect: (value: T) => void
  searchLabel: string
  search: string
  onSearch: (value: string) => void
}

export function FilterBar<T extends string>({
  options,
  selected,
  onSelect,
  searchLabel,
  search,
  onSearch,
}: FilterBarProps<T>) {
  return (
    <div className="filter-bar">
      <div className="filters" role="group" aria-label="Filtrar">
        {options.map(({ value, label, count }) => (
          <button key={value} type="button" aria-pressed={value === selected} onClick={() => onSelect(value)}>
            {label} {count}
          </button>
        ))}
      </div>
      <div className="search">
        <Search aria-hidden="true" size={20} />
        <input
          type="search"
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>
    </div>
  )
}
