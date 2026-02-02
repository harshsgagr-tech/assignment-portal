import { useState } from 'react'
import Header from './components/Header'
import AssignmentTable from './components/AssignmentTable'
import FileUpload from './components/FileUpload'

// VERSION 2 - Direct inline parsing
console.log('🚀 APP VERSION 2 LOADED - Direct inline parsing')

// Fixed colors for each subject
const subjectColorMap = {
  'Econ': '#06b6d4',       // Cyan
  'LEAD': '#8b5cf6',       // Purple
  'Valuation': '#eab308',  // Yellow
  'Stats': '#f97316',      // Orange
  'Accounting': '#22c55e', // Green
  'Strategy': '#ec4899',   // Pink
  'Pre-MBA': '#3b82f6',    // Blue
  'General': '#6b7280',    // Gray
}
const defaultColors = ['#ef4444', '#14b8a6', '#f43f5e', '#84cc16']
let colorIdx = 0

const getColor = (s) => {
  if (subjectColorMap[s]) return subjectColorMap[s]
  // For unknown subjects, assign from default colors
  return defaultColors[colorIdx++ % defaultColors.length]
}

const extractCourse = (summary) => {
  const m = summary.match(/\[([^\]]+)\]\s*$/)
  if (m) {
    const c = m[1].toLowerCase()
    // Main courses - ordered by specificity
    if (c.includes('managerial economics')) return 'Econ'
    if (c.includes('lead') || c.includes('people') || c.includes('teams') || c.includes('organizations')) return 'LEAD'
    if (c.includes('valuation') || c.includes('foundations of valuation')) return 'Valuation'
    if (c.includes('statistic') || c.includes('stats')) return 'Stats'
    if (c.includes('account') || c.includes('financial accounting')) return 'Accounting'
    if (c.includes('strateg') || c.includes('strategy formulation')) return 'Strategy'
    if (c.includes('econ')) return 'Econ'
    if (c.includes('pre-mba')) return 'Pre-MBA'
    // Fallback: extract first meaningful word
    return m[1].split(/[\s:(]/)[0].substring(0, 10)
  }
  return 'General'
}

const parseDate = (d) => {
  if (!d) return null
  const c = d.replace(/[^0-9TZ]/g, '')
  if (c.length < 8) return null
  const yr = parseInt(c.substring(0,4)), mo = parseInt(c.substring(4,6))-1, dy = parseInt(c.substring(6,8))
  let h=0, m=0
  if (c.includes('T') && c.length >= 15) { const t = c.indexOf('T')+1; h = parseInt(c.substring(t,t+2)); m = parseInt(c.substring(t+2,t+4)) }
  return c.endsWith('Z') ? new Date(Date.UTC(yr,mo,dy,h,m)) : new Date(yr,mo,dy,h,m)
}

