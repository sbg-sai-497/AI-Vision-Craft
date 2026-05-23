import React from "react";

import { useLocation, useNavigate } from "react-router-dom";

import "../App.css";

function Result() {

  const location = useLocation();

  const navigate = useNavigate();

  const {
    originalImage,
    blackWhiteImage,
    caption
  } = location.state || {};

  return (

    <div className="app">

      <div className="container">

        {/* TITLE */}
        <h1 className="title">
          AI Vision Craft
        </h1>

        {/* IMAGE SECTION */}
        <div className="image-section">

          {/* ORIGINAL IMAGE */}
          {originalImage && (

            <div className="image-card">

              <p className="image-label">
                Original
              </p>

              <img
                src={originalImage}
                alt="original"
              />

            </div>
          )}

          {/* BLACK & WHITE IMAGE */}
          {blackWhiteImage && (

            <div className="image-card">

              <p className="image-label">
                Black & White
              </p>

              <img
                src={blackWhiteImage}
                alt="bw"
              />

              {/* DOWNLOAD BUTTON */}
              <div>

                <a
                  href={blackWhiteImage}
                  download="black-and-white-image.png"
                >

                  <button className="download-btn">

                    ⬇ Download

                  </button>

                </a>

              </div>

            </div>
          )}

        </div>

        {/* AI DESCRIPTION */}
        {caption && (

          <div className="caption-box">

            <p className="image-label">
              AI Description
            </p>

            <p>
              {caption}
            </p>

          </div>
        )}

        {/* BACK BUTTON */}
        <button
          className="process-btn"
          style={{ marginTop: "25px" }}
          onClick={() => navigate("/")}
        >
          Back
        </button>

      </div>

    </div>
  );
}

export default Result;