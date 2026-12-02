use crate::infrastructure::photo_bucket::PhotoBucket;
use crate::infrastructure::photo_db::PhotoDb;
use serde::Serialize;
use uuid::Uuid;
use worker::Result;

pub struct PhotoUpload {
    pub filename: String,
    pub content_type: String,
    pub camera: String,
    pub film: Option<String>,
    pub bytes: Vec<u8>,
}

#[derive(Serialize)]
pub struct PhotoResponse {
    id: String,
    image_url: String,
    filename: String,
    content_type: String,
    camera: String,
    film: Option<String>,
    uploaded_at: String,
}

pub struct PhotoService {
    db: PhotoDb,
    bucket: PhotoBucket,
}

impl PhotoService {
    pub fn new(db: PhotoDb, bucket: PhotoBucket) -> Self {
        Self { db, bucket }
    }

    // upload image to R2 bucket and D1 DB
    pub async fn upload(&self, photo: PhotoUpload) -> Result<()> {
        let id = Uuid::new_v4().to_string();
        let key = format!("photos/{id}.webp");

        // Create pending entry in D1
        self.db.create_pending(&id, &key, &photo).await?;

        // Upload image to R2
        self.bucket.upload(key, photo).await?;

        // Update entry in D1 with completed status
        self.db.mark_completed(&id).await?;

        Ok(())
    }

    pub async fn list(&self) -> Result<Vec<PhotoResponse>> {
        let photos = self.db.get_photos().await?;

        let response = photos
            .into_iter()
            .map(|photo| PhotoResponse {
                id: photo.id,
                image_url: format!("https://photos.anders-wallace.com/{}", photo.object_key),
                filename: photo.filename,
                content_type: photo.content_type,
                camera: photo.camera,
                film: photo.film,
                uploaded_at: photo.uploaded_at,
            })
            .collect();

        Ok(response)
    }
}
