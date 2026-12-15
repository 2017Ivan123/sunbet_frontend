<!-- WinCelebrationModal.vue -->
<template>
  <Teleport to="body">
    <Transition name="celebration" appear>
      <div class="fixed inset-0 z-[200] flex items-center justify-center px-1" role="dialog" aria-modal="true">
        <!-- Soft glow backdrop (content behind stays visible) -->
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.18),rgba(0,0,0,0.65)_70%)] backdrop-blur-[2px]" @click="dismiss"></div>

        <!-- Confetti layer (horizontal non-stop scroll, group rotates daily) -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <template v-for="(c, i) in confetti" :key="`${activeGroupIndex}-${i}`">
            <span v-if="c.emoji" class="confetti-emoji" :style="confettiStyle(c)">{{ c.emoji }}</span>
            <div v-else class="confetti-piece" :style="confettiStyle(c)"></div>
          </template>
        </div>

        <!-- Modal Card -->
        <div
          class="relative w-full max-w-sm bg-gradient-to-b from-[#22190a] via-[#1a1408] to-[#0d0b05] border border-amber-500/25 rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(245,158,11,0.25)] text-center celebrate-in"
        >
          <!-- Top light streak -->
          <div class="absolute -top-16 left-1/2 -translate-x-1/2 w-72 h-40 bg-amber-400/15 blur-3xl rounded-full"></div>

          <div class="px-6 pt-10 pb-7 relative">
            <!-- Congratulations -->
            <h2 class="text-xl font-black text-amber-400 tracking-widest uppercase mb-2 font-italic">CONGRATULATIONS</h2>

            <!-- Trophy -->
            <div class="relative w-full trophy-wrap flex items-center justify-center">
              <div class="absolute inset-0 glow-pulse"></div>
              <span class="text-[160px] leading-none trophy drop-shadow-[0_0_40px_rgba(251,191,36,0.45)]">🏆</span>
              <!-- Sparkles -->
              <svg class="absolute -top-2 -right-4 w-8 h-8 sparkle" viewBox="0 0 24 24" fill="#fde68a"><path d="M12 1l2.4 6.6L21 10l-6.6 2.4L12 19l-2.4-6.6L3 10l6.6-2.4L12 1z"/></svg>
              <svg class="absolute top-10 -left-6 w-5 h-5 sparkle" style="animation-delay:.6s" viewBox="0 0 24 24" fill="#fbbf24"><path d="M12 1l2.4 6.6L21 10l-6.6 2.4L12 19l-2.4-6.6L3 10l6.6-2.4L12 1z"/></svg>
              <svg class="absolute bottom-2 -right-3 w-4 h-4 sparkle" style="animation-delay:1.1s" viewBox="0 0 24 24" fill="#fcd34d"><path d="M12 1l2.4 6.6L21 10l-6.6 2.4L12 19l-2.4-6.6L3 10l6.6-2.4L12 1z"/></svg>
            </div>

            <!-- Headline -->
            <h2 class="mt-4 text-3xl font-black text-white">You Won!</h2>

            <!-- Amount -->
            <div class="mt-4">
             <p class="text-xl font-black bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(251,191,36,0.45)] tabular-nums">
                TZS 
              </p>
              <p class="text-2xl font-black bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(251,191,36,0.45)] tabular-nums">
             {{ displayAmount }}
              </p>
            </div>

            <!-- Total Odds -->
            <div class="mt-2">
              <p class="text-sm text-amber-400/80 font-semibold">
                Total Odds: <span class="text-white font-bold">{{ totalOdds }}</span>
              </p>
            </div>

            <!-- CTA -->
            <button
              class="mt-7 w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-[#221400] text-sm font-extrabold tracking-wide shadow-[0_6px_24px_rgba(251,191,36,0.35)] hover:brightness-110 active:scale-[0.98] transition-all"
              @click="dismiss"
            >
              CHEERS!
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  win: { type: Object, required: true }
})

const emit = defineEmits(['close'])

const totalOdds = computed(() => {
  const odds = parseFloat(props.win.total_odds) || parseFloat(props.win.totalOdds) || 0
  return odds.toFixed(2)
})

// ---- Amount count-up ----
const displayAmount = ref('0')
let rafId = null
onMounted(() => {
  const target = parseFloat(props.win.payout) || 0
  const duration = 900
  const start = performance.now()
  const loop = (now) => {
    const p = Math.min(1, (now - start) / duration)
    const eased = 1 - Math.pow(1 - p, 3)
    displayAmount.value = Math.round(target * eased).toLocaleString()
    if (p < 1) rafId = requestAnimationFrame(loop)
    else displayAmount.value = target.toLocaleString()
  }
  rafId = requestAnimationFrame(loop)
})
onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId)
})

const dismiss = () => emit('close')

// ---- Confetti: groups zinazobadilishana kila siku (group 1 -> 2 -> 3 -> 1...) ----
// Kila group ina 18 vipande (16-20), vinatembea horizontally non-stop.
const CONFETTI_GROUP_SIZE = 18

