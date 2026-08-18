// app/deal-room/[id]/page.tsx
import { Suspense } from "react";
import DealRoomClient from "./DealRoomClient";

// Server Component - can be async
export default async function DealRoomPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params;
  
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DealRoomClient dealId={id} />
    </Suspense>
  );
}