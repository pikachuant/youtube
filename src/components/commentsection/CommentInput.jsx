import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../Context/Authcontext.jsx";

function CommentInput({ onReply, parentId = null, isReplyToReply = false, onSuccess, onCancel }) {
  const [inputComment, setInputComment] = useState("");
  const [error, setError] = useState("");
  const [posting, setPosting] = useState(false);
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const postingRef = useRef(false);
  const { user, loading, sessionError } = useAuth();
  const location = useLocation();
  const isReply = Boolean(parentId);

  if (loading) return <div className="session-skeleton ci-session-skeleton" aria-hidden="true" />;
  if (sessionError && !user) return null;

  if (!user?._id) {
    return (
      <div className="ci-auth-prompt">
        <p>Sign in to {isReply ? "reply to this comment" : "join the conversation"}.</p>
        <Link className="ci-signin" to="/login" state={{ from: location.pathname + location.search + location.hash }}>
          Sign in to {isReply ? "reply" : "comment"}
        </Link>
      </div>
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    if (postingRef.current || !inputComment.trim()) return;
    postingRef.current = true;
    setPosting(true);
    setError("");
    setRequiresSignIn(false);
    try {
      const result = await onReply(parentId, inputComment.trim(), isReplyToReply);
      if (!result?.success) {
        setError(result?.message || "Could not post. Please try again.");
        setRequiresSignIn(Boolean(result?.requiresSignIn));
        return;
      }
      setInputComment("");
      onSuccess?.();
    } catch {
      setError("Could not post. Check your connection and try again.");
    } finally {
      postingRef.current = false;
      setPosting(false);
    }
  };

  return (
    <form className={`ci-wrap${isReply ? " ci-wrap--reply" : ""}`} onSubmit={submit} aria-busy={posting}>
      <textarea
        className="ci-input"
        aria-label={isReply ? "Your reply" : "Your comment"}
        rows="2"
        value={inputComment}
        readOnly={posting}
        onChange={(event) => setInputComment(event.target.value)}
        placeholder={isReply ? "Add a reply…" : "Add a comment…"}
      />
      {error && <p className="ci-error" role="alert">{error}</p>}
      {requiresSignIn && (
        <Link className="ci-signin" to="/login" state={{ from: location.pathname + location.search + location.hash }}>
          Sign in again
        </Link>
      )}
      <div className="ci-actions">
        <button type="button" className="ci-btn ci-btn--cancel" disabled={posting} onClick={() => {
          setInputComment("");
          setError("");
          setRequiresSignIn(false);
          onCancel?.();
        }}>Cancel</button>
        <button type="submit" className="ci-btn ci-btn--submit" disabled={posting || !inputComment.trim()}>
          {posting ? "Posting…" : isReply ? "Reply" : "Comment"}
        </button>
      </div>
    </form>
  );
}

export default CommentInput;
