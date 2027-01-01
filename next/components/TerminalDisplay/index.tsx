import { EventQueueReturnType, Terminal } from 'crt-terminal'

import { dispatchTerminalCommand } from '../../utils/terminal/commandDispatcher'

export type TerminalDisplayProps = Parameters<typeof dispatchTerminalCommand>[1] & {
  eventQueue: EventQueueReturnType
}

const TerminalDisplay = ({ props }: { props: TerminalDisplayProps }) => (
  <div style={{ width: '100%', height: '100%' }}>
    <Terminal
      effects={{ screenEffects: false }}
      queue={props.eventQueue}
      onCommand={(command) => dispatchTerminalCommand(command, props)}
    />
  </div>
)

export default TerminalDisplay
