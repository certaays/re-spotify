import { useEffect, useState, useRef } from 'react'
import { redirectToAuthCodeFlow, getAccessToken } from './spotify'
import './App.css'

function App() {
  // Load the token from local storage if they are already logged in
  const [token, setToken] = useState<string | null>(localStorage.getItem("spotify_access_token"));
  const [profile, setProfile] = useState<any>(null);
  const [playlists, setPlaylists] = useState<any[]>([]); // Array to hold the playlists
  const hasFetched = useRef(false);

  useEffect(() => {
    // When the app loads, check if there's a "code" in the URL
    // (This happens when Spotify redirects back to our app)
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (code && !hasFetched.current) {
      hasFetched.current = true; // Prevent this from running twice!
      // Exchange the code for an access token
      getAccessToken(code).then(accessToken => {
        localStorage.setItem("spotify_access_token", accessToken); // Save it!
        setToken(accessToken);
        // Clean up the URL so it doesn't have the long code anymore
        window.history.replaceState({}, document.title, "/");
      });
    }
  }, []);

  useEffect(() => {
    // Whenever the token changes (i.e., we successfully get one), fetch the profile AND playlists!
    if (token) {
      fetchProfile(token);
      fetchPlaylists(token);
    }
  }, [token]);

  async function fetchProfile(accessToken: string) {
    const result = await fetch("https://api.spotify.com/v1/me", {
      method: "GET",
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const profileData = await result.json();
    setProfile(profileData);
  }

  async function fetchPlaylists(accessToken: string) {
    const result = await fetch("https://api.spotify.com/v1/me/playlists", {
      method: "GET",
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const data = await result.json();
    // The actual array of playlists is inside data.items
    setPlaylists(data.items || []);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '50px' }}>
      <h1>My Spotify App</h1>

      {!token ? (
        <button
          onClick={redirectToAuthCodeFlow}
          style={{ padding: '10px 20px', fontSize: '18px', cursor: 'pointer', backgroundColor: '#1DB954', color: 'white', border: 'none', borderRadius: '50px' }}
        >
          Log in with Spotify
        </button>
      ) : (
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ color: '#1DB954' }}>Successfully Logged In!</h2>
          <button
            onClick={() => {
              localStorage.removeItem("spotify_access_token");
              setToken(null);
            }}
            style={{ padding: '5px 15px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', marginBottom: '15px' }}
          >
            Log Out
          </button>
          {profile && (
            <div style={{ marginTop: '20px', padding: '20px', border: '1px solid #ccc', borderRadius: '10px' }}>
              <p><strong>Name:</strong> {profile.display_name}</p>
              <p><strong>Email:</strong> {profile.email}</p>
              <p><strong>Followers:</strong> {profile.followers?.total}</p>
              <p><strong>Spotify URL:</strong> <a href={profile.external_urls?.spotify} target="_blank" rel="noreferrer">Open Profile</a></p>
              {profile.images?.[0] && (
                <img src={profile.images[1]?.url || profile.images[0]?.url} alt="Profile" style={{ borderRadius: '50%', marginTop: '15px' }} width="150" />
              )}
            </div>
          )}

          {/* PLAYLISTS SECTION */}
          {playlists.length > 0 && (
            <div style={{ marginTop: '40px' }}>
              <h3 style={{ color: '#1DB954', fontSize: '24px' }}>Your Playlists</h3>

              {/* CSS Grid to make a nice responsive card layout */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', width: '120vw', maxWidth: '1000px', margin: '0 auto', paddingBottom: '50px' }}>
                {playlists.map((playlist) => (
                  <div key={playlist.id} style={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
                    <iframe
                      title={playlist.name}
                      src={`https://open.spotify.com/embed/playlist/${playlist.id}?utm_source=generator&theme=0`}
                      width="100%"
                      height="352"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      style={{ border: 'none', display: 'block' }}
                    ></iframe>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default App
