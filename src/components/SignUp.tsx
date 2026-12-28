import * as React from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { getUser } from "../api/UserApi.ts";

interface SignUpProps {
  open: boolean;
  onClose: () => void;
}

const loginTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#bd9523", light: "#d4ad3f", dark: "#d4ad3f", contrastText: "#222831" },
    background: { paper: "#222831" },
  },
  typography: { fontFamily: "inherit" },
});

const textFieldSx = {
  "& .MuiOutlinedInput-root": { backgroundColor: "#2b313b" },
  // Replace the browser/MUI blue autofill highlight with the field color.
  "& .MuiOutlinedInput-input:-webkit-autofill": {
    WebkitBoxShadow: "0 0 0 100px #2b313b inset",
    WebkitTextFillColor: "#ffffff",
  },
};

export default function FormDialog({ open, onClose }: SignUpProps) {
  const [error, setError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("UserName") ?? "");
    const password = String(formData.get("password") ?? "");

    setSubmitting(true);
    setError("");
    try {
      await getUser(username, password);
      window.location.reload();
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "";
      setError(message === "Invalid credentials" ? "Incorrect username or password." : message || "Login failed.");
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setError("");
    setShowPassword(false);
    onClose();
  };

  return (
    <ThemeProvider theme={loginTheme}>
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="xs"
        aria-labelledby="login-title"
        aria-describedby="login-description"
        slotProps={{
          backdrop: { sx: { backgroundColor: "rgba(0, 0, 0, 0.6)", backdropFilter: "blur(6px)" } },
          paper: {
            sx: {
              m: 2,
              width: "calc(100% - 32px)",
              border: "1px solid #bd9523",
              borderRadius: "16px",
              backgroundImage: "none",
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.55)",
            },
          },
        }}
      >
        <IconButton
          aria-label="Close"
          onClick={handleClose}
          sx={{ position: "absolute", top: 12, right: 12, color: "text.secondary" }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent sx={{ px: { xs: 3, sm: 5 }, py: 4 }}>
          <Box sx={{ mb: 3, textAlign: "center" }}>
            {/* The circular crest, cropped out of the card-back image. */}
            <Box
              aria-hidden="true"
              sx={{
                width: 96,
                height: 96,
                mx: "auto",
                mb: 2,
                borderRadius: "50%",
                backgroundImage: "url(/SSLSticker.png)",
                backgroundSize: "118px auto",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            />
            <Typography id="login-title" component="h2" variant="h5" sx={{ fontWeight: 700 }}>
              Welcome back
            </Typography>
            <Typography id="login-description" variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Log in with your SSL forum account
            </Typography>
          </Box>
          <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              autoFocus
              required
              fullWidth
              id="name"
              name="UserName"
              label="Username"
              autoComplete="username"
              sx={textFieldSx}
              slotProps={{ htmlInput: { autoCapitalize: "none", spellCheck: false } }}
            />
            <TextField
              required
              fullWidth
              id="password"
              name="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              sx={textFieldSx}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((shown) => !shown)}
                        // Keep focus in the password field when clicked.
                        onMouseDown={(event) => event.preventDefault()}
                      >
                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              loading={submitting}
              sx={{ mt: 1, py: 1.25, borderRadius: "8px", fontSize: "1rem", fontWeight: 700, textTransform: "none" }}
            >
              Log In
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </ThemeProvider>
  );
}
