import PlanView from '../revit/PlanView'
import { Grids, H, W, Walls } from './plan'
// Quiet plan in the background of the audit demos; shows the name of the view that is "open".
export default function SheetBg({ name }: { name: string }) {
  return (
    <PlanView w={W} h={H}>
      <Grids /><Walls />
      <g fill="none" stroke="#9aa3b0" strokeWidth={1}>{[120, 240, 480, 560, 760, 860].map(x => <rect key={x} x={x} y={x % 3 ? 90 : 400} width={50} height={30} />)}</g>
      <text x={500} y={612} textAnchor="middle" fontSize={13} fill="#4a5361">{name}</text>
    </PlanView>
  )
}
