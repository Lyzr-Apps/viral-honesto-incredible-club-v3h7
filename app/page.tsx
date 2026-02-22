'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import {
  FiTrendingUp, FiCalendar, FiCopy, FiCheck, FiRefreshCw,
  FiEdit3, FiHash, FiClock, FiTarget, FiZap, FiGrid, FiList,
  FiChevronLeft, FiChevronRight, FiInstagram, FiFacebook,
  FiBookmark, FiDownload, FiSearch, FiFilter, FiPlus, FiX,
  FiChevronDown, FiLayout, FiBarChart2, FiStar, FiAlertCircle,
  FiMenu, FiHome, FiArchive, FiExternalLink, FiEye, FiSliders
} from 'react-icons/fi'

// ─── Constants ─────────────────────────────────────────────────────────────────
const COORDINATOR_AGENT_ID = '699a87e9dd556abc9a926d1e'
const CALENDAR_AGENT_ID = '699a880ee6195f9129d6b8b4'

const AGENTS_INFO = [
  { id: COORDINATOR_AGENT_ID, name: 'Viral Content Coordinator', purpose: 'Orchestrates trend research and viral content writing' },
  { id: '699a87c9e6195f9129d6b8b0', name: 'Trend Research Agent', purpose: 'Analyzes current trends (managed by coordinator)' },
  { id: '699a87c9482d2b477bfc47ef', name: 'Viral Content Writer', purpose: 'Writes viral social media posts (managed by coordinator)' },
  { id: CALENDAR_AGENT_ID, name: 'Content Calendar Agent', purpose: 'Organizes posts into content calendars' },
]

// ─── Types ─────────────────────────────────────────────────────────────────────
interface PostHashtags {
  high_volume: string[]
  medium_volume: string[]
  niche_specific: string[]
}

interface Post {
  post_number: number
  hook: string
  caption: string
  cta: string
  hashtags: PostHashtags
  suggested_posting_time: string
  content_format: string
  platform: string
  content_angle: string
}

interface TrendSummary {
  top_trends: string[]
  recommended_formats: string[]
  key_hashtags: string[]
}

interface ContentBatch {
  id: string
  batch_name: string
  niche: string
  platform: string
  content_goal: string
  trend_summary: TrendSummary
  posts: Post[]
  strategy_notes: string
  created_at: string
}

interface CalendarSlot {
  time: string
  post_title: string
  hook: string
  platform: string
  content_format: string
  content_type: string
  notes: string
}

interface DailySchedule {
  date: string
  day_of_week: string
  slots: CalendarSlot[]
}

interface CalendarStrategyNotes {
  posting_cadence: string
  content_mix_rationale: string
  optimization_tips: string
}

interface CalendarData {
  calendar_name: string
  duration: string
  platform: string
  start_date: string
  end_date: string
  daily_schedule: DailySchedule[]
  strategy_notes: CalendarStrategyNotes
}

interface SavedPost extends Post {
  saved_id: string
  batch_name: string
  niche: string
  saved_at: string
}

type ScreenType = 'dashboard' | 'generate' | 'calendar' | 'saved'

// ─── Sample Data ───────────────────────────────────────────────────────────────
const SAMPLE_BATCHES: ContentBatch[] = [
  {
    id: 'sample-1',
    batch_name: 'Fitness Motivation Q1',
    niche: 'Fitness & Wellness',
    platform: 'Instagram',
    content_goal: 'Engagement',
    trend_summary: {
      top_trends: ['Morning routines', '75 Hard challenge', 'Protein-packed meals'],
      recommended_formats: ['Reels', 'Carousel', 'Stories'],
      key_hashtags: ['#FitnessMotivation', '#GymLife', '#HealthyLiving']
    },
    posts: [
      {
        post_number: 1,
        hook: 'Stop skipping leg day. Here is why it is destroying your gains.',
        caption: 'Most people avoid leg day because it is hard. But your lower body holds 60% of your muscle mass. Skip it, and you are leaving half your results on the table. Here are 5 compound movements that will transform your leg training forever.',
        cta: 'Save this for your next leg day. Tag someone who needs this.',
        hashtags: {
          high_volume: ['#FitnessMotivation', '#GymLife'],
          medium_volume: ['#LegDay', '#WorkoutTips'],
          niche_specific: ['#LegDayMotivation', '#CompoundMovements']
        },
        suggested_posting_time: '6:00 AM - 8:00 AM EST',
        content_format: 'Carousel',
        platform: 'Instagram',
        content_angle: 'Educational'
      },
      {
        post_number: 2,
        hook: 'I gained 15 lbs of muscle in 6 months. Here is the exact meal plan.',
        caption: 'Everyone asks about my transformation. The truth? It was not just the workouts -- it was the nutrition. I tracked every macro, every meal, for 180 days straight. Here is the breakdown of what I ate, when I ate it, and why it worked.',
        cta: 'Follow for more transformation tips. Link in bio for the full plan.',
        hashtags: {
          high_volume: ['#MealPrep', '#FitnessJourney'],
          medium_volume: ['#MacroTracking', '#MuscleGain'],
          niche_specific: ['#BulkingDiet', '#TransformationTuesday']
        },
        suggested_posting_time: '12:00 PM - 2:00 PM EST',
        content_format: 'Reel',
        platform: 'Instagram',
        content_angle: 'Personal Story'
      },
      {
        post_number: 3,
        hook: 'The 5-minute morning stretch that changed my flexibility forever.',
        caption: 'I used to be so stiff I could barely touch my toes. Then I started this simple 5-minute routine every morning. After 30 days, the difference was incredible. Here are the exact 6 stretches I do every single morning.',
        cta: 'Try this tomorrow morning and let me know how it goes!',
        hashtags: {
          high_volume: ['#MorningRoutine', '#Flexibility'],
          medium_volume: ['#StretchDaily', '#MobilityWork'],
          niche_specific: ['#MorningStretch', '#FlexibilityGoals']
        },
        suggested_posting_time: '7:00 AM - 9:00 AM EST',
        content_format: 'Reel',
        platform: 'Instagram',
        content_angle: 'How-To'
      }
    ],
    strategy_notes: 'Focus on educational content that provides immediate value. Use strong hooks that create curiosity gaps. Post during peak engagement hours for fitness audience. Alternate between Reels and Carousels to maximize reach.',
    created_at: '2026-02-20T10:30:00Z'
  },
  {
    id: 'sample-2',
    batch_name: 'Tech Startup Growth Hacks',
    niche: 'SaaS & Technology',
    platform: 'Both',
    content_goal: 'Leads',
    trend_summary: {
      top_trends: ['AI automation', 'No-code tools', 'Remote work productivity'],
      recommended_formats: ['Text posts', 'Short videos', 'Infographics'],
      key_hashtags: ['#StartupLife', '#SaaS', '#TechTips']
    },
    posts: [
      {
        post_number: 1,
        hook: 'We 10x-ed our signups with one landing page change.',
        caption: 'Last month we changed a single element on our landing page. The result? A 10x increase in trial signups. Here is exactly what we changed, why it worked, and how you can apply the same principle to your SaaS.',
        cta: 'Want the full case study? Drop "GROWTH" in the comments.',
        hashtags: {
          high_volume: ['#StartupGrowth', '#Marketing'],
          medium_volume: ['#ConversionRate', '#LandingPage'],
          niche_specific: ['#SaaSGrowth', '#GrowthHacking']
        },
        suggested_posting_time: '9:00 AM - 11:00 AM EST',
        content_format: 'Carousel',
        platform: 'Both',
        content_angle: 'Case Study'
      },
      {
        post_number: 2,
        hook: 'Stop building features nobody asked for.',
        caption: 'The biggest mistake I see SaaS founders make is building features based on assumptions instead of customer feedback. Here are 4 frameworks we use to prioritize our product roadmap based on actual user data.',
        cta: 'Which framework resonates with you? Comment below.',
        hashtags: {
          high_volume: ['#ProductManagement', '#StartupLife'],
          medium_volume: ['#ProductStrategy', '#UserResearch'],
          niche_specific: ['#SaaSFounder', '#ProductLedGrowth']
        },
        suggested_posting_time: '10:00 AM - 12:00 PM EST',
        content_format: 'Text Post',
        platform: 'Both',
        content_angle: 'Contrarian Take'
      }
    ],
    strategy_notes: 'Position content as insider knowledge from someone who has been there. Use data-driven hooks. Focus on actionable frameworks that readers can implement immediately.',
    created_at: '2026-02-19T14:00:00Z'
  }
]

