// app/feed/page.tsx
import Nav from "@/components/Nav";
import FeedClient from "./FeedClient";

export default function FeedPage() {
  return (
    <>
      <Nav />
      <FeedClient />
    </>
  );
}
