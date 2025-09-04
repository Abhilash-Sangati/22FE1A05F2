import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import { Container, TextField, Button, Card, CardContent, Typography } from "@mui/material";

// Helper function to generate random shortcode
const generateShortCode = (length = 6) => {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

// URL Shortener Page
const Shortener = ({ links, setLinks }) => {
  const [url, setUrl] = useState("");
  const [shortCode, setShortCode] = useState("");
  const [validity, setValidity] = useState("");

  const handleShorten = () => {
    // Empty check
    if (!url.trim()) {
      alert("❌ Please enter a URL.");
      return;
    }

    // URL validation
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      alert("❌ Invalid URL. It must start with http:// or https://");
      return;
    }

    const code = shortCode || generateShortCode();

    // Check for shortcode collision
    if (links.some((l) => l.shortCode === code)) {
      alert("⚠️ Shortcode already exists! Please choose another one.");
      return;
    }

    // Validity check (default = 30 mins if empty or invalid)
    const minutes = parseInt(validity);
    const duration = isNaN(minutes) || minutes <= 0 ? 30 : minutes;

    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + duration * 60000);

    const newLink = {
      url,
      shortCode: code,
      createdAt,
      expiresAt,
      clicks: 0,
    };

    setLinks([...links, newLink]);

    console.log(`[LOG] New link created: ${url} → ${code}, expires at ${expiresAt.toLocaleString()}`);

    // Reset form
    setUrl("");
    setShortCode("");
    setValidity("");
  };

  return (
    <Container className="container">
      <Card className="card">
        <CardContent>
          <Typography variant="h4">URL Shortener</Typography>
          <TextField
            fullWidth
            label="Enter URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Optional Shortcode"
            value={shortCode}
            onChange={(e) => setShortCode(e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Validity (minutes)"
            value={validity}
            onChange={(e) => setValidity(e.target.value)}
            margin="normal"
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleShorten}
          >
            SHORTEN
          </Button>
        </CardContent>
      </Card>

      <Typography variant="h6">Shortened Links</Typography>
      {links.map((link, i) => (
        <Card key={i} className="link-card">
          <CardContent>
            <Typography>
              Original: <a href={link.url}>{link.url}</a>
            </Typography>
            <Typography>
              Short: <Link to={`/r/${link.shortCode}`}>{window.location.origin}/r/{link.shortCode}</Link>
            </Typography>
            <Typography>
              Expires at: {link.expiresAt.toLocaleString()}
            </Typography>
          </CardContent>
        </Card>
      ))}

      <Button
        variant="outlined"
        component={Link}
        to="/stats"
      >
        GO TO STATISTICS PAGE
      </Button>
    </Container>
  );
};

// Redirect Page
const RedirectPage = ({ links, setLinks }) => {
  const navigate = useNavigate();
  const code = window.location.pathname.split("/r/")[1];
  const link = links.find((l) => l.shortCode === code);

  useEffect(() => {
    if (!link) {
      alert("❌ Invalid short link!");
      console.log(`[LOG] Redirect failed: invalid shortcode "${code}"`);
      navigate("/");
      return;
    }

    const now = new Date();
    if (now > new Date(link.expiresAt)) {
      alert("⏰ This link has expired!");
      console.log(`[LOG] Redirect failed: "${code}" expired at ${link.expiresAt.toLocaleString()}`);
      navigate("/");
      return;
    }

    // Count click
    link.clicks += 1;
    setLinks([...links]);
    console.log(`[LOG] Redirect success: "${code}" → ${link.url}, total clicks = ${link.clicks}`);

    // Redirect
    window.location.href = link.url;
  }, [link, links, navigate, setLinks]);

  return <p>Redirecting...</p>;
};

// Statistics Page
const Statistics = ({ links }) => {
  useEffect(() => {
    console.log(`[LOG] Statistics page opened`);
  }, []);

  return (
    <Container className="container">
      <Typography variant="h4">Statistics</Typography>
      {links.map((link, i) => (
        <Card key={i} className="stats-card">
          <CardContent>
            <Typography><strong>Original:</strong> {link.url}</Typography>
            <Typography><strong>Shortcode:</strong> {link.shortCode}</Typography>
            <Typography><strong>Created:</strong> {link.createdAt.toLocaleString()}</Typography>
            <Typography><strong>Expires:</strong> {link.expiresAt.toLocaleString()}</Typography>
            <Typography><strong>Clicks:</strong> {link.clicks}</Typography>
          </CardContent>
        </Card>
      ))}
      <Button component={Link} to="/">
        Back to Shortener
      </Button>
    </Container>
  );
};

export default function App() {
  const [links, setLinks] = useState([]);

  // Save & Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("links");
    if (saved) setLinks(JSON.parse(saved).map(l => ({
      ...l,
      createdAt: new Date(l.createdAt),
      expiresAt: new Date(l.expiresAt),
    })));
  }, []);

  useEffect(() => {
    localStorage.setItem("links", JSON.stringify(links));
  }, [links]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Shortener links={links} setLinks={setLinks} />} />
        <Route path="/r/:code" element={<RedirectPage links={links} setLinks={setLinks} />} />
        <Route path="/stats" element={<Statistics links={links} />} />
      </Routes>
    </Router>
  );
}
