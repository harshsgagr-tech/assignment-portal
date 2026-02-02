import Papa from 'papaparse'

// Subject colors for consistent assignment
const subjectColors = [
  '#f97316', // orange
  '#ec4899', // pink
  '#22c55e', // green
  '#eab308', // yellow
  '#06b6d4', // cyan
  '#8b5cf6', // purple
  '#ef4444', // red
  '#3b82f6', // blue
  '#14b8a6', // teal
  '#f43f5e', // rose
]

// Course name abbreviations
const courseAbbreviations = {
  'lead': 'Lead',
  'people': 'Lead',
  'statistics': 'Stats',
  'stat': 'Stats',
  'strategy': 'Strategy',
  'accounting': 'Accounting',
  'valuation': 'Valuation',
  'foundations of valuation': 'FV',
  'economics': 'Econ',
  'econ': 'Econ',
  'managerial economics': 'Econ',
  'finance': 'Finance',
  'marketing': 'Marketing',
  'operations': 'Ops',
  'pre-mba': 'Pre-MBA',
  'excel': 'Excel',
}

// Extract course name from event summary
const extractCourse = (summary) => {
  const bracketMatch = summary.match(/\[([^\]]+)\]\s*$/)
  if (bracketMatch) {
    const courseName = bracketMatch[1]
    const lowerCourse = courseName.toLowerCase()
    
    for (const [key, abbr] of Object.entries(courseAbbreviations)) {
      if (lowerCourse.includes(key)) {
        return abbr
      }
    }
    
    // Extract first word from course name
    const words = courseName.split(/[\s:,(]+/).filter(w => w.length > 1)
    if (words.length > 0) {
      return words[0].substring(0, 10)
    }
  }
  return 'General'
}

// Extract assignment name (remove course suffix)
const extractAssignmentName = (summary) => {
  return summary.replace(/\s*\[[^\]]+\]\s*$/, '').trim()
}

// Get day name from date
const getDayName = (date) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return days[date.getDay()]
}

