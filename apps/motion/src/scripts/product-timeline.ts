/* HyperFrames seeks this paused timeline. The studio never starts playback on page load. */
gsap.config({ force3D: false })

const timeline = gsap.timeline({ paused: true })
const scenes = [...document.querySelectorAll<HTMLElement>('.scene')]
const portrait = document.querySelector('#product-film')?.getAttribute('data-format') === 'portrait'

gsap.set(scenes, { autoAlpha: 0 })

for (const [index, scene] of scenes.entries()) {
  const start = Number(scene.dataset.sceneStart)
  const previous = scenes[index - 1]

  if (previous) timeline.set(previous, { autoAlpha: 0 }, start)
  timeline.set(scene, { autoAlpha: 1 }, start)
}

// Start on the task field. Ease back to the complete Atlas screen before the light-mode cut.
timeline.fromTo('.workspace-camera', { scale: 2.65 }, { scale: 2.18, duration: 4.35, ease: 'power1.out' }, 3)
timeline.to('.workspace-camera', { scale: 1, duration: 1.4, ease: 'power3.inOut' }, 7.35)
timeline.from('.lumen-web .identity > *', { opacity: 0, y: 58, stagger: 0.09, duration: 0.63, ease: 'power3.out' }, 3)

// Pull the SwiftUI checklist forward, then cut in place to the PostLens recording.
timeline.to('.native-workspace', { x: portrait ? 0 : -110, scale: 0.86, duration: 1.2, ease: 'power3.inOut' }, 9.6)
timeline.from('.native-phone', { y: portrait ? 1110 : 1040, rotation: 9, duration: 1.2, ease: 'power4.out' }, 9.75)
timeline.to('.native-workspace', { opacity: 0, scale: 0.72, duration: 0.58, ease: 'power2.in' }, 12.42)

// Leave the editor still through the comparison, then open out into the three sample photos.
timeline.from('.postlens .identity > *', { opacity: 0, y: 36, stagger: 0.08, duration: 0.6, ease: 'power3.out' }, 13)
timeline.from('.lake img', { scale: 1.18, duration: 6.5, ease: 'power1.out' }, 13)
timeline.to('.postlens .identity', { opacity: 0, y: -36, duration: 0.42 }, 19.4)
timeline.to('.editor-phone', { y: 1150, rotation: -6, duration: 0.68, ease: 'power3.in' }, 19.4)
timeline.to('.photographs', { '--shade': 0, duration: 0.48 }, 19.45)
timeline.to('.lake', { width: '33.333%', duration: 0.66, ease: 'power3.inOut' }, 19.48)
timeline.from('.beach, .village', { yPercent: 100, stagger: 0.18, duration: 0.6, ease: 'power3.out' }, 19.64)

// Eight keys settle on successive clicks. Hold the names before lifting back to the physical key.
timeline.from('.ecosystem h2', { y: 84, opacity: 0, duration: 0.56, ease: 'power3.out' }, 21)
timeline.from(
  '.tool',
  { opacity: 0, y: 125, scale: 0.78, duration: 0.52, stagger: 0.102, ease: 'back.out(1.35)' },
  21.18
)
timeline.to('.tool-grid', { scale: portrait ? 1.025 : 1.06, duration: 3.3, ease: 'power1.inOut' }, 22.44)
timeline.from('.signature', { opacity: 0, duration: 0.45 }, 27.16)
timeline.from('.signature > *', { opacity: 0, y: 72, duration: 0.74, stagger: 0.15, ease: 'power3.out' }, 27.2)

timeline.set({}, {}, 30)

window.__timelines ??= {}

window.__timelines['product-film'] = timeline

timeline.seek(1.45)
