<script lang="ts">
  import { onMount } from 'svelte'

  type TimePart = {
    label: string
    value: string
  }

  const meetingsPerWorkday = 4
  const targetDate = new Date(2026, 5, 30, 0, 0, 0)
  const targetLabel = new Intl.DateTimeFormat('da-DK', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(targetDate)
  const meetingSlots = Array.from({ length: meetingsPerWorkday }, (_, index) => index + 1)

  const startOfDay = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate())

  const isWorkday = (date: Date) => {
    const day = date.getDay()

    return day !== 0 && day !== 6
  }

  const countWorkdaysInclusive = (from: Date, to: Date) => {
    const cursor = startOfDay(from)
    const end = startOfDay(to)
    let workdays = 0

    if (cursor > end) {
      return workdays
    }

    while (cursor <= end) {
      if (isWorkday(cursor)) {
        workdays += 1
      }

      cursor.setDate(cursor.getDate() + 1)
    }

    return workdays
  }

  let now = $state(new Date())

  onMount(() => {
    const timer = window.setInterval(() => {
      now = new Date()
    }, 1000)

    return () => window.clearInterval(timer)
  })

  const remainingMs = $derived(Math.max(targetDate.getTime() - now.getTime(), 0))
  const hasArrived = $derived(remainingMs === 0)
  const totalSeconds = $derived(Math.floor(remainingMs / 1000))

  const days = $derived(Math.floor(totalSeconds / 86_400))
  const hours = $derived(Math.floor((totalSeconds % 86_400) / 3_600))
  const minutes = $derived(Math.floor((totalSeconds % 3_600) / 60))
  const seconds = $derived(totalSeconds % 60)
  const workdaysLeft = $derived(countWorkdaysInclusive(now, targetDate))
  const meetingsLeft = $derived(workdaysLeft * meetingsPerWorkday)

  const timeParts = $derived<TimePart[]>([
    { label: 'Dage', value: String(days) },
    { label: 'Timer', value: String(hours).padStart(2, '0') },
    { label: 'Minutter', value: String(minutes).padStart(2, '0') },
    { label: 'Sekunder', value: String(seconds).padStart(2, '0') },
  ])
</script>

<main class="countdown-shell">
  <section class="hero" aria-labelledby="countdown-label">
    <div class="sunburst" aria-hidden="true">
      <span></span>
      <span></span>
      <span></span>
      <span></span>
      <span></span>
    </div>

    <div class="intro">
      <p class="eyebrow" id="countdown-label">Sidste dag hos IDA</p>
      <p class="lede">
        {hasArrived
          ? 'Dagen er her. Luk computeren og nyd det næste kapitel.'
          : 'Målstregen kommer tættere på, et roligt sekund ad gangen.'}
      </p>
    </div>

    <div class="timer" aria-label={`Tid tilbage indtil ${targetLabel}`}>
      {#each timeParts as part}
        <div class="time-block">
          <strong>{part.value}</strong>
          <span>{part.label}</span>
        </div>
      {/each}
    </div>

    <p class="date-line">
      {targetLabel}
    </p>

    <section class="meetings" aria-labelledby="meeting-title">
      <div class="meeting-copy">
        <p class="section-kicker">Mødebarometer</p>
        <h2 id="meeting-title">{meetingsLeft} møder tilbage</h2>
        <p>
          Regnet som {meetingsPerWorkday} møder pr. arbejdsdag frem til og med
          30. juni. Det er {workdaysLeft} arbejdsdage med kalenderinvitationer
          endnu.
        </p>
      </div>

      <div class="meeting-card" aria-label={`${meetingsLeft} møder tilbage hos IDA`}>
        <strong>{meetingsLeft}</strong>
        <span>Møder før frihed</span>
        <div class="meeting-dots" aria-hidden="true">
          {#each meetingSlots as slot}
            <i>{slot}</i>
          {/each}
        </div>
        <p>Dagens fire små tålmodighedsprøver.</p>
      </div>
    </section>
  </section>
</main>
