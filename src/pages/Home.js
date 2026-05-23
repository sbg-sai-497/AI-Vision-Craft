import React, {
  useState,
  useRef,
  useEffect
} from "react";

import { useNavigate } from "react-router-dom";

import "../App.css";

function Home() {

  const navigate = useNavigate();

  // =========================
  // STATES
  // =========================

  const [image, setImage] = useState(null);

  const [imageFile, setImageFile] = useState(null);

  const [blackWhite, setBlackWhite] = useState(false);

  const [description, setDescription] = useState(false);

  const canvasRef = useRef(null);

  // =========================
  // PASTE IMAGE FEATURE
  // =========================

  useEffect(() => {

    const handlePaste = (event) => {

      const items = event.clipboardData.items;

      for (let i = 0; i < items.length; i++) {

        const item = items[i];

        // Check if pasted item is image
        if (item.type.indexOf("image") !== -1) {

          const file = item.getAsFile();

          if (file) {

            setImage(URL.createObjectURL(file));

            setImageFile(file);
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);

    return () => {

      window.removeEventListener(
        "paste",
        handlePaste
      );
    };

  }, []);

  // =========================
  // IMAGE UPLOAD
  // =========================

  const handleImageChange = (event) => {

    const file = event.target.files[0];

    if (file) {

      setImage(URL.createObjectURL(file));

      setImageFile(file);
    }
  };

  // =========================
  // DRAG & DROP
  // =========================

  const handleDrop = (event) => {

    event.preventDefault();

    const file = event.dataTransfer.files[0];

    if (file && file.type.startsWith("image/")) {

      setImage(URL.createObjectURL(file));

      setImageFile(file);
    }
  };

  // =========================
  // PROCESS IMAGE
  // =========================

  const handleProcess = async () => {

    if (!blackWhite && !description) {

      alert("Please select at least one feature");

      return;
    }

    let generatedBlackWhite = null;

    let generatedCaption = "";

    // =========================
    // BLACK & WHITE CONVERSION
    // =========================

    if (blackWhite && image) {

      const canvas = canvasRef.current;

      const ctx = canvas.getContext("2d");

      const img = new Image();

      img.src = image;

      await new Promise((resolve) => {

        img.onload = () => {

          canvas.width = img.width;

          canvas.height = img.height;

          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
          );

          const data = imageData.data;

          // Convert to grayscale
          for (let i = 0; i < data.length; i += 4) {

            const red = data[i];

            const green = data[i + 1];

            const blue = data[i + 2];

            const gray = (red + green + blue) / 3;

            data[i] = gray;

            data[i + 1] = gray;

            data[i + 2] = gray;
          }

          ctx.putImageData(imageData, 0, 0);

          generatedBlackWhite = canvas.toDataURL();

          resolve();
        };
      });
    }

    // =========================
    // GENERATE DESCRIPTION
    // =========================

    if (description && imageFile) {

      const formData = new FormData();

      formData.append("image", imageFile);

      try {

        const response = await fetch(
          "http://127.0.0.1:5000/generate-caption",
          {
            method: "POST",
            body: formData
          }
        );

        const data = await response.json();

        generatedCaption = data.caption;

      } catch (error) {

        console.log(error);

        alert("Error generating caption");
      }
    }

    // =========================
    // REDIRECT TO RESULT PAGE
    // =========================

    navigate("/result", {
      state: {
        originalImage: image,
        blackWhiteImage: generatedBlackWhite,
        caption: generatedCaption
      }
    });
  };

  // =========================
  // UI
  // =========================

  return (

    <div className="app">

      <div className="container">

        {/* TITLE */}
        <h1 className="title">
          AI Vision Craft
        </h1>

        {/* UPLOAD BOX */}
        <div
          className="upload-box"

          onDragOver={(event) => {
            event.preventDefault();
          }}

          onDrop={handleDrop}
        >

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="file-input"
          />

          <p
            style={{
              textAlign: "center",
              marginTop: "15px",
              color: "#64748b",
              fontSize: "14px",
              lineHeight: "1.7"
            }}
          >
            Drag & Drop image here <br />
            or paste using CTRL + V
          </p>

        </div>

        {/* OPTIONS */}
        <div className="options">

          <div className="checkbox-group">

            <label>

              <input
                type="checkbox"
                checked={blackWhite}
                onChange={() =>
                  setBlackWhite(!blackWhite)
                }
              />

              Convert to Black & White

            </label>

          </div>

          <div className="checkbox-group">

            <label>

              <input
                type="checkbox"
                checked={description}
                onChange={() =>
                  setDescription(!description)
                }
              />

              Generate Description

            </label>

          </div>

        </div>

        {/* PROCESS BUTTON */}
        <button
          className="process-btn"
          onClick={handleProcess}
        >
          Process Image
        </button>

        {/* IMAGE PREVIEW */}
        {image && (

          <div className="image-section">

            <div className="image-card">

              <p className="image-label">
                Preview
              </p>

              <img
                src={image}
                alt="preview"
              />

            </div>

          </div>
        )}

        {/* HIDDEN CANVAS */}
        <canvas
          ref={canvasRef}
          style={{ display: "none" }}
        />

      </div>

    </div>
  );
}

export default Home;