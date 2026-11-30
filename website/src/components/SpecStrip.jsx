
import './SpecStrip.css'

const SPECS = [
  {
    label: 'transport',
    value: 'WebRTC · media + DataChannel',
    tint: 'pink',
  },
  {
    label: 'signaling',
    value: 'Node.js · WebSocket / WSS',
    tint: 'violet',
  },
  {
    label: 'host',
    value: 'Electron · Windows desktop',
    tint: 'cyan',
  },
  {
    label: 'input',
    value: 'nut-js · mouse + keyboard',
    tint: 'amber',
  },
  {
    label: 'client',
    value: 'React Native · Android',
    tint: 'neutral',
  },
  {
    label: 'connectivity',
    value: 'STUN · Metered TURN relay',
    tint: 'violet',
  },
]

const LEGEND = [
  { tint: 'pink', meaning: 'connection' },
  { tint: 'violet', meaning: 'signaling / connectivity' },
  { tint: 'cyan', meaning: 'desktop / capture' },
  { tint: 'amber', meaning: 'input / control' },
]

function SpecStrip() {
  return (
    <div className="spec-strip">
      <div className="container spec-strip__row">
        {SPECS.map((spec) => (
          <div className="spec-strip__item" key={spec.label}>
            <span className="spec-strip__label mono">
              <span className={`spec-strip__dot spec-strip__dot--${spec.tint}`} />
              {spec.label}
            </span>

            <span className="spec-strip__value">
              {spec.value}
            </span>
          </div>
        ))}
      </div>

      <div className="container spec-strip__legend">
        <span className="spec-strip__legend-title mono">
          color key
        </span>

        {LEGEND.map((item) => (
          <span
            className="spec-strip__legend-item mono"
            key={item.tint}
          >
            <span className={`spec-strip__dot spec-strip__dot--${item.tint}`} />
            {item.meaning}
          </span>
        ))}
      </div>
    </div>
  )
}

export default SpecStrip
