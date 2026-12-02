import styles from "./app.module.scss";
import Button from "@mui/material/Button";
import { useState, useEffect } from "react";
import UploadModal from "./components/UploadModal.tsx";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import PhotoImage from "./components/PhotoImage.tsx";

type Notification = {
  severity: "success" | "error";
  message: string;
};

interface Photo {
  id: string;
  image_url: string;
  filename: string;
  camera: string;
  film: string | null;
  uploaded_at: string;
}

function App() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);

  const handleUploadComplete = (
    result: "success" | "error",
    message: string,
  ) => {
    setNotification({ severity: result, message });

    if (result === "success") {
      setIsUploadOpen(false);
    }
  };

  useEffect(() => {
    async function fetchPhotos() {
      try {
        const response = await fetch("/api/photos", {
          method: "GET",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const photos: Photo[] = await response.json();

        setPhotos(photos);
      } catch (error) {
        console.error("Error fetching data: ", error);
      }
    }

    fetchPhotos();
  }, []);

  return (
    <>
      <div className={styles.contentWrapper}>
        <div className={styles.addPhoto}>
          <Button variant="contained" onClick={() => setIsUploadOpen(true)}>
            Add photo
          </Button>
        </div>
        <div className={styles.photos}>
          {photos.map((photo) => (
            <PhotoImage
              key={photo.id}
              image_url={photo.image_url}
              filename={photo.filename}
            />
          ))}
        </div>

        <UploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onUploadComplete={handleUploadComplete}
        />
        <Snackbar
          open={notification !== null}
          autoHideDuration={5000}
          onClose={() => setNotification(null)}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
        >
          <Alert
            severity={notification?.severity ?? "success"}
            variant="filled"
            onClose={() => setNotification(null)}
          >
            {notification?.message}
          </Alert>
        </Snackbar>
      </div>
    </>
  );
}

export default App;
