from PIL import Image

def save_image(img_object, output_path, format="PNG"):
    """
    Saves an Image object to a specific format.
    Requires 'Pillow'.
    """
    try:
        img_object.save(output_path, format=format)
        print(f"Image saved to {output_path}")
    except Exception as e:
        print(f"Error saving image: {e}")

if __name__ == "__main__":
    # Example usage
    # from PIL import Image
    # new_img = Image.new('RGB', (100, 100), color = 'red')
    # save_image(new_img, "red_square.png")
    pass
