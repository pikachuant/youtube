import React, { useEffect, useState } from "react";
import defaultCover from "../picture/streamtalk.png";
function Profile() {
  const [user, setUser] = useState({});
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fecthUser = async function (params) {
      try {
        const res = await fetch(
          `https://antonpklive.online/v1/api/user/getuser`,
          {
            method: "POST",
            credentials: "include",
          },
        );
        const data = await res.json();
        if (res.ok) setUser(data.data);
      } catch (error) {
        setError(error.message);
      }
    };
    fecthUser();
  }, []);

  const handleEdit=function(){
    
  }

  return (
    <section className="profile-page">
      {error && <p className="tweet-error" role="alert">{error}</p>}
      <div className="profile-card" key={user._id}>
        <img className="profile-cover" src={user.coverImage || defaultCover} alt="Profile cover" />
        <div className="profile-details">
        <img className="profile-avatar" src={user.avatar || defaultCover} alt={user.fullName || "Profile picture"} />
        <h1>{user.fullName || "Your profile"}</h1>
        <p className="profile-username">{user.username && `@${user.username}`}</p>
        <p className="profile-email">{user.email}</p>
        <p>Youtube-{user.subscribers?.youtube}</p>
        <p>Tweet-{user.subscribers?.tweet}</p>
        <button
        className="tweet-edit-btn"
        onClick={()=>handleEdit()}
        >Edit</button>
        </div>
      </div>

      <div>
        
      </div>
    </section>
  );
}

export default Profile;
