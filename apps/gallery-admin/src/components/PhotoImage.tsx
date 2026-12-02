import styles from "./PhotoImage.module.scss";

interface PhotoImageProps {
  //image_url: string;
  //filename: string;
}

export default function PhotoImage() {
  return (
    <>
      <img
        className={styles.image}
        src="https://picsum.photos/300/200"
        //alt={filename}
        loading="lazy"
      />
    </>
  );
}
