import { Play, Pause, SkipBack, SkipForward, Gauge, X } from 'lucide-react'
import { Slider } from '@/components/ui/slider'

interface TraversalControlsProps {
  isPlaying: boolean
  currentIndex: number
  total: number
  speed: number // ms per step
  onPlayPause: () => void
  onStepBack: () => void
  onStepForward: () => void
  onSpeedChange: (ms: number) => void
  onClose: () => void
}

// speed in ms; we expose as steps/sec (1000/ms). Range 0.5x..5x => 2000ms..200ms
const MIN_MS = 100
const MAX_MS = 2000

export function TraversalControls({
  isPlaying,
  currentIndex,
  total,
  speed,
  onPlayPause,
  onStepBack,
  onStepForward,
  onSpeedChange,
  onClose,
}: TraversalControlsProps) {
  if (total === 0) return null

  const stepsPerSec = (1000 / speed).toFixed(1)
  // Slider value: invert so higher = faster
  const sliderValue = MAX_MS + MIN_MS - speed

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-[#181818] border border-[#282828] rounded-full px-4 py-2 shadow-2xl backdrop-blur-md">
      <button
        onClick={onStepBack}
        disabled={currentIndex <= 0}
        className="p-2 rounded-full text-[#B3B3B3] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Passo anterior"
      >
        <SkipBack className="w-4 h-4" fill="currentColor" />
      </button>

      <button
        onClick={onPlayPause}
        className="p-3 rounded-full bg-white text-black hover:scale-105 transition-transform"
        title={isPlaying ? 'Pausar' : 'Reproduzir'}
      >
        {isPlaying ? <Pause className="w-4 h-4" fill="currentColor" /> : <Play className="w-4 h-4" fill="currentColor" />}
      </button>

      <button
        onClick={onStepForward}
        disabled={currentIndex >= total - 1}
        className="p-2 rounded-full text-[#B3B3B3] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Próximo passo"
      >
        <SkipForward className="w-4 h-4" fill="currentColor" />
      </button>

      <div className="h-6 w-px bg-[#282828]" />

      <div className="text-xs text-[#B3B3B3] font-mono tabular-nums min-w-[60px] text-center">
        {Math.max(0, currentIndex + 1)} / {total}
      </div>

      <div className="h-6 w-px bg-[#282828]" />

      <div className="flex items-center gap-2 min-w-[180px]">
        <Gauge className="w-4 h-4 text-[#B3B3B3]" />
        <Slider
          value={[sliderValue]}
          min={MIN_MS}
          max={MAX_MS}
          step={50}
          onValueChange={(v) => onSpeedChange(MAX_MS + MIN_MS - v[0])}
          className="flex-1"
        />
        <span className="text-xs text-[#B3B3B3] font-mono tabular-nums min-w-[40px] text-right">
          {stepsPerSec}x
        </span>
      </div>

      <div className="h-6 w-px bg-[#282828]" />

      <button
        onClick={onClose}
        className="p-2 rounded-full text-[#B3B3B3] hover:text-white transition-colors"
        title="Fechar"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
