import { EventQueueReturnType, Terminal } from 'crt-terminal'

import { dispatchTerminalCommand } from '../../utils/terminal/commandDispatcher'

export type TerminalDisplayProps = Parameters<typeof dispatchTerminalCommand>[1] & {
  eventQueue: EventQueueReturnType
}

const TerminalDisplay = ({ props }: { props: TerminalDisplayProps }) => (
  <div style={{ width: '100vw', height: 'calc(100vh - 30px)' }}>
    <Terminal
      effects={{ screenEffects: false, scanner: false, textEffects: false }}
      queue={props.eventQueue}
      onCommand={(command) => dispatchTerminalCommand(command, props)}
    />
  </div>
)

export default TerminalDisplay
