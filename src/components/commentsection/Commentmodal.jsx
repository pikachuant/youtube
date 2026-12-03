import { useEffect, useRef, useState } from "react";

function Commentmodal({ tweets, onClose, onSuccess }) {
  const [text,setText]=useState("")
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef(null);
  const author = tweets.tweetBy || tweets.owner;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const handleReply = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("https://antonpklive.online/v1/api/user/user/comment", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetId: tweets._id, comment: text ,targetType:"Tweet"}),
      });
      const data = await res.json();
      if (data.success) onSuccess();
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog className="reply-dialog" ref={dialogRef} aria-labelledby="reply-title" onCancel={onClose} onClick={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className="reply-dialog-content">
      <div className="reply-dialog-header">
        <h2 id="reply-title">Reply to tweet</h2>
        <button className="tweet-edit-btn" onClick={onClose}>Cancel</button>
      </div>
      <div className="tweet-author" id={author?._id}>
        <img src={author?.avatar} alt={author?.username} />
        <p>@{author?.username}</p>
        <p>{author?.fullName}</p>
      </div>
        <h3 className="tweet-content">{tweets.content}</h3>
        <small className="reply-context">Replying to @{author?.username}</small>
      <textarea
        className="tweet-textarea"
        aria-label="Your reply"
        autoFocus
        placeholder="Post your reply"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
       <button className="tweet-save-btn" disabled={!text.trim() || loading} onClick={handleReply}>
          {loading ? "Posting..." : "Reply"}
        </button>
      </div>
    </dialog>
  );
}

export default Commentmodal;