const createRng = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const CONFETTI_GROUP_THEMES = [
  {
    // Group 1: Golden party
    seed: 101,
    colors: ['#fbbf24', '#fde68a', '#f59e0b', '#facc15', '#fffbeb'],
    emojis: ['🎉', '✨', '🪙', '⭐', '💰'],
  },
  {
    // Group 2: Neon celebration
    seed: 202,
    colors: ['#f472b6', '#38bdf8', '#10b981', '#a78bfa', '#fb7185'],
    emojis: ['🎊', '🎉', '💎', '🌟', '🎈'],
  },
  {
    // Group 3: Emerald fortune
    seed: 303,
    colors: ['#34d399', '#fbbf24', '#22d3ee', '#a3e635', '#fde68a'],
    emojis: ['🍀', '💸', '✨', '🏆', '🪙'],
  },
]

const buildConfettiGroup = (theme) => {
  const rng = createRng(theme.seed)
  return Array.from({ length: CONFETTI_GROUP_SIZE }, (_, i) => {
    const isEmoji = rng() < 0.45
    const duration = 4.5 + rng() * 4.5
    // Negative delay so pieces are already spread across the screen from frame 0
    const delay = -(rng() * duration)
    const size = isEmoji ? 16 + rng() * 16 : 7 + rng() * 10
    return {
      id: `${theme.seed}-${i}`,
      emoji: isEmoji ? theme.emojis[Math.floor(rng() * theme.emojis.length)] : null,
      color: theme.colors[i % theme.colors.length],
      top: 4 + rng() * 90,
      size,
      ratio: rng() > 0.5 ? 1 : 0.4,
      duration,
      delay,
      driftY: -40 + rng() * 80,
      rotateEnd: (rng() > 0.5 ? 1 : -1) * (180 + rng() * 360),
    }
  })
}

const CONFETTI_GROUPS = CONFETTI_GROUP_THEMES.map(buildConfettiGroup)

// Chagua group kwa kuzingatia siku (local date) -> inabadilika kila siku, inarudia
const getDailyGroupIndex = () => {
  const now = new Date()
  const dayNumber = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  )
  const len = CONFETTI_GROUPS.length
  return ((dayNumber % len) + len) % len
}

const activeGroupIndex = getDailyGroupIndex()
const confetti = CONFETTI_GROUPS[activeGroupIndex]

const confettiStyle = (c) => ({
  top: `${c.top}%`,
  width: c.emoji ? undefined : `${c.size}px`,
  height: c.emoji ? undefined : `${c.size * c.ratio}px`,
  fontSize: c.emoji ? `${c.size}px` : undefined,
  backgroundColor: c.emoji ? undefined : c.color,
  animationDelay: `${c.delay}s`,
  animationDuration: `${c.duration}s`,
  '--drift-y': `${c.driftY}px`,
  '--rotate-end': `${c.rotateEnd}deg`,
})
</script>

<style scoped>
/* Entrance */
.celebrate-in {
  animation: card-in 0.5s cubic-bezier(0.22, 1.61, 0.36, 1) both;
}
.celebration-enter-active { transition: opacity 0.35s ease; }
.celebration-leave-active { transition: opacity 0.25s ease; }
.celebration-enter-from, .celebration-leave-to { opacity: 0; }

@keyframes card-in {
  0% { opacity: 0; transform: scale(0.7) translateY(30px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

/* Trophy */
.trophy-wrap { animation: trophy-in 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.15s both; }
@keyframes trophy-in {
  0% { opacity: 0; transform: scale(0.3) rotate(-12deg); }
  60% { transform: scale(1.15) rotate(4deg); }
  100% { opacity: 1; transform: scale(1) rotate(0); }
}
.trophy { animation: trophy-bob 2.6s ease-in-out 0.9s infinite; }
@keyframes trophy-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}
.glow-pulse {
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(251,191,36,0.4), transparent 70%);
  animation: glow-pulse 2s ease-in-out 0.3s infinite;
}
@keyframes glow-pulse {
  0%, 100% { transform: scale(0.8); opacity: 0.5; }
  50% { transform: scale(1.25); opacity: 1; }
}
.sparkle { animation: sparkle 1.6s ease-in-out infinite; }
@keyframes sparkle {
  0%, 100% { transform: scale(0.5) rotate(0deg); opacity: 0.4; }
  50% { transform: scale(1.1) rotate(20deg); opacity: 1; }
}

/* Confetti: horizontal auto-scroll non-stop */
.confetti-piece,
.confetti-emoji {
  position: absolute;
  left: 0;
  top: 0;
  will-change: transform, opacity;
  animation-name: confetti-scroll;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  pointer-events: none;
  user-select: none;
}
.confetti-piece {
  border-radius: 2px;
}
.confetti-emoji {
  line-height: 1;
  filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.35));
}
@keyframes confetti-scroll {
  0% {
    transform: translateX(-15vw) translateY(0) rotate(0deg);
    opacity: 0;
  }
  6% { opacity: 1; }
  94% { opacity: 1; }
  100% {
    transform: translateX(112vw) translateY(var(--drift-y)) rotate(var(--rotate-end));
    opacity: 0;
  }
}
</style>