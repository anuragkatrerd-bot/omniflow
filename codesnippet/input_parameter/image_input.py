from PIL import Image

def read_image(file_path):
    """
    Reads an image file and returns an Image object.
    Requires 'Pillow' library.
    """
    try:
        img = Image.open(file_path)
        print(f"Successfully loaded image: {file_path} (Size: {img.size})")
        return img
    except Exception as e:
        print(f"Error reading image: {e}")
        return None

if __name__ == "__main__":
    # Example usage
    # img = read_image("photo.jpg")
    pass
