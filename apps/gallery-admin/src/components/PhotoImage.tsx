import styles from "./PhotoImage.module.scss";

interface PhotoImageProps {
  image_url: string;
  filename: string;
}

export default function PhotoImage({ image_url, filename }: PhotoImageProps) {
  return (
    <>
      <img
        className={styles.image}
        src={image_url}
        alt={filename}
        height={300}
        width={450}
        loading="lazy"
      />
    </>
  );
}
