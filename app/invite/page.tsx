import { Corners } from "@/components/art";
import { InviteBoard } from "@/components/InviteBoard";
import { couple, invitation } from "@/content";

export const metadata = { title: `The Invitation — ${couple.groom} & ${couple.bride}` };

export default function Invite() {
  return (
    <div className="relative flex min-h-svh items-center overflow-hidden px-1 pb-14 landscape:pb-0">
      <h1 className="sr-only">{invitation} {couple.groom} and {couple.bride}</h1>
      <Corners eager parallax={false} />
      <InviteBoard />
    </div>
  );
}
