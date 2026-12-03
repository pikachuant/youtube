import React, { useCallback, useEffect, useRef, useState } from "react";
import Commentmodal from "../components/commentsection/Commentmodal";
import { Link } from "react-router-dom";

/* ── Skeleton card shown during initial load ── */
function TweetSkeleton() {
  return (
    <div className="tweet-skeleton">
      <div className="tweet-skeleton-line tweet-skeleton-line--long" />
      <div className="tweet-skeleton-line tweet-skeleton-line--mid" />
      <div className="tweet-skeleton-line tweet-skeleton-line--short" />
    </div>
  );
}

/* ── Bouncing dots spinner for "load more" ── */
function LoadingSpinner() {
  return (
    <div className="player-load-more">
      <div className="player-load-more-spinner">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

function Tweet() {
  const [tweet, setTweet] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(null);
  const [error, setError] = useState("");
  const [editingTweetId, setEditingTweetId] = useState("");
  const [editingTweetContent, setEditingTweetContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true); // NEW
  const loadMoreRef = useRef(null);
  const [replyingTo, setReplyingTo] = useState(null);

  useEffect(() => {
    const checkTweet = async function () {
      try {
        const response = await fetch(
          "https://antonpklive.online/v1/api/user/user/tweet/all-tweet",
          {
            method: "GET",
            credentials: "include",
          },
        );
        const data = await response.json();
        if (data.success) {
          setTweet(data.data.Editable);
          setCursor(data.data.cursor);
          setHasMore(data.data.hasMore);
        } else {
          setError("failed Fetech Tweet Details");
          return;
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setInitialLoading(false); // stop initial skeleton
      }
    };

    checkTweet();
  }, []);

  const handleLike = async function (id) {
    if (loading) return;
    try {
      setLoading(true);
      const res = await fetch(
        `https://antonpklive.online/v1/api/user/user/like`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id,
            targetType: "Tweet",
          }),
        },
      );
      const data = await res.json();
      if (data.success) {
        setTweet((prevTweets) =>
          prevTweets.map((t) =>
            t._id === id
              ? {
                  ...t,
                  totalLikes: t.isLiked ? t.totalLikes - 1 : t.totalLikes + 1,
                  isLiked: !t.isLiked,
                }
              : t,
          ),
        );
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTweet = useCallback(
    async function () {
      if (!hasMore || loading) {
        return;
      }
      try {
        setLoading(true);
        let url = "https://antonpklive.online/v1/api/user/user/tweet/all-tweet";
        if (cursor) {
          url += `?cursor=${cursor}`;
        }

        const response = await fetch(url, {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json();
        if (!data.success) {
          setError(data.message);
          return;
        }

        setTweet((prev) => [...prev, ...data.data.Editable]);

        setCursor(data.data.cursor);
        setHasMore(data.data.hasMore);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    },
    [hasMore, cursor, loading],
  );

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        fetchTweet();
      }
    });

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [fetchTweet]);

  const EditTweet = async function () {
    if (loading) return;
    try {
      setLoading(true);
      const response = await fetch(
        `https://antonpklive.online/v1/api/user/tweet/${editingTweetId}/edit-tweet`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            content: editingTweetContent,
          }),
        },
      );
      const data = await response.json();

      if (data.success) {
        setTweet((prev) =>
          prev.map((t) => {
            return t._id == editingTweetId
              ? {
                  ...t,
                  content: data.data.content,
                }
              : t;
          }),
        );
        setEditingTweetId(null);
        setEditingTweetContent("");
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const DeleteTweet = async function (deleteId) {
    if (loading) return;
    try {
      setLoading(true);
      const response = await fetch(
        `https://antonpklive.online/v1/api/user/user/tweet/delete/${deleteId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setError(response.message);
        return;
      }
      if (data.success) {
        setTweet((prev) => {
          return prev.filter((t) => t._id != deleteId);
        });
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && <p className="tweet-error">{error}</p>}
      <div className="tweet-page">
        <div className="tweet-list">
          {initialLoading
            ? Array.from({ length: 5 }).map((_, i) => <TweetSkeleton key={i} />)
            : tweet.map((tweets) => (
                <div className="tweet-card" key={tweets._id} id={tweets._id}>
                  <div className="tweet-author" id={tweets.tweetBy._id}>
                    <img src={tweets.tweetBy.avatar} alt={tweets.tweetBy.username} />
                    <p>@{tweets.tweetBy.username}</p>
                    <p>{tweets.tweetBy.fullName}</p>
                  </div>
                  <Link
                    to={`/${tweets.tweetBy.username}/${tweets._id}`}
                    state={{ tweet: tweets }}
                    key={tweets._id}
                  >
                    <h3 className="tweet-content">{tweets.content}</h3>
                  </Link>
                  <button className="tweet-action-btn" onClick={() => setReplyingTo(tweets._id)}>
                    {tweets.totalComment}Comments
                  </button>
                  <button className={`tweet-action-btn${tweets.isLiked ? ' liked' : ''}`} onClick={() => handleLike(tweets._id)}>
                    {tweets.totalLikes}Likes
                  </button>
                  {tweets.isEditable && (
                    <div className="tweet-owner-actions">
                      <button
                        className="tweet-edit-btn"
                        onClick={() => {
                          setEditingTweetId(tweets._id);
                          setEditingTweetContent(tweets.content);
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="tweet-edit-btn"
                        onClick={() => {
                          DeleteTweet(tweets._id);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}

                  {editingTweetId === tweets._id && (
                    <div className="tweet-edit-form">
                      <textarea
                        className="tweet-textarea"
                        value={editingTweetContent}
                        onChange={(e) => setEditingTweetContent(e.target.value)}
                      />
                      <button className="tweet-save-btn" onClick={EditTweet}>
                        Save
                      </button>
                    </div>
                  )}

                  {replyingTo === tweets._id && (
                    <Commentmodal
                      tweets={tweets}
                      onClose={() => setReplyingTo(null)}
                      onSuccess={() => {
                        setTweet((prev) =>
                          prev.map((t) =>
                            t._id === replyingTo
                              ? {
                                  ...t,
                                  totalComment: (t.totalComment || 0) + 1,
                                }
                              : t,
                          ),
                        );
                        setReplyingTo(null);
                      }}
                    />
                  )}
                </div>
              ))}
        </div>

        {/* ── Infinite scroll trigger ── */}
        {hasMore && (
          <div ref={loadMoreRef}>{loading && <LoadingSpinner />}</div>
        )}

        {/* ── End of feed ── */}
        {!hasMore && !initialLoading && (
          <p className="tweet-no-more">You've seen all tweets ✓</p>
        )}
      </div>
    </>
  );
}

export default Tweet;
