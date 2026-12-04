<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref} from 'vue'
import AppLayout from '@/layouts/AppLayout.vue'
import {memberCardService, type MemberCardCheck} from '@/services/memberCardService'
import {createQrReader, type QrReader} from '@/utils/qrScanner'

type Outcome = MemberCardCheck | { result: 'offline' }

const video = ref<HTMLVideoElement | null>(null)
const cameraError = ref<'denied' | 'unavailable' | null>(null)
const isStarting = ref(true)
const outcome = ref<Outcome | null>(null)
const isChecking = ref(false)
const manualCode = ref('')
const scannedCount = ref(0)

let stream: MediaStream | null = null
let reader: QrReader | null = null
let frame: number | null = null
// Bumped on every (re)start, so a loop from before a restart ends itself.
let loop = 0
let lastScan = 0
let resumeTimer: ReturnType<typeof setTimeout> | null = null
// The card that was just shown stays in front of the camera for a moment:
// don't check it again straight away.
let lastValue = ''
let lastValueAt = 0

const tone = computed(() => {
  const value = outcome.value
  if (!value) return null
  if (value.result === 'valid') return value.repeat ? 'warn' : 'ok'
  return 'bad'
})

const toneClass = computed(() => ({
  ok: 'bg-emerald-600',
  warn: 'bg-amber-600',
  bad: 'bg-red-600',
}[tone.value ?? 'bad']))

async function startCamera() {
  isStarting.value = true
  cameraError.value = null
  try {
    stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}, audio: false})
    reader ??= await createQrReader()
    if (!video.value) return
    video.value.srcObject = stream
    await video.value.play()
    scanLoop(++loop)
  } catch (error: any) {
    console.error('Could not start the camera:', error)
    cameraError.value = error?.name === 'NotAllowedError' ? 'denied' : 'unavailable'
  } finally {
    isStarting.value = false
  }
}

function stopCamera() {
  if (frame) cancelAnimationFrame(frame)
  frame = null
  stream?.getTracks().forEach(track => track.stop())
  stream = null
}

function scanLoop(id: number) {
  frame = requestAnimationFrame(async () => {
    if (!stream || id !== loop) return
    // A few reads a second is enough, and spares the battery.
    const now = Date.now()
    if (!outcome.value && !isChecking.value && video.value && reader && now - lastScan > 150) {
      lastScan = now
      try {
        const value = await reader(video.value)
        if (value && !(value === lastValue && now - lastValueAt < 8000)) {
          await check(value)
        }
      } catch {
        // A frame that couldn't be read: try the next one.
      }
    }
    scanLoop(id)
  })
}

async function check(code: string) {
  lastValue = code
  lastValueAt = Date.now()
  isChecking.value = true
  try {
    outcome.value = await memberCardService.check(code.trim())
  } catch (error: any) {
    console.error('Could not check the card:', error)
    outcome.value = {result: 'offline'}
  } finally {
    isChecking.value = false
    scannedCount.value++
  }
  navigator.vibrate?.(outcome.value?.result === 'valid' ? 60 : [80, 60, 80])

  // Valid cards clear by themselves, so a queue keeps moving; anything else
  // stays until it's been read and tapped away.
  if (resumeTimer) clearTimeout(resumeTimer)
  if (outcome.value?.result === 'valid' && !outcome.value.repeat) {
    resumeTimer = setTimeout(next, 3000)
  }
}

function next() {
  if (resumeTimer) clearTimeout(resumeTimer)
  resumeTimer = null
  outcome.value = null
}

async function submitManual() {
  if (!manualCode.value.trim()) return
  await check(manualCode.value)
  manualCode.value = ''
}

// Don't keep the camera running in a background tab or a locked phone.
function onVisibilityChange() {
  if (document.hidden) stopCamera()
  else if (!stream && !cameraError.value) startCamera()
}