const SAMPLE_CALENDAR: CalendarData = {
  calendar_name: 'Fitness Q1 Content Calendar',
  duration: '1 week',
  platform: 'Instagram',
  start_date: '2026-02-23',
  end_date: '2026-03-01',
  daily_schedule: [
    {
      date: '2026-02-23',
      day_of_week: 'Monday',
      slots: [
        { time: '7:00 AM', post_title: 'Morning Motivation', hook: 'Stop skipping leg day.', platform: 'Instagram', content_format: 'Reel', content_type: 'Educational', notes: 'Peak engagement window' }
      ]
    },
    {
      date: '2026-02-24',
      day_of_week: 'Tuesday',
      slots: [
        { time: '12:00 PM', post_title: 'Transformation Story', hook: 'I gained 15 lbs of muscle.', platform: 'Instagram', content_format: 'Carousel', content_type: 'Personal Story', notes: 'Lunch break engagement' }
      ]
    },
    {
      date: '2026-02-25',
      day_of_week: 'Wednesday',
      slots: [
        { time: '6:30 AM', post_title: 'Morning Stretch Routine', hook: 'The 5-minute morning stretch.', platform: 'Instagram', content_format: 'Reel', content_type: 'How-To', notes: 'Early bird audience' }
      ]
    },
    {
      date: '2026-02-26',
      day_of_week: 'Thursday',
      slots: []
    },
    {
      date: '2026-02-27',
      day_of_week: 'Friday',
      slots: [
        { time: '5:00 PM', post_title: 'Weekend Workout Preview', hook: 'Your weekend workout sorted.', platform: 'Instagram', content_format: 'Story', content_type: 'Teaser', notes: 'Pre-weekend engagement' }
      ]
    },
    {
      date: '2026-02-28',
      day_of_week: 'Saturday',
      slots: [
        { time: '9:00 AM', post_title: 'Full Body Workout', hook: 'No gym? No problem.', platform: 'Instagram', content_format: 'Reel', content_type: 'Tutorial', notes: 'Weekend warriors audience' }
      ]
    },
    {
      date: '2026-03-01',
      day_of_week: 'Sunday',
      slots: [
        { time: '10:00 AM', post_title: 'Weekly Recap + Tips', hook: 'This week in fitness.', platform: 'Instagram', content_format: 'Carousel', content_type: 'Roundup', notes: 'Sunday planning mode' }
      ]
    }
  ],
  strategy_notes: {
    posting_cadence: 'Post 5 times per week with rest days on Thursday. Focus on high-engagement mornings and strategic evening posts.',
    content_mix_rationale: 'Mix of educational (40%), personal story (30%), and actionable how-to (30%) content to maintain variety and engagement.',
    optimization_tips: 'Use Instagram Insights to track which posting times yield highest engagement. Test Reels vs Carousels monthly.'
  }
}

const SAMPLE_SAVED_POSTS: SavedPost[] = [
  {
    ...SAMPLE_BATCHES[0].posts[0],
    saved_id: 'saved-1',
    batch_name: 'Fitness Motivation Q1',
    niche: 'Fitness & Wellness',
    saved_at: '2026-02-20T11:00:00Z'
  },
  {
    ...SAMPLE_BATCHES[1].posts[0],
    saved_id: 'saved-2',
    batch_name: 'Tech Startup Growth Hacks',
    niche: 'SaaS & Technology',
    saved_at: '2026-02-19T15:00:00Z'
  }
]

// ─── Helpers ───────────────────────────────────────────────────────────────────
function extractAgentData(result: any): any {
  if (!result?.success || !result?.response) return null
  const r = result.response.result
  if (!r) return null
  if (r.posts || r.daily_schedule || r.batch_name || r.calendar_name) return r
  if (r.result && typeof r.result === 'object') return r.result
  if (typeof r.text === 'string') {
    try { return JSON.parse(r.text) } catch { return r }
  }
  return r
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getPlatformIcon(platform: string) {
  const p = (platform ?? '').toLowerCase()
  if (p.includes('instagram') || p === 'ig') return <FiInstagram className="w-4 h-4" />
  if (p.includes('facebook') || p === 'fb') return <FiFacebook className="w-4 h-4" />
  return <FiLayout className="w-4 h-4" />
}

function getPlatformColor(platform: string): string {
  const p = (platform ?? '').toLowerCase()
  if (p.includes('instagram') || p === 'ig') return 'bg-gradient-to-r from-orange-400 to-pink-500 text-white'
  if (p.includes('facebook') || p === 'fb') return 'bg-blue-500 text-white'
  return 'bg-gradient-to-r from-orange-400 to-blue-500 text-white'
}

function getPlatformBorderColor(platform: string): string {
  const p = (platform ?? '').toLowerCase()
  if (p.includes('instagram') || p === 'ig') return 'border-l-orange-400'
  if (p.includes('facebook') || p === 'fb') return 'border-l-blue-500'
  return 'border-l-purple-500'
}

// ─── ErrorBoundary ─────────────────────────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Sub-Components ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-5 space-y-3 animate-pulse">
      <div className="h-5 bg-muted rounded w-3/4" />
      <div className="h-3 bg-muted rounded w-full" />
      <div className="h-3 bg-muted rounded w-full" />
      <div className="h-3 bg-muted rounded w-5/6" />
      <div className="flex gap-2 mt-3">
        <div className="h-6 bg-muted rounded-full w-20" />
        <div className="h-6 bg-muted rounded-full w-16" />
        <div className="h-6 bg-muted rounded-full w-24" />
      </div>
      <div className="flex justify-between mt-2">
        <div className="h-4 bg-muted rounded w-28" />
        <div className="h-4 bg-muted rounded w-16" />
      </div>
    </div>
  )
}

