import { useState } from "react";
import CronWarning from "@/components/cron/CronWarning";
import RequestError from "@/components/RequestError";
import BlogCard from "./components/BlogCard";
import Composer from "./components/Composer";
import PostsHeader from "./components/PostsHeader";
import PostsNotice from "./components/PostsNotice";
import PostsSection from "./components/PostsSection";
import useBlogShare from "./hooks/useBlogShare";
import usePostList, { NO_FILTERS } from "./hooks/usePostList";
import { blankPost } from "./lib/posts";

/**
 * Posts: the posts on the Google listing of the location in
 * the bar at the top, and writing new ones.
 *
 * Everything here reads stored rows. "Sync posts", publishing, editing a
 * live post and deleting one are the only things that contact Google.
 * Scheduling (`posts.schedule`) and sharing the website's blog
 * (`posts.blog`) are FoundHint Premium: shown and marked so, and served by
 * the add-on.
 *
 * The list, its paging and Sync live in `usePostList`; this component only
 * lays the screen out.
 */
export default function Posts() {
  const list = usePostList();
  const [composing, setComposing] = useState(null);

  useBlogShare({ ready: Boolean(list.listing), onCompose: setComposing });

  return (
    <>
      <PostsHeader
        ready={list.ready}
        hasListing={Boolean(list.listing)}
        onSync={list.onSync}
        syncing={list.syncing}
        onHistory={() =>
          list.setFilters({ ...NO_FILTERS, status: "live", sort: "new" })
        }
        onNewPost={() => setComposing(blankPost())}
      />

      <RequestError error={list.error} />

      {list.noLocations || list.noListing ? (
        <PostsNotice noLocations={list.noLocations} />
      ) : null}

      {list.listing ? (
        <div className="fhint:grid fhint:gap-5">
          <CronWarning job="posts" />
          <BlogCard />
          <PostsSection list={list} onEdit={setComposing} />
        </div>
      ) : null}

      {composing ? (
        <Composer
          post={composing}
          locationName={list.locationName}
          businessName={list.listing?.title ?? ""}
          timezone={list.state?.timezone ?? ""}
          website={list.state?.website ?? ""}
          uploadsReachable={list.state?.uploads_reachable ?? true}
          onClose={() => setComposing(null)}
        />
      ) : null}
    </>
  );
}
