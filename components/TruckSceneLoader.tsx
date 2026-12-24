"use client";

import dynamic from "next/dynamic";

const TruckScene = dynamic(() => import("./TruckScene"), { ssr: false });

export default function TruckSceneLoader() {
  return <TruckScene />;
}
