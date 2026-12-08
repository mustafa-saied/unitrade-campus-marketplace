import React from "react";

function UploadImage({ imagePreview, onImageChange }) {
  return (
    <div className="form-group">
      <label>Upload Image</label>
      <input
        type="file"
        accept="image/*"
        onChange={onImageChange}
        required={!imagePreview}
      />

      {imagePreview && <img src={imagePreview} alt="Preview" className="preview-image" />}
    </div>
  );
}

export default UploadImage;
