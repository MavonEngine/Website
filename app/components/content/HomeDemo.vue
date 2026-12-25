<script setup lang="ts">
// The demo panel under the hero: Downpour, the shooter, live on its own host (downpour.<domain>), embedded in the HUD tile.
// BASE Jump's full version runs on its own host (airsports.<domain>).
withDefaults(defineProps<{
  label?: string
  title?: string
  fullscreen?: string
  multiplayer?: string
  singlePlayer?: string
  alt?: string
}>(), {
  label: 'LIVE DEMO',
  title: 'Play it in your browser — no install.',
  fullscreen: 'Downpour · full screen',
  multiplayer: 'BASE Jump · multiplayer',
  singlePlayer: 'Paper Train · single-player',
  alt: 'Downpour, a multiplayer first person shooter made with MavonEngine, running in the browser'
})

const { airsportsUrl, downpourUrl } = useRuntimeConfig().public

// Hide the iframe until the game has had a moment to paint, so it doesn't flash.
const visible = ref(false)
onMounted(() => {
  setTimeout(() => {
    visible.value = true
  }, 500)
})
</script>

<template>
  <section class="pt-6 pb-24">
    <div class="wrap">
      <div class="glass hud rounded-2xl p-2.5 shadow-[0_50px_140px_-50px_rgba(116,199,236,0.4)]">
        <div class="relative rounded-[10px] overflow-hidden">
          <iframe
            :src="`${downpourUrl}/?graphics=low`"
            :title="alt"
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-popups-to-escape-sandbox"
            class="block w-full h-[600px] border-0"
            :style="{ visibility: visible ? 'visible' : 'hidden' }"
          />
          <div class="px-4 pt-4 pb-2 max-sm:px-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div class="mono text-xs text-[#89b4fa] tracking-[0.1em]">
                <span class="live">●</span> {{ label }}
              </div>
              <div class="display font-semibold text-[22px] sm:text-[28px] text-[#cdd6f4] mt-1.5">
                {{ title }}
              </div>
            </div>
            <div class="flex flex-wrap gap-2.5">
              <a
                class="btn btn-p"
                :href="downpourUrl"
              >{{ fullscreen }}</a>
              <a
                class="btn btn-o"
                :href="airsportsUrl"
              >{{ multiplayer }}</a>
              <NuxtLink
                class="btn btn-o"
                to="/demo/paper-train"
              >{{ singlePlayer }}</NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