onMounted(() => {
  startCamera()
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  stopCamera()
  if (resumeTimer) clearTimeout(resumeTimer)
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <AppLayout>
    <div class="max-w-md mx-auto space-y-4">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 class="text-2xl font-black text-haven-blue dark:text-haven-white md:text-3xl">
            {{ $t('member_card.scan.title') }}
          </h2>
          <p class="text-xs md:text-sm text-haven-blue/70 dark:text-haven-white/70 font-medium">
            {{ $t('member_card.scan.subtitle') }}
          </p>
        </div>
        <p v-if="scannedCount" class="text-xs font-black text-haven-blue/60 dark:text-white/60 whitespace-nowrap">
          {{ $t('member_card.scan.count', {count: scannedCount}) }}
        </p>
      </div>

      <div class="relative overflow-hidden rounded-3xl bg-black aspect-[3/4] shadow-xl">
        <video ref="video" class="absolute inset-0 h-full w-full object-cover" playsinline muted></video>

        <!-- Aiming frame -->
        <div v-if="!outcome && !cameraError" class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div class="w-2/3 aspect-square rounded-3xl border-4 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]"></div>
        </div>

        <p v-if="isStarting" class="absolute inset-x-0 bottom-6 text-center text-sm font-bold text-white">
          {{ $t('member_card.scan.starting') }}
        </p>
        <p v-else-if="isChecking" class="absolute inset-x-0 bottom-6 text-center text-sm font-bold text-white">
          {{ $t('member_card.scan.checking') }}
        </p>

        <div v-if="cameraError" class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-white">
          <p class="text-sm font-bold">{{ $t(`member_card.scan.camera_${cameraError}`) }}</p>
          <button type="button" @click="startCamera" class="px-4 py-2 rounded-xl bg-white text-haven-blue text-sm font-black cursor-pointer">
            {{ $t('member_card.scan.retry') }}
          </button>
        </div>

        <!-- Result: big enough to read at arm's length, tap to scan the next. -->
        <button v-if="outcome" type="button" @click="next" role="status"
                class="absolute inset-0 flex flex-col justify-end p-6 text-left text-white cursor-pointer" :class="toneClass">
          <span class="text-4xl font-black leading-none">
            <template v-if="outcome.result === 'valid'">{{ outcome.repeat ? $t('member_card.scan.valid_repeat') : $t('member_card.scan.valid') }}</template>
            <template v-else>{{ $t(`member_card.scan.${outcome.result}`) }}</template>
          </span>
          <template v-if="'member' in outcome && outcome.member">
            <span class="mt-4 text-2xl font-black [overflow-wrap:anywhere]">{{ outcome.member.name }}</span>
            <span class="mt-1 text-sm font-semibold text-white/90">
              #{{ outcome.member.member_number }}<span v-if="outcome.member.member_type"> · {{ outcome.member.member_type }}</span>
            </span>
            <span class="mt-1 text-sm font-black">
              {{ outcome.member.has_voting_rights ? $t('member_card.scan.can_vote') : $t('member_card.scan.cannot_vote') }}
            </span>
          </template>
          <span class="mt-4 text-sm font-medium text-white/90">
            {{ outcome.result === 'valid' && outcome.repeat ? $t('member_card.scan.repeat_hint') : $t(`member_card.scan.${outcome.result}_hint`) }}
          </span>
          <span class="mt-6 text-xs font-black uppercase tracking-widest text-white/80">{{ $t('member_card.scan.tap_next') }}</span>
        </button>
      </div>

      <form class="flex gap-2" @submit.prevent="submitManual">
        <input v-model="manualCode" type="text" autocomplete="off" autocapitalize="characters" :placeholder="$t('member_card.scan.manual_placeholder')"
               :aria-label="$t('member_card.scan.manual_placeholder')"
               class="flex-1 min-w-0 px-3 py-2 rounded-lg border border-haven-blue/20 dark:border-white/20 bg-white dark:bg-slate-900 text-base md:text-sm font-mono text-haven-blue dark:text-haven-white"/>
        <button type="submit" class="px-4 py-2 rounded-xl border border-haven-blue/20 dark:border-white/20 text-sm font-black text-haven-blue dark:text-haven-white cursor-pointer">
          {{ $t('member_card.scan.check') }}
        </button>
      </form>
    </div>
  </AppLayout>
</template>