// Format date as "Feb 1" etc
const formatDate = (date) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[date.getMonth()]} ${date.getDate()}`
}

// Format time as "23:00" etc
const formatTime = (date) => {
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: false 
  })
}

// Assign subject color (consistent per subject)
const subjectColorMap = new Map()
let colorIndex = 0

const getSubjectColor = (subject) => {
  if (!subjectColorMap.has(subject)) {
    subjectColorMap.set(subject, subjectColors[colorIndex % subjectColors.length])
    colorIndex++
  }
  return subjectColorMap.get(subject)
}

// Detect if assignment is group work
const isGroupAssignment = (text) => {
  const lower = text.toLowerCase()
  return (
    lower.includes('group') ||
    lower.includes('team') ||
    lower.includes('ltca') ||
    lower.includes('learning team')
  )
}

// Parse ICS date format: 20260202T140000Z or 20260202
const parseICSDate = (dateStr) => {
  if (!dateStr) return null
  
  // Remove any non-alphanumeric except T and Z
  const clean = dateStr.replace(/[^0-9TZ]/g, '')
  
  if (clean.length >= 8) {
    const year = parseInt(clean.substring(0, 4))
    const month = parseInt(clean.substring(4, 6)) - 1
    const day = parseInt(clean.substring(6, 8))
    
    let hours = 0, minutes = 0
    if (clean.includes('T') && clean.length >= 15) {
      const timeStart = clean.indexOf('T') + 1
      hours = parseInt(clean.substring(timeStart, timeStart + 2))
      minutes = parseInt(clean.substring(timeStart + 2, timeStart + 4))
    }
    
    // Handle UTC timezone
    if (clean.endsWith('Z')) {
      return new Date(Date.UTC(year, month, day, hours, minutes))
    }
    return new Date(year, month, day, hours, minutes)
  }
  return null
}

// NEW APPROACH: Parse ICS using direct string parsing
// Only extract events with UID containing "event-assignment"
export const parseICS = (icsContent) => {
  console.log('🔄 NEW PARSER: Starting ICS parse...')
  
  // Reset color map
  subjectColorMap.clear()
  colorIndex = 0
  
  const assignments = []
  
  // Split into events
  const eventBlocks = icsContent.split('BEGIN:VEVENT')
  console.log('Total event blocks found:', eventBlocks.length - 1)
  
  let assignmentCount = 0
  let lectureCount = 0
  
  eventBlocks.forEach((block, idx) => {
    if (idx === 0) return // Skip header
    
    // Extract UID
    const uidMatch = block.match(/UID:([^\r\n]+)/)
    const uid = uidMatch ? uidMatch[1].trim() : ''
    
    // ONLY process if UID contains "event-assignment"
    // SKIP if UID contains "event-calendar-event" (lectures/sessions)
    if (!uid.includes('event-assignment')) {
      lectureCount++
      return
    }
    
    assignmentCount++
    
    // Extract SUMMARY (may be multiline with leading space)
    let summary = ''
    const summaryMatch = block.match(/SUMMARY:([^\r\n]+(?:\r?\n [^\r\n]+)*)/)
    if (summaryMatch) {
      summary = summaryMatch[1].replace(/\r?\n /g, '').trim()
    }
    
    // Extract DTSTART
    const dtstartMatch = block.match(/DTSTART[^:]*:([^\r\n]+)/)
    const dtstart = dtstartMatch ? dtstartMatch[1].trim() : ''
    
    // Extract DESCRIPTION for group detection
    let description = ''
    const descMatch = block.match(/DESCRIPTION:([^\r\n]+(?:\r?\n [^\r\n]+)*)/)
    if (descMatch) {
      description = descMatch[1].replace(/\r?\n /g, '').trim()
    }
    
    // Parse the date
    const date = parseICSDate(dtstart)
    if (!date || !summary) return
    
    const subject = extractCourse(summary)
    const assignmentName = extractAssignmentName(summary)
    const groupSolo = isGroupAssignment(summary + ' ' + description) ? 'Group' : 'Solo'
    
    assignments.push({
      id: assignments.length + 1,
      subject,
      subjectColor: getSubjectColor(subject),
      assignment: assignmentName,
      dueDate: formatDate(date),
      day: getDayName(date),
      time: formatTime(date),
      groupSolo,
      status: 'To-Do',
      _rawDate: date
    })
  })
  
  console.log('✅ PARSING COMPLETE:')
  console.log('   - Assignments kept:', assignmentCount)
  console.log('   - Lectures/sessions skipped:', lectureCount)
  
  // Sort by date
  assignments.sort((a, b) => a._rawDate - b._rawDate)
  
  // Remove raw date and re-index
  return assignments.map((a, idx) => {
    const { _rawDate, ...rest } = a
    return { ...rest, id: idx + 1 }
  })
}

// Parse CSV file
export const parseCSV = (csvContent) => {
  try {
    subjectColorMap.clear()
    colorIndex = 0
    
    const result = Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true
    })
    
    const assignments = result.data.map((row, idx) => {
      const dateField = row['Start Date'] || row['Date'] || row['Due Date'] || ''
      const titleField = row['Subject'] || row['Title'] || row['Summary'] || row['Assignment'] || ''
      const timeField = row['Start Time'] || row['Time'] || ''
      
      let date = new Date(dateField)
      if (isNaN(date.getTime())) date = new Date()
      
      if (timeField) {
        const [hours, minutes] = timeField.split(':')
        if (hours && minutes) {
          date.setHours(parseInt(hours), parseInt(minutes))
        }
      }
      
      const subject = row['Category'] || row['Course'] || extractCourse(titleField)
      
      return {
        id: idx + 1,
        subject,
        subjectColor: getSubjectColor(subject),
        assignment: extractAssignmentName(titleField),
        dueDate: formatDate(date),
        day: getDayName(date),
        time: formatTime(date),
        groupSolo: row['Type'] || 'Solo',
        status: row['Status'] || 'To-Do',
        _rawDate: date
      }
    })
    
    return assignments
      .filter(a => a.assignment)
      .sort((a, b) => a._rawDate - b._rawDate)
      .map((a, idx) => {
        const { _rawDate, ...rest } = a
        return { ...rest, id: idx + 1 }
      })
  } catch (error) {
    console.error('Error parsing CSV:', error)
    return []
  }
}
