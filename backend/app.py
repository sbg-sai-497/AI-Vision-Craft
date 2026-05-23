from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import BlipProcessor, BlipForConditionalGeneration
from PIL import Image

app = Flask(__name__)
CORS(app)

# Load BLIP model
processor = BlipProcessor.from_pretrained(
    "Salesforce/blip-image-captioning-base"
)

model = BlipForConditionalGeneration.from_pretrained(
    "Salesforce/blip-image-captioning-base"
)


@app.route("/generate-caption", methods=["POST"])
def generate_caption():

    # Get uploaded image
    image_file = request.files["image"]

    # Open image
    image = Image.open(image_file).convert("RGB")

    # Process image
    inputs = processor(image, return_tensors="pt")

    # Generate caption
    output = model.generate(**inputs)

    # Decode caption
    caption = processor.decode(
        output[0],
        skip_special_tokens=True
    )

    # ==========================
    # ENHANCED DESCRIPTION LOGIC
    # ==========================

    detailed_caption = ""

    # Educational / Website Context
    if (
        "website" in caption
        or "webpage" in caption
        or "screen" in caption
        or "computer" in caption
        or "course" in caption
    ):

        detailed_caption = (
            "This image appears to display an educational or "
            "professional learning platform showcasing online "
            "courses, training resources, or collaborative content. "
            "The interface includes multiple sections or cards "
            "related to learning, certification, or digital education."
        )

    # People Context
    elif (
        "people" in caption
        or "person" in caption
        or "group" in caption
    ):

        detailed_caption = (
            "This image contains people interacting in a professional "
            "or social environment. The scene may represent teamwork, "
            "communication, collaboration, or participation in an "
            "event or activity."
        )

    # Nature Context
    elif (
        "dog" in caption
        or "cat" in caption
        or "animal" in caption
        or "tree" in caption
        or "grass" in caption
    ):

        detailed_caption = (
            "This image appears to contain elements of nature or animals. "
            "The visual content represents an outdoor or natural environment "
            "with living objects and surrounding scenery."
        )

    # General Fallback
    else:

        detailed_caption = (
            "This image appears to show " + caption +
            ". The content contains visual elements that may "
            "represent objects, environments, activities, or "
            "real-world scenes."
        )

    # Return response
    return jsonify({
        "caption": detailed_caption
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)