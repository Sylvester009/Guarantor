import { Suspense } from "react";
import DealRoomClient from "./DealRoomClient";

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