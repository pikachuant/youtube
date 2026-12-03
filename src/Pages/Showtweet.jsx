import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Commentmodal from "../components/commentsection/Commentmodal";
import Commentsection from "../components/commentsection/Commentsection";

function Showtweet() {
  const navigate = useNavigate();
  const [tweet, setTweet] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingTweetId, setEditingTweetId] = useState(null);
  const [editingTweetContent, setEditingTweetContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [comment,setComment]=useState([])

  const { tweetId } = useParams();

  useEffect(() => {
    const fetchTweet = async () => {
      try {
        const res = await fetch(
          `https://antonpklive.online/v1/api/user/tweet/${tweetId}`,
          { credentials: "include" },
        );
        const data = await res.json();
        if (res.ok) setTweet(data.data);
      } catch (err) {
        console.log(err.message);
      }
    };   
    fetchTweet();
  }, [tweetId]);

  const EditTweet = async function () {
    if (loading) return;
    try {
      setError(null);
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
      if (data) {
        setTweet((prev) => ({ ...prev, content: editingTweetContent }));
        setEditingTweetId(null);
        setEditingTweetContent("");
      }
    } catch {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const DeleteTweet = async function (deleteId) {
    if (loading) return;
    try {
      setError(false);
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
        navigate("/tweet");
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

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
        setTweet((prev) => ({
          ...prev,
          isLiked: !prev.isLiked,
          totalLikes: prev.isLiked ? prev.totalLikes - 1 : prev.totalLikes + 1,
        }));
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!tweet) return <p>{error ? error : "Loading..."}</p>;
  return (
    <article className="tweet-page tweet-detail">
      {error && <p className="tweet-error">{error}</p>}
      <div className="tweet-author">
        <img src={tweet?.owner.avatar} alt={tweet?.owner.username} />
        <p>@{tweet?.owner.username}</p>
        <p>{tweet?.owner.fullName}</p>
      </div>
      <div>
        <h3 className="tweet-content">{tweet.content}</h3>
      </div>
      <button className="tweet-action-btn" onClick={() => setReplyingTo(tweet._id)}>
        {tweet.totalComment}Comments
      </button>

      <button className={`tweet-action-btn${tweet.isLiked ? ' liked' : ''}`} onClick={() => handleLike(tweet._id)}>
        {tweet.totalLikes}Likes
      </button>

      {tweet.isEditable && (
        <div className="tweet-owner-actions">
          <button
            className="tweet-edit-btn"
            onClick={() => {
              setEditingTweetId(tweet._id);
              setEditingTweetContent(tweet.content);
            }}
          >
            Edit
          </button>

          <button
            className="tweet-edit-btn"
            onClick={() => {
              DeleteTweet(tweet._id);
            }}
          >
            Delete
          </button>
        </div>
      )}
      {editingTweetId === tweet._id && (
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

      {replyingTo && (
        <Commentmodal
          tweets={tweet}
          onClose={() => setReplyingTo(null)}
          onSuccess={() => {
            setTweet((prev) => ({
              ...prev,
              totalComment: (prev.totalComment || 0) + 1,
            }));
            setReplyingTo(null);
          }}
        />
      )}

      <div className="player-comments-section">
          <div className="player-comments-header">
            <h2>Comments</h2>
          </div>
          {error && <div className="player-error">{error}</div>}
          <Commentsection targetId={tweetId} targetType="Tweet" username={tweet.owner.username}/>
      </div>
    </article>
  );
}

export default Showtweet;
