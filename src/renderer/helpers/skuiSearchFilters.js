/**
 * The search results' filter head (black-yellow-theme, "Filters"): upstream's Search Filters
 * dialog (FtSearchFilters) as five group lines of a fold-under — Type, Duration, Time, Features,
 * and "Sort by" last (upstream's "Prioritize"). The values and the rules that tie them together
 * are upstream's, carried over from that dialog's watchers; only the look moved.
 */

export const SEARCH_FILTER_DEFAULTS = {
  prioritize: 'relevance',
  time: '',
  type: 'all',
  duration: '',
  features: [],
}

const NOT_ALLOWED_FOR_MOVIES_FEATURES = ['live', 'subtitles', '3d', 'creative_commons']

/** @param {string} type */
function isVideoOrMovieOrAll(type) {
  return type === 'video' || type === 'movie' || type === 'all'
}

/**
 * The search settings a results page was opened with, defaults filled in.
 * @param {Record<string, any>} routeQuery
 */
export function searchSettingsFromRoute(routeQuery) {
  let features = routeQuery.features ?? []
  // a refreshed page with only one feature has it as a string
  if (typeof features === 'string') {
    features = [features]
  }

  return {
    prioritize: routeQuery.prioritize ?? SEARCH_FILTER_DEFAULTS.prioritize,
    time: routeQuery.time ?? SEARCH_FILTER_DEFAULTS.time,
    type: routeQuery.type ?? SEARCH_FILTER_DEFAULTS.type,
    duration: routeQuery.duration ?? SEARCH_FILTER_DEFAULTS.duration,
    features: [...features],
  }
}

/**
 * One filter set, with upstream's rules: a time or a duration needs videos (or all types); short
 * videos have no duration; channels, playlists and music have no time, duration or features; a
 * movie takes no live, subtitles, 3D or Creative Commons.
 * @param {ReturnType<typeof searchSettingsFromRoute>} settings
 * @param {string} group
 * @param {string | string[]} value
 */
export function applySearchFilter(settings, group, value) {
  const next = { ...settings, features: [...settings.features] }

  switch (group) {
    case 'prioritize':
      next.prioritize = value
      break
    case 'time':
      next.time = value
      if (value !== '' && !isVideoOrMovieOrAll(next.type)) next.type = 'all'
      break
    case 'duration':
      next.duration = value
      if (value !== '' && !isVideoOrMovieOrAll(next.type)) next.type = 'all'
      break
    case 'features':
      next.features = [...value]
      if (next.features.length > 0 && (!isVideoOrMovieOrAll(next.type) ||
        (next.type === 'movie' && NOT_ALLOWED_FOR_MOVIES_FEATURES.some(item => next.features.includes(item))))) {
        next.type = 'all'
      }
      break
    case 'type':
      next.type = value
      if (value === 'shorts') {
        next.duration = ''
      } else if (value === 'channel' || value === 'playlist' || value === 'music') {
        next.time = ''
        next.duration = ''
        next.features = []
      } else if (value === 'movie') {
        next.features = next.features.filter(item => !NOT_ALLOWED_FOR_MOVIES_FEATURES.includes(item))
      }
      break
  }

  return next
}

/** @param {ReturnType<typeof searchSettingsFromRoute>} settings */
export function searchFiltersChanged(settings) {
  return settings.prioritize !== SEARCH_FILTER_DEFAULTS.prioritize ||
    settings.time !== SEARCH_FILTER_DEFAULTS.time ||
    settings.type !== SEARCH_FILTER_DEFAULTS.type ||
    settings.duration !== SEARCH_FILTER_DEFAULTS.duration ||
    settings.features.length > 0
}

/**
 * The groups of the filter head, in their default order.
 * @param {(key: string) => string} t
 * @param {ReturnType<typeof searchSettingsFromRoute>} settings
 */
export function searchFilterGroups(t, settings) {
  return [
    {
      key: 'type',
      title: t('Search Filters.Type.Type'),
      icon: ['fas', 'border-all'],
      color: 'words',
      defaultValue: 'all',
      value: settings.type,
      options: [
        { value: 'all', label: t('Search Filters.Type.All Types') },
        { value: 'video', label: t('Search Filters.Type.Videos'), icon: ['fas', 'video'] },
        { value: 'shorts', label: t('Global.Shorts'), icon: ['fas', 'mobile-screen'] },
        { value: 'channel', label: t('Search Filters.Type.Channels'), icon: ['fas', 'circle-user'] },
        { value: 'playlist', label: t('Playlists'), icon: ['fas', 'list'] },
        { value: 'movie', label: t('Search Filters.Type.Movies'), icon: ['fas', 'film'] },
        // 白い熊 自由動画: searches YouTube Music instead (SkuiMusicSearch)
        { value: 'music', label: t('SKUI.Music.Type'), icon: ['fas', 'music'] },
      ]
    },
    {
      key: 'duration',
      title: t('Search Filters.Duration.Duration'),
      icon: ['fas', 'clock'],
      color: 'reach',
      defaultValue: '',
      value: settings.duration,
      options: [
        { value: '', label: t('Search Filters.Duration.All Durations') },
        { value: 'under_three_mins', label: t('Search Filters.Duration.< 3 minutes') },
        { value: 'three_to_twenty_mins', label: t('Search Filters.Duration.3 - 20 minutes') },
        { value: 'over_twenty_mins', label: t('Search Filters.Duration.> 20 minutes') },
      ]
    },
    {
      key: 'time',
      title: t('Search Filters.Time.Time'),
      icon: ['fas', 'calendar-days'],
      color: 'controls',
      defaultValue: '',
      value: settings.time,
      options: [
        { value: '', label: t('Search Filters.Time.Any Time') },
        { value: 'today', label: t('Search Filters.Time.Today') },
        { value: 'week', label: t('Search Filters.Time.This Week') },
        { value: 'month', label: t('Search Filters.Time.This Month') },
        { value: 'year', label: t('Search Filters.Time.This Year') },
      ]
    },
    {
      key: 'features',
      title: t('Search Filters.Features.Features'),
      icon: ['fas', 'star'],
      color: 'frame',
      multi: true,
      value: settings.features,
      options: [
        { value: 'live', label: t('Search Filters.Features.Live') },
        { value: '4k', label: t('Search Filters.Features.4K') },
        { value: 'hd', label: t('Search Filters.Features.HD') },
        { value: 'subtitles', label: t('Search Filters.Features.Subtitles') },
        { value: 'creative_commons', label: t('Search Filters.Features.Creative Commons') },
        { value: '360', label: t('Search Filters.Features.360 Video') },
        { value: 'vr180', label: t('Search Filters.Features.VR180') },
        { value: '3d', label: t('Search Filters.Features.3D') },
        { value: 'hdr', label: t('Search Filters.Features.HDR') },
        { value: 'location', label: t('Search Filters.Features.Location') },
      ]
    },
    {
      key: 'prioritize',
      title: t('Global.Sort By'),
      icon: ['fas', 'arrow-down-wide-short'],
      color: 'base',
      defaultValue: 'relevance',
      value: settings.prioritize,
      last: true,
      options: [
        { value: 'relevance', label: t('Search Filters.Prioritize.Most Relevant') },
        { value: 'popularity', label: t('Search Filters.Prioritize.Popularity'), icon: ['fas', 'fire'] },
      ]
    },
  ]
}

/** The pins of a results page before anything is arranged. */
export const SEARCH_DEFAULT_PINS = ['type:video', 'duration:under_three_mins', 'time:week']