const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function App() {
  const [assignments, setAssignments] = useState([])
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [parseInfo, setParseInfo] = useState('')

  const handleFileUpload = async (file) => {
    setIsLoading(true)
    colorIdx = 0  // Reset color index for unknown subjects
    
    try {
      const text = await file.text()
      console.log('📄 File loaded, size:', text.length)
      
      if (!file.name.endsWith('.ics')) {
        alert('Please upload an .ics file')
        return
      }
      
      const blocks = text.split('BEGIN:VEVENT')
      console.log('📦 Total event blocks:', blocks.length - 1)
      
      const results = []
      let kept = 0, skipped = 0
      
      for (let i = 1; i < blocks.length; i++) {
        const block = blocks[i]
        
        // Get UID
        const uidMatch = block.match(/UID:([^\r\n]+)/)
        const uid = uidMatch ? uidMatch[1].trim() : ''
        
        // CRITICAL: Only keep event-assignment, skip event-calendar-event
        if (!uid.includes('event-assignment')) {
          skipped++
          continue
        }
        kept++
        
        // Get summary
        const sumMatch = block.match(/SUMMARY:([^\r\n]+)/)
        const summary = sumMatch ? sumMatch[1].replace(/\r?\n /g, '').trim() : ''
        
        // Get date
        const dtMatch = block.match(/DTSTART[^:]*:([^\r\n]+)/)
        const dt = dtMatch ? dtMatch[1].trim() : ''
        const date = parseDate(dt)
        
        if (!date || !summary) continue
        
        // Get description for group detection
        const descMatch = block.match(/DESCRIPTION:([^\r\n]+)/)
        const desc = descMatch ? descMatch[1] : ''
        const textToCheck = (summary + ' ' + desc).toLowerCase()
        // Group if: mentions "learning team", "ltca", "group", or "team" (but not "teams" in course name)
        const isGroup = textToCheck.includes('learning team') || 
                       textToCheck.includes('ltca') ||
                       textToCheck.includes('(a: group)') ||
                       textToCheck.includes('group assignment') ||
                       textToCheck.includes('group project') ||
                       (textToCheck.includes('group') && !textToCheck.includes('group/'))
        
        const subj = extractCourse(summary)
        const name = summary.replace(/\s*\[[^\]]+\]\s*$/, '').trim()
        
        results.push({
          id: results.length + 1,
          subject: subj,
          subjectColor: getColor(subj),
          assignment: name,
          dueDate: `${months[date.getMonth()]} ${date.getDate()}`,
          day: days[date.getDay()],
          time: date.toLocaleTimeString('en-US', {hour:'2-digit',minute:'2-digit',hour12:false}),
          groupSolo: isGroup ? 'Group' : 'Individual',
          status: 'To-Do',
          _sort: date.getTime()
        })
      }
      
      results.sort((a,b) => a._sort - b._sort)
      const final = results.map((r,i) => { const {_sort, ...rest} = r; return {...rest, id: i+1} })
      
      console.log('✅ DONE: Kept', kept, 'assignments, Skipped', skipped, 'lectures')
      setParseInfo(`Loaded ${kept} assignments (filtered out ${skipped} lectures)`)
      setAssignments(final)
      setShowUploadModal(false)
      
    } catch (error) {
      console.error('Error:', error)
      alert('Error parsing file: ' + error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const updateAssignmentStatus = (id, newStatus) => {
    setAssignments(prev => 
      prev.map(a => a.id === id ? { ...a, status: newStatus } : a)
    )
  }

  const updateGroupSolo = (id, newValue) => {
    setAssignments(prev =>
      prev.map(a => a.id === id ? { ...a, groupSolo: newValue } : a)
    )
  }

  const stats = {
    total: assignments.length,
    toDo: assignments.filter(a => a.status === 'To-Do').length,
    inProgress: assignments.filter(a => a.status === 'In Progress').length,
    done: assignments.filter(a => a.status === 'Done').length,
    group: assignments.filter(a => a.groupSolo === 'Group').length,
    individual: assignments.filter(a => a.groupSolo === 'Individual').length,
  }

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Header onUploadClick={() => setShowUploadModal(true)} />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Parse Info Banner */}
        {parseInfo && (
          <div className="mb-4 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 text-sm">
            ✅ {parseInfo}
          </div>
        )}
        
        {/* Stats Bar */}
        {assignments.length > 0 && (
          <div className="mb-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-white">{stats.total}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Total</p>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-blue-400">{stats.toDo}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">To-Do</p>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-amber-400">{stats.inProgress}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">In Progress</p>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-green-400">{stats.done}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Done</p>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-yellow-400">{stats.group}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Group</p>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-blue-300">{stats.individual}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Individual</p>
            </div>
          </div>
        )}
        
        <AssignmentTable 
          assignments={assignments}
          onStatusChange={updateAssignmentStatus}
          onGroupSoloChange={updateGroupSolo}
        />
      </main>

      {showUploadModal && (
        <FileUpload 
          onClose={() => setShowUploadModal(false)}
          onUpload={handleFileUpload}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}

export default App