function HashtagChip({ tag, variant }: { tag: string; variant: 'high' | 'medium' | 'niche' }) {
  const colors = {
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    niche: 'bg-rose-50 text-rose-700 border-rose-200'
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full border ${colors[variant]}`}>
      <FiHash className="w-3 h-3" />{tag.replace('#', '')}
    </span>
  )
}

function PostCard({
  post,
  onCopy,
  onSave,
  copiedId,
  savedIds,
  batchName,
  niche,
}: {
  post: Post
  onCopy: (text: string, id: string) => void
  onSave?: (post: Post) => void
  copiedId: string | null
  savedIds: Set<string>
  batchName?: string
  niche?: string
}) {
  const postId = `${batchName ?? ''}-${post.post_number}`
  const fullText = `${post.hook}\n\n${post.caption}\n\n${post.cta}\n\n${getAllHashtags(post.hashtags).join(' ')}`
  const isSaved = savedIds.has(postId)

  return (
    <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group">
      <div className={`h-1.5 ${getPlatformColor(post.platform)}`} />
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-foreground leading-snug text-sm">{post.hook ?? 'Untitled Post'}</h3>
          <span className={`flex-shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${getPlatformColor(post.platform)}`}>
            {getPlatformIcon(post.platform)}
            <span className="hidden sm:inline">{post.platform ?? 'Social'}</span>
          </span>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{post.caption ?? ''}</p>
        {post.cta && (
          <div className="bg-primary/5 border border-primary/10 rounded-xl px-3 py-2">
            <p className="text-xs font-semibold text-primary flex items-center gap-1.5">
              <FiTarget className="w-3.5 h-3.5" /> CTA
            </p>
            <p className="text-xs text-foreground mt-0.5">{post.cta}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-1">
          {Array.isArray(post.hashtags?.high_volume) && post.hashtags.high_volume.map((t, i) => <HashtagChip key={`h-${i}`} tag={t} variant="high" />)}
          {Array.isArray(post.hashtags?.medium_volume) && post.hashtags.medium_volume.map((t, i) => <HashtagChip key={`m-${i}`} tag={t} variant="medium" />)}
          {Array.isArray(post.hashtags?.niche_specific) && post.hashtags.niche_specific.map((t, i) => <HashtagChip key={`n-${i}`} tag={t} variant="niche" />)}
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {post.suggested_posting_time && (
              <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{post.suggested_posting_time}</span>
            )}
            {post.content_format && (
              <span className="flex items-center gap-1"><FiLayout className="w-3 h-3" />{post.content_format}</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => onCopy(fullText, postId)} className="p-1.5 rounded-lg hover:bg-muted transition-colors" title="Copy post">
              {copiedId === postId ? <FiCheck className="w-4 h-4 text-green-500" /> : <FiCopy className="w-4 h-4 text-muted-foreground" />}
            </button>
            {onSave && (
              <button onClick={() => onSave(post)} className={`p-1.5 rounded-lg hover:bg-muted transition-colors ${isSaved ? 'text-primary' : 'text-muted-foreground'}`} title={isSaved ? 'Saved' : 'Save post'}>
                <FiBookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>
        {post.content_angle && (
          <span className="inline-block text-xs bg-secondary text-secondary-foreground rounded-full px-2 py-0.5">
            {post.content_angle}
          </span>
        )}
      </div>
    </div>
  )
}

function getAllHashtags(hashtags: PostHashtags | undefined): string[] {
  if (!hashtags) return []
  const all: string[] = []
  if (Array.isArray(hashtags.high_volume)) all.push(...hashtags.high_volume)
  if (Array.isArray(hashtags.medium_volume)) all.push(...hashtags.medium_volume)
  if (Array.isArray(hashtags.niche_specific)) all.push(...hashtags.niche_specific)
  return all
}

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent?: boolean }) {
  return (
    <div className={`bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-4 ${accent ? 'ring-2 ring-primary/20' : ''}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl ${accent ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
    </div>
  )
}

function TrendBadge({ trend }: { trend: string }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full border border-primary/20">
      <FiTrendingUp className="w-3 h-3" />{trend}
    </span>
  )
}

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-4">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">AI Agents</h3>
      <div className="space-y-2">
        {AGENTS_INFO.map(agent => (
          <div key={agent.id} className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground/30'}`} />
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground truncate">{agent.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function Page() {
  // ── Navigation ──
  const [activeScreen, setActiveScreen] = useState<ScreenType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // ── Sample Data Toggle ──
  const [showSampleData, setShowSampleData] = useState(false)

  // ── Content Generation ──
  const [niche, setNiche] = useState('')
  const [platform, setPlatform] = useState<'Instagram' | 'Facebook' | 'Both'>('Instagram')
  const [contentGoal, setContentGoal] = useState<'Engagement' | 'Leads' | 'Awareness'>('Engagement')
  const [postCount, setPostCount] = useState(5)
  const [brandVoice, setBrandVoice] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)

  // ── Batches & Saved ──
  const [batches, setBatches] = useState<ContentBatch[]>([])
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([])
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // ── Calendar ──
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null)
  const [calendarDuration, setCalendarDuration] = useState<'week' | 'month'>('week')
  const [isBuildingCalendar, setIsBuildingCalendar] = useState(false)
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null)
  const [calendarError, setCalendarError] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null)

  // ── Saved Content Filters ──
  const [savedSearch, setSavedSearch] = useState('')
  const [savedPlatformFilter, setSavedPlatformFilter] = useState<string>('all')

  // ── Agent Status ──
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // ── LocalStorage Persistence ──
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const savedBatches = localStorage.getItem('honesto_batches')
      if (savedBatches) setBatches(JSON.parse(savedBatches))
      const savedPostsData = localStorage.getItem('honesto_saved_posts')
      if (savedPostsData) setSavedPosts(JSON.parse(savedPostsData))
    } catch {
      // ignore parse errors
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('honesto_batches', JSON.stringify(batches))
    }
  }, [batches, mounted])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('honesto_saved_posts', JSON.stringify(savedPosts))
    }
  }, [savedPosts, mounted])

  // ── Computed values ──
  const displayBatches = showSampleData && batches.length === 0 ? SAMPLE_BATCHES : batches
  const displaySavedPosts = showSampleData && savedPosts.length === 0 ? SAMPLE_SAVED_POSTS : savedPosts
  const displayCalendar = showSampleData && !calendarData ? SAMPLE_CALENDAR : calendarData

  const savedPostIds = new Set(
    (showSampleData && savedPosts.length === 0 ? SAMPLE_SAVED_POSTS : savedPosts).map(
      sp => `${sp.batch_name}-${sp.post_number}`
    )
  )

  const totalPosts = displayBatches.reduce((sum, b) => sum + (Array.isArray(b.posts) ? b.posts.length : 0), 0)
  const platformsUsed = new Set(displayBatches.map(b => b.platform)).size

  // ── Handlers ──
  const handleCopy = useCallback(async (text: string, id: string) => {
    await copyToClipboard(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }, [])

  const handleSavePost = useCallback((post: Post, batchName?: string, niche?: string) => {
    const postId = `${batchName ?? ''}-${post.post_number}`
    setSavedPosts(prev => {
      const exists = prev.some(sp => `${sp.batch_name}-${sp.post_number}` === postId)
      if (exists) {
        return prev.filter(sp => `${sp.batch_name}-${sp.post_number}` !== postId)
      }
      return [...prev, {
        ...post,
        saved_id: generateId(),
        batch_name: batchName ?? 'Unknown Batch',
        niche: niche ?? '',
        saved_at: new Date().toISOString()
      }]
    })
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!niche.trim()) {
      setGenerateError('Please enter a niche or topic.')
      return
    }
    setIsGenerating(true)
    setGenerateError(null)
    setActiveAgentId(COORDINATOR_AGENT_ID)

    try {
      const message = `Generate ${postCount} viral social media posts for the niche: "${niche}". Target platform: ${platform}. Content goal: ${contentGoal}.${brandVoice ? ` Brand voice notes: ${brandVoice}` : ''}`
      const result = await callAIAgent(message, COORDINATOR_AGENT_ID)
      const data = extractAgentData(result)

      if (data) {
        const newBatch: ContentBatch = {
          id: generateId(),
          batch_name: data.batch_name ?? `${niche} Batch`,
          niche: data.niche ?? niche,
          platform: data.platform ?? platform,
          content_goal: data.content_goal ?? contentGoal,
          trend_summary: {
            top_trends: Array.isArray(data.trend_summary?.top_trends) ? data.trend_summary.top_trends : [],
            recommended_formats: Array.isArray(data.trend_summary?.recommended_formats) ? data.trend_summary.recommended_formats : [],
            key_hashtags: Array.isArray(data.trend_summary?.key_hashtags) ? data.trend_summary.key_hashtags : []
          },
          posts: Array.isArray(data.posts) ? data.posts : [],
          strategy_notes: data.strategy_notes ?? '',
          created_at: new Date().toISOString()
        }
        setBatches(prev => [newBatch, ...prev])
        setNiche('')
        setBrandVoice('')
      } else {
        setGenerateError(result?.error ?? 'Failed to generate content. Please try again.')
      }
    } catch (err) {
      setGenerateError('An unexpected error occurred. Please try again.')
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }, [niche, platform, contentGoal, postCount, brandVoice])

  const handleBuildCalendar = useCallback(async () => {
    const allBatches = showSampleData && batches.length === 0 ? SAMPLE_BATCHES : batches
    const selectedBatch = allBatches.find(b => b.id === selectedBatchId)
    if (!selectedBatch) {
      setCalendarError('Please select a content batch first.')
      return
    }
    setIsBuildingCalendar(true)
    setCalendarError(null)
    setCalendarData(null)
    setActiveAgentId(CALENDAR_AGENT_ID)

    try {
      const postsData = JSON.stringify(Array.isArray(selectedBatch.posts) ? selectedBatch.posts : [])
      const message = `Organize these social media posts into a ${calendarDuration === 'week' ? '1 week' : '1 month'} content calendar for ${selectedBatch.platform}. Posts: ${postsData}`
      const result = await callAIAgent(message, CALENDAR_AGENT_ID)
      const data = extractAgentData(result)

      if (data) {
        setCalendarData({
          calendar_name: data.calendar_name ?? 'Content Calendar',
          duration: data.duration ?? calendarDuration,
          platform: data.platform ?? selectedBatch.platform,
          start_date: data.start_date ?? '',
          end_date: data.end_date ?? '',
          daily_schedule: Array.isArray(data.daily_schedule) ? data.daily_schedule : [],
          strategy_notes: {
            posting_cadence: data.strategy_notes?.posting_cadence ?? '',
            content_mix_rationale: data.strategy_notes?.content_mix_rationale ?? '',
            optimization_tips: data.strategy_notes?.optimization_tips ?? ''
          }
        })
      } else {
        setCalendarError(result?.error ?? 'Failed to build calendar. Please try again.')
      }
    } catch {
      setCalendarError('An unexpected error occurred.')
    } finally {
      setIsBuildingCalendar(false)
      setActiveAgentId(null)
    }
  }, [selectedBatchId, calendarDuration, batches, showSampleData])

  const handleExportCalendar = useCallback(() => {
    const cal = displayCalendar
    if (!cal) return
    let text = `${cal.calendar_name ?? 'Content Calendar'}\n`
    text += `Duration: ${cal.duration ?? ''}\n`
    text += `Platform: ${cal.platform ?? ''}\n`
    text += `Period: ${cal.start_date ?? ''} to ${cal.end_date ?? ''}\n`
    text += '---\n\n'
    if (Array.isArray(cal.daily_schedule)) {
      cal.daily_schedule.forEach(day => {
        text += `${day.day_of_week ?? ''} (${day.date ?? ''})\n`
        if (Array.isArray(day.slots) && day.slots.length > 0) {
          day.slots.forEach(slot => {
            text += `  ${slot.time ?? ''} - ${slot.post_title ?? ''} [${slot.content_format ?? ''}]\n`
            text += `    Hook: ${slot.hook ?? ''}\n`
            text += `    Type: ${slot.content_type ?? ''}\n`
            if (slot.notes) text += `    Notes: ${slot.notes}\n`
          })
        } else {
          text += '  Rest day / No posts scheduled\n'
        }
        text += '\n'
      })
    }
    if (cal.strategy_notes) {
      text += '--- Strategy Notes ---\n'
      if (cal.strategy_notes.posting_cadence) text += `Cadence: ${cal.strategy_notes.posting_cadence}\n`
      if (cal.strategy_notes.content_mix_rationale) text += `Content Mix: ${cal.strategy_notes.content_mix_rationale}\n`
      if (cal.strategy_notes.optimization_tips) text += `Tips: ${cal.strategy_notes.optimization_tips}\n`
    }
    copyToClipboard(text)
    setCopiedId('calendar-export')
    setTimeout(() => setCopiedId(null), 2000)
  }, [displayCalendar])

  const handleDeleteBatch = useCallback((batchId: string) => {
    setBatches(prev => prev.filter(b => b.id !== batchId))
  }, [])

  // ── Filtered saved posts ──
  const filteredSavedPosts = (displaySavedPosts).filter(sp => {
    const matchesSearch = !savedSearch || (sp.hook ?? '').toLowerCase().includes(savedSearch.toLowerCase()) || (sp.caption ?? '').toLowerCase().includes(savedSearch.toLowerCase()) || (sp.batch_name ?? '').toLowerCase().includes(savedSearch.toLowerCase())
    const matchesPlatform = savedPlatformFilter === 'all' || (sp.platform ?? '').toLowerCase() === savedPlatformFilter.toLowerCase()
    return matchesSearch && matchesPlatform
  })

  const groupedSavedPosts = filteredSavedPosts.reduce<Record<string, SavedPost[]>>((acc, sp) => {
    const key = sp.batch_name ?? 'Unknown Batch'
    if (!acc[key]) acc[key] = []
    acc[key].push(sp)
    return acc
  }, {})

  // ── Nav Items ──
  const navItems: { screen: ScreenType; icon: React.ReactNode; label: string }[] = [
    { screen: 'dashboard', icon: <FiHome className="w-5 h-5" />, label: 'Dashboard' },
    { screen: 'generate', icon: <FiZap className="w-5 h-5" />, label: 'Generate' },
    { screen: 'calendar', icon: <FiCalendar className="w-5 h-5" />, label: 'Calendar' },
    { screen: 'saved', icon: <FiBookmark className="w-5 h-5" />, label: 'Saved' },
  ]

  // ──────────────────────────────────────────────────────────────────────────────
  // ── RENDER ──
  // ──────────────────────────────────────────────────────────────────────────────
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans" style={{ backgroundImage: 'linear-gradient(135deg, hsl(30, 50%, 97%) 0%, hsl(20, 45%, 95%) 35%, hsl(40, 40%, 96%) 70%, hsl(15, 35%, 97%) 100%)' }}>
        <div className="flex h-screen overflow-hidden">

          {/* ── Sidebar ── */}
          <aside className={`flex-shrink-0 flex flex-col border-r border-border/60 bg-white/60 backdrop-blur-[16px] transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-56'}`}>
            {/* Brand */}
            <div className="flex items-center gap-2 px-4 py-5 border-b border-border/40">
              {!sidebarCollapsed && (
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center flex-shrink-0">
                    <FiZap className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-sm font-bold text-foreground truncate">Honesto.AI</h1>
                    <p className="text-[10px] text-muted-foreground truncate">Viral Growth Engine</p>
                  </div>
                </div>
              )}
              <button onClick={() => setSidebarCollapsed(prev => !prev)} className="p-1.5 rounded-lg hover:bg-muted transition-colors ml-auto">
                {sidebarCollapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
              </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-2 space-y-1">
              {navItems.map(item => (
                <button
                  key={item.screen}
                  onClick={() => setActiveScreen(item.screen)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${activeScreen === item.screen ? 'bg-primary/10 text-primary font-semibold shadow-sm' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  {item.icon}
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              ))}
            </nav>

            {/* Bottom Agent Panel */}
            {!sidebarCollapsed && (
              <div className="p-3 border-t border-border/40">
                <AgentStatusPanel activeAgentId={activeAgentId} />
              </div>
            )}
          </aside>

          {/* ── Main Content ── */}
          <main className="flex-1 overflow-y-auto">
            {/* Top Bar */}
            <header className="sticky top-0 z-10 bg-white/50 backdrop-blur-xl border-b border-border/40 px-6 py-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  {activeScreen === 'dashboard' && 'Dashboard'}
                  {activeScreen === 'generate' && 'Generate Viral Content'}
                  {activeScreen === 'calendar' && 'Content Calendar'}
                  {activeScreen === 'saved' && 'Saved Content'}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {activeScreen === 'dashboard' && 'Overview of your content engine'}
                  {activeScreen === 'generate' && 'Create platform-optimized viral posts'}
                  {activeScreen === 'calendar' && 'Plan and schedule your content'}
                  {activeScreen === 'saved' && 'Your bookmarked posts'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-xs text-muted-foreground">Sample Data</span>
                  <div className="relative">
                    <input type="checkbox" checked={showSampleData} onChange={() => setShowSampleData(prev => !prev)} className="sr-only peer" />
                    <div className="w-9 h-5 bg-muted rounded-full peer-checked:bg-primary transition-colors" />
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm peer-checked:translate-x-4 transition-transform" />
                  </div>
                </label>
              </div>
            </header>

            <div className="p-6">
              {/* ══════════════════════════════════════════════════════════════ */}
              {/* DASHBOARD SCREEN */}
              {/* ══════════════════════════════════════════════════════════════ */}
              {activeScreen === 'dashboard' && (
                <div className="space-y-6 max-w-6xl mx-auto">
                  {/* Stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <StatCard icon={<FiEdit3 className="w-5 h-5" />} label="Total Posts Generated" value={totalPosts} accent />
                    <StatCard icon={<FiLayout className="w-5 h-5" />} label="Platforms Covered" value={platformsUsed} />
                    <StatCard icon={<FiBarChart2 className="w-5 h-5" />} label="Content Batches" value={displayBatches.length} />
                  </div>

                  {/* Quick Generate */}
                  <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <FiZap className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold text-foreground">Quick Generate</h3>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        placeholder="Enter niche or topic..."
                        value={niche}
                        onChange={(e) => setNiche(e.target.value)}
                        className="flex-1 px-4 py-2.5 text-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                      <button
                        onClick={() => { setActiveScreen('generate'); }}
                        className="px-5 py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
                      >
                        <FiZap className="w-4 h-4" /> Generate Content
                      </button>
                    </div>
                  </div>

                  {/* Recent Batches */}
                  <div>
                    <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <FiArchive className="w-4 h-4 text-muted-foreground" /> Recent Content Batches
                    </h3>
                    {displayBatches.length === 0 ? (
                      <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-10 text-center">
                        <FiZap className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No content batches yet.</p>
                        <p className="text-xs text-muted-foreground mt-1">Head to Generate to create your first viral content batch, or toggle Sample Data to see examples.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {displayBatches.slice(0, 4).map(batch => (
                          <div key={batch.id} className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-5 hover:shadow-lg transition-all duration-300 cursor-pointer" onClick={() => { setActiveScreen('generate'); }}>
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-semibold text-sm text-foreground">{batch.batch_name ?? 'Untitled Batch'}</h4>
                                <p className="text-xs text-muted-foreground">{batch.niche ?? ''}</p>
                              </div>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full ${getPlatformColor(batch.platform)}`}>
                                {getPlatformIcon(batch.platform)} {batch.platform ?? ''}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-3">
                              <span className="flex items-center gap-1"><FiEdit3 className="w-3 h-3" />{Array.isArray(batch.posts) ? batch.posts.length : 0} posts</span>
                              <span className="flex items-center gap-1"><FiTarget className="w-3 h-3" />{batch.content_goal ?? ''}</span>
                            </div>
                            {Array.isArray(batch.trend_summary?.top_trends) && batch.trend_summary.top_trends.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-3">
                                {batch.trend_summary.top_trends.slice(0, 3).map((t, i) => (
                                  <TrendBadge key={i} trend={t} />
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════ */}
              {/* GENERATE CONTENT SCREEN */}
              {/* ══════════════════════════════════════════════════════════════ */}
              {activeScreen === 'generate' && (
                <div className="max-w-7xl mx-auto">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Left: Input Form (30%) */}
                    <div className="lg:w-[30%] flex-shrink-0 space-y-4">
                      <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-5 space-y-4 sticky top-24">
                        <h3 className="font-semibold text-foreground flex items-center gap-2">
                          <FiSliders className="w-4 h-4 text-primary" /> Content Parameters
                        </h3>

                        {/* Niche */}
                        <div>
                          <label className="text-xs font-medium text-muted-foreground mb-1 block">Niche / Topic</label>
                          <input
                            type="text"
                            placeholder="e.g., Fitness & Wellness"
                            value={niche}
                            onChange={(e) => setNiche(e.target.value)}
                            className="w-full px-3 py-2.5 text-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </div>

                        {/* Platform */}
                        <div>
                          <label className="text-xs font-medium text-muted-foreground mb-1 block">Platform</label>
                          <div className="flex gap-2">
                            {(['Instagram', 'Facebook', 'Both'] as const).map(p => (
                              <button
                                key={p}
                                onClick={() => setPlatform(p)}
                                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-all ${platform === p ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-background border-border text-muted-foreground hover:border-primary/50'}`}
                              >
                                {p === 'Instagram' && <FiInstagram className="w-3.5 h-3.5" />}
                                {p === 'Facebook' && <FiFacebook className="w-3.5 h-3.5" />}
                                {p === 'Both' && <FiGrid className="w-3.5 h-3.5" />}
                                {p}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Content Goal */}
                        <div>
                          <label className="text-xs font-medium text-muted-foreground mb-1 block">Content Goal</label>
                          <div className="relative">
                            <select
                              value={contentGoal}
                              onChange={(e) => setContentGoal(e.target.value as any)}
                              className="w-full appearance-none px-3 py-2.5 text-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 pr-8"
                            >
                              <option value="Engagement">Engagement</option>
                              <option value="Leads">Lead Generation</option>
                              <option value="Awareness">Brand Awareness</option>
                            </select>
                            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                          </div>
                        </div>

                        {/* Post Count */}
                        <div>
                          <label className="text-xs font-medium text-muted-foreground mb-1 flex items-center justify-between">
                            <span>Number of Posts</span>
                            <span className="text-primary font-bold text-sm">{postCount}</span>
                          </label>
                          <input
                            type="range"
                            min={1}
                            max={10}
                            value={postCount}
                            onChange={(e) => setPostCount(Number(e.target.value))}
                            className="w-full h-2 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
                            style={{ accentColor: 'hsl(24, 95%, 53%)' }}
                          />
                          <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5">
                            <span>1</span><span>5</span><span>10</span>
                          </div>
                        </div>

                        {/* Brand Voice */}
                        <div>
                          <label className="text-xs font-medium text-muted-foreground mb-1 block">Brand Voice Notes (optional)</label>
                          <textarea
                            placeholder="e.g., Casual, witty, uses emojis sparingly..."
                            value={brandVoice}
                            onChange={(e) => setBrandVoice(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2.5 text-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                          />
                        </div>

                        {/* Generate Button */}
                        <button
                          onClick={handleGenerate}
                          disabled={isGenerating || !niche.trim()}
                          className="w-full py-3 bg-gradient-to-r from-orange-400 to-rose-500 text-white font-semibold text-sm rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-orange-400/20"
                        >
                          {isGenerating ? (
                            <><FiRefreshCw className="w-4 h-4 animate-spin" /> Generating...</>
                          ) : (
                            <><FiZap className="w-4 h-4" /> Generate Viral Content</>
                          )}
                        </button>

                        {generateError && (
                          <div className="flex items-start gap-2 p-3 bg-destructive/5 border border-destructive/20 rounded-xl">
                            <FiAlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-destructive">{generateError}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Output Grid (70%) */}
                    <div className="lg:w-[70%] space-y-5">
                      {/* Loading Skeletons */}
                      {isGenerating && (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <FiRefreshCw className="w-4 h-4 animate-spin text-primary" />
                            <span>AI agents are researching trends and writing viral content...</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Array.from({ length: postCount }).map((_, i) => <SkeletonCard key={i} />)}
                          </div>
                        </div>
                      )}

                      {/* Generated Batches */}
                      {!isGenerating && displayBatches.length > 0 && (
                        <div className="space-y-6">
                          {displayBatches.map(batch => (
                            <div key={batch.id} className="space-y-4">
                              {/* Batch Header */}
                              <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-5">
                                <div className="flex items-start justify-between mb-3">
                                  <div>
                                    <h3 className="font-bold text-foreground">{batch.batch_name ?? 'Untitled Batch'}</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">{batch.niche ?? ''} | Goal: {batch.content_goal ?? ''} | {Array.isArray(batch.posts) ? batch.posts.length : 0} posts</p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full ${getPlatformColor(batch.platform)}`}>
                                      {getPlatformIcon(batch.platform)} {batch.platform ?? ''}
                                    </span>
                                    {!showSampleData && (
                                      <button onClick={() => handleDeleteBatch(batch.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Delete batch">
                                        <FiX className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* Trend Summary */}
                                {batch.trend_summary && (
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                                    <div className="space-y-1.5">
                                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1"><FiTrendingUp className="w-3 h-3" /> Top Trends</p>
                                      <div className="flex flex-wrap gap-1">
                                        {Array.isArray(batch.trend_summary.top_trends) && batch.trend_summary.top_trends.map((t, i) => <TrendBadge key={i} trend={t} />)}
                                      </div>
                                    </div>
                                    <div className="space-y-1.5">
                                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1"><FiLayout className="w-3 h-3" /> Formats</p>
                                      <div className="flex flex-wrap gap-1">
                                        {Array.isArray(batch.trend_summary.recommended_formats) && batch.trend_summary.recommended_formats.map((f, i) => (
                                          <span key={i} className="px-2 py-0.5 text-xs bg-secondary text-secondary-foreground rounded-full">{f}</span>
                                        ))}
                                      </div>
                                    </div>
                                    <div className="space-y-1.5">
                                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1"><FiHash className="w-3 h-3" /> Key Hashtags</p>
                                      <div className="flex flex-wrap gap-1">
                                        {Array.isArray(batch.trend_summary.key_hashtags) && batch.trend_summary.key_hashtags.map((h, i) => (
                                          <span key={i} className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full">{h}</span>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* Strategy Notes */}
                                {batch.strategy_notes && (
                                  <div className="mt-3 p-3 bg-muted/30 rounded-xl">
                                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1"><FiStar className="w-3 h-3" /> Strategy Notes</p>
                                    <div className="text-xs text-muted-foreground">{renderMarkdown(batch.strategy_notes)}</div>
                                  </div>
                                )}
                              </div>

                              {/* Post Cards Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Array.isArray(batch.posts) && batch.posts.map((post, idx) => (
                                  <PostCard
                                    key={idx}
                                    post={post}
                                    onCopy={handleCopy}
                                    onSave={(p) => handleSavePost(p, batch.batch_name, batch.niche)}
                                    copiedId={copiedId}
                                    savedIds={savedPostIds}
                                    batchName={batch.batch_name}
                                    niche={batch.niche}
                                  />
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Empty State */}
                      {!isGenerating && displayBatches.length === 0 && (
                        <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-16 text-center">
                          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <FiZap className="w-8 h-8 text-primary" />
                          </div>
                          <h3 className="font-semibold text-foreground mb-2">Ready to go viral?</h3>
                          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                            Fill in your niche and content parameters on the left, then hit Generate to create platform-optimized viral posts powered by AI trend analysis.
                          </p>
                          <p className="text-xs text-muted-foreground mt-3">
                            Or toggle Sample Data in the top bar to see example output.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════ */}
              {/* CALENDAR SCREEN */}
              {/* ══════════════════════════════════════════════════════════════ */}
              {activeScreen === 'calendar' && (
                <div className="max-w-6xl mx-auto space-y-5">
                  {/* Toolbar */}
                  <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
                      <div className="flex-1 min-w-0">
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Select Content Batch</label>
                        <div className="relative">
                          <select
                            value={selectedBatchId ?? ''}
                            onChange={(e) => setSelectedBatchId(e.target.value || null)}
                            className="w-full appearance-none px-3 py-2.5 text-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 pr-8"
                          >
                            <option value="">Choose a batch...</option>
                            {displayBatches.map(b => (
                              <option key={b.id} value={b.id}>{b.batch_name ?? 'Untitled'} ({Array.isArray(b.posts) ? b.posts.length : 0} posts)</option>
                            ))}
                          </select>
                          <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Duration</label>
                        <div className="flex gap-2">
                          {(['week', 'month'] as const).map(d => (
                            <button
                              key={d}
                              onClick={() => setCalendarDuration(d)}
                              className={`px-4 py-2.5 text-xs font-medium rounded-xl border transition-all ${calendarDuration === d ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border text-muted-foreground hover:border-primary/50'}`}
                            >
                              {d === 'week' ? '1 Week' : '1 Month'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        onClick={handleBuildCalendar}
                        disabled={isBuildingCalendar || !selectedBatchId}
                        className="px-5 py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {isBuildingCalendar ? (
                          <><FiRefreshCw className="w-4 h-4 animate-spin" /> Building...</>
                        ) : (
                          <><FiCalendar className="w-4 h-4" /> Build Calendar</>
                        )}
                      </button>
                    </div>
                    {calendarError && (
                      <div className="flex items-start gap-2 p-3 mt-3 bg-destructive/5 border border-destructive/20 rounded-xl">
                        <FiAlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-destructive">{calendarError}</p>
                      </div>
                    )}
                  </div>

                  {/* Calendar Loading */}
                  {isBuildingCalendar && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <FiRefreshCw className="w-4 h-4 animate-spin text-primary" />
                        <span>Building your content calendar...</span>
                      </div>
                      <div className="grid grid-cols-7 gap-2">
                        {Array.from({ length: 7 }).map((_, i) => (
                          <div key={i} className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-4 animate-pulse">
                            <div className="h-4 bg-muted rounded w-16 mb-3" />
                            <div className="h-3 bg-muted rounded w-20 mb-2" />
                            <div className="h-16 bg-muted rounded" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Calendar Grid */}
                  {!isBuildingCalendar && displayCalendar && (
                    <div className="space-y-4">
                      {/* Calendar Header */}
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-bold text-foreground">{displayCalendar.calendar_name ?? 'Content Calendar'}</h3>
                          <p className="text-xs text-muted-foreground">
                            {displayCalendar.start_date ?? ''} to {displayCalendar.end_date ?? ''} | {displayCalendar.platform ?? ''}
                          </p>
                        </div>
                        <button
                          onClick={handleExportCalendar}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium bg-secondary text-secondary-foreground rounded-xl hover:bg-secondary/80 transition-colors"
                        >
                          {copiedId === 'calendar-export' ? <><FiCheck className="w-3.5 h-3.5" /> Copied!</> : <><FiDownload className="w-3.5 h-3.5" /> Export as Text</>}
                        </button>
                      </div>

                      {/* Day Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {Array.isArray(displayCalendar.daily_schedule) && displayCalendar.daily_schedule.map((day, dayIdx) => (
                          <div key={dayIdx} className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl overflow-hidden">
                            <div className="bg-gradient-to-r from-orange-400/10 to-rose-400/10 px-4 py-2.5 border-b border-border/30">
                              <p className="font-semibold text-sm text-foreground">{day.day_of_week ?? ''}</p>
                              <p className="text-[10px] text-muted-foreground">{day.date ?? ''}</p>
                            </div>
                            <div className="p-3 space-y-2 min-h-[80px]">
                              {Array.isArray(day.slots) && day.slots.length > 0 ? (
                                day.slots.map((slot, slotIdx) => (
                                  <button
                                    key={slotIdx}
                                    onClick={() => setSelectedSlot(slot)}
                                    className={`w-full text-left p-2.5 rounded-xl border transition-all hover:shadow-md cursor-pointer ${getPlatformBorderColor(slot.platform)} border-l-4`}
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-[10px] font-medium text-muted-foreground flex items-center gap-1"><FiClock className="w-3 h-3" />{slot.time ?? ''}</span>
                                      <span className="text-[10px] px-1.5 py-0.5 bg-secondary rounded-full text-secondary-foreground">{slot.content_format ?? ''}</span>
                                    </div>
                                    <p className="text-xs font-semibold text-foreground truncate">{slot.post_title ?? ''}</p>
                                    <p className="text-[10px] text-muted-foreground truncate mt-0.5">{slot.hook ?? ''}</p>
                                  </button>
                                ))
                              ) : (
                                <div className="flex items-center justify-center h-16 text-xs text-muted-foreground/50">
                                  Rest day
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Selected Slot Detail */}
                      {selectedSlot && (
                        <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-bold text-foreground">{selectedSlot.post_title ?? ''}</h4>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{selectedSlot.time ?? ''}</span>
                                <span className="flex items-center gap-1">{getPlatformIcon(selectedSlot.platform)}{selectedSlot.platform ?? ''}</span>
                                <span className="flex items-center gap-1"><FiLayout className="w-3 h-3" />{selectedSlot.content_format ?? ''}</span>
                              </div>
                            </div>
                            <button onClick={() => setSelectedSlot(null)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                              <FiX className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="space-y-2">
                            <div><p className="text-[10px] font-semibold text-muted-foreground uppercase">Hook</p><p className="text-sm text-foreground">{selectedSlot.hook ?? ''}</p></div>
                            <div><p className="text-[10px] font-semibold text-muted-foreground uppercase">Content Type</p><p className="text-sm text-foreground">{selectedSlot.content_type ?? ''}</p></div>
                            {selectedSlot.notes && <div><p className="text-[10px] font-semibold text-muted-foreground uppercase">Notes</p><p className="text-sm text-muted-foreground">{selectedSlot.notes}</p></div>}
                          </div>
                        </div>
                      )}

                      {/* Strategy Notes */}
                      {displayCalendar.strategy_notes && (
                        <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-5">
                          <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2"><FiStar className="w-4 h-4 text-primary" /> Calendar Strategy</h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {displayCalendar.strategy_notes.posting_cadence && (
                              <div className="p-3 bg-muted/30 rounded-xl">
                                <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-1">Posting Cadence</p>
                                <p className="text-xs text-foreground">{displayCalendar.strategy_notes.posting_cadence}</p>
                              </div>
                            )}
                            {displayCalendar.strategy_notes.content_mix_rationale && (
                              <div className="p-3 bg-muted/30 rounded-xl">
                                <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-1">Content Mix</p>
                                <p className="text-xs text-foreground">{displayCalendar.strategy_notes.content_mix_rationale}</p>
                              </div>
                            )}
                            {displayCalendar.strategy_notes.optimization_tips && (
                              <div className="p-3 bg-muted/30 rounded-xl">
                                <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-1">Optimization Tips</p>
                                <p className="text-xs text-foreground">{displayCalendar.strategy_notes.optimization_tips}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Calendar Empty State */}
                  {!isBuildingCalendar && !displayCalendar && (
                    <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-16 text-center">
                      <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <FiCalendar className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-2">Plan your content calendar</h3>
                      <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                        Select a content batch from the dropdown above, choose a duration, and let AI organize your posts into an optimal posting schedule.
                      </p>
                      {displayBatches.length === 0 && (
                        <p className="text-xs text-muted-foreground mt-3">
                          Generate some content first, or toggle Sample Data to try it out.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════ */}
              {/* SAVED CONTENT SCREEN */}
              {/* ══════════════════════════════════════════════════════════════ */}
              {activeScreen === 'saved' && (
                <div className="max-w-6xl mx-auto space-y-5">
                  {/* Filters */}
                  <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-4">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1 relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                          type="text"
                          placeholder="Search saved posts..."
                          value={savedSearch}
                          onChange={(e) => setSavedSearch(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 text-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>
                      <div className="flex gap-2">
                        {['all', 'instagram', 'facebook'].map(f => (
                          <button
                            key={f}
                            onClick={() => setSavedPlatformFilter(f)}
                            className={`px-3 py-2.5 text-xs font-medium rounded-xl border transition-all capitalize ${savedPlatformFilter === f ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border text-muted-foreground hover:border-primary/50'}`}
                          >
                            {f === 'all' ? 'All Platforms' : f === 'instagram' ? 'Instagram' : 'Facebook'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Saved Content */}
                  {Object.keys(groupedSavedPosts).length === 0 ? (
                    <div className="bg-white/75 backdrop-blur-[16px] border border-white/20 rounded-2xl p-16 text-center">
                      <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <FiBookmark className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-2">No saved posts yet</h3>
                      <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                        Save posts from the Generate screen by clicking the bookmark icon on any post card. Your saved posts will appear here grouped by batch.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {Object.entries(groupedSavedPosts).map(([batchName, posts]) => (
                        <div key={batchName}>
                          <div className="flex items-center gap-2 mb-3">
                            <FiArchive className="w-4 h-4 text-muted-foreground" />
                            <h3 className="font-semibold text-sm text-foreground">{batchName}</h3>
                            <span className="text-xs text-muted-foreground">({posts.length} post{posts.length !== 1 ? 's' : ''})</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {posts.map((sp, idx) => (
                              <PostCard
                                key={sp.saved_id ?? idx}
                                post={sp}
                                onCopy={handleCopy}
                                copiedId={copiedId}
                                savedIds={savedPostIds}
                                batchName={sp.batch_name}
                                niche={sp.niche}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
