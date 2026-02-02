import { useState, useMemo } from 'react'
import { 
  ChevronDown, 
  ArrowUpDown,
  X,
  Filter,
  Search
} from 'lucide-react'

const statusOptions = ['To-Do', 'In Progress', 'Done']
const groupSoloOptions = ['Group', 'Individual']

export default function AssignmentTable({ assignments, onStatusChange, onGroupSoloChange }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const [filters, setFilters] = useState({
    subject: '',
    assignment: '',
    dueDate: '',
    day: '',
    time: '',
    groupSolo: '',
    status: ''
  })
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [showFilters, setShowFilters] = useState(false)

  // Parse date string like "Feb 2" to sortable value
  const parseDateForSort = (dateStr) => {
    const months = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 }
    const parts = dateStr.split(' ')
    if (parts.length === 2) {
      const month = months[parts[0]] || 0
      const day = parseInt(parts[1]) || 0
      return month * 100 + day  // e.g., Feb 2 = 202, Jan 15 = 115
    }
    return 0
  }

  // Sort days of week in proper order
  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  // Get unique values for dropdown filters
  const uniqueValues = useMemo(() => ({
    subject: [...new Set(assignments.map(a => a.subject))].sort(),
    day: [...new Set(assignments.map(a => a.day))].sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b)),
    dueDate: [...new Set(assignments.map(a => a.dueDate))].sort((a, b) => parseDateForSort(a) - parseDateForSort(b)),
    groupSolo: ['Group', 'Individual'],
    status: ['To-Do', 'In Progress', 'Done']
  }), [assignments])

  const filteredAndSorted = useMemo(() => {
    let result = [...assignments]
    
    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        result = result.filter(a => {
          const fieldValue = String(a[key] || '').toLowerCase()
          return fieldValue.includes(value.toLowerCase())
        })
      }
    })
    
    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key]
        const bVal = b[sortConfig.key]
        
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
      })
    }
    
    return result
  }, [assignments, sortConfig, filters])

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilter = (key) => {
    setFilters(prev => ({ ...prev, [key]: '' }))
  }

  const clearAllFilters = () => {
    setFilters({
      subject: '',
      assignment: '',
      dueDate: '',
      day: '',
      time: '',
      groupSolo: '',
      status: ''
    })
  }

  const activeFilterCount = Object.values(filters).filter(v => v).length

  const getStatusStyle = (status) => {
    switch (status) {
      case 'To-Do':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'In Progress':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
      case 'Done':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
  }

  const getGroupSoloStyle = (type) => {
    return type === 'Group' 
      ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
  }

  const columns = [
    { key: 'subject', label: 'Subject', sortable: true, filterable: true, type: 'select' },
    { key: 'assignment', label: 'Assignment', sortable: true, filterable: true, type: 'text' },
    { key: 'dueDate', label: 'Due Date', sortable: true, filterable: true, type: 'select' },
    { key: 'day', label: 'Day', sortable: true, filterable: true, type: 'select' },
    { key: 'time', label: 'Time', sortable: true, filterable: true, type: 'text' },
    { key: 'groupSolo', label: 'Group/Solo', sortable: true, filterable: true, type: 'select' },
    { key: 'status', label: 'Status', sortable: true, filterable: true, type: 'select' }
  ]

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden shadow-xl">
      {/* Filter Toggle Bar */}
      <div className="px-4 py-3 border-b border-[#30363d] flex items-center justify-between bg-[#1c2128]">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
            showFilters || activeFilterCount > 0
              ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
              : 'bg-[#21262d] text-gray-400 hover:text-white border border-[#30363d]'
          }`}
        >
          <Filter className="w-4 h-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-1 px-1.5 py-0.5 bg-indigo-500 text-white text-xs rounded-full">
              {activeFilterCount}
            </span>
          )}
        </button>
        
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-3 h-3" />
            Clear all filters
          </button>
        )}
        
        <span className="text-sm text-gray-500">
          Showing {filteredAndSorted.length} of {assignments.length} assignments
        </span>
      </div>

      {/* Filter Row */}
      {showFilters && (
        <div className="px-4 py-3 border-b border-[#30363d] bg-[#1c2128]/50 grid grid-cols-7 gap-2">
          {columns.map(col => (
            <div key={col.key} className="relative">
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wide">
                {col.label}
              </label>
              {col.type === 'select' ? (
                <div className="relative">
                  <select
                    value={filters[col.key]}
                    onChange={(e) => handleFilterChange(col.key, e.target.value)}
                    className="w-full px-2 py-1.5 bg-[#21262d] border border-[#30363d] rounded-lg text-sm text-gray-300 appearance-none cursor-pointer focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">All</option>
                    {uniqueValues[col.key]?.map(val => (
                      <option key={val} value={val}>{val}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500" />
                  <input
                    type="text"
                    value={filters[col.key]}
                    onChange={(e) => handleFilterChange(col.key, e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-7 pr-2 py-1.5 bg-[#21262d] border border-[#30363d] rounded-lg text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}
              {filters[col.key] && (
                <button
                  onClick={() => clearFilter(col.key)}
                  className="absolute -top-1 -right-1 p-0.5 bg-red-500/20 hover:bg-red-500/40 rounded-full transition-colors"
                >
                  <X className="w-3 h-3 text-red-400" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#21262d] border-b border-[#30363d]">
              {columns.map((col) => (
                <th 
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider"
                >
                  <div className="flex items-center gap-2">
                    <span>{col.label}</span>
                    {col.sortable && (
                      <button
                        onClick={() => handleSort(col.key)}
                        className="p-1 hover:bg-[#30363d] rounded transition-colors group"
                      >
                        <ArrowUpDown className={`w-3.5 h-3.5 transition-colors ${
                          sortConfig.key === col.key 
                            ? 'text-indigo-400' 
                            : 'text-gray-500 group-hover:text-gray-300'
                        }`} />
                      </button>
                    )}
                    {filters[col.key] && (
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#21262d]">
            {filteredAndSorted.map((assignment) => (
              <tr 
                key={assignment.id}
                className="hover:bg-[#1c2128] transition-colors group"
              >
                {/* Subject */}
                <td className="px-4 py-3.5">
                  <span 
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border"
                    style={{
                      backgroundColor: `${assignment.subjectColor}20`,
                      borderColor: `${assignment.subjectColor}40`,
                      color: assignment.subjectColor
                    }}
                  >
                    <span 
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: assignment.subjectColor }}
                    />
                    {assignment.subject}
                  </span>
                </td>
                
                {/* Assignment Name */}
                <td className="px-4 py-3.5">
                  <span className="text-sm text-white font-medium">
                    {assignment.assignment}
                  </span>
                </td>
                
                {/* Due Date */}
                <td className="px-4 py-3.5">
                  <span className="text-sm text-gray-300">
                    {assignment.dueDate}
                  </span>
                </td>
                
                {/* Day */}
                <td className="px-4 py-3.5">
                  <span className="text-sm text-gray-300">
                    {assignment.day}
                  </span>
                </td>
                
                {/* Time */}
                <td className="px-4 py-3.5">
                  <span className="text-sm text-gray-300 font-mono">
                    {assignment.time}
                  </span>
                </td>
                
                {/* Group/Solo */}
                <td className="px-4 py-3.5">
                  <div className="relative">
                    <button
                      onClick={() => setActiveDropdown(
                        activeDropdown === `group-${assignment.id}` 
                          ? null 
                          : `group-${assignment.id}`
                      )}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${getGroupSoloStyle(assignment.groupSolo)}`}
                    >
                      {assignment.groupSolo}
                      <ChevronDown className="w-3 h-3" />
                    </button>
                    
                    {activeDropdown === `group-${assignment.id}` && (
                      <div className="absolute top-full left-0 mt-1 bg-[#21262d] border border-[#30363d] rounded-lg shadow-xl z-10 py-1 min-w-[100px]">
                        {groupSoloOptions.map(opt => (
                          <button
                            key={opt}
                            onClick={() => {
                              onGroupSoloChange(assignment.id, opt)
                              setActiveDropdown(null)
                            }}
                            className={`w-full px-3 py-2 text-left text-xs hover:bg-[#30363d] transition-colors ${
                              assignment.groupSolo === opt ? 'text-indigo-400' : 'text-gray-300'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </td>
                
                {/* Status */}
                <td className="px-4 py-3.5">
                  <div className="relative">
                    <button
                      onClick={() => setActiveDropdown(
                        activeDropdown === `status-${assignment.id}` 
                          ? null 
                          : `status-${assignment.id}`
                      )}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${getStatusStyle(assignment.status)}`}
                    >
                      {assignment.status}
                      <ChevronDown className="w-3 h-3" />
                    </button>
                    
                    {activeDropdown === `status-${assignment.id}` && (
                      <div className="absolute top-full left-0 mt-1 bg-[#21262d] border border-[#30363d] rounded-lg shadow-xl z-10 py-1 min-w-[120px]">
                        {statusOptions.map(opt => (
                          <button
                            key={opt}
                            onClick={() => {
                              onStatusChange(assignment.id, opt)
                              setActiveDropdown(null)
                            }}
                            className={`w-full px-3 py-2 text-left text-xs hover:bg-[#30363d] transition-colors ${
                              assignment.status === opt ? 'text-indigo-400' : 'text-gray-300'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {filteredAndSorted.length === 0 && assignments.length > 0 && (
        <div className="px-6 py-12 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-amber-500/20 flex items-center justify-center">
            <Filter className="w-6 h-6 text-amber-400" />
          </div>
          <p className="text-gray-400">No assignments match your filters</p>
          <button
            onClick={clearAllFilters}
            className="mt-3 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Clear all filters
          </button>
        </div>
      )}
      
      {assignments.length === 0 && (
        <div className="px-6 py-16 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-lg font-medium text-gray-300">No assignments yet</p>
          <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
            Upload your Canvas calendar (.ics) to see all your upcoming assignments. Lectures will be automatically filtered out.
          </p>
        </div>
      )}
    </div>
  )
}
