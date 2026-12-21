"use client";

import { useParams } from "next/navigation";
import WatchPage from "@/component/appCatalogue/watch/WatchPage";

const WatchRoutePage = () => {
  const params = useParams();
  const videoId = params.videoId as string;

  return <WatchPage videoId={videoId} />;
};

export default WatchRoutePage;
